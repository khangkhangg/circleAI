"""Teams: named groups of members that team objectives belong to. Owners and admins write them."""
import uuid

from .notes import Refused, rows
from .work import audit


def listing(db, reader):
    """Every team to a member; a guest sees only the teams they are in."""
    found = []
    for team in rows(db, "SELECT id, name FROM teams WHERE workspace_id = ? AND deleted_at IS NULL ORDER BY name", reader.workspace_id):
        ids = [r["user_id"] for r in rows(db, "SELECT user_id FROM team_members WHERE team_id = ? ORDER BY user_id", team["id"])]
        found.append({**team, "member_ids": ids})
    return [t for t in found if reader.role != "guest" or reader.user_id in t["member_ids"]]


def _check(reader, members, body, current=None):
    if reader.role not in ("owner", "admin"):
        raise Refused(403, "Only owners and admins change teams")
    name = str(body.get("name", current and current["name"]) or "").strip()[:80]
    if not name:
        raise Refused(400, "Give the team a name")
    ids = body.get("member_ids", current["member_ids"] if current else [])
    if not isinstance(ids, list) or not set(ids) <= set(members):
        raise Refused(400, "That cannot be saved")
    return name, sorted(set(ids))


def _members(db, team_id, ids):
    db.execute("DELETE FROM team_members WHERE team_id = ?", (team_id,))
    for user_id in ids:
        db.execute("INSERT INTO team_members VALUES (?, ?)", (team_id, user_id))


def add(db, reader, members, body):
    name, ids = _check(reader, members, body)
    made = str(uuid.uuid4())
    db.execute("INSERT INTO teams (id, workspace_id, name) VALUES (?, ?, ?)", (made, reader.workspace_id, name))
    _members(db, made, ids)
    audit(db, reader.workspace_id, reader.user_id, "team.add", made)
    return {"id": made}


def find(db, reader, team_id):
    found = [t for t in listing(db, reader) if t["id"] == team_id]
    if not found:
        raise Refused(404, "Not found")
    return found[0]


def change(db, reader, members, team_id, body):
    name, ids = _check(reader, members, body, find(db, reader, team_id))
    db.execute("UPDATE teams SET name = ? WHERE id = ?", (name, team_id))
    _members(db, team_id, ids)
    audit(db, reader.workspace_id, reader.user_id, "team.change", team_id)
    return {"id": team_id}


def remove(db, reader, team_id):
    _check(reader, {}, {"name": "x"})
    find(db, reader, team_id)
    if rows(db, "SELECT 1 FROM objectives WHERE team_id = ? AND deleted_at IS NULL", team_id):
        raise Refused(409, "Move this team's objectives first")
    db.execute("UPDATE teams SET deleted_at = datetime('now') WHERE id = ?", (team_id,))
    db.execute("UPDATE project_values SET team_id = NULL WHERE team_id = ?", (team_id,))
    audit(db, reader.workspace_id, reader.user_id, "team.delete", team_id)
    return {"id": team_id}
