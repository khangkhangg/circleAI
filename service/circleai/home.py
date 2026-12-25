"""Project home: scope lines, and the history of each milestone date."""
import uuid
from datetime import date

from . import decisions
from .notes import orbit_list, Refused, rows
from .work import audit


def can_edit(reader):
    # shortcut: the base app has no project lead, so an owner or admin stands in, as in the Inbox
    return reader.role in ("owner", "admin")


def view(db, reader, project_id):
    where = (reader.workspace_id, project_id)
    lines = rows(db, "SELECT id, title, in_scope, moved_to, created_at FROM scope_lines WHERE workspace_id = ? AND project_id = ? ORDER BY created_at, rowid", *where)
    for line in lines:
        line["history"] = rows(db, "SELECT what, note, by_name, at FROM scope_history WHERE line_id = ? ORDER BY id", line["id"])
    dates = rows(db, "SELECT milestone_id, old_date, new_date, by_name, at FROM milestone_date_history "
                     "WHERE workspace_id = ? AND project_id = ? ORDER BY id DESC", *where)
    return {"scope": lines, "dates": [] if reader.role == "guest" else dates, "can_edit": can_edit(reader)}


def check(reader):
    if not can_edit(reader):
        raise Refused(403, "Only the project lead changes this")


def add(db, reader, project_id, body, by_name):
    check(reader)
    title, in_scope = str(body.get("title") or "").strip()[:200], body.get("in_scope")
    if not title or not isinstance(in_scope, bool):
        raise Refused(400, "Give the line a name")
    line_id = str(uuid.uuid4())
    done = db.execute("INSERT OR IGNORE INTO scope_lines (id, workspace_id, project_id, title, in_scope) VALUES (?, ?, ?, ?, ?)",
                      (line_id, reader.workspace_id, project_id, title, in_scope))
    if done.rowcount != 1:
        raise Refused(409, "This line is already in the scope list")
    db.execute("INSERT INTO scope_history (line_id, what, by_name) VALUES (?, ?, ?)", (line_id, "Added", by_name))
    audit(db, reader.workspace_id, reader.user_id, "scope.add", line_id)
    return line_id


def rename(db, reader, project_id, line_id, body, by_name):
    check(reader)
    title = str(body.get("title") or "").strip()[:200]
    if not title:
        raise Refused(400, "Give the line a name")
    found = rows(db, "SELECT title FROM scope_lines WHERE id = ? AND workspace_id = ? AND project_id = ?", line_id, reader.workspace_id, project_id)
    if not found:
        raise Refused(404, "Not found")
    db.execute("UPDATE scope_lines SET title = ? WHERE id = ?", (title, line_id))
    db.execute("INSERT INTO scope_history (line_id, what, note, by_name) VALUES (?, ?, ?, ?)", (line_id, "Renamed", found[0]["title"], by_name))
    audit(db, reader.workspace_id, reader.user_id, "scope.rename", line_id)


def delete(db, reader, project_id, line_id):
    check(reader)
    found = rows(db, "SELECT id FROM scope_lines WHERE id = ? AND workspace_id = ? AND project_id = ?", line_id, reader.workspace_id, project_id)
    if not found:
        raise Refused(404, "Not found")
    db.execute("DELETE FROM scope_history WHERE line_id = ?", (line_id,))
    db.execute("DELETE FROM scope_lines WHERE id = ?", (line_id,))
    audit(db, reader.workspace_id, reader.user_id, "scope.delete", line_id)


def move(db, reader, project_id, line_id, body, by_name):
    check(reader)
    note = str(body.get("note") or "").strip()[:300]
    if not note:
        raise Refused(400, "Say why it is moving")
    found = rows(db, "SELECT in_scope, title FROM scope_lines WHERE id = ? AND workspace_id = ? AND project_id = ?", line_id, reader.workspace_id, project_id)
    if not found:
        raise Refused(404, "Not found")
    into = not found[0]["in_scope"]
    moved_to = None if into else str(body.get("moved_to") or "").strip()[:60] or None
    db.execute("UPDATE scope_lines SET in_scope = ?, moved_to = ? WHERE id = ?", (into, moved_to, line_id))
    db.execute("INSERT INTO scope_history (line_id, what, note, by_name) VALUES (?, ?, ?, ?)",
               (line_id, "Moved into scope" if into else "Moved out of scope", note, by_name))
    audit(db, reader.workspace_id, reader.user_id, "scope.move", line_id)
    decisions.record_scope(db, reader, project_id, found[0]["title"], into, moved_to, note, by_name)


def set_date(db, reader, base, project_id, milestone_id, body, orbit, by_name):
    check(reader)
    try:
        new = date.fromisoformat(body.get("date")).isoformat()
    except (TypeError, ValueError):
        raise Refused(400, "Pick a date") from None
    found = next((m for m in orbit_list(orbit(f"{base}/projects/{project_id}/milestones")) if m["id"] == milestone_id), None)
    if not found:
        raise Refused(404, "Not found")
    orbit(f"{base}/projects/{project_id}/milestones/{milestone_id}", "PATCH", {"expected_version": found["version"], "target_at": f"{new}T12:00:00.000Z"})
    db.execute("INSERT INTO milestone_date_history (workspace_id, project_id, milestone_id, old_date, new_date, by_name) VALUES (?, ?, ?, ?, ?, ?)",
               (reader.workspace_id, project_id, milestone_id, (found.get("target_at") or "")[:10] or None, new, by_name))
    audit(db, reader.workspace_id, reader.user_id, "milestone.date", milestone_id)
