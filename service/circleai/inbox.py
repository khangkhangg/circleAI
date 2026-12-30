"""Proposals made from a recording: who may decide, what reaches Orbit, undo and restore."""
import json
import re
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import urllib.error
import urllib.parse
import uuid
from datetime import date, datetime, timedelta, timezone

from . import extract, quotes
from .transcript import Segment
from .notes import item as note_item, orbit_list, Refused, may_name, may_read, rows
from .readers import Reader, can_read
from .work import audit

RESTORE_DAYS = 30
PAGE = 50
SELECT = ("SELECT p.*, f.seq, f.quote, l.speaker, l.start_s, n.workspace_id, n.project_id, n.title AS note_title, "
          "n.type, n.created_by, n.second_person, n.created_at AS met_at, n.held FROM proposals p "
          "JOIN proofs f ON f.proposal_id = p.id JOIN notes n ON n.id = p.note_id "
          "JOIN transcript_lines l ON l.note_id = p.note_id AND l.seq = f.seq ")
ENDED = "Undo ended when a person changed the {}."


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def ask(db, note_id, segments, extractor):
    """The model's reply and whether it is a sample. Called outside a transaction, as a model can take minutes."""
    off = db.execute("SELECT 1 FROM notes n JOIN project_rules p ON p.workspace_id = n.workspace_id "
                     "AND p.project_id = n.project_id WHERE n.id = ? AND p.ai = 'off'", (note_id,)).fetchone()
    # D124: AI off stops the language model
    return "{}" if off else extractor(segments), getattr(extractor, "sample", False)


def draft(db, note_id, segments, labels, said):
    """Items wait as drafts until names are confirmed (D15). Code drops quotes that nobody said."""
    note = rows(db, "SELECT * FROM notes WHERE id = ?", note_id)[0]
    reply, sample = said
    found, _ = extract.propose(segments, date.fromisoformat(note["met_on"] or note["created_at"][:10]), reply)
    db.execute("UPDATE notes SET drafted = 1, summary = ? WHERE id = ?", (json.loads(reply).get("summary"), note_id))
    # only a failed job runs again, so nothing here has been decided yet
    db.execute("DELETE FROM proposals WHERE note_id = ?", (note_id,))
    for item in found:
        proposal_id = str(uuid.uuid4())
        own = item.owner == item.speaker
        db.execute("INSERT INTO proposals (id, note_id, kind, title, owner, own, due, words, sample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                   (proposal_id, note_id, item.kind, (item.title or item.target)[:500],
                    None if own else labels.get(item.owner, item.owner), own,
                    item.due and item.due.isoformat(), item.due and item.date_words, sample))
        seq = segments.index(quotes.find_segment(item.quote, item.speaker, item.time, segments))
        db.execute("INSERT INTO proofs (proposal_id, seq, quote) VALUES (?, ?, ?)", (proposal_id, seq, item.quote))


def backfill(db, extractor):
    """Recordings made before proposals existed get theirs. None apply alone, because no person is signed in."""
    # shortcut: runs at start, move it into a job when a real model makes it slow
    for note in rows(db, "SELECT n.* FROM notes n JOIN jobs j ON j.note_id = n.id WHERE n.drafted = 0 AND j.state = 'done'"):
        stored = rows(db, "SELECT * FROM transcript_lines WHERE note_id = ? ORDER BY seq", note["id"])
        segments = [Segment(line["speaker"], line["start_s"], line["end_s"], line["text"]) for line in stored]
        labels = {line["speaker"]: line["speaker"] for line in stored}
        draft(db, note["id"], segments, labels, ask(db, note["id"], segments, extractor))
        if note["names_confirmed"] and not note["held"]:
            db.execute("UPDATE proposals SET state = 'proposed' WHERE note_id = ?", (note["id"],))


def of_note(db, reader, note_id, project_open):
    found = rows(db, SELECT + "WHERE p.note_id = ? AND p.state != 'undone' ORDER BY f.seq", note_id)
    return [item(db, reader, row, project_open) for row in found]


def comment(db, reader, proposal_id, author, body, project_open):
    _, seen = find(db, reader, proposal_id, project_open)
    if not seen["reads"]:
        raise Refused(403, "Only people who can read the note comment here")
    if not isinstance(body, str) or not body.strip():
        raise Refused(400, "Write a comment first")
    made = db.execute("INSERT INTO proposal_comments (proposal_id, author_id, author, body) VALUES (?, ?, ?, ?)",
                      (proposal_id, reader.user_id, author, body.strip()[:2000]))
    return rows(db, "SELECT id, author, body, created_at FROM proposal_comments WHERE id = ?", made.lastrowid)[0]


def voices(db, note_id):
    return {row["label"]: row for row in rows(db, "SELECT * FROM voices WHERE note_id = ?", note_id)}


def owner_of(row, named):
    """(name, user id) of the person a proposal lands on."""
    if row["owner_id"]:
        return row["owner"], row["owner_id"]
    label = row["speaker"] if row["own"] else row["owner"]
    voice = named.get(label) or next((v for v in named.values() if label and v["name"].casefold() == label.casefold()), None)
    return (voice["name"], voice["person_id"]) if voice else (label, None)


def item(db, reader, row, project_open):
    """One proposal as this reader may see it, with what they may do to it."""
    named = voices(db, row["note_id"])
    name, person = owner_of(row, named)
    note = {**row, "title": row["note_title"]}
    reads = may_read(reader, note, project_open)
    mine = person == reader.user_id and (not row["project_id"] or project_open(row["project_id"]))
    # shortcut: Orbit has no project lead, so the recorder or an admin stands in, until the service stores a lead
    lead = reads and (reader.user_id == row["created_by"] or reader.role in ("owner", "admin"))
    speaker = named.get(row["speaker"], {})
    found = {key: row[key] for key in ("id", "kind", "state", "title", "due", "words", "was", "open_tasks", "reason", "duplicate_of", "duplicate_key", "duplicate_title","decided_by")}
    found |= {"sample": bool(row["sample"]), "project_id": row["task_project_id"] or row["project_id"],
              "owner": {"name": name, "person_id": person}, "lead": lead, "mine": mine, "reads": reads,
              "can_decide": lead or (mine and row["kind"] == "task"), "private": None,
              "note": None, "quote": None, "decided_at": None, "created_at": None}
    if reads:
        answer = rows(db, "SELECT s.guest_name, r.kind FROM guest_replies r JOIN shares s ON s.id = r.share_id "
                            "WHERE r.item = ? AND r.kind != 'comment' ORDER BY r.id DESC LIMIT 1", row["id"])
        if answer:
            found["guest_answer"] = {"kind": answer[0]["kind"], "name": answer[0]["guest_name"]}
        found |= {"note": {"id": row["note_id"], "title": row["note_title"], "date": row["met_at"]},
                  "quote": {"text": row["quote"], "speaker": speaker.get("name", row["speaker"]),
                            "person_id": speaker.get("person_id"), "at": row["start_s"]},
                  "decided_at": row["decided_at"], "created_at": row["created_at"]}
    elif row["type"] != "meeting":  # D233: no title, quote, date or time
        found["private"] = "From a private 1:1" if row["type"] == "one_to_one" else "From a private voice memo"
    return found


def find(db, reader, proposal_id, project_open):
    found = rows(db, SELECT + "WHERE p.id = ? AND n.workspace_id = ? AND p.state != 'draft'",
                 proposal_id, reader.workspace_id)
    if found:
        seen = item(db, reader, found[0], project_open)
        if seen["can_decide"] or seen["reads"] or seen["mine"]:
            return found[0], seen
    raise Refused(404, "Not found")


def may_undo(reader, seen):
    return seen["can_decide"] or seen["decided_by"] == reader.user_id


def listing(db, reader, project_open, orbit, check_applied=False, cursor=None):
    if reader.role == "guest":
        raise Refused(403, "Guests have no inbox here yet")
    oldest = (datetime.now(timezone.utc) - timedelta(days=RESTORE_DAYS)).strftime("%Y-%m-%dT%H:%M:%SZ")
    lists = {"waiting": [], "applied": [], "declined": []}
    from . import quality  # here: quality reads decisions, which read this file
    lists["quality_notices"] = quality.notices(db, reader)
    lists["proposal_notices"] = [{"kind": "proposals_waiting", "note_id": n["note_id"], "title": n["title"], "count": n["count"], "at": n["created_at"]} for n in rows(
        db, "SELECT * FROM proposal_notices WHERE user_id = ? AND workspace_id = ? AND read_at IS NULL ORDER BY created_at DESC", reader.user_id, reader.workspace_id)]
    found = rows(db, SELECT + "WHERE n.workspace_id = ? AND p.state != 'draft' ORDER BY p.created_at DESC, f.seq", reader.workspace_id)
    ahead = {}
    if check_applied:
        # D190: the applied tab pages at 50, so a long history reads only the page's tasks
        applied_ids = [r["id"] for r in found if r["state"] in ("applied", "accepted")]
        first = int(cursor) if str(cursor or "").isdigit() else 0
        page = set(applied_ids[first:first + PAGE])
        lists["next_cursor"] = str(first + PAGE) if len(applied_ids) > first + PAGE else None
        found = [r for r in found if r["state"] not in ("applied", "accepted") or r["id"] in page]
        # one read per applied item is slow with many of them, so they are read 8 at a time
        ids = sorted({latest(db, row["id"])["orbit_id"] for row in found if row["state"] in ("applied", "accepted") and latest(db, row["id"])
                      and latest(db, row["id"])["target"] != "milestone"})
        with ThreadPoolExecutor(8) as pool:
            ahead = dict(zip(ids, pool.map(lambda orbit_id: _read_task(orbit, reader, orbit_id), ids)))
    for row in found:
        seen = item(db, reader, row, project_open)
        involved = may_undo(reader, seen) or seen["mine"]
        if row["state"] == "proposed" and seen["can_decide"]:
            lists["waiting"].append(seen)
        elif row["state"] in ("applied", "accepted") and involved:
            change = latest(db, row["id"])
            seen |= {"task_id": change["orbit_id"] if change["target"] != "milestone" else None,
                     "can_undo": may_undo(reader, seen), "undo_ended": None}
            if check_applied and change["target"] != "milestone" and (moved := moved_on(orbit, reader, change, ahead.get(change["orbit_id"]))):
                seen |= {"can_undo": False, "undo_ended": ENDED.format("task")}
                if moved == "gone":
                    seen |= {"task_id": None, "undo_ended": "Task deleted"}
            lists["applied"].append(seen)
        elif row["state"] in ("declined", "undone") and involved:
            if row["state"] == "undone" or row["decided_at"] >= oldest:
                lists["declined"].append(seen)
    lists["unnamed"] = [
        {"note_id": row["id"], "title": row["title"], "voices": row["voices"], "drafts": row["drafts"], "project_id": row["project_id"]}
        for row in rows(db, "SELECT n.*, COUNT(p.id) AS drafts, (SELECT COUNT(DISTINCT speaker) FROM transcript_lines t "
                        "WHERE t.note_id = n.id) AS voices FROM notes n JOIN proposals p ON p.note_id = n.id "
                        "WHERE n.workspace_id = ? AND n.names_confirmed = 0 AND p.state = 'draft' GROUP BY n.id",
                        reader.workspace_id)
        if may_name(reader, row) and may_read(reader, row, project_open)]
    return lists


def one(db, reader, proposal_id, project_open):
    row, seen = find(db, reader, proposal_id, project_open)
    lines = []
    if seen["reads"]:
        named = voices(db, row["note_id"])
        lines = [{"seq": line["seq"], "at": line["start_s"], "text": line["text"],
                  "speaker": named.get(line["speaker"], {}).get("name", line["speaker"]), "quoted": line["seq"] == row["seq"]}
                 for line in rows(db, "SELECT * FROM transcript_lines WHERE note_id = ? AND seq BETWEEN ? AND ? ORDER BY seq",
                                  row["note_id"], row["seq"] - 3, row["seq"] + 3)]
    comments = rows(db, "SELECT id, author, body, created_at, EXISTS(SELECT 1 FROM shares s WHERE s.id = author_id) AS guest FROM proposal_comments WHERE proposal_id = ? ORDER BY id",
                    proposal_id) if seen["reads"] else []
    # guest comments from before the flag carry the English suffix in the stored name
    comments = [{**c, "author": c["author"].removesuffix(" (guest)"), "guest": bool(c["guest"])} for c in comments]
    return {**seen, "lines": lines, "comments": comments}


def of_task(db, reader, task_id, project_open, orbit):
    """The proof on a task page. Orbit refuses first if this reader cannot open the task."""
    task = orbit(f"/api/v1/workspaces/{reader.workspace_id}/tasks/{task_id}")
    found = rows(db, SELECT + "JOIN changes c ON c.proposal_id = p.id WHERE c.orbit_id = ? AND n.workspace_id = ? "
                 "AND p.state IN ('applied', 'accepted') ORDER BY c.id DESC LIMIT 1", task_id, reader.workspace_id)
    if not found:
        return {"proposal": None}
    seen = item(db, reader, found[0], project_open)
    change = latest(db, seen["id"])
    ended = task["version"] != change["version"] or added_to(orbit, reader, found[0]["task_project_id"] or found[0]["project_id"], change)
    return {"proposal": {**seen, "can_undo": may_undo(reader, seen) and not ended,
                         "undo_ended": ENDED.format("task") if ended else None,
                         "version": change["version"]}}


def latest(db, proposal_id):
    return rows(db, "SELECT * FROM changes WHERE proposal_id = ? AND undone_at IS NULL ORDER BY id DESC", proposal_id)[0]


def _read_task(orbit, reader, orbit_id):
    """The task as Orbit has it, or an HTTP error code. Touches no database, so it may run in a thread."""
    try:
        return orbit(f"/api/v1/workspaces/{reader.workspace_id}/tasks/{orbit_id}")
    except urllib.error.HTTPError as error:
        error.close()
        return error.code


def moved_on(orbit, reader, change, read=None):
    task = _read_task(orbit, reader, change["orbit_id"]) if read is None else read
    if isinstance(task, int):
        return "gone" if task == 404 else True
    return task["version"] != change["version"]


def added_to(orbit, reader, project_id, change):
    """A sub-task added to a new task is an edit (D18), and deleting the task would delete it too."""
    # shortcut: a sub-task ticked under an older task whose date moved is not seen, until Orbit events are read
    return change["target"] == "created" and any(
        task.get("parent_task_id") == change["orbit_id"]
        for task in project_tasks(orbit, f"/api/v1/workspaces/{reader.workspace_id}", project_id))


def project_tasks(orbit, base, project_id):
    cursor = ""
    while cursor is not None:
        page = orbit(f"{base}/tasks?project_id={project_id}&limit=100{cursor}")
        yield from page["items"]
        cursor = page.get("next_cursor") and "&cursor=" + urllib.parse.quote(page["next_cursor"])


def day(value):
    return value and f"{value}T12:00:00.000Z"  # noon, so the date reads the same in nearby time zones


def first_status(orbit, base, project_id):
    statuses = orbit_list(orbit(f"{base}/projects/{project_id}/statuses"))
    unstarted = [s for s in statuses if s["category"] == "unstarted"]
    # the boards start a new task as "To do", which the base app lists after "Backlog"
    return next((s for s in unstarted if s.get("name", "").replace(" ", "").lower() == "todo"), (unstarted or statuses)[0])["id"]


def target_of(orbit, base, project_id, name):
    """The milestone, else the task, that a date change names."""
    for milestone in orbit_list(orbit(f"{base}/projects/{project_id}/milestones")):
        if milestone["name"].casefold() == name.casefold():
            return "milestone", milestone, milestone["target_at"]
    for task in project_tasks(orbit, base, project_id):
        if task["title"].casefold() == name.casefold():
            return "task", task, task["due_at"]
    raise Refused(409, "No task or milestone has this name")


def write(db, orbit, workspace_id, row, title, person, due):
    """Make the change in Orbit and remember what it was, so that it can be undone."""
    project_id = row["project_id"]
    if not project_id:
        raise Refused(409, "This note is in no project, so it cannot become a task")
    base = f"/api/v1/workspaces/{workspace_id}"
    old = None
    if row["kind"] == "task":
        body = {"project_id": project_id, "status_id": first_status(orbit, base, project_id), "title": title,
                "assignee_ids": [person] if person else []}
        if due:
            body["due_at"] = day(due)
        target, record = "created", orbit(f"{base}/tasks", "POST", body)
    else:
        target, found, old = target_of(orbit, base, project_id, title)
        path, field = ((f"{base}/projects/{project_id}/milestones/{found['id']}", "target_at")
                       if target == "milestone" else (f"{base}/tasks/{found['id']}", "due_at"))
        record = orbit(path, "PATCH", {"expected_version": found["version"], field: day(due)})
    db.execute("INSERT INTO changes (proposal_id, target, orbit_id, old_value, new_value, version) VALUES (?, ?, ?, ?, ?, ?)",
               (row["id"], target, record["id"], old, day(due), record["version"]))


def move(db, proposal_id, from_states, to, by, reason=None):
    """One winner when 2 people press at once."""
    marks = ", ".join("?" * len(from_states))
    done = db.execute(f"UPDATE proposals SET state = ?, decided_by = ?, decided_at = ?, reason = ? "
                      f"WHERE id = ? AND state IN ({marks})",
                      (to, by, None if to == "proposed" else now(), reason, proposal_id, *from_states))
    if done.rowcount != 1:
        raise Refused(409, "Someone else already decided this")


def _words(text):
    return set(re.sub(r"[^\w\s]", " ", (text or "").casefold()).split())


def _twin(orbit, reader, row):
    """The open task of the project that says the same as this task proposal, else None."""
    if row["kind"] != "task" or not row["project_id"]:
        return None
    mine = _words(row["title"])
    try:
        tasks = project_tasks(orbit, f"/api/v1/workspaces/{reader.workspace_id}", row["project_id"])
        for task in tasks:
            theirs = _words(task.get("title"))
            if mine and not task.get("done") and len(mine & theirs) / len(mine | theirs) >= 0.8:
                return task
    except (Refused, OSError):
        pass  # shortcut: Orbit away means no warning, the person still decides, so replace with a retry if it matters
    return None


def link(db, reader, proposal_id, project_open, orbit):
    """Put the quote on the open task it repeats, in place of a second task."""
    row, seen = find(db, reader, proposal_id, project_open)
    if not seen["can_decide"]:
        raise Refused(403, "Someone else decides this")
    if not row["duplicate_of"]:
        raise Refused(400, "There is no task to link to")
    move(db, proposal_id, ("proposed",), "declined", reader.user_id, f"Linked to {row['duplicate_key']}")
    try:
        text = " ".join(seen["quote"]["text"].split())
        orbit(f"/api/v1/workspaces/{reader.workspace_id}/tasks/{row['duplicate_of']}/comments", "POST",
              {"body": f"Mentioned in {row['note_title']}:\n\n> {text}"})
    except BaseException:
        db.execute("UPDATE proposals SET state = 'proposed', decided_by = NULL, decided_at = NULL WHERE id = ?",
                   (proposal_id,))
        raise
    audit(db, reader.workspace_id, reader.user_id, "proposal.link", proposal_id)


def activate(db, reader, note_id, orbit, project_open, only=None):
    """After names: drafts become proposals, and only a speaker's own new task is applied alone.

    `only` is the voice of "This is me", which applies that speaker's own items and leaves the rest as drafts (D23).
    """
    landed = Counter()  # proposals that reach each person, to tell them once
    for row in rows(db, SELECT + "WHERE p.note_id = ? AND p.state = 'draft'", note_id):
        if row["held"]:
            return
        name, person = owner_of(row, voices(db, note_id))
        own = row["kind"] == "task" and row["own"] and not row["owner_id"] and person and row["project_id"]
        if only is not None and not (own and row["speaker"] == only):
            continue
        twin = _twin(orbit, reader, row)
        if twin:
            db.execute("UPDATE proposals SET duplicate_of = ?, duplicate_key = ?, duplicate_title = ? WHERE id = ?",
                       (twin["id"], str(twin.get("key") or twin["id"]), twin["title"], row["id"]))
        if own and not twin:
            try:
                move(db, row["id"], ("draft",), "applied", None)
                write(db, orbit, reader.workspace_id, row, row["title"], person, row["due"])
                audit(db, reader.workspace_id, reader.user_id, "proposal.applied", row["id"])
                continue
            except (Refused, OSError):  # Orbit said no or is away, so a person decides
                db.execute("UPDATE proposals SET state = 'draft', decided_at = NULL WHERE id = ?", (row["id"],))
        if row["kind"] == "date_change" and row["project_id"]:
            try:
                _, found, was = target_of(orbit, f"/api/v1/workspaces/{reader.workspace_id}", row["project_id"], row["title"])
                still_open = found["task_count"] - found["completed_count"] if "task_count" in found else None
                db.execute("UPDATE proposals SET was = ?, open_tasks = ? WHERE id = ?",
                           (was and was[:10], still_open, row["id"]))
            except (Refused, OSError):
                pass  # accepting reports the missing name
        move(db, row["id"], ("draft",), "proposed", None)
        landed[None] += 1
        if person and person != reader.user_id:
            landed[person] += 1
    notify(db, reader, note_id, with_deciders(db, reader, note_id, orbit, landed))


def with_deciders(db, reader, note_id, orbit, landed):
    """The recorder and the owners and admins decide every proposal, so each hears the full count once."""
    total = landed.pop(None, 0)
    if not total:
        return landed
    note = rows(db, "SELECT * FROM notes WHERE id = ?", note_id)[0]
    deciders = {note["created_by"]} - {None}
    roles = {}
    try:
        found = orbit(f"/api/v1/workspaces/{reader.workspace_id}/members?limit=100")
        roles = {m["user_id"]: str(m.get("role")).lower() for m in found.get("items", [])}
        deciders |= {u for u, role in roles.items() if role in ("owner", "admin")}
    except (Refused, OSError):
        pass  # shortcut: the recorder alone is told when members cannot be read, replace with a stored role list
    told = Counter({**landed, **{person: total for person in deciders}})
    # a private 1:1 or memo is not told to people who cannot read it, its title would leave with the notice (D233)
    return Counter({p: n for p, n in told.items()
                    if can_read(Reader(p, reader.workspace_id, roles.get(p, "member")), note_item(note))})


def notify(db, reader, note_id, landed):
    """One notice per person: how many proposals from this recording wait for them. More that land later add to an unread one."""
    title = rows(db, "SELECT title FROM notes WHERE id = ?", note_id)[0]["title"]
    for person, count in landed.items():
        db.execute("INSERT INTO proposal_notices (user_id, note_id, workspace_id, title, count, created_at) VALUES (?, ?, ?, ?, ?, ?) "
                   "ON CONFLICT (user_id, note_id) DO UPDATE SET count = CASE WHEN read_at IS NULL THEN count + excluded.count ELSE excluded.count END, "
                   "created_at = excluded.created_at, read_at = NULL", (person, note_id, reader.workspace_id, title, count, now()))


def read_notices(db, reader):
    done = db.execute("UPDATE proposal_notices SET read_at = ? WHERE user_id = ? AND workspace_id = ? AND read_at IS NULL", (now(), reader.user_id, reader.workspace_id))
    from . import quality
    return {"read": done.rowcount + quality.read_notices(db, reader)}


def accept(db, reader, proposal_id, body, project_open, orbit):
    row, seen = find(db, reader, proposal_id, project_open)
    if not seen["can_decide"]:
        raise Refused(403, "Someone else decides this")
    owner = seen["owner"]
    title = str(body.get("title") or row["title"]).strip()[:500]
    due = body.get("due", row["due"]) or None
    person = body.get("person_id", owner["person_id"]) or None
    try:
        due and date.fromisoformat(due)
    except (TypeError, ValueError):
        raise Refused(400, "The date is not a date") from None
    if not title or not isinstance(person, (str, type(None))):
        raise Refused(400, "Give a title and one owner")
    if person != owner["person_id"] and person != reader.user_id and not seen["lead"]:
        raise Refused(403, "Only the project lead gives a task to someone else")
    if row["kind"] == "date_change" and not due:
        raise Refused(400, "A date change needs a date")
    if not row["project_id"] and row["kind"] == "task":
        picked = body.get("project_id")
        if not isinstance(picked, str) or not picked or not project_open(picked):
            raise Refused(400, "Pick a project for this task")
        # not the note's project: that would show a private note to the project (can_read)
        db.execute("UPDATE proposals SET task_project_id = ? WHERE id = ?", (picked, proposal_id))
        row = {**row, "project_id": picked}
    move(db, proposal_id, ("proposed",), "accepted", reader.user_id)
    try:
        write(db, orbit, reader.workspace_id, row, title, person, due)
    except BaseException:
        db.execute("UPDATE proposals SET state = 'proposed', decided_by = NULL, decided_at = NULL WHERE id = ?",
                   (proposal_id,))
        raise
    db.execute("UPDATE proposals SET title = ?, due = ? WHERE id = ?", (title, due, proposal_id))
    if person != owner["person_id"]:
        db.execute("UPDATE proposals SET owner = ?, owner_id = ?, own = 0 WHERE id = ?",
                   (str(body.get("owner_name") or "")[:100] if person else None, person, proposal_id))
    audit(db, reader.workspace_id, reader.user_id, "proposal.accept", proposal_id)
    copy_comments(db, orbit, reader.workspace_id, proposal_id)


def _quoted(comment):
    """An outsider's words as quoted plain text: the base app reads a comment body as Markdown."""
    def plain(line):
        line = re.sub(r"([\\`*_\[\]<>#|~!@&])", r"\\\1", line)
        return re.sub(r"^(\s*\d*)([-+=.)])", r"\1\\\2", line)

    return "\n".join([f"{plain(' '.join(_named(comment).split()))} wrote on the proposal:", "",
                      *(f"> {plain(line)}" for line in comment["body"].splitlines())])


def _named(comment):
    """The author as the base app reads it: plain English, so a guest keeps the suffix."""
    name = comment["author"].removesuffix(" (guest)")
    return f"{name} (guest)" if comment["guest"] else name


def copy_comments(db, orbit, workspace_id, proposal_id):
    """What was said on the proposal goes with the task. Only for a meeting: a private note's comments stay private."""
    said = rows(db, "SELECT c.author, c.body, ch.orbit_id, "
                    "EXISTS(SELECT 1 FROM shares s WHERE s.id = c.author_id) AS guest FROM proposal_comments c JOIN changes ch ON ch.proposal_id = c.proposal_id "
                    "JOIN proposals p ON p.id = c.proposal_id JOIN notes n ON n.id = p.note_id "
                    "WHERE c.proposal_id = ? AND ch.target IN ('created', 'task') AND n.type = 'meeting' AND n.project_id IS NOT NULL ORDER BY c.id", proposal_id)
    for comment in said:
        try:
            orbit(f"/api/v1/workspaces/{workspace_id}/tasks/{comment['orbit_id']}/comments", "POST", {"body": _quoted(comment) if comment["guest"] else
                   f"{_named(comment)} wrote on the proposal: {comment['body']}"})
        except OSError:
            return  # the task is made already, and the comment stays readable on the proposal


def set_date(db, reader, proposal_id, due, project_open):
    """The lead or the owner corrects the date of an item that is not a task yet, drafts included."""
    try:
        due = date.fromisoformat(due).isoformat() if due else None
    except (TypeError, ValueError):
        raise Refused(400, "Pick a date") from None
    found = rows(db, SELECT + "WHERE p.id = ? AND n.workspace_id = ? AND p.state IN ('draft', 'proposed')", proposal_id, reader.workspace_id)
    seen = found and item(db, reader, found[0], project_open)
    if not seen or not seen["reads"]:
        raise Refused(404, "Not found")
    if not seen["can_decide"]:
        raise Refused(403, "Someone else decides this")
    db.execute("UPDATE proposals SET due = ?, words = NULL WHERE id = ?", (due, proposal_id))
    audit(db, reader.workspace_id, reader.user_id, "proposal.date", proposal_id)


def decline(db, reader, proposal_id, reason, project_open):
    _, seen = find(db, reader, proposal_id, project_open)
    if not seen["can_decide"]:
        raise Refused(403, "Someone else decides this")
    move(db, proposal_id, ("proposed",), "declined", reader.user_id, str(reason or "")[:500] or None)
    audit(db, reader.workspace_id, reader.user_id, "proposal.decline", proposal_id)


def restore(db, reader, proposal_id, project_open):
    row, seen = find(db, reader, proposal_id, project_open)
    if not may_undo(reader, seen):
        raise Refused(403, "Someone else decides this")
    oldest = (datetime.now(timezone.utc) - timedelta(days=RESTORE_DAYS)).strftime("%Y-%m-%dT%H:%M:%SZ")
    if row["state"] == "declined" and row["decided_at"] < oldest:
        raise Refused(409, f"A declined item can be restored for {RESTORE_DAYS} days")
    move(db, proposal_id, ("declined", "undone"), "proposed", None)
    audit(db, reader.workspace_id, reader.user_id, "proposal.restore", proposal_id)


def undo(db, reader, proposal_id, project_open, orbit):
    row, seen = find(db, reader, proposal_id, project_open)
    if not may_undo(reader, seen):
        raise Refused(403, "Someone else decides this")
    if row["state"] not in ("applied", "accepted"):
        raise Refused(409, "There is nothing to undo")
    change = latest(db, proposal_id)
    base = f"/api/v1/workspaces/{reader.workspace_id}"
    path = (f"{base}/projects/{row['task_project_id'] or row['project_id']}/milestones/{change['orbit_id']}" if change["target"] == "milestone"
            else f"{base}/tasks/{change['orbit_id']}")
    if added_to(orbit, reader, row["task_project_id"] or row["project_id"], change):
        raise Refused(409, ENDED.format("task"))
    move(db, proposal_id, (row["state"],), "undone", reader.user_id)
    try:
        # Orbit refuses a version that is no longer current, so an edit made a moment ago is kept too
        if change["target"] == "created":
            orbit(f"{path}?expected_version={change['version']}", "DELETE")
        else:
            field = "target_at" if change["target"] == "milestone" else "due_at"
            orbit(path, "PATCH", {"expected_version": change["version"], field: change["old_value"]})
    except BaseException as error:
        db.execute("UPDATE proposals SET state = ?, decided_by = ?, decided_at = ? WHERE id = ?",
                   (row["state"], row["decided_by"], row["decided_at"], proposal_id))
        if isinstance(error, urllib.error.HTTPError) and error.code in (404, 409):
            error.close()
            raise Refused(409, ENDED.format("milestone" if change["target"] == "milestone" else "task")) from None
        raise
    db.execute("UPDATE changes SET undone_at = ? WHERE id = ?", (now(), change["id"]))
    audit(db, reader.workspace_id, reader.user_id, "proposal.undo", proposal_id)
