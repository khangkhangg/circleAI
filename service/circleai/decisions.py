"""Decisions: what was decided, why, by whom, and what followed (D237)."""
import uuid

from . import inbox
from . import rich
from .notes import orbit_list, Refused, may_read, rows
from .work import audit


def staff(reader):
    if reader.role == "guest":
        raise Refused(403, "You cannot see this page.")


def visible(db, reader, project_id, project_open):
    """The decisions this reader may see, newest first. A None project means all of them."""
    staff(reader)
    found = rows(db, "SELECT * FROM decisions WHERE workspace_id = ? AND (? IS NULL OR project_id = ?) "
                     "ORDER BY at DESC, rowid DESC", reader.workspace_id, project_id, project_id)
    seen = []
    for row in found:
        if not project_open(row["project_id"]):
            continue
        row["meeting"] = None
        if row["note_id"]:
            note = rows(db, "SELECT * FROM notes WHERE id = ?", row["note_id"])
            if not note or not may_read(reader, note[0], project_open):
                continue
            row["meeting"] = {key: note[0][key] for key in ("id", "title", "met_on", "created_at")}
        seen.append(row)
    return seen


def _state(followed):
    done = sum(item["done"] for item in followed)
    if not followed:
        return "Not started"
    return "Done" if done == len(followed) else f"In progress {done} of {len(followed)}"


def listing(db, reader, project_id, project_open, orbit, base):
    found = visible(db, reader, project_id, project_open)
    by_id = {row["id"]: row for row in found}
    replaced = {row["replaces"]: row for row in found if row["replaces"]}
    projects, out = {}, []
    for row in found:
        links = [r[0] for r in db.execute("SELECT task_id FROM decision_tasks WHERE decision_id = ? ORDER BY rowid",
                                          (row["id"],))]
        followed = [{"kind": "change", "text": row["change"], "by": row["by_name"], "at": row["at"], "done": True}] \
            if row["change"] else []
        if links:
            pid = row["project_id"]
            if pid not in projects:
                statuses = orbit_list(orbit(f"{base}/projects/{pid}/statuses"))
                completed = {s["id"] for s in statuses if s["category"] == "completed"}
                tasks = {t["id"]: t for t in inbox.project_tasks(orbit, base, pid)}
                projects[pid] = tasks, completed, {s["id"]: s["name"] for s in statuses}
            tasks, completed, names = projects[pid]
            followed += [{"kind": "task", "id": t["id"], "title": t["title"], "owner_ids": t.get("assignee_ids") or [],
                          "due": t.get("due_at"), "status": names.get(t["status_id"]),
                          "done": t["status_id"] in completed}
                         for t in (tasks.get(link) for link in links) if t]
        entry = row["entry_id"] and rows(db, "SELECT v.text FROM context_versions v JOIN context_entries e "
                                             "ON e.id = v.entry_id WHERE e.id = ? AND e.removed = 0 "
                                             "ORDER BY v.id DESC LIMIT 1", row["entry_id"])
        other = lambda item: item and {"id": item["id"], "title": item["title"]}
        at = None
        if row["meeting"] and row["why"]:
            line = db.execute("SELECT l.start_s FROM proofs f JOIN proposals p ON p.id = f.proposal_id JOIN transcript_lines l ON l.note_id = p.note_id AND l.seq = f.seq WHERE p.note_id = ? AND f.quote = ? LIMIT 1", (row["meeting"]["id"], row["why"])).fetchone()
            heard = db.execute("SELECT 1 FROM recordings r WHERE r.note_id = ? AND r.audio_deleted_at IS NULL", (row["meeting"]["id"],)).fetchone()
            at = line[0] if line and heard else None
        out.append({**{key: row[key] for key in ("id", "project_id", "title", "why", "at", "meeting")},
                    "why_json": rich.load(row["why_json"]),
                    "by": row["by_name"], "quote_at": at, "audio": at is not None, "followed": followed, "state": _state(followed),
                    "replaces": other(by_id.get(row["replaces"])), "replaced_by": other(replaced.get(row["id"])),
                    "entry": {"id": row["entry_id"], "text": entry[0]["text"]} if entry else None})
    off = project_id and db.execute("SELECT 1 FROM project_rules WHERE workspace_id = ? AND project_id = ? AND "
                                    "ai = 'off'", (reader.workspace_id, project_id)).fetchone()
    return {"decisions": out, "ai_off": bool(off)}


def add(db, reader, project_id, body, by_name, project_open):
    staff(reader)
    if not project_open(project_id):
        raise Refused(404, "Not found")
    title = str(body.get("title") or "").strip()[:500]
    if not title:
        raise Refused(400, "Write what was decided")
    note_id, replaces, entry_id = (body.get(key) or None for key in ("note_id", "replaces", "entry_id"))
    if note_id:
        note = rows(db, "SELECT * FROM notes WHERE id = ? AND workspace_id = ? AND project_id = ?",
                    str(note_id), reader.workspace_id, project_id)
        if not note or not may_read(reader, note[0], project_open):
            raise Refused(404, "Not found")
    if replaces:
        if replaces not in [row["id"] for row in visible(db, reader, project_id, project_open)]:
            raise Refused(404, "Not found")
        if db.execute("SELECT 1 FROM decisions WHERE replaces = ?", (replaces,)).fetchone():
            raise Refused(409, "Another decision replaced that one already")
    if entry_id and not db.execute("SELECT 1 FROM context_entries WHERE id = ? AND workspace_id = ? AND "
                                   "project_id = ? AND removed = 0",
                                   (str(entry_id), reader.workspace_id, project_id)).fetchone():
        raise Refused(404, "Not found")
    made = _insert(db, reader, project_id, title, str(body.get("why") or "").strip()[:1000] or None, by_name,
                   note_id, replaces, entry_id,
                   why_json=rich.blocks(body, "why_json"))
    return {"id": made}


def _insert(db, reader, project_id, title, why, by_name, note_id=None, replaces=None, entry_id=None, change=None,
            why_json=None):
    made = str(uuid.uuid4())
    db.execute("INSERT INTO decisions (id, workspace_id, project_id, title, why, by_name, note_id, replaces, "
               "entry_id, change, why_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
               (made, reader.workspace_id, project_id, title, why, by_name, note_id, replaces, entry_id, change, why_json))
    audit(db, reader.workspace_id, reader.user_id, "decision.add", made)
    return made


def _own(db, reader, decision_id, project_open):
    staff(reader)
    found = rows(db, "SELECT * FROM decisions WHERE id = ? AND workspace_id = ?", str(decision_id), reader.workspace_id)
    row = found[0] if found else None
    if not row or (row["project_id"] and not project_open(row["project_id"])):
        raise Refused(404, "Not found")
    note = row["note_id"] and rows(db, "SELECT * FROM notes WHERE id = ?", row["note_id"])
    if note and not may_read(reader, note[0], project_open):  # a private decision stays private
        raise Refused(404, "Not found")
    return row


def change(db, reader, decision_id, body, project_open):
    """Edit what was decided and why. The record keeps its date and author."""
    row = _own(db, reader, decision_id, project_open)
    title = str(body.get("title", row["title"]) or "").strip()[:500]
    if not title:
        raise Refused(400, "Write what was decided")
    why = (str(body.get("why", row["why"]) or "").strip()[:1000]) or None
    why_json = rich.blocks(body, "why_json") if "why" in body else row["why_json"]
    db.execute("UPDATE decisions SET title = ?, why = ?, why_json = ? WHERE id = ?",
               (title, why, why_json, row["id"]))
    audit(db, reader.workspace_id, reader.user_id, "decision.change", row["id"])
    return {"ok": True}


def remove(db, reader, decision_id, project_open):
    """Delete a decision. Decisions that replaced it and tasks it made keep standing."""
    row = _own(db, reader, decision_id, project_open)
    db.execute("UPDATE decisions SET replaces = NULL WHERE replaces = ?", (row["id"],))
    db.execute("DELETE FROM decision_tasks WHERE decision_id = ?", (row["id"],))
    db.execute("DELETE FROM decisions WHERE id = ?", (row["id"],))
    audit(db, reader.workspace_id, reader.user_id, "decision.remove", row["id"])
    return {"ok": True}


def record_scope(db, reader, project_id, line, into, moved_to, note, by_name):
    """D246: moving a scope line records a decision."""
    where = "into scope" if into else f"to {moved_to}" if moved_to else "out of scope"
    _insert(db, reader, project_id, f"{line} moves {where}", note, by_name,
            change=f"Scope change: {line} moved {where}")


def add_task(db, reader, decision_id, body, orbit, base, project_open):
    found = next((row for row in visible(db, reader, None, project_open) if row["id"] == decision_id), None)
    if not found:
        raise Refused(404, "Not found")
    title = str(body.get("title") or "").strip()[:500]
    if not title:
        raise Refused(400, "Give the task a title")
    project_id = found["project_id"]
    task = orbit(f"{base}/tasks", "POST", {"project_id": project_id, "title": title, "assignee_ids": [],
                                           "status_id": inbox.first_status(orbit, base, project_id)})
    db.execute("INSERT INTO decision_tasks (decision_id, task_id) VALUES (?, ?)", (decision_id, task["id"]))
    return {"task_id": task["id"]}
