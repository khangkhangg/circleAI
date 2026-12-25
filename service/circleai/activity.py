"""One project's activity, from what the service saw: recordings, AI changes, comments and scope."""
import itertools
import traceback
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

from . import decisions, switches
from .notes import orbit_list, Refused, may_read, rows

PRIVATE = {"one_to_one": "a private 1:1", "voice_memo": "a private voice memo"}


def utc(at):
    return at and at.replace(" ", "T").rstrip("Z") + "Z"


def event(at, text, link=None, actor_id=None, by=None, ai=False, details=(), private=None, decision=False, guest=False):
    return {"at": utc(at), "text": text, "link": link, "actor_id": actor_id, "by": by, "ai": ai,
            "details": list(details), "private": private, "decision": decision, "guest": guest}


def counted(count, word):
    return f"{count} {word}{'' if count == 1 else 's'}"


def private_tasks(db, reader, project_id, project_open):
    """D233: tasks from a private note say so to whoever cannot read the note, and nothing else."""
    made = rows(db, "SELECT c.orbit_id, n.* FROM changes c JOIN proposals p ON p.id = c.proposal_id "
                    "JOIN notes n ON n.id = p.note_id WHERE n.workspace_id = ? AND n.project_id = ? "
                    "AND c.target = 'created' AND c.undone_at IS NULL", reader.workspace_id, project_id)
    return {row["orbit_id"]: f"From {PRIVATE[row['type']]}" for row in made
            if row["type"] in PRIVATE and not may_read(reader, row, project_open)}


RECENT_TASKS = 30


def base_events(reader, project_id, orbit):
    """Status changes and doc edits, read from the base app with the reader's own sign-in."""
    base = f"/api/v1/workspaces/{reader.workspace_id}"
    statuses = {s["id"]: s["name"][:1] + s["name"][1:].lower() for s in orbit_list(orbit(f"{base}/projects/{project_id}/statuses"))}
    tasks, cursor = [], ""
    while cursor is not None:
        page = orbit(f"{base}/tasks?project_id={project_id}&limit=100{cursor}")
        tasks += page["items"]
        cursor = page.get("next_cursor") and "&cursor=" + urllib.parse.quote(page["next_cursor"])
    # shortcut: 1 call for each of the last changed tasks, use a project activity API when the base app has one
    recent = sorted(tasks, key=lambda t: t.get("updated_at", ""), reverse=True)[:RECENT_TASKS]
    with ThreadPoolExecutor(6) as pool:
        histories = list(pool.map(lambda t: orbit_list(orbit(f"{base}/tasks/{t['id']}/activity?limit=100")), recent))
    events = []
    for task, history in zip(recent, histories):
        for entry in history:
            change = ((entry.get("metadata") or {}).get("changes") or {}).get("status")
            if entry.get("action") == "task.updated" and change:
                events.append(event(entry["occurred_at"], f'moved "{task["title"]}" to {statuses.get(change.get("to"), "another status")}',
                                    f"/tasks/{task['id']}", entry.get("actor_id")))
    spaces = {s["id"] for s in orbit_list(orbit(f"{base}/teamspaces")) if s.get("project_id") == project_id}
    if spaces:
        docs = sorted((p for p in orbit_list(orbit(f"{base}/pages")) if p.get("teamspace_id") in spaces and not p.get("private")),
                      key=lambda p: p["updated_at"], reverse=True)
        with ThreadPoolExecutor(6) as pool:  # only one page names its last editor, the list does not
            editors = list(pool.map(lambda p: orbit(f"{base}/pages/{p['id']}").get("updated_by_user"), docs[:RECENT_TASKS]))
        for page, editor in itertools.zip_longest(docs, editors):
            title, editor = f'"{page["title"] or "Untitled"}"', editor or {}
            events.append(event(page["updated_at"], f"edited the doc {title}" if editor else f"The doc {title} was edited",
                                f"/docs/{page['id']}", editor.get("id"), (editor.get("display_name") or editor.get("name"))))
    return events


def feed(db, reader, project_id, project_open, orbit=None):
    if reader.role == "guest":
        raise Refused(403, "Guests have no activity page")
    if not project_open(project_id):
        raise Refused(404, "Not found")
    where = (reader.workspace_id, project_id)
    events = []
    for note in rows(db, "SELECT * FROM notes WHERE workspace_id = ? AND project_id = ?", *where):
        reads = may_read(reader, note, project_open)
        decided = rows(db, "SELECT p.id, p.title, p.state, a.actor_id, MIN(a.at) AS at, "
                           "CASE WHEN c.target != 'milestone' THEN c.orbit_id END AS task_id, c.target "
                           "FROM proposals p JOIN changes c ON c.proposal_id = p.id AND c.undone_at IS NULL "
                           "JOIN audit_events a ON a.target = p.id AND a.action IN ('proposal.applied', 'proposal.accept') "
                           "WHERE p.note_id = ? AND p.state IN ('applied', 'accepted') GROUP BY p.id ORDER BY p.rowid", note["id"])
        added = [row for row in decided if row["state"] == "applied" and row["target"] == "created"]
        if not reads:
            # D233: an outsider gets the tasks, with no note title, date or time
            if note["type"] in PRIVATE:
                private = f"From {PRIVATE[note['type']]}"
                for who, done, state in (("AI added ", "", "applied"), ("", " accepted", "accepted")):
                    made = [row for row in decided if row["state"] == state and row["target"] == "created"]
                    if made:
                        events.append(event(None, f"{who}{counted(len(made), 'task')}{done} from {PRIVATE[note['type']]}",
                                            ai=state == "applied", details=[row["title"] for row in made], private=private))
            continue
        title, note_id = note["title"], note["id"]
        page = f"/notes/{note_id}"
        done = rows(db, "SELECT action, actor_id, at FROM audit_events WHERE target = ? "
                        "AND action IN ('note.create', 'note.names') ORDER BY id", note_id)
        said = {row["action"]: row for row in done}
        if made := said.get("note.create"):
            events.append(event(made["at"], f"recorded {title}", page, made["actor_id"]))
        if named := said.get("note.names"):
            voices = db.execute("SELECT COUNT(*) FROM voices WHERE note_id = ?", (note_id,)).fetchone()[0]
            events.append(event(named["at"], f"confirmed {counted(voices, 'name')}", page, named["actor_id"]))
        if added:
            events.append(event(added[0]["at"], f"AI added {counted(len(added), 'task')} from {title}", page,
                                ai=True, details=[row["title"] for row in added]))
        for row in decided:
            if row["state"] == "accepted":
                events.append(event(row["at"], f'accepted "{row["title"]}" from {title}',
                                    f"/tasks/{row['task_id']}" if row["task_id"] else page, row["actor_id"]))
        waiting = db.execute("SELECT COUNT(*) FROM proposals WHERE note_id = ? AND state = 'proposed'",
                             (note_id,)).fetchone()[0]
        if waiting and (named := said.get("note.names") or said.get("note.create")):
            events.append(event(named["at"], f"AI proposed {counted(waiting, 'change')} from {title}. {waiting} {'is' if waiting == 1 else 'are'} waiting",
                                page, ai=True))
        links = {row["id"]: f"/tasks/{row['task_id']}" for row in decided if row["task_id"]}
        for comment in rows(db, "SELECT c.author_id, c.author, EXISTS(SELECT 1 FROM shares s WHERE s.id = c.author_id) AS guest, c.body, c.created_at, p.title, p.id, r.kind AS answer, r.text AS reason "
                            "FROM proposal_comments c LEFT JOIN guest_replies r ON r.share_id = c.author_id AND r.item = c.proposal_id "
                            "AND r.kind != 'comment' AND c.body LIKE CASE r.kind WHEN 'accept' THEN 'Accepted' ELSE 'Declined%' END "
                                "JOIN proposals p ON p.id = c.proposal_id WHERE p.note_id = ?", note_id):
            verb = {"accept": "accepted", "decline": "declined"}.get(comment["answer"], "commented on")
            body = comment["reason"] if comment["answer"] else comment["body"]
            events.append(event(comment["created_at"], f'{verb} "{comment["title"]}"', links.get(comment["id"], f"/inbox/{comment['id']}"),
                                comment["author_id"], comment["author"].removesuffix(" (guest)"), details=[body] if body else [], guest=bool(comment["guest"])))
    for row in rows(db, "SELECT h.what, h.by_name, h.at, l.title FROM scope_history h "
                        "JOIN scope_lines l ON l.id = h.line_id WHERE l.workspace_id = ? AND l.project_id = ?", *where):
        events.append(event(row["at"], f"changed scope: {row['title']}, {row['what'].lower()}", by=row["by_name"]))
    if "decisions" not in switches.off(db, reader.workspace_id):
        for row in decisions.visible(db, reader, project_id, project_open):
            events.append(event(row["at"], f'added the decision "{row["title"]}"', f"/projects/{project_id}/decisions",
                                by=row["by_name"], decision=True))
    if orbit:
        try:
            events += base_events(reader, project_id, orbit)
        except (OSError, KeyError):  # the rest of the feed still shows when the base app fails
            traceback.print_exc()
    # private lines sort last, so their place gives no hint of the time
    return {"events": sorted(events, key=lambda item: item["at"] or "", reverse=True)}
