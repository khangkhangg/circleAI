"""Guest shares (U11): a link that opens a read-only page with what a lead chose, and nothing else.

A guest has no account. The page is a copy made with the sharer's sign-in, because the public
request has none to read the base app with."""
import contextlib
import hashlib
import json
import os
import re
import secrets
import sqlite3
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .dates import today as local_today
from . import decisions, home, inbox, mail, settings
from .notes import orbit_list, Refused, may_read, rows
from .readers import Item, Reader, can_read
from .work import audit, features, under_features

DAYS = (7, 30, 90)
EMAILS_PER_DAY = 20
REPLIES_PER_DAY = 50
GONE = "This link does not work. Ask the person who sent it for a new one."


def _time(value):
    return value.strftime("%Y-%m-%dT%H:%M:%SZ")


def _now():
    return datetime.now(timezone.utc)


def _hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def _guests_allowed(db, workspace_id, project_id):
    found = db.execute("SELECT guests FROM project_rules WHERE workspace_id = ? AND project_id = ?",
                       (workspace_id, project_id)).fetchone()
    return not found or bool(found[0])


def _existing(workspace_id, project_id):
    """The ids of the project's live tasks and milestones, read from the base app's database, or None.

    The public request has no sign-in to ask the base app with. None also when it cannot be checked."""
    path = os.environ.get("CIRCLEAI_ORBIT_DB")
    if not path:
        return None
    try:
        with contextlib.closing(sqlite3.connect(Path(path).resolve().as_uri() + "?mode=ro", uri=True,
                                                timeout=5)) as base:
            if not base.execute("SELECT 1 FROM projects p JOIN workspaces w ON w.id = p.workspace_id "
                                "WHERE p.id = ? AND w.id = ? AND p.deleted_at IS NULL AND w.deleted_at IS NULL",
                                (project_id, workspace_id)).fetchone():
                return None
            return {row[0] for sql in ("SELECT id FROM tasks WHERE project_id = ? AND deleted_at IS NULL",
                                       "SELECT id FROM task_milestones WHERE project_id = ?")
                    for row in base.execute(sql, (project_id,))}
    except sqlite3.Error:
        return None


def exists(workspace_id, project_id):
    """True or False for a live project, or None when the base app's database cannot be read."""
    path = os.environ.get("CIRCLEAI_ORBIT_DB")
    if not path:
        return None
    try:
        with contextlib.closing(sqlite3.connect(Path(path).resolve().as_uri() + "?mode=ro", uri=True, timeout=5)) as base:
            return bool(base.execute("SELECT 1 FROM projects WHERE id = ? AND workspace_id = ? AND deleted_at IS NULL",
                                     (project_id, workspace_id)).fetchone())
    except sqlite3.Error:
        return None


def _shareable(db, note_id, project_id):
    """Words leave only while their note is a meeting of the shared project (D12)."""
    return bool(db.execute("SELECT 1 FROM notes WHERE id = ? AND type = 'meeting' AND project_id = ?",
                           (note_id, project_id)).fetchone())


def _check(db, reader, project_id, project_open):
    if not home.can_edit(reader):
        raise Refused(403, "Only the project lead, an owner or an admin can share.")
    if not project_open(project_id):
        raise Refused(404, "Not found")


def _projects(orbit, base):
    cursor = ""
    while cursor is not None:
        page = orbit(f"{base}/projects?limit=100{cursor}")
        yield from page["items"]
        cursor = page.get("next_cursor") and f"&cursor={page['next_cursor']}"


def _quote(db, reader, task_id, project_id, project_open, orbit):
    """What was said, with the note it came from so that each view can check it again."""
    found = inbox.of_task(db, reader, task_id, project_open, orbit)["proposal"]
    if not found or not found["quote"] or not _shareable(db, found["note"]["id"], project_id):
        return None
    return {key: found["quote"][key] for key in ("text", "speaker", "at")} | {"note": found["note"]["id"]}


def _proposal(db, workspace_id, proposal_id, project_id):
    """A task proposal of this project's meetings, which a lead may put in front of a guest."""
    found = rows(db, inbox.SELECT + "WHERE p.id = ? AND n.workspace_id = ? AND p.kind = 'task' "
                     "AND COALESCE(p.task_project_id, n.project_id) = ?", proposal_id, workspace_id, project_id)
    return found[0] if found and _shareable(db, found[0]["note_id"], project_id) else None


def _snapshot(db, reader, project_id, task_ids, decision_ids, feature_ids, project_open, orbit, base):
    project = next((p for p in _projects(orbit, base) if p["id"] == project_id), None)
    if not project:
        raise Refused(404, "Not found")
    statuses = {s["id"]: s for s in orbit_list(orbit(f"{base}/projects/{project_id}/statuses"))}
    tasks = {t["id"]: t for t in inbox.project_tasks(orbit, base, project_id)}
    marked = set(features(db, reader.workspace_id, project_id))
    category = lambda task: statuses.get(task["status_id"], {}).get("category")
    # D102 revised 2: only feature containers are not counted
    counted = [t for t in under_features(list(tasks.values()), marked) if category(t) not in ("cancelled", "duplicate")]
    done = lambda some: {"done": sum(category(t) == "completed" for t in some), "total": len(some)}
    names = {m["user_id"]: m.get("name") or m.get("display_name") for m in mail.members(orbit, reader.workspace_id)}
    blocked = lambda t: statuses.get(t["status_id"], {}).get("name") == "Blocked"
    open_ = lambda t: category(t) not in ("completed", "cancelled", "duplicate")
    due = lambda some: min((t["due_at"][:10] for t in some if t.get("due_at") and open_(t)), default=None)
    milestones = [{"id": m["id"], "name": m["name"], "due": m.get("target_at"),
                   **done([t for t in counted if t.get("milestone_id") == m["id"]])}
                  for m in orbit_list(orbit(f"{base}/projects/{project_id}/milestones"))]
    # D89: a blocked task counts only in the current milestone
    current = next((m["id"] for m in milestones if m["done"] < m["total"]), None)
    stuck = lambda t: blocked(t) and current is not None and t.get("milestone_id") == current
    placed = {t["id"]: t for t in counted}
    features_shared = []
    for feature in (tasks[i] for i in feature_ids if i in marked and i in tasks):
        children = [t for t in counted if t.get("parent_task_id") == feature["id"]]
        features_shared.append({"id": feature["id"], "title": feature["title"],
                                "milestone": next((m["name"] for m in milestones if m["id"] == feature.get("milestone_id")), None),
                                **done(children), "text": feature.get("description") or "", "due": due(children),
                                "blocked": any(stuck(t) for t in children),
                                "tasks": [t["id"] for t in children if t["id"] in task_ids]})
    scope = rows(db, "SELECT title, in_scope, moved_to FROM scope_lines WHERE workspace_id = ? AND project_id = ? "
                     "ORDER BY created_at, rowid", reader.workspace_id, project_id)
    shared = [{"id": t["id"], "title": t["title"], "due": t.get("due_at"),
               "status": statuses.get(t["status_id"], {}).get("name"),
               "owner": next((names[a] for a in t.get("assignee_ids") or [] if a in names), None),
               "quote": _quote(db, reader, t["id"], project_id, project_open, orbit),
               "open": open_(t), "blocked": stuck(placed.get(t["id"], t))}
              for t in (tasks.get(i) for i in task_ids) if t]
    decided = [{"id": d["id"], "title": d["title"], "by": d["by_name"], "at": d["at"]}
               for d in decisions.visible(db, reader, project_id, project_open)
               if d["id"] in decision_ids and (not d["note_id"] or _shareable(db, d["note_id"], project_id))]
    return {"project": project["name"], **done(counted), "milestones": milestones, "scope": scope,
            "tasks": shared, "decisions": decided, "features": features_shared,
            "risk": {"due": due(counted), "blocked": any(stuck(t) for t in counted)}}


def _ids(value):
    if not isinstance(value, list) or len(value) > 200 or not all(isinstance(item, str) for item in value):
        raise Refused(400, "Pick what to share from the list")
    return value


def create(db, reader, project_id, body, by_name, project_open, orbit, base):
    _check(db, reader, project_id, project_open)
    if _existing(reader.workspace_id, project_id) is None:
        raise Refused(409, "Guest links need CIRCLEAI_ORBIT_DB on this server, the path of the base app's "
                           "database, so that a deleted project's link stops working.")
    if not _guests_allowed(db, reader.workspace_id, project_id):
        raise Refused(403, "This project does not allow guests.")
    name, email = str(body.get("name") or "").strip()[:100], str(body.get("email") or "").strip()
    days = body.get("days", 30)
    if not name or days not in DAYS:
        raise Refused(400, "Name the guest and pick how long the link works")
    if email and not re.fullmatch(mail.ADDRESS, email):
        raise Refused(400, "Type the address as name@example.com")
    task_ids, decision_ids = _ids(body.get("tasks", [])), _ids(body.get("decisions", []))
    feature_ids, proposal_ids = _ids(body.get("features", [])), _ids(body.get("proposals", []))
    for proposal_id in proposal_ids:
        found = _proposal(db, reader.workspace_id, proposal_id, project_id)
        note = found and rows(db, "SELECT * FROM notes WHERE id = ?", found["note_id"])[0]
        if not found or found["state"] != "proposed" or not may_read(reader, note, project_open):
            raise Refused(404, "Not found")
    snapshot = _snapshot(db, reader, project_id, task_ids, decision_ids, feature_ids, project_open, orbit, base)
    token, made = secrets.token_urlsafe(32), str(uuid.uuid4())
    db.execute("INSERT INTO shares (id, workspace_id, project_id, token_hash, guest_name, email, task_ids, "
               "decision_ids, snapshot, by_name, expires_at, proposal_ids, feature_ids) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
               (made, reader.workspace_id, project_id, _hash(token), name, email or None, json.dumps(task_ids),
                json.dumps(decision_ids), json.dumps(snapshot), by_name, _time(_now() + timedelta(days=days)), json.dumps(proposal_ids), json.dumps(feature_ids)))
    audit(db, reader.workspace_id, reader.user_id, "share.add", made)
    return {"id": made, "path": f"/guest/{token}", "emailed": _email(db, reader.workspace_id, reader.user_id, made, email, by_name, token)}


def _within_limit(db, workspace_id, user_id, share_id):
    """Counted first and then compared, so that 2 requests at once cannot both pass."""
    audit(db, workspace_id, user_id, "share.email", share_id)
    # the server's key is shared by every workspace, so its limit is too
    shared = not (settings.get(db, workspace_id).get("mail") or {}).get("key")
    return db.execute("SELECT COUNT(*) FROM audit_events WHERE action = 'share.email' AND (? OR workspace_id = ?) "
                      "AND at >= datetime('now', '-1 day')", (shared, workspace_id)).fetchone()[0] <= EMAILS_PER_DAY


def _email(db, workspace_id, user_id, share_id, email, by_name, token):
    """D48: the email names no project and carries no content."""
    using = mail.account(db, workspace_id)
    url = mail.app_url(db, workspace_id)
    if not email or not using or not url or not _within_limit(db, workspace_id, user_id, share_id):
        return False
    try:
        mail.send(using, email, "A page was shared with you",
                  f"{by_name} shared a page with you.\n\n{url}/guest/{token}\n")
    except Refused:
        return False
    return True


def listing(db, reader, project_id, project_open, orbit, base):
    """The links that still work. Their copies are brought up to date while someone signed in is here."""
    _check(db, reader, project_id, project_open)
    found = rows(db, "SELECT * FROM shares WHERE workspace_id = ? AND project_id = ? AND revoked_at IS NULL "
                     "AND expires_at > ? ORDER BY rowid DESC", reader.workspace_id, project_id, _time(_now()))
    for row in found:
        # shortcut: reads the project once per link, read it once per request when a project has many links
        snapshot = _snapshot(db, reader, project_id, json.loads(row["task_ids"]), json.loads(row["decision_ids"]),
                             json.loads(row["feature_ids"]), project_open, orbit, base)
        db.execute("UPDATE shares SET snapshot = ? WHERE id = ?", (json.dumps(snapshot), row["id"]))
    return {"shares": [{key: row[key] for key in ("id", "guest_name", "email", "expires_at", "by_name")}
                       for row in found]}


def revoke(db, reader, share_id):
    """By id alone, so that a link of a project that can no longer be opened can still be turned off."""
    if not home.can_edit(reader):
        raise Refused(403, "Only the project lead, an owner or an admin can share.")
    done = db.execute("UPDATE shares SET revoked_at = ? WHERE id = ? AND workspace_id = ?",
                      (_time(_now()), share_id, reader.workspace_id))
    if not done.rowcount:
        raise Refused(404, "Not found")
    audit(db, reader.workspace_id, reader.user_id, "share.revoke", share_id)


def link(db, token):
    """The share of a link that still works, else refused."""
    found = rows(db, "SELECT * FROM shares WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > ?",
                 _hash(token), _time(_now()))
    if not found or not _guests_allowed(db, found[0]["workspace_id"], found[0]["project_id"]):
        raise Refused(404, GONE)
    return found[0]


def public(db, token):
    """What the holder of a link sees. Every item passes can_read as a guest it was shared with."""
    share = link(db, token)
    alive = _existing(share["workspace_id"], share["project_id"])
    if alive is None:
        raise Refused(404, GONE)
    guest = Reader(share["id"], share["workspace_id"], "guest")
    may = lambda kind: can_read(guest, Item(share["workspace_id"], kind, shared_with=frozenset({share["id"]})))
    if not may("project"):
        raise Refused(404, GONE)
    copy = json.loads(share["snapshot"])
    copy["milestones"] = [{key: value for key, value in m.items() if key != "id"}
                          for m in copy["milestones"] if m.get("id") in alive]
    copy["tasks"] = [t for t in copy["tasks"] if t["id"] in alive] if may("task") else []
    for task in copy["tasks"]:
        said = task.get("quote")
        task["quote"] = {key: said[key] for key in ("text", "speaker", "at")} \
            if said and _shareable(db, said.get("note"), share["project_id"]) else None
    noted = dict(db.execute("SELECT id, note_id FROM decisions WHERE workspace_id = ? AND project_id = ?",
                            (share["workspace_id"], share["project_id"])))
    copy["decisions"] = [d for d in copy["decisions"] if d["id"] in noted and (
        not noted[d["id"]] or _shareable(db, noted[d["id"]], share["project_id"]))] if may("decision") else []
    said = rows(db, "SELECT item, kind, text, at FROM guest_replies WHERE share_id = ? ORDER BY id", share["id"])
    replies = lambda item: [{key: r[key] for key in ("kind", "text", "at")} for r in said if r["item"] == item]
    waiting = []
    for proposal_id in json.loads(share["proposal_ids"]) if may("task") else []:
        found = _proposal(db, share["workspace_id"], proposal_id, share["project_id"])
        answer = next((r["kind"] for r in replies(proposal_id) if r["kind"] != "comment"), None)
        if found and (found["state"] == "proposed" or answer):
            waiting.append({"id": proposal_id, "title": found["title"], "due": found["due"], "answer": answer,
                            "quote": {"text": found["quote"], "at": found["start_s"],
                                      "speaker": inbox.voices(db, found["note_id"]).get(found["speaker"], {}).get("name", found["speaker"])},
                            "replies": replies(proposal_id)})
    today = local_today().isoformat()
    late = lambda day: day is not None and day < today
    risk = copy.pop("risk", {})
    proposed_date = any(_shareable(db, row[0], share["project_id"]) for row in db.execute(
        "SELECT p.note_id FROM proposals p JOIN notes n ON n.id = p.note_id WHERE n.workspace_id = ? "
        "AND n.project_id = ? AND p.kind = 'date_change' AND p.state = 'proposed'",
        (share["workspace_id"], share["project_id"])))
    # D55: the reason comes only from what the guest may know
    reason = "A date change is proposed" if proposed_date else next(
        (f"{t['title']} is {'overdue' if late((t.get('due') or '')[:10] or None) else 'blocked'}" for t in copy["tasks"]
         if t.get("blocked") or (t.get("open") and late((t.get("due") or "")[:10] or None))), None)
    at_risk = proposed_date or late(risk.get("due")) or risk.get("blocked")
    copy["tasks"] = [{**{k: v for k, v in t.items() if k not in ("open", "blocked")}, "replies": replies(t["id"])}
                     for t in copy["tasks"]]
    visible = {t["id"] for t in copy["tasks"]}
    copy["features"] = [{**{k: v for k, v in f.items() if k not in ("due", "blocked")},
                         "at_risk": bool(late(f["due"]) or f["blocked"]), "tasks": [i for i in f["tasks"] if i in visible]}
                        for f in copy.get("features", []) if f["id"] in alive and may("task")]
    return {**copy, "waiting": waiting, "risk": {"reason": reason} if at_risk else None,
            "guest": share["guest_name"], "by": share["by_name"], "expires_at": share["expires_at"]}


def reply(db, token, body):
    """A comment on a shared item, or yes or no to a proposal the lead put in front of this guest."""
    page = public(db, token)
    share = link(db, token)
    item, kind, text = body.get("item"), body.get("kind"), body.get("text", "")
    if not all(isinstance(value, str) for value in (item, kind, text)):
        raise Refused(400, "Send item, kind and text as words")
    try:
        text = text.strip()[:2000]
        (item + text).encode()  # half of a surrogate pair cannot be stored
    except UnicodeEncodeError:
        raise Refused(400, "Send item, kind and text as words") from None
    waiting = {w["id"]: w for w in page["waiting"]}
    if kind not in ("comment", "accept", "decline"):
        raise Refused(400, "Unknown kind of reply")
    if item not in (waiting if kind != "comment" else [*waiting, *(t["id"] for t in page["tasks"])]):
        raise Refused(404, "Not found")
    if kind == "comment" and not text:
        raise Refused(400, "Write a comment")
    if kind != "comment" and waiting[item]["answer"]:
        raise Refused(409, "You already answered this")
    try:  # counted and written in 1 statement, so that parallel posts cannot pass the limit
        added = db.execute("INSERT INTO guest_replies (share_id, item, kind, text) SELECT ?, ?, ?, ? "
                           "WHERE (SELECT COUNT(*) FROM guest_replies WHERE share_id = ? AND at >= ?) < ?",
                           (share["id"], item, kind, text, share["id"], _time(_now() - timedelta(days=1)),
                            REPLIES_PER_DAY)).rowcount
    except sqlite3.IntegrityError:
        raise Refused(409, "You already answered this") from None
    if not added:
        raise Refused(429, "Too many replies today. Try again tomorrow.")
    if item in waiting:  # the lead reads it beside the proposal, and still decides there
        words = {"comment": text, "accept": "Accepted", "decline": f"Declined: {text}" if text else "Declined"}[kind]
        db.execute("INSERT INTO proposal_comments (proposal_id, author_id, author, body) VALUES (?, ?, ?, ?)",
                   (item, share["id"], share["guest_name"], words))
    return {"ok": True}


def guest_comments(db, workspace_id, task_id):
    """For the team's task page. The caller has checked that the reader may open the task."""
    return [{"author": row["guest_name"], "guest": True, "body": row["text"], "at": row["at"]} for row in rows(
        db, "SELECT s.guest_name, r.text, r.at FROM guest_replies r JOIN shares s ON s.id = r.share_id "
            "WHERE s.workspace_id = ? AND r.item = ? AND r.kind = 'comment' ORDER BY r.id", workspace_id, task_id)]
