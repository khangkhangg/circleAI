"""Privacy and data: where data is, who did what, and taking it all out."""
import csv
import io
import json
import zipfile

from . import mail, notes, providers, settings, shares
from .notes import Refused, csv_safe, rows
from .readers import STAFF
from .work import audit

# what each audit action reads as; {} is the note it touched
WORDS = {
    "settings.ai": "Changed the AI models", "settings.mail": "Changed the email settings", "settings.voice": "Changed the voice to text settings",
    "settings.workspace": "Changed the workspace settings",
    "note.create": "Added the recording of {}", "note.delete": "Deleted {}", "note.names": "Names confirmed in {}", "note.this_is_me": "Named their own voice in {}",
    "note.type": "Changed the type of {}", "note.visibility": "Changed who can see {}", "note.line": "Corrected a speaker in {}",
    "proposal.accept": "Accepted a proposal from {}", "proposal.applied": "A change from {} was applied by AI", "proposal.decline": "Declined a proposal from {}",
    "proposal.restore": "Restored a proposal from {}",
    "proposal.link": "Linked a proposal from {} to an existing task", "proposal.undo": "Undid a change from {}",
    "feature.mark": "Marked a task as a feature", "feature.unmark": "Removed a feature mark",
    "scope.add": "Added a scope line", "scope.move": "Moved a scope line", "scope.rename": "Renamed a scope line", "scope.delete": "Deleted a scope line", "milestone.date": "Changed a milestone date", "data.export": "Exported all data", "project.create": "Made a project",
    "decision.add": "Added a decision", "decision.change": "Changed a decision", "decision.remove": "Removed a decision", "share.add": "Shared a page with a guest",
    "share.revoke": "Turned off a guest link", "share.email": "Emailed a guest link", "context.add": "Added a context entry",
    "context.change": "Changed a context entry", "context.remove": "Removed a context entry",
    "proposal.date": "Set the date of a proposal from {}", "insight.hide": "Hid an insight",
    "objective.add": "Added an objective", "objective.change": "Changed an objective", "objective.delete": "Deleted an objective",
    "objective.move": "Moved an objective", "period.close": "Closed a period", "period.reopen": "Reopened a period",
    "key_result.add": "Added a key result", "key_result.change": "Changed a key result", "key_result.delete": "Deleted a key result", "key_result.restore": "Restored a key result",
    "key_result.moves": "Linked work to a key result",
    "team.add": "Added a team",
    "team.change": "Changed a team",
    "team.delete": "Deleted a team",
    "objective.restore": "Restored an objective",
    "key_result.move": "Moved a key result", "key_result.check_in": "Set the value of a key result",
    "key_result.undo": "Undid a key result value", "project.rank": "Changed the rank of a project",
    "project.value": "Changed the value of a project", "project.serves": "Changed what a project serves", "project.archive": "Archived a project", "project.team": "Moved a project to a team", "project.unarchive": "Brought back an archived project", "project.complete": "Completed a project", "project.reopen": "Reopened a completed project",
    "intake.add": "Made an intake form", "intake.change": "Changed an intake form",
    "intake.close": "Closed an intake form", "intake.reopen": "Opened an intake form again",
    "intake.submit": "Sent an intake ticket", "intake.accept": "Accepted an intake ticket as a task",
    "intake.reject": "Rejected an intake ticket", "intake.delete": "Deleted an intake form",
    "intake.duplicate": "Marked an intake ticket as a duplicate",
    "project.preset_undo": "Undid the setup of a new project", "template.add": "Added a template",
    "template.change": "Changed a template", "template.delete": "Deleted a template",
    "ask.answer": "Asked a question", "ask.research": "Asked for research", "ask.suggest": "Asked for suggested work",
    "ask.draft": "Asked for a draft", "ask.retry": "Asked for an answer again", "ask.save": "Saved an answer as a doc",
    "ask.send": "Sent an answer to a person", "ask.put": "Put a draft in a doc", "ask.accept": "Accepted a suggested task",
    "access.ask": "Asked for access to a project",
}


def admin(reader):
    if reader.role not in ("owner", "admin"):
        raise Refused(403, "Only the owner and admins can read the audit log.")


def summary(db, reader):
    """What the page says beside the data table and the export button."""
    if reader.role not in ("owner", "admin", "member", "guest"):
        raise Refused(403, "You cannot see this page.")
    line, remote = providers.line(db, reader.workspace_id)
    if reader.role == "guest":
        return {"line": line, "remote": remote}
    # a member counts the 1:1s they are in, a bigger number would show others exist
    count = db.execute("SELECT COUNT(*) FROM notes WHERE workspace_id = ? AND type = 'one_to_one' "
                       "AND ? IN (created_by, second_person)",
                       (reader.workspace_id, reader.user_id)).fetchone()[0]
    chosen = settings.get(db, reader.workspace_id)
    counts = {}
    if reader.role in ("owner", "admin"):  # D171: counts by kind for each month, never the words
        counts = {"questions": _question_counts(db, reader.workspace_id),
                  "memory_projects": db.execute("SELECT COUNT(DISTINCT project_id) FROM memory_passages "
                                                "WHERE workspace_id = ?", (reader.workspace_id,)).fetchone()[0]}
    return {**counts, "private_notes": count, "line": line, "remote": remote, "licence": chosen["licence"],
            "export_by": chosen["export_by"], "mail": bool(mail.account(db, reader.workspace_id)),
            "outside": [part for part in providers.PARTS if providers.public(chosen.get(part))["remote"]],
            **{part: providers.public(chosen.get(part))["name"] for part in providers.PARTS}}


def ask_access(db, reader, project_id, name, orbit, later):
    """D232 "Ask for access": 1 email to owners and admins, with the asker's name and a link."""
    if reader.role not in STAFF:
        raise Refused(403, "Guests cannot ask for access")
    using, url = mail.account(db, reader.workspace_id), mail.app_url(db, reader.workspace_id)
    if not using or not url:
        return {"sent": False}
    found = shares.exists(reader.workspace_id, project_id) if len(project_id) <= 64 else False
    if found is None:  # without the base app's database a project cannot be checked, so nothing is sent
        return {"sent": False}
    # the same answer for a missing project, so that the button does not tell which ids exist
    if not found:
        return {"sent": True}
    # checked and written in 1 statement, so that parallel presses send 1 email
    recent = ("SELECT {} FROM audit_events WHERE workspace_id = ?1 AND actor_id = ?2 AND action = 'access.ask' "
              "AND at >= datetime('now', '-1 day')")
    if not db.execute("INSERT INTO audit_events (workspace_id, actor_id, action, target) "
                      f"SELECT ?1, ?2, 'access.ask', ?3 WHERE ({recent.format('COUNT(*)')}) < 5 "
                      f"AND NOT EXISTS ({recent.format('1')} AND target = ?3)",
                      (reader.workspace_id, reader.user_id, project_id)).rowcount:
        return {"sent": True}
    name = " ".join("".join(c for c in name.replace("://", " ") if c.isprintable() or c.isspace()).split())[:80] or "Someone"
    admins = [m["email"] for m in mail.members(orbit, reader.workspace_id)
              if m["role"].lower() in ("owner", "admin") and m.get("email")]
    text = f"{name} asked for access to a project.\n\n{url}/projects/{project_id}\n"

    def job():
        for address in admins:
            try:
                mail.send(using, address, "Someone asked for access", text)
            except Refused as error:
                print(f"No email sent: {error.message}")

    later(job)
    return {"sent": True}


def audit_log(db, reader, project_open, person=None, start=None, end=None):
    admin(reader)
    found = rows(db, "SELECT a.id, a.at, a.actor_id, a.action, n.title, n.type, n.created_by, n.second_person, n.workspace_id, n.project_id FROM audit_events a "
                     "LEFT JOIN proposals p ON p.id = a.target LEFT JOIN notes n ON n.id = COALESCE(p.note_id, a.target) "
                     "WHERE a.workspace_id = ? AND (? IS NULL OR a.actor_id = ?) AND date(a.at) >= COALESCE(?, '0000') AND date(a.at) <= COALESCE(?, '9999') "
                     "ORDER BY a.id DESC", reader.workspace_id, person, person, start, end)
    out = []
    for row in found:
        title = row["title"] or "a note"
        if row["type"] and not notes.may_read(reader, row, project_open):
            title = "A private note"
        out.append({"at": row["at"], "actor_id": row["actor_id"], "ai": row["action"] == "proposal.applied",
                    "what": WORDS.get(row["action"], row["action"]).format(title)})
    return out


def _question_counts(db, workspace_id):
    return rows(db, "SELECT substr(at, 1, 7) AS month, substr(action, 5) AS kind, COUNT(*) AS n "
                                        "FROM audit_events WHERE workspace_id = ? AND action IN "
                                        "('ask.answer', 'ask.research', 'ask.suggest', 'ask.draft') "
                                        "GROUP BY 1, 2 ORDER BY 1 DESC, 2", workspace_id)


def _month_counts_csv(db, workspace_id):
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(["month", "kind", "n"])
    writer.writerows([r["month"], csv_safe(r["kind"]), r["n"]] for r in _question_counts(db, workspace_id))
    return out.getvalue()


def export(db, files, reader, project_open):
    """One zip with every note this admin may read, except private 1:1 notes (D47)."""
    admin(reader)
    allowed = settings.get(db, reader.workspace_id)["export_by"]
    if allowed == "nobody" or (allowed == "owner" and reader.role != "owner"):
        raise Refused(403, "Export is switched off." if allowed == "nobody" else "Only the owner can export.")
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
                    dot = name[name.rfind("."):] if "." in name else ""
                    dot = dot if dot[1:].isalnum() else ""  # the file name is the uploader's, so only a plain suffix goes in the zip path
                    made.writestr(f"audio/{note['id']}{dot}", b"".join(part.read_bytes() for part in parts))
        made.writestr("notes.json", json.dumps(kept, indent=1, ensure_ascii=False))
        for table in ("scope_lines", "milestone_date_history"):
            made.writestr(f"{table}.json", json.dumps([r for r in rows(db, f"SELECT * FROM {table} WHERE workspace_id = ?", reader.workspace_id) if project_open(r["project_id"])], indent=1, ensure_ascii=False))
        # a decision from a note left out of the export stays out with it
        ids = {note["id"] for note in kept} | {None}
        made.writestr("decisions.json", json.dumps(
            [d for d in rows(db, "SELECT * FROM decisions WHERE workspace_id = ?", reader.workspace_id)
             if d["note_id"] in ids and project_open(d["project_id"])], indent=1, ensure_ascii=False))
        made.writestr("context.json", json.dumps([c for c in rows(
            db, "SELECT e.project_id, e.section, e.removed, v.* FROM context_versions v JOIN context_entries e "
                "ON e.id = v.entry_id WHERE e.workspace_id = ?", reader.workspace_id)
            if project_open(c["project_id"])], indent=1, ensure_ascii=False))
        # guests' own words are the workspace's data too, for the projects this admin can open
        found = rows(db, "SELECT r.share_id, s.project_id, s.guest_name, r.item, r.kind, r.text, r.at "
                     "FROM guest_replies r JOIN shares s ON s.id = r.share_id WHERE s.workspace_id = ? ORDER BY r.id",
                 reader.workspace_id)
        made.writestr("guest-replies.json", json.dumps([r for r in found if project_open(r["project_id"])], indent=2, ensure_ascii=False))
        # D171: counts by kind for each month, never the words
        made.writestr("question-counts.csv", _month_counts_csv(db, reader.workspace_id))
        log = io.StringIO()
        writer = csv.writer(log)
        writer.writerow(["when", "who", "what"])
        # a private title must not leave in the log either
        outsider = type(reader)("", reader.workspace_id, reader.role)
        writer.writerows([csv_safe(row["at"]), csv_safe(row["actor_id"]), csv_safe(row["what"])] for row in audit_log(db, outsider, project_open))
        made.writestr("audit-log.csv", log.getvalue())
    audit(db, reader.workspace_id, reader.user_id, "data.export", None)
    return out.getvalue()
