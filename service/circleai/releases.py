"""Releases: named records with a launch date, a status and a scope of milestones plus an optional label.
quality.py counts only the tasks in the selected release's scope."""
import hashlib
import json
import uuid
from datetime import date, datetime, timezone

from . import dates
from .notes import Refused, rows
from .work import audit

STATUSES = ("planned", "shipped", "cancelled")


def _admin(reader):
    if reader.role not in ("owner", "admin"):
        raise Refused(403, "Only owners and admins manage releases")


def _day(value):
    value = str(value or "").strip()[:10]
    try:
        return date.fromisoformat(value).isoformat() if value else None
    except ValueError:
        raise Refused(400, "Launch date must look like 2027-03-01")


def _status(value):
    if value not in STATUSES:
        raise Refused(400, "Status is planned, shipped or cancelled")
    return value


def _name(value):
    value = str(value or "").strip()[:60]
    if not value:
        raise Refused(400, "Give the release a name or version")
    return value


def get(db, project_id, release_id):
    found = rows(db, "SELECT * FROM release WHERE id = ? AND project_id = ?", release_id, project_id)
    if not found:
        raise Refused(404, "No such release")
    return found[0]


def default(db, project_id):
    """The next planned release by launch date (undated last), else the newest one; None when the project has none."""
    found = rows(db, "SELECT * FROM release WHERE project_id = ? ORDER BY status = 'planned' DESC, launch_date IS NULL, launch_date, created_at DESC, rowid DESC LIMIT 1", project_id)
    return found[0] if found else None


def milestone_ids(db, release_id):
    return [r["milestone_id"] for r in rows(db, "SELECT milestone_id FROM release_milestone WHERE release_id = ? ORDER BY milestone_id", release_id)]


def _out(db, r):
    return {**{k: r[k] for k in ("id", "name", "launch_date", "status", "label")}, "milestone_ids": milestone_ids(db, r["id"])}


def listing(db, base, project_id):
    if base.reader.role == "guest":
        raise Refused(403, "You cannot see this page.")
    found = rows(db, "SELECT * FROM release WHERE project_id = ? ORDER BY launch_date IS NULL, launch_date, created_at, rowid", project_id)
    history = rows(db, "SELECT * FROM release_scope_log WHERE project_id = ? ORDER BY at DESC, rowid DESC LIMIT 20", project_id)
    tasks, _ = base.work(project_id)
    counts = {}
    for t in tasks:
        counts[t.get("milestone_id")] = counts.get(t.get("milestone_id"), 0) + 1
    return {"releases": [_out(db, r) for r in found], "task_counts": {k: n for k, n in counts.items() if k}, "task_total": len(tasks),
            "history": [{"release_id": h["release_id"], "at": h["at"], "who": base.members.get(h["user_id"]) or "Someone",
                         "scope": json.loads(h["scope"]), "cleared": json.loads(h["cleared"])} for h in history]}


def create(db, reader, project_id, body):
    _admin(reader)
    made = uuid.uuid4().hex[:12]
    db.execute("INSERT INTO release VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
               (made, reader.workspace_id, project_id, _name(body.get("name")), _day(body.get("launch_date")),
                _status(body.get("status") or "planned"), str(body.get("label") or "").strip()[:60] or None,
                dates.now().strftime("%Y-%m-%dT%H:%M:%SZ")))
    audit(db, reader.workspace_id, reader.user_id, "release.create", made)
    return {"id": made}


def patch(db, reader, project_id, release_id, body):
    _admin(reader)
    get(db, project_id, release_id)
    checks = {"name": _name, "launch_date": _day, "status": _status}
    for key in checks:
        if key in body:
            db.execute(f"UPDATE release SET {key} = ? WHERE id = ?", (checks[key](body[key]), release_id))
    audit(db, reader.workspace_id, reader.user_id, "release.update", release_id)
    return {"ok": True}


def delete(db, reader, project_id, release_id):
    _admin(reader)
    get(db, project_id, release_id)
    db.execute("DELETE FROM release_milestone WHERE release_id = ?", (release_id,))
    db.execute("DELETE FROM release WHERE id = ?", (release_id,))
    audit(db, reader.workspace_id, reader.user_id, "release.delete", release_id)
    return {"ok": True}


def put_scope(db, base, reader, project_id, release_id, body):
    """Replace the scope. Changing it clears the open sign-offs, so it needs `confirm` when someone has signed."""
    _admin(reader)
    rel = get(db, project_id, release_id)
    ids = body.get("milestone_ids") or []
    known = {m["id"]: m.get("name") for m in base.work(project_id)[1]}
    if not isinstance(ids, list) or any(i not in known for i in ids):
        raise Refused(400, "Pick milestones of this project")
    for i in ids:
        other = rows(db, "SELECT r.name FROM release_milestone m JOIN release r ON r.id = m.release_id WHERE m.project_id = ? AND m.milestone_id = ? AND m.release_id != ?", project_id, i, release_id)
        if other:
            raise Refused(409, f"{known[i]} is already in {other[0]['name']}")
    label = str(body.get("label", rel["label"]) or "").strip()[:60] or None
    scope = sorted(set(ids))
    if scope == milestone_ids(db, release_id) and label == rel["label"]:
        return {"ok": True, "cleared": []}
    signed = rows(db, "SELECT user_id FROM quality_signoffs WHERE project_id = ? AND release_id IS NULL AND undone = 0", project_id)
    names = [base.members.get(s["user_id"]) or "Someone" for s in signed]
    if signed and not body.get("confirm"):
        raise Refused(409, "Changing the scope clears the sign-offs of " + ", ".join(names))
    db.execute("DELETE FROM release_milestone WHERE release_id = ?", (release_id,))
    for i in scope:
        db.execute("INSERT INTO release_milestone VALUES (?, ?, ?)", (release_id, project_id, i))
    db.execute("UPDATE release SET label = ? WHERE id = ?", (label, release_id))
    db.execute("UPDATE quality_signoffs SET undone = 1 WHERE project_id = ? AND release_id IS NULL AND undone = 0", (project_id,))
    db.execute("INSERT INTO release_scope_log VALUES (?, ?, ?, ?, ?, ?)",
               (release_id, project_id, reader.user_id, dates.now().strftime("%Y-%m-%dT%H:%M:%SZ"),
                json.dumps({"milestones": [known[i] for i in scope], "label": label}), json.dumps(names)))
    audit(db, reader.workspace_id, reader.user_id, "release.scope", release_id)
    return {"ok": True, "cleared": names}


def nudge(db, base, reader, project_id, body, today=None):
    """Tell the owner of one release blocker it is waiting. One notice per person and blocker a day; a repeat re-opens it."""
    from . import quality
    quality.staff(reader)
    found = next((b for b in quality.release(db, base, reader, project_id, today)["blockers"]
                  if (b["kind"], b["title"]) == (body.get("kind"), body.get("title"))), None)
    if not found:
        raise Refused(404, "That blocker is gone")
    if not found["owner"]:
        raise Refused(409, "No owner yet, assign it first")
    day = (today or date.today()).isoformat()
    db.execute("INSERT OR REPLACE INTO quality_notices VALUES (?, ?, ?, ?, ?, ?, ?, NULL)",
               (found["owner"]["id"], reader.workspace_id, project_id, f"nudge-{found['kind']}-{hashlib.md5(found['title'].encode()).hexdigest()[:8]}-{day}"[:80],
                "Release blocker: " + found["title"], json.dumps([f"{base.members.get(reader.user_id) or 'Someone'} is waiting on this for the release.", found["detail"]]),
                datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")))
    audit(db, reader.workspace_id, reader.user_id, "release.nudge", project_id)
    return {"ok": True}
