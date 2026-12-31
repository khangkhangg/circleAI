"""Email through Resend. No email carries meeting content (D48)."""
import datetime
import http.client
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

from . import inbox, notes, providers, settings
from .readers import Reader, can_read

RESEND_URL = "https://api.resend.com/emails"
ADDRESS = r"[^\s@<>,;]+@[^\s@<>,;]+"


def account(db, workspace_id):
    """(key, sender) from the settings, else from the environment as a pair."""
    stored = settings.get(db, workspace_id).get("mail") or {}
    if stored.get("key"):
        key, sender = stored["key"], stored.get("from")
    else:
        key, sender = os.environ.get("RESEND_API_KEY"), os.environ.get("RESEND_FROM")
    return (key, sender) if key and sender else None


def app_url(db, workspace_id):
    """The address put in emails. The server's key goes only with the server's own address."""
    stored = settings.get(db, workspace_id).get("mail") or {}
    return (stored.get("key") and stored.get("app_url")) or os.environ.get("CIRCLEAI_PUBLIC_URL", "").rstrip("/")


def view(db, reader):
    settings.admin(reader)
    stored = settings.get(db, reader.workspace_id).get("mail") or {}
    return {"has_key": bool(stored.get("key")), "from": stored.get("from", ""), "app_url": stored.get("app_url", ""),
            "environment": bool(os.environ.get("RESEND_API_KEY") and os.environ.get("RESEND_FROM")),
            "ready": bool(account(db, reader.workspace_id))}


def configure(db, reader, body):
    """Stores the account. Returns a newly typed key so that the base app can be given it too."""
    settings.admin(reader)
    stored = settings.get(db, reader.workspace_id).get("mail") or {}
    sender = str(body.get("from") or "").strip()
    if sender and not re.fullmatch(rf"{ADDRESS}|[^<>\r\n]{{0,100}}<{ADDRESS}>", sender):
        raise notes.Refused(400, "Type the sender as name@example.com or Name <name@example.com>")
    app_url = str(body.get("app_url") or "").strip().rstrip("/")
    if app_url and (urllib.parse.urlsplit(app_url).scheme not in ("http", "https") or not app_url.isprintable()
                    or " " in app_url):
        raise notes.Refused(400, "Type the app address, such as https://app.example.com")
    typed = providers.secret(body.get("key"))
    key = None if body.get("remove_key") is True else typed or stored.get("key")
    settings.put(db, reader, {"mail": {"key": key, "from": sender, "app_url": app_url}}, "settings.mail")
    return typed, sender


def smtp(key, sender):
    """The same account as the base app's mail server, for invites and password recovery."""
    name, _, address = sender.rpartition("<")
    return {"host": "smtp.resend.com", "port": 465, "security": "tls", "username": "resend", "password": key,
            "from_address": address.rstrip(">").strip(), "from_name": name.strip() or None}


def send(using, to, subject, text):
    key, sender = using
    request = urllib.request.Request(
        RESEND_URL, data=json.dumps({"from": sender, "to": [to], "subject": subject, "text": text}).encode(),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json", "User-Agent": "CircleAI"})
    try:
        with providers.OPENER.open(request, timeout=20) as reply:
            reply.read(65536)
    except urllib.error.HTTPError as error:
        error.close()
        raise notes.Refused(502, f"Resend answered HTTP {error.code}. Check the key and the sender.") from None
    except (OSError, http.client.HTTPException):
        raise notes.Refused(502, "Resend cannot be reached.") from None


def test(db, reader, to):
    settings.admin(reader)
    using = account(db, reader.workspace_id)
    if not using or not to:
        raise notes.Refused(400, "Save a key and a sender first")
    send(using, to, "CircleAI test email", "Email from CircleAI works.")
    return {"to": to}


def members(orbit, workspace_id):
    cursor = ""
    while cursor is not None:
        page = orbit(f"/api/v1/workspaces/{workspace_id}/members?limit=100{cursor}")
        yield from page["items"]
        cursor = page.get("next_cursor") and "&cursor=" + urllib.parse.quote(page["next_cursor"])


def tell(db, orbit, reader, note, people, kind, subject, text, later):
    """1 email per person, note and kind, to members who can read the note. `later` runs the sending."""
    using = account(db, reader.workspace_id)
    people = set(people) - {reader.user_id, None}
    if not using or not people:
        return
    try:
        found = [m for m in members(orbit, reader.workspace_id) if m["user_id"] in people and m.get("email")
                 and m["role"] != "guest"
                 and can_read(Reader(m["user_id"], reader.workspace_id, m["role"]), notes.item(note))]
    except OSError:
        print("No email sent: the member list could not be read", file=sys.stderr)
        return
    url = app_url(db, reader.workspace_id)
    body = f"{text}\n\n{url}/inbox\n" if url else f"{text}\n"
    addresses = [m["email"] for m in found if db.execute(
        "INSERT OR IGNORE INTO mail_sent VALUES (?, ?, ?)", (note["id"], m["user_id"], kind)).rowcount]

    def job():
        for address in addresses:
            try:
                send(using, address, subject, body)
            except notes.Refused as error:
                print(f"No email sent: {error.message}", file=sys.stderr)

    if addresses:
        later(job)


def items_waiting(db, orbit, reader, note, later):
    """After names are confirmed, each person with an item hears of it once."""
    named = inbox.voices(db, note["id"])
    found = notes.rows(db, inbox.SELECT + "WHERE p.note_id = ? AND p.state IN ('proposed', 'applied')", note["id"])
    tell(db, orbit, reader, note, [inbox.owner_of(row, named)[1] for row in found], "items",
         "An item waits for you", "An item from a meeting waits for you in CircleAI.", later)


def accepted_for(db, orbit, reader, proposal_id, later):
    """D3: a person who gets a task accepted by someone else is told, and can undo it."""
    row = notes.rows(db, inbox.SELECT + "WHERE p.id = ?", proposal_id)[0]
    person = inbox.owner_of(row, inbox.voices(db, row["note_id"]))[1]
    note = notes.rows(db, "SELECT * FROM notes WHERE id = ?", row["note_id"])[0]
    tell(db, orbit, reader, note, [person], f"accepted {proposal_id}", "A task was accepted for you",
         "Someone accepted a task for you. You can see it, and undo it, in CircleAI.", later)


def remind(db, now, orbit=None, later=None):
    """D4: a person who still has proposals waiting 24 hours after a recording gets one Inbox notice. Mail goes out only when mail is set up."""
    cutoff = (datetime.datetime.strptime(now, "%Y-%m-%dT%H:%M:%SZ") - datetime.timedelta(hours=24)).strftime("%Y-%m-%dT%H:%M:%SZ")
    found = notes.rows(
        db, "SELECT p.*, l.speaker, n.workspace_id, n.title AS note_title FROM proposals p JOIN notes n ON n.id = p.note_id "
        "LEFT JOIN proofs f ON f.proposal_id = p.id LEFT JOIN transcript_lines l ON l.note_id = p.note_id AND l.seq = f.seq "
        "WHERE p.state = 'proposed' AND p.created_at <= ?", cutoff)
    waiting = {}
    for row in found:
        named = inbox.voices(db, row["note_id"])
        person = inbox.owner_of(row, named)[1]
        if person:
            waiting.setdefault((person, row["note_id"]), []).append(row)
    queued = 0
    for (person, note_id), lines in waiting.items():
        if db.execute("INSERT OR IGNORE INTO note_reminders VALUES (?, ?, ?)", (person, note_id, now)).rowcount != 1:
            continue
        first = lines[0]
        db.execute(
            "INSERT INTO proposal_notices (user_id, note_id, workspace_id, title, count, created_at, read_at) "
            "VALUES (?, ?, ?, ?, ?, ?, NULL) ON CONFLICT (user_id, note_id) DO UPDATE SET "
            "count = excluded.count, created_at = excluded.created_at, read_at = NULL",
            (person, note_id, first["workspace_id"], first["note_title"], len(lines), now))
        queued += 1
        if orbit and later:
            note = notes.rows(db, "SELECT * FROM notes WHERE id = ?", note_id)[0]
            tell(db, orbit, Reader("reminder-job", first["workspace_id"], "owner"), note, [person], "reminder",
                 "Items are still waiting for you", "Items from a meeting are still waiting for you in CircleAI.", later)
    return queued
