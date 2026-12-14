"""Saved templates. A template is only headings and sub-task titles, so owners, dates and quotes cannot travel in it."""
import json
import uuid

from .activity import PRIVATE
from .notes import Refused, rows
from .objectives import is_admin, now
from .work import audit

KINDS, SCOPES = ("feature", "task", "doc", "note"), ("me", "project", "workspace")


def _leads(db, reader, project_id):
    return bool(db.execute("SELECT 1 FROM project_values WHERE workspace_id = ? AND project_id = ? AND lead_id = ?",
                           (reader.workspace_id, project_id, reader.user_id)).fetchone())


def _sees(reader, row, project_open):
    if row["scope"] == "me":
        return row["maker_id"] == reader.user_id
    return row["scope"] == "workspace" or project_open(row["project_id"])


def _may_edit(db, reader, row):
    if row["scope"] == "me":
        return row["maker_id"] == reader.user_id
    if row["kind"] == "note":  # an outline instructs the AI in later meetings
        return is_admin(reader) or row["scope"] == "project" and _leads(db, reader, row["project_id"])
    return is_admin(reader) or row["scope"] == "project" and row["maker_id"] == reader.user_id


def _lines(value):
    if not isinstance(value, list) or not all(isinstance(line, str) for line in value):
        raise Refused(400, "That cannot be saved")
    return [line.strip()[:200] for line in value if line.strip()][:100]


def _checked(db, reader, row, project_open, widened):
    """The last say on a new or changed template."""
    if not row["name"]:
        raise Refused(400, "Give the template a name")
    if row["kind"] not in KINDS or row["scope"] not in SCOPES:
        raise Refused(400, "That cannot be saved")
    if row["private"] and row["scope"] != "me":
        raise Refused(403, "This is from a private note, so the template stays with you")
    if row["scope"] == "project" and not (row["project_id"] and project_open(row["project_id"])):
        raise Refused(404, "Not found")
    if widened and row["scope"] == "workspace" and not (is_admin(reader) or _leads(db, reader, row["project_id"])):
        raise Refused(403, "Only owners, admins and the project lead share with the whole workspace")
    if row["kind"] == "note" and not _may_edit(db, reader, row):
        raise Refused(403, "Only owners, admins and the project lead set a meeting note outline")


def _staff(reader):
    if reader.role == "guest":
        raise Refused(403, "You cannot see templates.")


def listing(db, reader, project_open):
    _staff(reader)
    found = rows(db, "SELECT * FROM templates WHERE workspace_id = ? ORDER BY name", reader.workspace_id)
    return {"templates": [{**{k: row[k] for k in ("id", "kind", "name", "scope", "project_id", "maker_name", "changed_by", "changed_at")},
                           **json.loads(row["content"]), "private": bool(row["private"]), "can_edit": _may_edit(db, reader, row)}
                          for row in found if _sees(reader, row, project_open)]}


def _private_task(db, reader, task_id):
    return bool(db.execute(
        "SELECT 1 FROM changes c JOIN proposals p ON p.id = c.proposal_id JOIN notes n ON n.id = p.note_id "
        f"WHERE c.orbit_id = ? AND n.workspace_id = ? AND n.type IN ({', '.join('?' * len(PRIVATE))})",
        (task_id, reader.workspace_id, *PRIVATE)).fetchone())


def add(db, reader, body, project_open, name):
    _staff(reader)
    source = body.get("source_task_id")
    row = {"kind": body.get("kind"), "name": str(body.get("name") or "").strip()[:120], "scope": body.get("scope") or "me",
           "project_id": body.get("project_id"), "private": bool(source) and _private_task(db, reader, str(source))}
    content = {"headings": _lines(body.get("headings", [])), "tasks": _lines(body.get("tasks", []))}
    row["maker_id"] = reader.user_id
    _checked(db, reader, row, project_open, widened=True)
    made = str(uuid.uuid4())
    db.execute("INSERT INTO templates (id, workspace_id, kind, name, scope, project_id, content, private, maker_id, "
               "maker_name, changed_by, changed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
               (made, reader.workspace_id, row["kind"], row["name"], row["scope"], row["project_id"],
                json.dumps(content), row["private"], reader.user_id, name, name, now()))
    audit(db, reader.workspace_id, reader.user_id, "template.add", made)
    return {"id": made}


def _editable(db, reader, template_id, project_open):
    _staff(reader)
    found = rows(db, "SELECT * FROM templates WHERE id = ? AND workspace_id = ?", template_id, reader.workspace_id)
    if not found or not _sees(reader, found[0], project_open):
        raise Refused(404, "Not found")
    if not _may_edit(db, reader, found[0]):
        raise Refused(403, "You cannot change this template")
    return found[0]


def change(db, reader, template_id, body, project_open, name):
    old = _editable(db, reader, template_id, project_open)
    content = json.loads(old["content"])
    content = {key: _lines(body[key]) if key in body else content[key] for key in content}
    row = {**old, "name": str(body.get("name", old["name"])).strip()[:120], "scope": body.get("scope", old["scope"]),
           "project_id": body.get("project_id", old["project_id"])}
    widened = row["scope"] in SCOPES and SCOPES.index(row["scope"]) > SCOPES.index(old["scope"])
    _checked(db, reader, row, project_open, widened)
    db.execute("UPDATE templates SET name = ?, scope = ?, project_id = ?, content = ?, changed_by = ?, changed_at = ? WHERE id = ?",
               (row["name"], row["scope"], row["project_id"], json.dumps(content), name, now(), template_id))
    audit(db, reader.workspace_id, reader.user_id, "template.change", template_id)


def remove(db, reader, template_id, project_open):
    _editable(db, reader, template_id, project_open)
    db.execute("DELETE FROM templates WHERE id = ?", (template_id,))
    audit(db, reader.workspace_id, reader.user_id, "template.delete", template_id)
