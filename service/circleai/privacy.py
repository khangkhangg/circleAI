"""Privacy and data: where data is, who did what, and taking it all out."""
import csv
import io
import json
import zipfile

from . import notes
from .notes import Refused, rows
from .work import audit

# what each audit action reads as; {} is the note it touched
WORDS = {
    "note.create": "Added the recording of {}", "note.names": "Names confirmed in {}", "note.this_is_me": "Named their own voice in {}",
    "note.type": "Changed the type of {}", "note.line": "Corrected a speaker in {}",
    "proposal.accept": "Accepted a proposal from {}", "proposal.applied": "A change from {} was applied by AI", "proposal.decline": "Declined a proposal from {}",
    "proposal.restore": "Restored a proposal from {}", "proposal.undo": "Undid a change from {}",
    "feature.mark": "Marked a task as a feature", "feature.unmark": "Removed a feature mark",
    "scope.add": "Added a scope line", "scope.move": "Moved a scope line", "milestone.date": "Changed a milestone date", "data.export": "Exported all data", "project.create": "Made a project",
}


def admin(reader):
    if reader.role not in ("owner", "admin"):
        raise Refused(403, "Only the owner and admins can read the audit log.")


def summary(db, reader):
    """What the page says beside the data table and the export button."""
    count = db.execute("SELECT COUNT(*) FROM notes WHERE workspace_id = ? AND type = 'one_to_one'", (reader.workspace_id,)).fetchone()[0]
    return {"private_notes": count}


def audit_log(db, reader, person=None, start=None, end=None):
    admin(reader)
    found = rows(db, "SELECT a.id, a.at, a.actor_id, a.action, n.title, n.type, n.created_by, n.second_person FROM audit_events a "
                     "LEFT JOIN proposals p ON p.id = a.target LEFT JOIN notes n ON n.id = COALESCE(p.note_id, a.target) "
                     "WHERE a.workspace_id = ? AND (? IS NULL OR a.actor_id = ?) AND date(a.at) >= COALESCE(?, '0000') AND date(a.at) <= COALESCE(?, '9999') "
                     "ORDER BY a.id DESC", reader.workspace_id, person, person, start, end)
    out = []
    for row in found:
        title = row["title"] or "a note"
        if row["type"] == "one_to_one" and reader.user_id not in (row["created_by"], row["second_person"]):
            title = "A private note"
        out.append({"at": row["at"], "actor_id": row["actor_id"], "ai": row["action"] == "proposal.applied",
                    "what": WORDS.get(row["action"], row["action"]).format(title)})
    return out


def export(db, files, reader, project_open):
    """One zip with every note this admin may read, except private 1:1 notes (D47)."""
    admin(reader)
    out = io.BytesIO()
    # shortcut: built in memory while the request waits, so a large workspace needs an export job
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as made:
        kept = [n for n in rows(db, "SELECT * FROM notes WHERE workspace_id = ? AND type != 'one_to_one'", reader.workspace_id)
                if notes.may_read(reader, n, project_open)]
        for note in kept:
            view = notes.view(db, reader, note)
            note.update(lines=view["lines"], voices=view["voices"],
                        proposals=rows(db, "SELECT * FROM proposals WHERE note_id = ?", note["id"]))
            if db.execute("SELECT 1 FROM recordings WHERE note_id = ?", (note["id"],)).fetchone():
                name, parts = notes.audio(db, files, note["id"])
                if parts:
                    made.writestr(f"audio/{note['id']}{name[name.rfind('.'):] if '.' in name else ''}", b"".join(part.read_bytes() for part in parts))
        made.writestr("notes.json", json.dumps(kept, indent=1, ensure_ascii=False))
        for table in ("scope_lines", "milestone_date_history"):
            made.writestr(f"{table}.json", json.dumps(rows(db, f"SELECT * FROM {table} WHERE workspace_id = ?", reader.workspace_id), indent=1, ensure_ascii=False))
        log = io.StringIO()
        writer = csv.writer(log)
        writer.writerow(["when", "who", "what"])
        # a private title must not leave in the log either
        outsider = type(reader)("", reader.workspace_id, reader.role)
        writer.writerows([row["at"], row["actor_id"], row["what"]] for row in audit_log(db, outsider))
        made.writestr("audit-log.csv", log.getvalue())
    audit(db, reader.workspace_id, reader.user_id, "data.export", None)
    return out.getvalue()
