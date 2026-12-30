"""Calendar feed: a private .ics link of a person's due dates, milestones and launch dates.
The link is a key: only its SHA-256 is stored. The Orbit app answers only to a signed-in
person, so the events are copied into the token row while that person is signed in."""
import contextlib
import hashlib
import json
import logging
import os
import secrets
import sqlite3
import time
import zlib
from pathlib import Path
from datetime import date, datetime, timedelta, timezone

from .dates import local_date, today as local_today
from . import mail, workload
from .notes import Refused, rows

STALE_MINUTES = 10
RECENT_PROJECTS = 50
AHEAD_DAYS = 120
OVERDUE_DAYS = 30
MAX_EVENTS = 2000


def _now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def create(db, base, reader):
    """Makes or replaces the person's link. The token is returned once and never stored."""
    token = secrets.token_urlsafe(32)
    db.execute(
        "INSERT INTO calendar_tokens (user_id, workspace_id, token_hash, created_at) VALUES (?, ?, ?, ?) "
        "ON CONFLICT (workspace_id, user_id) DO UPDATE SET token_hash = excluded.token_hash, "
        "created_at = excluded.created_at, events = '[]', refreshed_at = NULL",
        (reader.user_id, reader.workspace_id, _hash(token), _now()))
    refresh(db, base, reader)
    origin = mail.app_url(db, reader.workspace_id)
    return {"token": token, "path": f"/ai/calendar/{token}.ics", "origin": origin}


def revoke(db, reader):
    db.execute("DELETE FROM calendar_tokens WHERE workspace_id = ? AND user_id = ?",
               (reader.workspace_id, reader.user_id))
    return {"ok": True}


def status(db, reader):
    found = db.execute("SELECT created_at FROM calendar_tokens WHERE workspace_id = ? AND user_id = ?",
                       (reader.workspace_id, reader.user_id)).fetchone()
    return {"on": bool(found), "created_at": found[0] if found else None}


MEMBER_MINUTES = 5
GRACE_MINUTES = 10  # how long the last answer is kept when the Orbit database cannot be read
_warned = [None]  # monotonic time of the last warning
_members = {}  # (user, workspace) -> (checked at, is a member)


def _is_member(user_id, workspace_id):
    """Link readers carry no sign-in, so ask the base app's database (read only, as shares does).
    shortcut: with CIRCLEAI_ORBIT_DB unset or unreadable this says yes, set it to make removal count."""
    path = os.environ.get("CIRCLEAI_ORBIT_DB")
    if not path:
        return True
    hit = _members.get((user_id, workspace_id))
    if hit and time.monotonic() - hit[0] < MEMBER_MINUTES * 60:
        return hit[1]
    try:
        with contextlib.closing(sqlite3.connect(Path(path).resolve().as_uri() + "?mode=ro", uri=True, timeout=5)) as base:
            member = bool(base.execute(
                "SELECT 1 FROM memberships m JOIN workspaces w ON w.id = m.workspace_id "
                "WHERE m.workspace_id = ? AND m.user_id = ? AND w.deleted_at IS NULL", (workspace_id, user_id)).fetchone())
    except sqlite3.Error as error:
        now = time.monotonic()
        if _warned[0] is None or now - _warned[0] >= 60:
            _warned[0] = now
            logging.getLogger(__name__).warning("calendar membership check failed: %s", error)
        # keep the last answer for the grace period, then deny; never checked means deny
        return bool(hit) and now - hit[0] < GRACE_MINUTES * 60 and hit[1]
    _members[(user_id, workspace_id)] = (time.monotonic(), member)
    return member


def _day(value):
    try:
        return date.fromisoformat(str(value)[:10])
    except ValueError:
        return None


def _load(value):
    """The stored copy: zlib JSON, or the plain JSON of an older row."""
    return json.loads(zlib.decompress(value) if isinstance(value, bytes) else value)


def _recent(base, count):
    return sorted(base.projects, key=lambda p: base.projects[p].get("updated_at") or base.projects[p].get("created_at") or "", reverse=True)[:count]


def events(db, base, reader, before=()):
    """Only what the base app shows this person: its project list is already their own.
    A project is read when the last copy had a task of theirs in it or it is one of the 50 newest."""
    names = {p: base.projects[p].get("name", "") for p in base.projects}
    recent = _recent(base, RECENT_PROJECTS)
    mine = [p for p in before if p in names and p not in recent]
    project_ids = recent + mine
    today = local_today()
    first, last = today - timedelta(days=OVERDUE_DAYS), today + timedelta(days=AHEAD_DAYS)
    base.prefetch(project_ids)
    found = []
    for pid in project_ids:
        tasks, milestones = base.work(pid)
        for t in tasks:
            if reader.user_id in (t.get("assignee_ids") or []) and not t["done"] and _day(t.get("due_at")) and first <= _day(t["due_at"]) <= last:
                found.append({"uid": f"task-{t['id']}", "date": _day(t["due_at"]).isoformat(), "summary": t.get("title") or "",
                              "path": f"/projects/{pid}/work/{t['id']}"})
        if pid in recent:
            for m in milestones:
                if _day(m.get("target_at")):
                    found.append({"uid": f"milestone-{m['id']}", "date": _day(m["target_at"]).isoformat(),
                                  "summary": f"{m.get('name', '')} ({names[pid]})".strip(), "path": f"/projects/{pid}/home"})
    if recent:
        marks = ",".join("?" * len(recent))
        for r in rows(db, f"SELECT id, project_id, name, launch_date FROM release WHERE workspace_id = ? "
                          f"AND status = 'planned' AND launch_date IS NOT NULL AND project_id IN ({marks})",
                      reader.workspace_id, *recent):
            if _day(r["launch_date"]):
                found.append({"uid": f"release-{r['id']}", "date": _day(r["launch_date"]).isoformat(),
                              "summary": f"Launch: {r['name']} ({names[r['project_id']]})", "path": f"/projects/{r['project_id']}/home"})
    # shortcut: past the cap the latest dates are dropped, replace with a paged feed if people need more
    return sorted(found, key=lambda e: e["date"])[:MAX_EVENTS] if len(found) > MAX_EVENTS else found


def refresh(db, base, reader):
    old = db.execute("SELECT events FROM calendar_tokens WHERE workspace_id = ? AND user_id = ?",
                     (reader.workspace_id, reader.user_id)).fetchone()
    before = {e["path"].split("/")[2] for e in _load(old[0]) if e["uid"].startswith("task-")} if old else set()
    db.execute("UPDATE calendar_tokens SET events = ?, refreshed_at = ? WHERE workspace_id = ? AND user_id = ?",
               (zlib.compress(json.dumps(events(db, base, reader, before)).encode()), _now(), reader.workspace_id, reader.user_id))


def stale(db, reader):
    """True when the person has a link and its copy is older than STALE_MINUTES."""
    found = db.execute("SELECT refreshed_at FROM calendar_tokens WHERE workspace_id = ? AND user_id = ?",
                       (reader.workspace_id, reader.user_id)).fetchone()
    if not found:
        return False
    return not found[0] or datetime.fromisoformat(found[0]) < datetime.now(timezone.utc) - timedelta(minutes=STALE_MINUTES)


def escape(text):
    """RFC 5545 section 3.3.11."""
    return (str(text).replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,")
            .replace("\r\n", "\\n").replace("\n", "\\n").replace("\r", "\\n"))


def fold(line):
    """Lines of at most 75 octets, cut between characters; each next line starts with a space."""
    out, current, size = [], "", 0
    for ch in line:
        width = len(ch.encode())
        if size + width > (75 if not out else 74):
            out.append(current)
            current, size = "", 0
        current += ch
        size += width
    return "\r\n ".join(out + [current])


def render(found, origin, stamp):
    lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CircleAI//Calendar feed//EN", "CALSCALE:GREGORIAN",
             "X-WR-CALNAME:CircleAI due dates"]
    for e in found:
        day = date.fromisoformat(e["date"])
        lines += ["BEGIN:VEVENT", f"UID:{e['uid']}@circleai", f"DTSTAMP:{stamp}",
                  f"DTSTART;VALUE=DATE:{day:%Y%m%d}", f"DTEND;VALUE=DATE:{day + timedelta(days=1):%Y%m%d}",
                  f"SUMMARY:{escape(e['summary'])}"]
        if origin:
            lines.append(f"URL:{origin}{e['path']}")
        lines.append("END:VEVENT")
    lines.append("END:VCALENDAR")
    return ("\r\n".join(fold(line) for line in lines) + "\r\n").encode()


def feed(db, token, fallback_origin):
    """The .ics bytes for a token; an unknown token is a plain Not found."""
    found = db.execute("SELECT events, refreshed_at, workspace_id, user_id FROM calendar_tokens WHERE token_hash = ?", (_hash(token),)).fetchone()
    if not found or not _is_member(found[3], found[2]):
        if found:
            db.execute("DELETE FROM calendar_tokens WHERE token_hash = ?", (_hash(token),))
        raise Refused(404, "Not found")
    stamp = datetime.fromisoformat(found[1] or _now()).strftime("%Y%m%dT%H%M%SZ")
    return render(_load(found[0]), mail.app_url(db, found[2]) or fallback_origin, stamp)
