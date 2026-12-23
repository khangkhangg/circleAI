"""The project context page: what people read before they act on a project (D238)."""
import uuid

from . import decisions, home, providers, rich, settings
from .notes import Refused, rows
from .work import audit

SECTIONS = ("brief", "rules", "guardrails", "policies", "glossary")


def _rules(db, workspace_id, project_id):
    found = rows(db, "SELECT * FROM project_rules WHERE workspace_id = ? AND project_id = ?", workspace_id, project_id)
    line, remote = providers.line(db, workspace_id)
    chosen = found[0] if found else {"access": "workspace", "guests": None, "ai": "workspace",
                                     "audio_delete_days": settings.get(db, workspace_id)["audio_days"]}
    return {"access": chosen["access"], "guests": chosen["guests"], "ai": chosen["ai"],
            "audio_delete_days": chosen["audio_delete_days"], "remote": remote, "line": line}


def view(db, reader, project_id, project_open):
    decisions.staff(reader)
    if not project_open(project_id):
        raise Refused(404, "Not found")
    used = {}
    for row in decisions.visible(db, reader, project_id, project_open):
        used.setdefault(row["entry_id"], []).append({"id": row["id"], "title": row["title"], "by": row["by_name"],
                                                     "at": row["at"]})
    entries = rows(db, "SELECT id, section FROM context_entries WHERE workspace_id = ? AND project_id = ? "
                       "AND removed = 0 ORDER BY rowid", reader.workspace_id, project_id)
    for entry in entries:
        entry["versions"] = rows(db, "SELECT text, text_json, by_name, at FROM context_versions WHERE entry_id = ? "
                                     "ORDER BY id DESC", entry["id"])
        for version in entry["versions"]:
            version["text_json"] = rich.load(version["text_json"])
        entry["used_by"] = used.get(entry["id"], [])
    return {"entries": entries, "can_edit": home.can_edit(reader), "rules": _rules(db, reader.workspace_id, project_id)}


def _editable(db, reader, entry_id, project_open):
    home.check(reader)
    found = rows(db, "SELECT * FROM context_entries WHERE id = ? AND workspace_id = ? AND removed = 0",
                 entry_id, reader.workspace_id)
    if not found or not project_open(found[0]["project_id"]):
        raise Refused(404, "Not found")
    return found[0]


def ai_off(db, workspace_id, project_id):
    return bool(db.execute("SELECT 1 FROM project_rules WHERE workspace_id = ? AND project_id = ? AND ai = 'off'",
                           (workspace_id, project_id)).fetchone())


def _text(body):
    text = str(body.get("text") or "").strip()[:2000]
    if not text:
        raise Refused(400, "Write the entry")
    return text


def _version(db, reader, entry_id, text, by_name, action, text_json=None):
    db.execute("INSERT INTO context_versions (entry_id, text, by_name, text_json) VALUES (?, ?, ?, ?)",
               (entry_id, text, by_name, text_json))
    audit(db, reader.workspace_id, reader.user_id, action, entry_id)


def add(db, reader, project_id, body, by_name, project_open):
    home.check(reader)
    if not project_open(project_id):
        raise Refused(404, "Not found")
    text, section = _text(body), body.get("section")
    if section not in SECTIONS:
        raise Refused(400, "Pick a section")
    made = str(uuid.uuid4())
    db.execute("INSERT INTO context_entries (id, workspace_id, project_id, section) VALUES (?, ?, ?, ?)",
               (made, reader.workspace_id, project_id, section))
    _version(db, reader, made, text, by_name, "context.add", rich.blocks(body, "text_json"))
    return {"id": made}


def change(db, reader, entry_id, body, by_name, project_open):
    _editable(db, reader, entry_id, project_open)
    _version(db, reader, entry_id, _text(body), by_name, "context.change", rich.blocks(body, "text_json"))


def remove(db, reader, entry_id, project_open):
    _editable(db, reader, entry_id, project_open)
    db.execute("UPDATE context_entries SET removed = 1 WHERE id = ?", (entry_id,))
    audit(db, reader.workspace_id, reader.user_id, "context.remove", entry_id)
