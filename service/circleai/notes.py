"""Notes made from a recording: upload, processing, readers and speaker names."""
import math
import re
import shutil
import subprocess
import time
import unicodedata
import uuid
from datetime import date
from pathlib import Path

from . import settings
from .readers import STAFF, Item, can_read
from .work import audit

CHUNK = 1024 * 1024
MAX_CHUNK = 8 * CHUNK
NO_SPEECH = "No speech model is set up"
MAX_SIZE = 1024 * CHUNK  # 1 GB, so one upload cannot fill the disk
VIDEO = (".mp4", ".mov", ".webm", ".mkv")


def csv_safe(value):
    """A cell that starts with = + - @ tab or CR would run as a formula in a spreadsheet."""
    return "'" + value if isinstance(value, str) and value[:1] in ("=", "+", "-", "@", "\t", "\r") else value


class Refused(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message


def orbit_list(payload, more=None):
    """Orbit lists come as a plain list, {items: [...]} or {data: [...]}; more(cursor) fetches the next page."""
    found = []
    for _ in range(20):  # shortcut: stops after 20 pages, raise it if a list is ever longer
        page = payload if isinstance(payload, dict) else {"items": payload}
        found += page.get("items") or page.get("data") or []
        if not (page.get("next_cursor") and more):
            break
        payload = more(page["next_cursor"])
    return found


def fold(text):
    """Text as search compares it: any case, and Vietnamese marks typed either way. SQLite's lower() is ASCII only."""
    return unicodedata.normalize("NFC", str(text or "")).casefold()


def item(note):
    people = {note["created_by"]} | ({note["second_person"]} if note["second_person"] else set())
    kind = {"meeting": "note", "one_to_one": "one_to_one", "voice_memo": "voice_memo"}[note["type"]]
    if note["project_id"] is None:  # not filed yet: private to its people
        kind = "voice_memo"
    return Item(note["workspace_id"], kind, people=frozenset(people))


def rows(db, sql, *args):
    cursor = db.execute(sql, args)
    names = [column[0] for column in cursor.description]
    return [dict(zip(names, row)) for row in cursor.fetchall()]


def may_read(reader, note, project_open):
    if note.get("shared") == "workspace" and reader.role in STAFF:
        return True
    return can_read(reader, item(note)) and (not note["project_id"] or project_open(note["project_id"]))


def readable(db, reader, note_id, project_open):
    found = rows(db, "SELECT * FROM notes WHERE id = ? AND workspace_id = ?", note_id, reader.workspace_id)
    # one answer for "missing" and "not yours", so ids tell nothing
    if not found or not may_read(reader, found[0], project_open):
        raise Refused(404, "Not found")
    return found[0]


def create(db, reader, body, project_open, by_name=""):
    if reader.role == "guest":
        raise Refused(403, "Guests cannot upload recordings")
    title, kind, size = str(body.get("title") or "").strip(), body.get("type"), body.get("size")
    project_id, second = body.get("project_id") or None, body.get("second_person") or None
    if not title or kind not in ("meeting", "one_to_one", "voice_memo"):
        raise Refused(400, "Give a title and a note type")
    live = body.get("live") is True
    language = body.get("language") if body.get("language") in ("auto", "en", "vi") else None
    shared = "workspace" if body.get("shared") == "workspace" else None
    if shared and reader.role not in ("owner", "admin"):
        raise Refused(403, "Only an admin can share with the whole workspace")
    # a voice memo is one person speaking, so there is nobody else to ask
    if body.get("consent") is not True and not (live and kind == "voice_memo"):
        raise Refused(400, "Everyone in the recording must have agreed")
    if kind == "one_to_one" and not second:
        raise Refused(400, "Name the second person of the 1:1")
    limit = settings.get(db, reader.workspace_id)["max_upload_mb"]
    if live:
        size = limit * CHUNK  # the cap, because the length is not known yet
    if not isinstance(size, int) or size <= 0:
        raise Refused(400, "The file is empty")
    if size > limit * CHUNK:
        raise Refused(413, f"The file is larger than {limit} MB")
    if project_id and not project_open(project_id):
        raise Refused(404, "Not found")
    note_id, recording_id = str(uuid.uuid4()), str(uuid.uuid4())
    try:
        met_on = date.fromisoformat(body.get("met_on")).isoformat()
    except (TypeError, ValueError):
        met_on = None
    db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by, second_person, met_on, shared) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
               (note_id, reader.workspace_id, project_id, title[:200], kind, reader.user_id, second if kind == "one_to_one" else None, met_on, shared))
    db.execute("INSERT INTO recordings (id, note_id, file_name, size, live, by_name, language, heard_at) VALUES (?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))",
               (recording_id, note_id, str(body.get("file_name") or ("recording.webm" if live else "recording"))[:200], size, live, by_name, language))
    people = body.get("people") if isinstance(body.get("people"), list) else []
    db.executemany("INSERT OR IGNORE INTO recording_people VALUES (?, ?)", [(recording_id, person) for person in people[:500] if isinstance(person, str)])
    audit(db, reader.workspace_id, reader.user_id, "note.create", note_id)
    return {"note_id": note_id, "recording_id": recording_id, "chunk_size": CHUNK}


def recording(db, reader, recording_id):
    """Only the person who started an upload may add to it."""
    found = rows(db, "SELECT r.*, n.created_by, n.workspace_id FROM recordings r JOIN notes n ON n.id = r.note_id WHERE r.id = ?", recording_id)
    if not found or found[0]["workspace_id"] != reader.workspace_id or found[0]["created_by"] != reader.user_id:
        raise Refused(404, "Not found")
    return found[0]


def chunk_numbers(db, recording_id):
    return [row[0] for row in db.execute("SELECT seq FROM recording_chunks WHERE recording_id = ? ORDER BY seq", (recording_id,))]


def stored_size(db, recording_id):
    return db.execute("SELECT COALESCE(SUM(size), 0) FROM recording_chunks WHERE recording_id = ?", (recording_id,)).fetchone()[0]


def add_chunk(db, files, record, seq, data):
    if seq in chunk_numbers(db, record["id"]):
        return
    if stored_size(db, record["id"]) + len(data) > record["size"]:
        raise Refused(400, "More data than the file holds")
    folder = Path(files, record["id"])
    folder.mkdir(parents=True, exist_ok=True)
    (folder / str(seq)).write_bytes(data)
    db.execute("INSERT OR IGNORE INTO recording_chunks (recording_id, seq, size) VALUES (?, ?, ?)", (record["id"], seq, len(data)))
    db.execute("UPDATE recordings SET heard_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?", (record["id"],))


def audio(db, files, note_id):
    """The file name and the stored parts of a note's recording."""
    record = rows(db, "SELECT * FROM recordings WHERE note_id = ?", note_id)[0]
    return record["file_name"], [Path(files, record["id"], str(seq)) for seq in chunk_numbers(db, record["id"])]


def queue(db, record, chunks):
    whole = record["live"] or stored_size(db, record["id"]) == record["size"]
    if not chunks or chunk_numbers(db, record["id"]) != list(range(chunks)) or not whole:
        raise Refused(409, "Parts of the file are missing")
    db.execute("UPDATE recordings SET stopped = 1 WHERE id = ?", (record["id"],))
    # a second "done" call changes nothing
    return db.execute("INSERT OR IGNORE INTO jobs (note_id, state) VALUES (?, 'queued')", (record["note_id"],)).rowcount == 1


def unfinished(db, reader):
    """My browser recordings that were never stopped, for example because the tab closed."""
    return rows(db, "SELECT r.id AS recording_id, r.note_id, n.title, n.created_at, COUNT(c.seq) AS pieces "
                    "FROM recordings r JOIN notes n ON n.id = r.note_id JOIN recording_chunks c ON c.recording_id = r.id "
                    "WHERE n.workspace_id = ? AND n.created_by = ? AND r.live = 1 AND r.stopped = 0 GROUP BY r.id ORDER BY n.created_at", reader.workspace_id, reader.user_id)


def notices(db, reader):
    """D13: the meetings I am in that somebody else is recording now."""
    # shortcut: a recording is "now" while a piece arrived in the last minute, so a long pause hides the notice
    return rows(db, "SELECT n.id AS note_id, n.title, r.by_name FROM recordings r JOIN notes n ON n.id = r.note_id "
                    "JOIN recording_people p ON p.recording_id = r.id WHERE n.workspace_id = ? AND p.user_id = ? AND n.created_by != ? "
                    "AND r.live = 1 AND r.stopped = 0 AND r.heard_at >= strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-60 seconds')",
                reader.workspace_id, reader.user_id, reader.user_id)


def delete(db, files, reader, note):
    """The recorder or an admin removes a note, its audio and its words. A task it made stays."""
    if not may_name(reader, note):
        raise Refused(403, "Only the recorder or an admin deletes a note")
    note_id = note["id"]
    recordings = [row[0] for row in db.execute("SELECT id FROM recordings WHERE note_id = ?", (note_id,))]
    for recording_id in recordings:
        shutil.rmtree(Path(files) / recording_id, ignore_errors=True)
    gone = "SELECT id FROM proposals WHERE note_id = ? AND state NOT IN ('applied', 'accepted')"
    db.execute("BEGIN")
    for table, key in (("proofs", "proposal_id"), ("changes", "proposal_id")):
        db.execute(f"DELETE FROM {table} WHERE {key} IN ({gone})", (note_id,))
    for sql in ("DELETE FROM proposals WHERE note_id = ? AND state NOT IN ('applied', 'accepted')",
                "DELETE FROM transcript_lines WHERE note_id = ?", "DELETE FROM voices WHERE note_id = ?",
                "DELETE FROM proposal_notices WHERE note_id = ?", "DELETE FROM jobs WHERE note_id = ?",
                "DELETE FROM memory_passages WHERE source_id = ?",
                "DELETE FROM recording_people WHERE recording_id IN (SELECT id FROM recordings WHERE note_id = ?)",
                "DELETE FROM recording_chunks WHERE recording_id IN (SELECT id FROM recordings WHERE note_id = ?)",
                "DELETE FROM recordings WHERE note_id = ?", "DELETE FROM notes WHERE id = ?"):
        db.execute(sql, (note_id,))
    db.execute("COMMIT")
    audit(db, reader.workspace_id, reader.user_id, "note.delete", note_id)


def retry(db, note_id):
    if db.execute("UPDATE jobs SET state = 'queued', error = NULL WHERE note_id = ? AND state = 'failed'", (note_id,)).rowcount != 1:
        raise Refused(409, "Only a failed job can run again")


def sound_track(path):
    """The sound of a video file as WAV, next to it. Needs ffmpeg."""
    out = path.with_suffix(".wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", "16000", str(out)], check=True, timeout=3600)
    return out


def process(db, files, note_id, transcriber, extractor):
    if db.execute("UPDATE jobs SET state = 'running', stage = 'transcribing', started_at = ? WHERE note_id = ? AND state = 'queued'", (time.time(), note_id)).rowcount != 1:
        return
    try:
        record = rows(db, "SELECT * FROM recordings WHERE note_id = ?", note_id)[0]
        folder = Path(files, record["id"])
        whole = folder / ("whole" + Path(record["file_name"]).suffix.lower())
        with whole.open("wb") as out:
            for seq in chunk_numbers(db, record["id"]):
                out.write((folder / str(seq)).read_bytes())
        audio = whole
        try:
            if whole.suffix in VIDEO and shutil.which("ffmpeg"):
                audio = sound_track(whole)
            segments = transcriber.transcribe(str(audio))
        finally:
            for made in {whole, audio}:
                made.unlink(missing_ok=True)
        from . import inbox  # here, because inbox imports this module
        labels = {}
        lines = [(note_id, seq, labels.setdefault(s.speaker, f"Speaker {len(labels) + 1}"), s.start, s.end, s.text) for seq, s in enumerate(segments)]
        db.execute("UPDATE jobs SET stage = 'finding' WHERE note_id = ?", (note_id,))
        said = inbox.ask(db, note_id, segments, extractor)
        db.execute("UPDATE jobs SET stage = 'tagging' WHERE note_id = ?", (note_id,))
        db.execute("BEGIN")
        db.execute("UPDATE notes SET heard_by = ? WHERE id = ?", (getattr(transcriber, "name", None), note_id))
        db.execute("DELETE FROM transcript_lines WHERE note_id = ?", (note_id,))
        db.executemany("INSERT INTO transcript_lines VALUES (?, ?, ?, ?, ?, ?)", lines)
        # D28: 2 voices in a "Meeting" may be a 1:1, so nothing moves until someone says
        db.execute("UPDATE notes SET held = (type = 'meeting' AND ?) WHERE id = ?", (len(labels) == 2, note_id))
        inbox.draft(db, note_id, segments, labels, said)
        db.execute("UPDATE jobs SET state = 'done', took = ? - started_at WHERE note_id = ?", (time.time(), note_id))
        db.execute("COMMIT")
    except Exception as error:  # any model or file failure leaves a job that can run again
        if db.in_transaction:
            db.execute("ROLLBACK")
        db.execute("UPDATE jobs SET state = 'failed', error = ? WHERE note_id = ?", (getattr(error, "message", str(error))[:500], note_id))


def no_model(db, workspace_id):
    """No language model is set, so a finished note has no proposals and says why."""
    return not settings.get(db, workspace_id).get("language")


def view(db, reader, note):
    job = db.execute("SELECT state, error, stage FROM jobs WHERE note_id = ?", (note["id"],)).fetchone()
    voices = rows(db, "SELECT label, name, person_id, confirmed_by FROM voices WHERE note_id = ?", note["id"])
    suggested = [row[0] for row in db.execute("SELECT name FROM series_names WHERE workspace_id = ? AND project_id = ? AND series = ? ORDER BY name",
                                              (note["workspace_id"], note["project_id"] or "", note["title"].casefold()))]
    gone = db.execute("SELECT audio_deleted_at FROM recordings WHERE note_id = ?", (note["id"],)).fetchone()
    return {**note, "audio_deleted": bool(gone and gone[0]), "names_confirmed": bool(note["names_confirmed"]), "held": bool(note["held"]), "shared": note["shared"], "stage": job[2] if job else None,
            "state": "not_transcribed" if job and job[1] == NO_SPEECH else job[0] if job else "uploading", "error": job[1] if job else None,
            "lines": [{"seq": r["seq"], "speaker": r["speaker"], "start": r["start_s"], "end": r["end_s"], "text": r["text"]}
                      for r in rows(db, "SELECT * FROM transcript_lines WHERE note_id = ? ORDER BY seq", note["id"])
                      if reader.role != "guest"],  # D149: guests read no transcript lines
            "voices": {voice.pop("label"): voice for voice in voices}, "suggested": suggested,
            "can_name": may_name(reader, note), "no_model": no_model(db, note["workspace_id"])}


def minutes_left(db, note_id):
    """From the speed this server measured on its finished jobs; None until one has finished."""
    # shortcut: length of audio is taken from the file size, use the duration when the upload records one
    size = "(SELECT SUM(size) FROM recordings r WHERE r.note_id = j.note_id)"
    speed = db.execute(f"SELECT AVG(took / {size}) FROM jobs j WHERE took IS NOT NULL").fetchone()[0]
    job = db.execute(f"SELECT started_at, {size} FROM jobs j WHERE note_id = ? AND state = 'running'", (note_id,)).fetchone()
    if not (speed and job and job[0] and job[1]):
        return None
    return max(1, math.ceil((speed * job[1] - (time.time() - job[0])) / 60))


def listing(db, reader, project_id, project_open):
    found = rows(db, "SELECT n.*, CASE WHEN j.error = '" + NO_SPEECH + "' THEN 'not_transcribed' "
                "ELSE COALESCE(j.state, 'uploading') END AS state, (SELECT COUNT(DISTINCT speaker) FROM transcript_lines t WHERE t.note_id = n.id) AS people, "
                     "(SELECT COUNT(*) FROM proposals p WHERE p.note_id = n.id AND p.state IN ('applied', 'accepted')) AS tasks, "
                     "(SELECT COUNT(*) FROM proposals p WHERE p.note_id = n.id AND p.state = 'proposed') AS to_decide, "
        "(SELECT COUNT(*) FROM proposals p WHERE p.note_id = n.id AND p.state = 'draft') AS drafts, "
                     "(SELECT MAX(end_s) FROM transcript_lines t WHERE t.note_id = n.id) AS seconds "
                     "FROM notes n LEFT JOIN jobs j ON j.note_id = n.id "
                     "WHERE n.workspace_id = ? AND (? IS NULL OR n.project_id = ?) ORDER BY n.created_at DESC, n.rowid DESC",
                 reader.workspace_id, project_id, project_id)
    off = no_model(db, reader.workspace_id)
    return [{**{key: n[key] for key in ("id", "title", "type", "project_id", "shared", "created_at", "state", "created_by", "people", "tasks",
                                        "to_decide", "drafts", "seconds")},
             "no_model": off, "names": [row[0] for row in db.execute("SELECT name FROM voices WHERE note_id = ?", (n["id"],))],
             **({"minutes_left": left} if n["state"] == "running" and (left := minutes_left(db, n["id"])) else {})} for n in found if may_read(reader, n, project_open)]


def search(db, reader, words, project_open):
    """Lines said in meetings, for the palette. Readers are checked note by note."""
    db.create_function("fold", 1, fold, deterministic=True)
    like = "%" + fold(words).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
    seen = {n["id"]: n for n in listing(db, reader, None, project_open)}
    found = rows(db, "SELECT l.note_id, l.seq, COALESCE(v.name, l.speaker) AS speaker, l.start_s AS start, l.text FROM transcript_lines l "
                     "LEFT JOIN voices v ON v.note_id = l.note_id AND v.label = l.speaker WHERE fold(l.text) LIKE ? ESCAPE '\\' ORDER BY l.rowid DESC", like)
    return [{**line, "title": seen[line["note_id"]]["title"]} for line in found if line["note_id"] in seen][:8]


def may_name(reader, note):
    """The recorder or an admin confirms names. A project lead is not known to the service yet."""
    return reader.user_id == note["created_by"] or reader.role in ("owner", "admin")


def labels_of(db, note_id):
    return {row[0] for row in db.execute("SELECT DISTINCT speaker FROM transcript_lines WHERE note_id = ?", (note_id,))}


def set_voice(db, note_id, label, name, person_id, by):
    db.execute("INSERT OR REPLACE INTO voices (note_id, label, name, person_id, confirmed_by) VALUES (?, ?, ?, ?, ?)", (note_id, label, name, person_id, by))


def confirm_names(db, reader, note, names):
    if not may_name(reader, note):
        raise Refused(403, "Only the recorder or an admin confirms names")
    if note["held"]:
        raise Refused(409, "Say first whether this is a 1:1")
    known = labels_of(db, note["id"])
    if not isinstance(names, dict) or any(label not in known or not isinstance(who, dict) or not str(who.get("name") or "").strip() for label, who in names.items()):
        raise Refused(400, "Each name needs a voice from this note")
    for label, who in names.items():
        name = str(who["name"]).strip()[:100]
        set_voice(db, note["id"], label, name, who.get("person_id") or None, reader.user_id)
        db.execute("INSERT OR IGNORE INTO series_names VALUES (?, ?, ?, ?)", (note["workspace_id"], note["project_id"] or "", note["title"].casefold(), name))
    db.execute("UPDATE notes SET names_confirmed = 1 WHERE id = ?", (note["id"],))
    audit(db, reader.workspace_id, reader.user_id, "note.names", note["id"])


def this_is_me(db, reader, note, label, name):
    # nothing proves who spoke, and a claimed voice brings its tasks, so only those who confirm names may claim
    if not may_name(reader, note):
        raise Refused(403, "Only the recorder or an admin can say who a voice is")
    if label not in labels_of(db, note["id"]):
        raise Refused(400, "No such voice")
    set_voice(db, note["id"], label, name, reader.user_id, reader.user_id)
    audit(db, reader.workspace_id, reader.user_id, "note.this_is_me", note["id"])


def set_kind(db, reader, note, kind, second):
    if not may_name(reader, note):
        raise Refused(403, "Only the recorder or an admin changes the type")
    if kind not in ("meeting", "one_to_one") or (kind == "one_to_one" and not second):
        raise Refused(400, "Pick a type, and the second person of a 1:1")
    db.execute("UPDATE notes SET type = ?, second_person = ?, held = 0 WHERE id = ?", (kind, second if kind == "one_to_one" else None, note["id"]))
    audit(db, reader.workspace_id, reader.user_id, "note.type", note["id"])


def move_line(db, reader, note, seq, speaker):
    if not may_name(reader, note):
        raise Refused(403, "Only the recorder or an admin moves a line")
    if speaker not in labels_of(db, note["id"]):
        raise Refused(400, "No such voice")
    if db.execute("UPDATE transcript_lines SET speaker = ? WHERE note_id = ? AND seq = ?", (speaker, note["id"], seq)).rowcount != 1:
        raise Refused(404, "Not found")
    audit(db, reader.workspace_id, reader.user_id, "note.line", note["id"])


def set_visibility(db, reader, note, body, project_open):
    """The recorder or an admin makes a note private, moves it to a project, or opens it to the workspace."""
    if not may_name(reader, note):
        raise Refused(403, "Only the recorder or an admin changes who can see a note")
    if note["type"] in ("one_to_one", "voice_memo"):
        raise Refused(400, "A 1:1 or a voice memo stays private")
    level, project_id = body.get("level"), note["project_id"]
    if level == "me":
        project_id = None
    elif level == "project":
        project_id = body.get("project_id")
        if not isinstance(project_id, str) or not project_open(project_id):
            raise Refused(404, "Not found")
    elif level == "workspace":
        if reader.role not in ("owner", "admin"):
            raise Refused(403, "Only an admin can share with the whole workspace")
    else:
        raise Refused(400, "Choose Only me, Project members or Whole workspace")
    db.execute("UPDATE notes SET project_id = ?, shared = ? WHERE id = ?",
               (project_id, "workspace" if level == "workspace" else None, note["id"]))
    audit(db, reader.workspace_id, reader.user_id, "note.visibility", note["id"])


COMMON = {"meeting", "notes", "note", "call", "with", "voice", "memo", "recording", "from", "this", "that", "and", "the",
          "test", "tests", "testing", "new", "for", "you", "are", "but", "not", "our", "can", "get", "how", "was", "has"}


def suggest_project(db, reader, project_open, body):
    """A project whose name shares a real word (3+ letters, not a stop word) with the title or text. Notes already in it do not count."""
    def words(*texts):
        plain = unicodedata.normalize("NFD", " ".join(texts).replace("đ", "d").replace("Đ", "D")).casefold()
        plain = "".join(c for c in plain if not unicodedata.combining(c))
        return {word for word in re.findall(r"[^\W\d_]+", plain) if len(word) > 2} - COMMON

    wanted = words(body.get("title") or "", body.get("text") or "")
    scores = {project["id"]: len(wanted & words(project["name"])) for project in body.get("projects") or []
              if isinstance(project, dict) and isinstance(project.get("id"), str) and isinstance(project.get("name"), str)}
    best = max(scores, key=scores.get, default=None)
    return {"project_id": best if best and scores[best] else None}
