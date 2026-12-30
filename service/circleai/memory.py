"""Project memory (U16): what 1 reader may read of 1 project, gathered when asked, and searched."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import math
import re
import time
import urllib.parse

from . import decisions, inbox, providers, settings, switches
from .context import ai_off
from .notes import NO_SPEECH, orbit_list, Refused, fold, may_read, rows
from .work import features

KINDS = ("Meeting notes", "Interviews", "1:1 notes", "Voice memos", "Docs", "Features", "Tasks", "Decisions", "Context", "Scope",
         "Milestones", "Open proposals")
NOTE_KINDS = {"meeting": "Meeting notes", "one_to_one": "1:1 notes", "voice_memo": "Voice memos"}
PRIVATE = {"one_to_one": "a private 1:1", "voice_memo": "a private voice memo"}
STOP = set("a an and are as at be but by did do does for from has have how i in is it of on or our say said that the "
           "their there they this to was we what when who why will with you".split())
NEAR = 0.35  # shortcut: the likeness that counts as a match was not measured, tune it with real questions
TOP = 12


def check(reader, project_id, project_open):
    if reader.role == "guest":
        raise Refused(403, "You cannot see this project's memory.")
    if not project_open(project_id):
        raise Refused(404, "Not found")


def _inline(parts):
    return "".join(part.get("text") or "".join(inner.get("text", "") for inner in part.get("content") or [])
                   for part in parts)


def block_texts(blocks):
    """The text of each block of a doc, with 1 line for each table row."""
    for block in blocks or []:
        content = block.get("content")
        if isinstance(content, list):
            yield _inline(content)
        elif isinstance(content, dict):
            for row in content.get("rows") or []:
                yield " | ".join(_inline(cell.get("content") or [] if isinstance(cell, dict) else cell)
                                 for cell in row.get("cells") or [])
        yield from block_texts(block.get("children"))


def _fetch_comments(orbit, base, task_id):
    """The comment texts from the base app, or None when it cannot be read. Touches no database, so it may run in a thread."""
    texts, cursor = [], ""
    try:
        while cursor is not None:
            page = orbit(f"{base}/tasks/{task_id}/comments?limit=100{cursor}")
            texts += [item.get("body") or "" for item in page["items"]]
            cursor = page.get("next_cursor") and "&cursor=" + urllib.parse.quote(page["next_cursor"])
    except OSError:
        return None
    return texts


def _stored_comments(db, workspace_id, task_id):
    stored = db.execute("SELECT read_at, texts FROM comment_reads WHERE workspace_id = ? AND task_id = ?",
                        (workspace_id, task_id)).fetchone()
    # shortcut: a comment changes no task date, so an edit shows after 60 s, use a base app event when there is one
    fresh = stored and time.time() - stored[0] < 60
    return stored, fresh


def comments(db, workspace_id, task_id, orbit, base, fetched=None):
    """A task's comment texts. Whoever may open the project may read them. `fetched` is a read made ahead of time."""
    stored, fresh = _stored_comments(db, workspace_id, task_id)
    if fresh:
        return json.loads(stored[1])
    texts = fetched if fetched is not None else _fetch_comments(orbit, base, task_id)
    if texts is None:
        return json.loads(stored[1]) if stored else []
    db.execute("INSERT OR REPLACE INTO comment_reads VALUES (?, ?, ?, ?)",
               (workspace_id, task_id, time.time(), json.dumps(texts)))
    return texts


def _fetch_page(orbit, base, page_id):
    """The block texts of a doc, or None when the base app cannot be read. Touches no database, so it may run in a thread."""
    try:
        return [text for text in block_texts(orbit(f"{base}/pages/{page_id}").get("content")) if text.strip()]
    except OSError:
        return None


def keep(db, workspace_id, project_id, source_id, version, texts):
    """Store a source's passages. Unchanged ones keep their embedding."""
    stored = db.execute("SELECT version FROM memory_passages WHERE workspace_id = ? AND source_id = ? LIMIT 1",
                        (workspace_id, source_id)).fetchone()
    if stored and stored[0] == version:
        return
    db.execute("DELETE FROM memory_passages WHERE workspace_id = ? AND source_id = ?", (workspace_id, source_id))
    db.executemany("INSERT INTO memory_passages (workspace_id, project_id, source_id, seq, version, text) VALUES (?, ?, ?, ?, ?, ?)",
                   [(workspace_id, project_id, source_id, seq, version, text) for seq, text in enumerate(texts)])


def collect(db, reader, project_id, orbit, base, project_open):
    """Every source this reader may read now (D147), from this project only (D77).

    shortcut: a task or doc deleted in the base app leaves its stored rows, which no search reads. Sweep them when
    the base app tells the service about deletions.
    """
    check(reader, project_id, project_open)
    where = (reader.workspace_id, project_id)
    sources, waiting, unreadable = [], [], []

    def add(source_id, kind, title, link, at, lines, **more):
        lines = [line for line in ({"text": line} if isinstance(line, str) else line for line in lines) if line["text"].strip()]
        keep(db, *where, source_id, hashlib.sha1("\n".join(line["text"] for line in lines).encode()).hexdigest(),
             [line["text"] for line in lines])
        if lines:  # a source with no text left is gone
            sources.append({"id": source_id, "kind": kind, "title": title, "link": link, "at": at or "",
                            "passages": [{**line, "seq": seq} for seq, line in enumerate(lines)], **more})

    private = {}
    for note in rows(db, "SELECT n.*, j.state AS job FROM notes n JOIN jobs j ON j.note_id = n.id WHERE n.workspace_id = ? "
                         "AND n.project_id = ? AND (j.state = 'done' OR j.error = '" + NO_SPEECH + "') ORDER BY n.created_at DESC", *where):
        if not may_read(reader, note, project_open):
            continue
        private[note["id"]] = PRIVATE.get(note["type"])
        lines = []
        if not note["names_confirmed"]:  # D151
            if note["job"] == "done":
                waiting.append(note["id"])
        else:
            names = dict(db.execute("SELECT label, name FROM voices WHERE note_id = ?", (note["id"],)).fetchall())
            lines += [{"text": text, "speaker": names.get(speaker, speaker), "start": start} for speaker, start, text in db.execute(
                "SELECT speaker, start_s, text FROM transcript_lines WHERE note_id = ? ORDER BY seq", (note["id"],))]
        add(note["id"], NOTE_KINDS[note["type"]], note["title"], f"/notes/{note['id']}", note["met_on"] or note["created_at"],
            # the title comes last so that the numbers of older answers stay; the uploader typed it, so it needs no names
            lines + [{"text": note["title"], "speaker": None, "start": None}], private=private[note["id"]], note_id=note["id"], changed=note["created_at"], mine=note["created_by"] == reader.user_id)

    spaces = {space["id"] for space in orbit_list(orbit(f"{base}/teamspaces")) if space.get("project_id") == project_id}
    live = [page for page in (orbit_list(orbit(f"{base}/pages")) if spaces else []) if page.get("teamspace_id") in spaces and not page.get("private")]
    stored = "SELECT text FROM memory_passages WHERE workspace_id = ? AND source_id = ? {} ORDER BY seq"
    version_of = lambda page: f"{page.get('version')}:{page.get('updated_at')}"
    kept = lambda page: [row[0] for row in db.execute(stored.format("AND version = ?"), (reader.workspace_id, page["id"], version_of(page)))]
    need = [page["id"] for page in live if not kept(page)]
    # one read per changed doc is slow on a big project, so they are read 8 at a time
    with ThreadPoolExecutor(8) as pool:
        read = dict(zip(need, pool.map(lambda page_id: _fetch_page(orbit, base, page_id), need)))
    for page in live:
        version = version_of(page)
        texts = kept(page)
        if not texts:
            fetched = read.get(page["id"])
            if fetched is not None:
                texts = [page.get("title") or "Untitled", *fetched]
            else:
                # the last good version stays in memory
                unreadable.append({"title": page.get("title") or "Untitled", "at": page.get("updated_at")})
                texts = [row[0] for row in db.execute(stored.format(""), (reader.workspace_id, page["id"]))]
                version = None
        if version:
            keep(db, *where, page["id"], version, texts)
        sources.append({"id": page["id"], "kind": "Docs", "title": page.get("title") or "Untitled", "link": f"/docs/{page['id']}",
                        "at": page.get("updated_at") or "", "passages": [{"text": t, "seq": i} for i, t in enumerate(texts)]})
    statuses = {s["id"]: s["name"] for s in orbit_list(orbit(f"{base}/projects/{project_id}/statuses"))}
    marked = set(features(db, *where))
    tasks = list(inbox.project_tasks(orbit, base, project_id))
    stale = [task["id"] for task in tasks if not _stored_comments(db, reader.workspace_id, task["id"])[1]]
    # one read per task is slow on a big project, so the stale ones are read 8 at a time
    with ThreadPoolExecutor(8) as pool:
        ahead = dict(zip(stale, pool.map(lambda task_id: _fetch_comments(orbit, base, task_id), stale)))
    for task in tasks:
        head = f"{task['title']}. Status {statuses.get(task.get('status_id'), 'unknown')}."
        if task.get("due_at"):
            head += f" Due {task['due_at'][:10]}."
        add(task["id"], "Features" if task["id"] in marked else "Tasks", task["title"], f"/work/{project_id}/{task['id']}",
            task.get("updated_at"), [head, task.get("description") or "", *comments(db, reader.workspace_id, task["id"], orbit, base, ahead.get(task["id"]))], sub=bool(task.get("parent_task_id")),
            body=bool((task.get("description") or "").strip()))

    if "decisions" not in switches.off(db, reader.workspace_id):
        for row in decisions.visible(db, reader, project_id, project_open):
            add(row["id"], "Decisions", row["title"], f"/projects/{project_id}/decisions", row["at"],
                [f"Decision: {row['title']}. {row['why'] or ''}".strip()], private=private.get(row["note_id"]))
    if "context" not in switches.off(db, reader.workspace_id):
        for entry in rows(db, "SELECT e.id, e.section, v.text, v.at FROM context_entries e JOIN context_versions v ON v.entry_id = e.id "
                              "WHERE e.workspace_id = ? AND e.project_id = ? AND e.removed = 0 "
                              "AND v.id = (SELECT MAX(id) FROM context_versions WHERE entry_id = e.id)", reader.workspace_id, project_id):
            add(entry["id"], "Context", entry["text"].strip().split("\n")[0], f"/projects/{project_id}/context", entry["at"], [entry["text"]])
    for line in rows(db, "SELECT s.*, (SELECT COUNT(*) FROM scope_history h WHERE h.line_id = s.id AND h.what != 'Added') AS changes, "
                         "(SELECT MAX(at) FROM scope_history h WHERE h.line_id = s.id) AS changed "
                         "FROM scope_lines s WHERE s.workspace_id = ? AND s.project_id = ?", *where):
        state = "In scope" if line["in_scope"] else f"Moved to {line['moved_to']}" if line["moved_to"] else "Out of scope"
        add(line["id"], "Scope", line["title"], f"/projects/{project_id}/scope", line["changed"] or line["created_at"],
            [f"Scope: {line['title']}. {state}."], changes=line["changes"])
    for milestone in orbit_list(orbit(f"{base}/projects/{project_id}/milestones")):
        due = f" Due {milestone['target_at'][:10]}." if milestone.get("target_at") else ""
        add(milestone["id"], "Milestones", milestone["name"], f"/projects/{project_id}/home", milestone.get("updated_at"),
            [f"Milestone: {milestone['name']}.{due}"])
    for row in rows(db, "SELECT p.id, p.title, p.note_id, p.created_at FROM proposals p JOIN notes n ON n.id = p.note_id "
                        "WHERE n.workspace_id = ? AND n.project_id = ? AND p.state = 'proposed'", *where):
        if row["note_id"] in private:
            add(row["id"], "Open proposals", row["title"], f"/inbox/{row['id']}", row["created_at"],
                [f"Proposed, not decided: {row['title']}."], private=private[row["note_id"]])
    return {"sources": sources, "waiting": waiting, "unreadable": unreadable}


def state(db, workspace_id, project_id):
    if ai_off(db, workspace_id, project_id):
        return "off"
    return "on" if settings.get(db, workspace_id).get("language") else "no_model"


def likeness(db, workspace_id, project_id, sources, query):
    """{(source, seq): likeness to the query} through the chosen provider, or {} to search by words."""
    if ai_off(db, workspace_id, project_id):  # D153: nothing is made or kept
        db.execute("UPDATE memory_passages SET model = NULL, embedding = NULL WHERE workspace_id = ? AND project_id = ?",
                   (workspace_id, project_id))
        return {}
    config = settings.get(db, workspace_id).get("language")
    model = config and providers.embedding_model(config)
    if not model:
        return {}
    wanted = {(source["id"], passage["seq"]) for source in sources for passage in source["passages"]}
    stored, missing = {}, []
    for source_id, seq, text, made_by, vector in db.execute(
            "SELECT source_id, seq, text, model, embedding FROM memory_passages WHERE workspace_id = ? AND project_id = ?",
            (workspace_id, project_id)):
        if (source_id, seq) in wanted:
            if made_by == model:
                stored[source_id, seq] = json.loads(vector)
            else:
                missing.append((source_id, seq, text))
    try:
        # shortcut: a new project is read in the request that first searches it, use a job when that is too slow
        for at in range(0, len(missing), 100):
            batch = missing[at:at + 100]
            for (source_id, seq, _), vector in zip(batch, providers.embed(config, [text for *_, text in batch])):
                stored[source_id, seq] = vector
                db.execute("UPDATE memory_passages SET model = ?, embedding = ? WHERE workspace_id = ? AND source_id = ? AND seq = ?",
                           (model, json.dumps(vector), workspace_id, source_id, seq))
        [asked] = providers.embed(config, [query])
    except Refused:
        return {}
    size = math.hypot(*asked)
    return {key: math.sumprod(asked, vector) / ((size * math.hypot(*vector)) or 1) for key, vector in stored.items()}


def search(db, reader, project_id, query, sources):
    """The best passages for the query, each with its source. shortcut: every passage is scanned, add an index
    when a project passes about 20,000."""
    asked = set(re.findall(r"\w+", fold(query)))
    asked = asked - STOP or asked
    near = likeness(db, reader.workspace_id, project_id, sources, query) if asked else {}
    hits = []
    for source in sources:
        for passage in source["passages"]:
            found = set(re.findall(r"\w+", fold(f"{source['kind']} {source['title']} {passage['text']}")))
            share = sum(any(word == other or len(word) > 2 and other.startswith(word) for other in found)
                        for word in asked) / (len(asked) or 1)
            close = near.get((source["id"], passage["seq"]), 0)
            if share or close >= NEAR:
                hits.append((share + close, source["at"], {**passage, "source": source}))
    return [hit for *_, hit in sorted(hits, key=lambda found: found[:2], reverse=True)]


def find(db, reader, project_id, query, orbit, base, project_open):
    sources = collect(db, reader, project_id, orbit, base, project_open)["sources"]
    return {"hits": [{"text": hit["text"], "kind": hit["source"]["kind"], "title": hit["source"]["title"],
                      "link": hit["source"]["link"], "speaker": hit.get("speaker")}
                     for hit in search(db, reader, project_id, str(query or "")[:200], sources)[:TOP]]}


def view(db, reader, project_id, orbit, base, project_open):
    """The memory page: counts of what this reader may open, and nothing about the rest (D146)."""
    found = collect(db, reader, project_id, orbit, base, project_open)
    likeness(db, reader.workspace_id, project_id, [], "")  # AI off deletes what was made while it was on
    table = []
    for kind in KINDS:
        of = [source for source in found["sources"] if source["kind"] == kind]
        count, detail = len(of), None
        if kind == "1:1 notes":
            detail = "The ones you are in"
        elif kind == "Voice memos" and count:
            detail = f"{sum(source.get('mine', False) for source in of)} only you"
        elif kind == "Features" and count:
            detail = f"{sum(source['body'] for source in of)} have text"
        elif kind == "Tasks":
            detail = "With sub-tasks"
        elif kind == "Context" and count:
            detail = "Rules, guardrails and words"
        elif kind == "Scope" and count:
            changes = sum(source["changes"] for source in of)
            count_word = f"{count} {'line' if count == 1 else 'lines'}"
            detail = f"{count_word}, {changes} {'change' if changes == 1 else 'changes'}"
        elif kind == "Milestones":
            detail = "With their dates"
        table.append({"kind": kind, "count": count, "detail": detail, "last": max((s.get("changed", s["at"]) for s in of), default=None) or None,
                      "sources": [{"id": s["id"], "title": s["title"], "link": s["link"], "at": s["at"],
                                   "private": bool(s.get("private"))} for s in of]})
    speech = settings.get(db, reader.workspace_id).get("speech")
    remote = bool(speech) and providers.is_remote(speech["base_url"])
    return {"rows": table, "ai": state(db, reader.workspace_id, project_id), "waiting": found["waiting"],
            "unreadable": found["unreadable"], "newest": max((s.get("changed", s["at"]) for s in found["sources"]), default=None) or None,
            "recordings": "The speech model is remote, so recordings are not turned into text. Search cannot find what was said in them."
                          if remote else "Recordings still become text, on this server."}
