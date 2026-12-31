"""Intake forms (docs/build/INTAKE-FORMS.md, step 1): forms for signed-in members and invited guests. Their tickets wait in the Inbox."""
import csv
import hashlib
import hmac
import io
import json
import re
import secrets
import sys
import uuid
from pathlib import Path
from datetime import date, datetime, timedelta, timezone

from . import dates, altcha, home, inbox, mail, shares
from .notes import orbit_list, Refused, rows
from .work import audit

KINDS = ("bug", "change", "question")
ACCESS = ("guests", "members")
TYPES = ("text", "longtext", "dropdown", "checkbox", "number", "date", "email", "note", "file")
# the severity answer sets the priority of the task
PRIORITY = {"low": "low", "medium": "medium", "high": "high", "blocker": "urgent"}
MAX_FILE = 10 * 1024 * 1024  # bytes, per file
MAX_FILES = 5  # per ticket
# what a file may be called, and the bytes it must start with (None: plain text). Nothing else is stored.
FILE_TYPES = {"png": b"\x89PNG\r\n\x1a\n", "jpg": b"\xff\xd8\xff", "jpeg": b"\xff\xd8\xff", "pdf": b"%PDF-", "txt": None, "csv": None, "log": None}
KEEP_REJECTED_DAYS = 90
PUBLIC_DAY = 20  # tickets a public form takes in a day, whoever sends them
# a public ticket is not read by anyone until its sender has confirmed the email
SHOWN = " AND t.held IS NULL AND NOT (t.public = 1 AND t.verified_at IS NULL)"
TICKET = ("SELECT t.*, f.title AS form_title, f.kind, f.milestone_id, f.fields_json FROM intake_tickets t "
          "JOIN intake_forms f ON f.id = t.form_id ")


def _manage(reader):
    # shortcut: the service has no project lead, so owners and admins stand in for "a lead the owner allows"
    if not home.can_edit(reader):
        raise Refused(403, "Only an owner or an admin can do this")


def _text(value, message, limit):
    text = value.strip()[:limit] if isinstance(value, str) else ""
    if not text:
        raise Refused(400, message)
    return text


def _pick(value, allowed, message):
    if value not in allowed:
        raise Refused(400, message)
    return value


def _fields(value):
    if not isinstance(value, list) or len(value) > 30:
        raise Refused(400, "Give up to 30 fields")
    seen, out = {"title", "description"}, []
    for field in value:
        field = field if isinstance(field, dict) else {}
        key, label = str(field.get("id") or ""), str(field.get("label") or "").strip()[:120]
        if not re.fullmatch(r"[\w-]{1,40}", key) or key in seen or not label or field.get("type") not in TYPES:
            raise Refused(400, "Each field needs its own id, a label and a type")
        options = [str(o).strip()[:80] for o in field.get("options") or [] if str(o).strip()][:20]
        if field["type"] == "dropdown" and not options:
            raise Refused(400, f"Give {label} at least one choice")
        seen.add(key)
        out.append({"id": key, "label": label, "type": field["type"], "required": bool(field.get("required")),
                    "options": options if field["type"] == "dropdown" else []})
    return out


def _values(reader, body, orbit, base, project_id):
    """The columns a request changes, checked."""
    out = {}
    if "title" in body:
        out["title"] = _text(body["title"], "Name the form", 120)
    if "intro" in body:
        out["intro"] = str(body["intro"] or "").strip()[:1000]
    if "kind" in body:
        out["kind"] = _pick(body["kind"], KINDS, "Pick bug, change or question")
    if body.get("access") == "public":
        raise Refused(400, "Public links are not available yet")
    if "access" in body:
        out["access"] = _pick(body["access"], ACCESS, "Pick invited guests or signed-in members")
    if "fields" in body:
        out["fields_json"] = json.dumps(_fields(body["fields"]))
    if body.get("milestone_id") is not None:
        found = orbit_list(orbit(f"{base}/projects/{project_id}/milestones"))
        if not any(m["id"] == body["milestone_id"] for m in found):
            raise Refused(404, "No such milestone")
    if "milestone_id" in body:
        out["milestone_id"] = body["milestone_id"]
    if "post_to" in body:
        out["post_to"] = _text(body["post_to"], "Pick a channel", 64) if body["post_to"] else None
    if "show_email" in body:
        if body["show_email"] is True and reader.role != "owner":
            raise Refused(403, "Only the owner can show the sender's email in chat")
        out["show_email"] = int(body["show_email"] is True)
    if "limit_hour" in body:
        limit = body["limit_hour"]
        if type(limit) is not int or not 1 <= limit <= 60:
            raise Refused(400, "Use 1 to 60 tickets an hour")
        out["limit_hour"] = limit
    if "closed" in body:
        out["closed_at"] = inbox.now() if body["closed"] is True else None
    return out


def _view(row, manager=False):
    return {**{key: row[key] for key in ("id", "project_id", "milestone_id", "title", "intro", "kind", "access",
                                         "post_to", "limit_hour", "closed_at")},
            "fields": json.loads(row["fields_json"]), "show_email": bool(row["show_email"]), "month": row["month"],
            "link": f"/projects/{row['project_id']}/intake/{row['id']}", "public": bool(row["public"]),
            # the public address is a key: only the people who set the form up see it
            "public_link": f"/f/{row['slug']}" if manager and row["public"] else None, **({"slug": row["slug"]} if manager else {})}


FORM = ("SELECT f.*, (SELECT COUNT(*) FROM intake_tickets t WHERE t.form_id = f.id AND t.held IS NULL AND t.created_at >= ?) AS month "
        "FROM intake_forms f WHERE f.workspace_id = ? ")


def _month():
    return dates.month_start()


def _form(db, reader, form_id, project_open):
    found = rows(db, FORM + "AND f.id = ?", _month(), reader.workspace_id, form_id)
    if not found or not project_open(found[0]["project_id"]):
        raise Refused(404, "Not found")
    return found[0]


def listing(db, reader, project_id, project_open):
    if not project_open(project_id):
        raise Refused(404, "Not found")
    manager = home.can_edit(reader)
    found = rows(db, FORM + "AND f.project_id = ?" + ("" if manager else " AND f.closed_at IS NULL")
                 + " ORDER BY f.created_at", _month(), reader.workspace_id, project_id)
    return {"forms": [_view(row, manager) for row in found], "can_manage": manager}


def one(db, reader, form_id, project_open):
    return _view(_form(db, reader, form_id, project_open), home.can_edit(reader))


def _public(db, reader, body, values, slug=None):
    """The link is off until the owner turns it on, and needs email so that senders can confirm and follow their ticket."""
    if "public" in body:
        if body["public"] is True and not mail.account(db, reader.workspace_id):
            raise Refused(400, "Set up email in Settings first, so senders can confirm their address")
        values["public"] = int(body["public"] is True)
    if values.get("public") and not slug or body.get("regenerate_link") is True:
        values["slug"] = secrets.token_urlsafe(16)


def add(db, reader, project_id, body, project_open, orbit, base):
    _manage(reader)
    if not project_open(project_id):
        raise Refused(404, "Not found")
    values = {"kind": "bug", "access": "guests", **_values(reader, body, orbit, base, project_id)}
    _public(db, reader, body, values)
    if "title" not in values:
        raise Refused(400, "Name the form")
    made = {"id": str(uuid.uuid4()), "workspace_id": reader.workspace_id, "project_id": project_id,
            "created_by": reader.user_id, **values}
    db.execute(f"INSERT INTO intake_forms ({', '.join(made)}) VALUES ({', '.join('?' * len(made))})", list(made.values()))
    audit(db, reader.workspace_id, reader.user_id, "intake.add", made["id"])
    return {"id": made["id"]}


def change(db, reader, form_id, body, project_open, orbit, base):
    _manage(reader)
    form = _form(db, reader, form_id, project_open)
    values = _values(reader, body, orbit, base, form["project_id"])
    _public(db, reader, body, values, form["slug"])
    if values:
        db.execute(f"UPDATE intake_forms SET {', '.join(key + ' = ?' for key in values)} WHERE id = ?",
                   [*values.values(), form_id])
    closing = "closed_at" in values and bool(values["closed_at"]) != bool(form["closed_at"])
    audit(db, reader.workspace_id, reader.user_id, ("intake.close" if values["closed_at"] else "intake.reopen")
          if closing else "intake.change", form_id)
    return {"ok": True}


def _answers(fields, given):
    given = given if isinstance(given, dict) else {}
    out = {}
    for field in fields:
        value, kind = given.get(field["id"]), field["type"]
        if kind in ("note", "file"):  # a file goes with the ticket, not with the answers
            continue
        if kind == "checkbox" and value is None:
            value = False
        if value is None or value == "":
            if field["required"]:
                raise Refused(400, f"Fill in {field['label']}")
            continue
        if kind in ("text", "email", "longtext", "dropdown", "date"):
            value = _text(value, f"Fill in {field['label']}", 300 if kind != "longtext" else 5000)
        if kind == "dropdown" and value not in field["options"]:
            raise Refused(400, f"Pick one of the choices for {field['label']}")
        if kind == "email" and not re.fullmatch(mail.ADDRESS, value):
            raise Refused(400, f"Type {field['label']} as name@example.com")
        if kind == "date":
            try:
                date.fromisoformat(value)
            except ValueError:
                raise Refused(400, f"{field['label']} is not a date") from None
        if kind == "number" and (type(value) not in (int, float) or abs(value) > 1e12):
            raise Refused(400, f"{field['label']} is not a number")
        if kind == "checkbox":
            if not isinstance(value, bool):
                raise Refused(400, f"{field['label']} is yes or no")
            if field["required"] and not value:
                raise Refused(400, f"Tick {field['label']}")
        out[field["id"]] = value
    return out


def _code(seq):
    return f"REQ-{seq}"


def _send(db, form, key, name, email, guest, body, announce, public=None, held=None):
    """One ticket, counted and written in 1 statement, so that parallel presses cannot pass the limit."""
    if form["closed_at"]:
        raise Refused(403, "This form is closed")
    if not isinstance(body, dict):
        raise Refused(400, "Send the answers as a form")
    if held == "honeypot":  # a robot fills anything, so keep what it sent for a member to judge
        answers, title, attached = {}, str(body.get("title") or "No title").strip()[:200], []
        description = str(body.get("description") or "").strip()[:5000]
    else:
        answers = _answers(json.loads(form["fields_json"]), body.get("answers"))
        title = _text(body.get("title"), "Give a title", 200)
        description = _text(body.get("description"), "Describe it", 5000)
    severity = str(answers.get("severity") or "").lower()
    if held != "honeypot":
        attached = _file_ids(db, form, key, body)
    if public and not held and not public["verify"]():
        return {"id": None, "code": f"REQ-{secrets.randbelow(900) + 100}"}  # a robot sees the same thanks and nothing is stored
    # shortcut: one rule, 3 or more links, until real spam shows what else to catch
    if public and not held and (title + description + json.dumps(answers)).lower().count("http") >= 3:
        held = "links"
    now = dates.now()
    made, since, day = str(uuid.uuid4()), (now - timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ"), (now - timedelta(days=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    done = db.execute(
        "INSERT INTO intake_tickets (id, workspace_id, project_id, form_id, seq, submitter, submitter_name, "
        "submitter_email, guest, title, description, answers_json, severity, public, ip_hash, token_hash, held) "
        "SELECT ?, ?, ?, ?, (SELECT COALESCE(MAX(seq), 0) + 1 FROM intake_tickets WHERE workspace_id = ?), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? "
        "WHERE (SELECT COUNT(*) FROM intake_tickets WHERE form_id = ? AND submitter = ? AND created_at >= ?) < ? "
        "AND (SELECT COUNT(*) FROM intake_tickets WHERE form_id = ? AND public = 1 AND created_at >= ?) < ?",
        (made, form["workspace_id"], form["project_id"], form["id"], form["workspace_id"], key, name, email,
         int(guest), title, description, json.dumps(answers), severity if severity in PRIORITY else None,
         int(bool(public)), public and public["ip_hash"], public and public["token_hash"](made), held,
         form["id"], key, since, form["limit_hour"], form["id"], day, PUBLIC_DAY if public else 10**9)).rowcount
    if not done:
        raise Refused(429, "Too many tickets on this form. Try again in an hour.")
    for file_id in attached:
        db.execute("UPDATE intake_files SET ticket_id = ? WHERE id = ?", (made, file_id))
    seq = db.execute("SELECT seq FROM intake_tickets WHERE id = ?", (made,)).fetchone()[0]
    audit(db, form["workspace_id"], key, "intake.submit", made)
    if announce and not public and not held:
        label = ", ".join([_code(seq), *([severity.title()] if severity in PRIORITY else []), form["title"]])
        announce(f"**{title}**\n{label}\nFrom: {name}{f' ({email})' if form['show_email'] and email else ''}\n"
                 # the chat shows a whole address as a link, and not Markdown link text
                 + (f"{url}/inbox?tab=tickets" if (url := mail.app_url(db, form["workspace_id"])) else "Open it in the Inbox, Tickets tab."))
    return {"id": made, "code": _code(seq), "held": held}


def submit(db, reader, form_id, body, project_open, orbit, base, name, email):
    """A signed-in member's ticket."""
    if reader.role == "guest":
        raise Refused(403, "Use the link you were given")
    form = _form(db, reader, form_id, project_open)

    def announce(text):
        # shortcut: posted once as the sender, because only a message's author may edit it in chat, so the card is not updated when the ticket moves
        try:
            orbit(f"{base}/chat/conversations/{form['post_to']}/messages", "POST", {"body": text, "nonce": str(uuid.uuid4())})
        except OSError:
            pass
    return _send(db, form, f"u:{reader.user_id}", name, email, False, body,
                 announce if form["post_to"] else None)


def _guest_form(db, token, form_id):
    share = shares.link(db, token)
    if shares.exists(share["workspace_id"], share["project_id"]) is not True:
        raise Refused(404, shares.GONE)
    found = rows(db, FORM + "AND f.id = ? AND f.project_id = ? AND f.access = 'guests'", _month(),
                 share["workspace_id"], form_id, share["project_id"])
    if not found:
        raise Refused(404, "Not found")
    return share, found[0]


def guest_form(db, token, form_id):
    return _view(_guest_form(db, token, form_id)[1])


def guest_submit(db, token, form_id, body):
    """An invited guest's ticket. It lands in the Inbox only: the guest has no chat."""
    share, form = _guest_form(db, token, form_id)
    return _send(db, form, f"s:{share['id']}", share["guest_name"], share["email"], True, body, None)


def _ticket(db, reader, ticket_id, project_open):
    found = rows(db, TICKET + "WHERE t.id = ? AND t.workspace_id = ?" + SHOWN, ticket_id, reader.workspace_id)
    # a member reads only the tickets they sent
    if not found or not project_open(found[0]["project_id"]) or not (
            home.can_edit(reader) or found[0]["submitter"] == f"u:{reader.user_id}"):
        raise Refused(404, "Not found")
    return found[0]


def _row(row, manager):
    return {**{key: row[key] for key in ("id", "project_id", "form_id", "title", "severity", "status", "task_id",
                                         "reply", "created_at", "decided_at", "kind", "milestone_id")},
            "code": _code(row["seq"]), "form": row["form_title"], "from": row["submitter_name"],
            "guest": bool(row["guest"]), "public": bool(row["public"]), "verified": bool(row["verified_at"]),
            **({"email": row["submitter_email"]} if manager else {})}


def listing_tickets(db, reader, project_open):
    manager = home.can_edit(reader)
    if reader.role == "guest":
        raise Refused(403, "Guests have no inbox here yet")
    found = rows(db, TICKET + "WHERE t.workspace_id = ?" + SHOWN + ("" if manager else " AND t.submitter = ?")
                 + " ORDER BY t.seq DESC LIMIT 500", reader.workspace_id, *([] if manager else [f"u:{reader.user_id}"]))
    found = [row for row in found if project_open(row["project_id"])]
    spam = rows(db, TICKET + "WHERE t.workspace_id = ? AND t.held IS NOT NULL ORDER BY t.seq DESC LIMIT 500", reader.workspace_id) if manager else []
    return {"spam": [{**_row(r, manager), "held": r["held"]} for r in spam if project_open(r["project_id"])],
            "waiting": [_row(r, manager) for r in found if r["status"] == "new"],
            "decided": [_row(r, manager) for r in found if r["status"] != "new"], "can_decide": manager}


def one_ticket(db, reader, ticket_id, project_open):
    row = _ticket(db, reader, ticket_id, project_open)
    labels = {f["id"]: f["label"] for f in json.loads(row["fields_json"])}
    twin = row["duplicate_of"] and db.execute("SELECT seq FROM intake_tickets WHERE id = ?", (row["duplicate_of"],)).fetchone()
    return {**_row(row, home.can_edit(reader)), "description": row["description"],
            "answers": [{"label": labels.get(k, k), "value": v} for k, v in json.loads(row["answers_json"]).items()],
            "duplicate_of": _code(twin[0]) if twin else None, "duplicate_of_id": row["duplicate_of"],
            "replies": _replies(db, ticket_id), "files": _files(db, ticket_id)}


def _move(db, reader, ticket_id, state, reply=None, twin=None):
    """One winner when 2 people press at once."""
    done = db.execute("UPDATE intake_tickets SET status = ?, decided_by = ?, decided_at = ?, reply = ?, duplicate_of = ? "
                      "WHERE id = ? AND status = 'new'", (state, reader.user_id, inbox.now(), reply, twin, ticket_id))
    if done.rowcount != 1:
        raise Refused(409, "Someone else already decided this")
    audit(db, reader.workspace_id, reader.user_id, "intake." + {"accepted": "accept", "rejected": "reject"}.get(state, "duplicate"), ticket_id)


def accept(db, reader, ticket_id, project_open, orbit, base, reply=None, name="The team", later=None):
    _manage(reader)
    row = _ticket(db, reader, ticket_id, project_open)
    _move(db, reader, ticket_id, "accepted")
    labels = {f["id"]: f["label"] for f in json.loads(row["fields_json"])}
    lines = [f"**{labels.get(k, k)}:** {v}" for k, v in json.loads(row["answers_json"]).items()]
    # the email stays out: a task is read by every member of the project
    text = "\n\n".join([row["description"], *(["\n".join(lines)] if lines else []),
                        f"Sent by {row['submitter_name']} through {row['form_title']} ({_code(row['seq'])})"])
    task = {"project_id": row["project_id"], "status_id": inbox.first_status(orbit, base, row["project_id"]),
            "title": row["title"], "description": text, "priority": PRIORITY.get(row["severity"], "none"), "assignee_ids": []}
    if row["milestone_id"]:
        task["milestone_id"] = row["milestone_id"]
    try:
        made = orbit(f"{base}/tasks", "POST", task)
    except BaseException:
        db.execute("UPDATE intake_tickets SET status = 'new', decided_by = NULL, decided_at = NULL WHERE id = ?", (ticket_id,))
        raise
    db.execute("UPDATE intake_tickets SET task_id = ? WHERE id = ?", (made["id"], ticket_id))
    reply = reply.strip()[:500] if isinstance(reply, str) else ""
    if reply:
        _reply(db, ticket_id, name, reply)
    _tell(db, row, f"{_code(row['seq'])} was accepted", f"Your report {_code(row['seq'])}, {row['title']}, was accepted as a task.\n\n{reply}".strip(), later)
    return {"task_id": made["id"]}


def reject(db, reader, ticket_id, body, project_open, name="The team", later=None):
    _manage(reader)
    row = _ticket(db, reader, ticket_id, project_open)
    reply = _text(body.get("reply"), "Write a reply to say why", 500)
    _move(db, reader, ticket_id, "rejected", reply)
    _reply(db, ticket_id, name, reply)
    _tell(db, row, f"{_code(row['seq'])} was closed", f"Your report {_code(row['seq'])}, {row['title']}, was not taken on.\n\n{reply}", later)


def duplicate(db, reader, ticket_id, body, project_open, later=None):
    _manage(reader)
    row = _ticket(db, reader, ticket_id, project_open)
    other = _ticket(db, reader, str(body.get("of") or ""), project_open)
    if other["id"] == ticket_id or other["project_id"] != row["project_id"]:
        raise Refused(400, "Pick another ticket of this project")
    _move(db, reader, ticket_id, "duplicate", None, other["id"])
    db.execute("UPDATE intake_tickets SET task_id = ? WHERE id = ?", (other["task_id"], ticket_id))
    _tell(db, row, f"{_code(row['seq'])} was already reported",
          f"Your report {_code(row['seq'])}, {row['title']}, was already reported as {_code(other['seq'])}. You can follow it there.", later)


def _reply(db, ticket_id, author, body, mine=0):
    db.execute("INSERT INTO intake_replies (ticket_id, author, body, from_submitter) VALUES (?, ?, ?, ?)", (ticket_id, author, body, mine))


def _replies(db, ticket_id):
    return [{"author": r["author"], "body": r["body"], "at": r["created_at"], "mine": bool(r["from_submitter"])}
            for r in rows(db, "SELECT * FROM intake_replies WHERE ticket_id = ? ORDER BY id", ticket_id)]


def _token(db, ticket_id):
    """The status link's secret. The server can make it again for later emails, and stores only its hash."""
    return hmac.new(altcha.key(db), f"status:{ticket_id}".encode(), "sha256").hexdigest()


def _hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def _mail(db, workspace_id, address, subject, text, later):
    using, url = mail.account(db, workspace_id), mail.app_url(db, workspace_id)
    if not (using and url and address and later):
        return

    def job():
        try:
            mail.send(using, address, subject, text)
        except Refused as error:
            print(f"No email sent: {error.message}", file=sys.stderr)
    later(job)


def _confirm_mail(db, workspace_id, email, code, title, ticket_id, later):
    _mail(db, workspace_id, email, f"We received {code}",
          f"Thank you. We received {code}: {str(title).strip()[:200]}.\n\nConfirm your email and follow what happens next: "
          f"{mail.app_url(db, workspace_id)}/intake/status/{_token(db, ticket_id)}\n", later)


def release(db, reader, ticket_id, project_open, later):
    """A held ticket becomes a normal one, and its sender gets the confirm email a normal one gets."""
    row = _held(db, reader, ticket_id, project_open)
    db.execute("UPDATE intake_tickets SET held = NULL WHERE id = ?", (ticket_id,))
    audit(db, reader.workspace_id, reader.user_id, "intake.release", ticket_id)
    if row["public"] and row["submitter_email"]:
        _confirm_mail(db, row["workspace_id"], row["submitter_email"], _code(row["seq"]), row["title"], ticket_id, later)
    return {"ok": True}


def discard(db, reader, ticket_id, project_open, files):
    _held(db, reader, ticket_id, project_open)
    _erase(db, files, "id = ?", ticket_id)
    audit(db, reader.workspace_id, reader.user_id, "intake.discard", ticket_id)
    return {"ok": True}


def _held(db, reader, ticket_id, project_open):
    _manage(reader)
    found = rows(db, TICKET + "WHERE t.id = ? AND t.workspace_id = ? AND t.held IS NOT NULL", ticket_id, reader.workspace_id)
    if not found or not project_open(found[0]["project_id"]):
        raise Refused(404, "Not found")
    return found[0]


def _tell(db, row, subject, text, later):
    """Email to the sender of a public ticket, with the link to its status page. Members and guests read the Inbox."""
    if row["public"] and row["verified_at"]:
        _mail(db, row["workspace_id"], row["submitter_email"], subject,
              f"{text}\n\nStatus: {mail.app_url(db, row['workspace_id'])}/intake/status/{_token(db, row['id'])}\n", later)


def _public_row(db, slug):
    found = isinstance(slug, str) and len(slug) <= 64 and rows(db, "SELECT * FROM intake_forms WHERE slug = ? AND public = 1", slug)
    if not found:
        raise Refused(404, "This form does not exist")
    return found[0]


def public_form(db, slug):
    """What the page of a public link needs, and no project data."""
    form = _public_row(db, slug)
    return {"title": form["title"], "intro": form["intro"], "fields": json.loads(form["fields_json"]),
            "closed": bool(form["closed_at"]), "captcha": True}


def public_challenge(db, slug):
    _public_row(db, slug)
    return altcha.challenge(db)


def public_submit(db, slug, body, ip, later):
    """A ticket from anyone with the link. A robot gets the same thanks as a person, and its ticket waits in Spam."""
    form = _public_row(db, slug)
    if not isinstance(body, dict):
        raise Refused(400, "Send the answers as a form")
    if form["closed_at"]:
        raise Refused(403, "This form is closed")
    robot = bool(body.get("website"))  # the honeypot: a field no person sees
    email = str(body.get("email") or "").strip()[:200]
    if not robot and not re.fullmatch(mail.ADDRESS, email):
        raise Refused(400, "Type your email as name@example.com")
    name = str(body.get("name") or "").strip()[:100] or "Anonymous"
    held = "honeypot" if robot else None
    ip_hash = _ip_hash(db, ip)
    public = {"ip_hash": ip_hash, "token_hash": lambda ticket_id: _hash(_token(db, ticket_id)),
              "verify": lambda: altcha.verify(db, str(body.get("altcha") or ""))}
    sent = _send(db, form, f"p:{ip_hash}", name, email, False, body, None, public, held)
    if sent["id"] and not sent["held"]:
        _confirm_mail(db, form["workspace_id"], email, sent["code"], body.get("title"), sent["id"], later)
    return {"code": sent["code"]}


def _by_token(db, token):
    found = isinstance(token, str) and len(token) <= 100 and rows(db, TICKET + "WHERE t.token_hash = ?", _hash(token))
    if not found:
        raise Refused(404, "Not found")
    return found[0]


def status(db, token):
    """The status page of a sender: what happened and what the team wrote, never an internal comment."""
    row = _by_token(db, token)
    return {"code": _code(row["seq"]), "title": row["title"], "form": row["form_title"], "sent_at": row["created_at"],
            "verified_at": row["verified_at"], "status": row["status"], "decided_at": row["decided_at"],
            "replies": _replies(db, row["id"]), "twin": _twin(db, row), "can_note": bool(row["verified_at"]) and row["status"] in ("new", "accepted")}


def confirm(db, token):
    row = _by_token(db, token)
    db.execute("UPDATE intake_tickets SET verified_at = ? WHERE id = ? AND verified_at IS NULL", (inbox.now(), row["id"]))
    return status(db, token)


def note(db, token, body):
    row = _by_token(db, token)
    if not row["verified_at"]:
        raise Refused(403, "Confirm your email first")
    if row["status"] not in ("new", "accepted"):
        raise Refused(409, "This ticket is closed")
    text = _text(body.get("body") if isinstance(body, dict) else None, "Write a note first", 2000)
    since = (dates.now() - timedelta(days=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    done = db.execute("INSERT INTO intake_replies (ticket_id, author, body, from_submitter) SELECT ?, ?, ?, 1 "
                      "WHERE (SELECT COUNT(*) FROM intake_replies WHERE ticket_id = ? AND from_submitter = 1 AND created_at >= ?) < 10",
                      (row["id"], row["submitter_name"], text, row["id"], since)).rowcount
    if not done:
        raise Refused(429, "Too many notes today. Try again tomorrow.")
    return {"ok": True}


def _twin(db, row):
    """A merged ticket shows the state of the one it was merged into."""
    found = row["duplicate_of"] and rows(db, "SELECT seq, status FROM intake_tickets WHERE id = ?", row["duplicate_of"])
    return {"code": _code(found[0]["seq"]), "status": found[0]["status"]} if found else None


def _files(db, ticket_id):
    return [{"id": r["id"], "name": r["name"], "size": r["size"]} for r in rows(db, "SELECT * FROM intake_files WHERE ticket_id = ? ORDER BY created_at, id", ticket_id)]


def _file_ids(db, form, key, body):
    """The files a sender wants on this ticket: their own, not on another ticket yet, and the form has a file field."""
    wanted, fields = body.get("files") or [], json.loads(form["fields_json"])
    asks = [field for field in fields if field["type"] == "file"]
    if not isinstance(wanted, list) or len(wanted) > MAX_FILES or any(not isinstance(i, str) for i in wanted):
        raise Refused(400, f"Attach up to {MAX_FILES} files")
    if wanted and not asks:
        raise Refused(400, "This form takes no files")
    for field in asks:
        if field["required"] and not wanted:
            raise Refused(400, f"Fill in {field['label']}")
    if wanted:
        found = rows(db, "SELECT id FROM intake_files WHERE form_id = ? AND owner = ? AND ticket_id IS NULL AND id IN (%s)" % ",".join("?" * len(wanted)),
                     form["id"], key, *wanted)
        if len(found) != len(set(wanted)):
            raise Refused(400, "A file was not found. Upload it again.")
    return list(dict.fromkeys(wanted))


def _store(db, files, form, key, name, data, day_cap=None):
    """One upload. Only listed types, by their first bytes, under a name of its own and no extension, so nothing on disk can run."""
    if not form["fields_json"] or not any(f["type"] == "file" for f in json.loads(form["fields_json"])):
        raise Refused(400, "This form takes no files")
    name = re.sub(r"[^\w.\- ]", "_", Path(str(name).replace("\\", "/")).name).strip()[:100]
    kind = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if kind not in FILE_TYPES:
        raise Refused(400, "This file type is not allowed. Use png, jpg, pdf, txt, csv or log.")
    if len(data) > MAX_FILE:
        raise Refused(413, "This file is over 10 MB")
    if not data or (FILE_TYPES[kind] and not data.startswith(FILE_TYPES[kind])) or (not FILE_TYPES[kind] and b"\x00" in data[:8192]):
        raise Refused(400, "This file is empty or not what its name says")
    hour = (dates.now() - timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    if db.execute("SELECT COUNT(*) FROM intake_files WHERE form_id = ? AND owner = ? AND created_at >= ?", (form["id"], key, hour)).fetchone()[0] >= 2 * MAX_FILES:
        raise Refused(429, "Too many files. Try again in an hour.")
    if day_cap and db.execute("SELECT COUNT(*) FROM intake_files WHERE form_id = ? AND created_at >= ?",
                              (form["id"], (dates.now() - timedelta(days=1)).strftime("%Y-%m-%dT%H:%M:%SZ"))).fetchone()[0] >= day_cap:
        raise Refused(429, "This form takes no more files today.")
    made = str(uuid.uuid4())
    folder = Path(files) / "intake"
    folder.mkdir(parents=True, exist_ok=True)
    (folder / made).write_bytes(data)
    db.execute("INSERT INTO intake_files (id, workspace_id, form_id, owner, name, size) VALUES (?, ?, ?, ?, ?, ?)",
               (made, form["workspace_id"], form["id"], key, name, len(data)))
    return {"id": made, "name": name, "size": len(data)}


def upload_member(db, files, reader, form_id, project_open, name, data):
    if reader.role == "guest":
        raise Refused(403, "Use the link you were given")
    return _store(db, files, _form(db, reader, form_id, project_open), f"u:{reader.user_id}", name, data)


def upload_guest(db, files, token, form_id, name, data):
    share, form = _guest_form(db, token, form_id)
    return _store(db, files, form, f"s:{share['id']}", name, data)


def upload_public(db, files, slug, ip, name, data):
    form = _public_row(db, slug)
    if form["closed_at"]:
        raise Refused(403, "This form is closed")
    return _store(db, files, form, f"p:{_ip_hash(db, ip)}", name, data, day_cap=PUBLIC_DAY * MAX_FILES)


def _ip_hash(db, ip):
    return hashlib.sha256(altcha.key(db) + str(ip).encode()).hexdigest()[:32]


def download(db, files, reader, ticket_id, file_id, project_open):
    """For the people who may read the ticket. The caller sends it as an attachment, never inline."""
    _ticket(db, reader, ticket_id, project_open)
    found = rows(db, "SELECT * FROM intake_files WHERE id = ? AND ticket_id = ?", file_id, ticket_id)
    if not found:
        raise Refused(404, "Not found")
    return found[0]["name"], (Path(files) / "intake" / file_id).read_bytes()


def guest_forms(db, token):
    """What the guest page lists: the open forms of the shared project that invited guests may fill in."""
    share = shares.link(db, token)
    if shares.exists(share["workspace_id"], share["project_id"]) is not True:
        raise Refused(404, shares.GONE)
    found = rows(db, FORM + "AND f.project_id = ? AND f.access = 'guests' AND f.closed_at IS NULL ORDER BY f.created_at", _month(), share["workspace_id"], share["project_id"])
    return {"forms": [{key: row[key] for key in ("id", "title", "intro", "kind")} for row in found]}


def _drop_files(db, files, where, *args):
    for row in rows(db, f"SELECT id FROM intake_files WHERE {where}", *args):
        (Path(files) / "intake" / row["id"]).unlink(missing_ok=True)
    db.execute(f"DELETE FROM intake_files WHERE {where}", args)


def _erase(db, files, where, *args):
    """Tickets with their files and replies. The tasks made from them stay."""
    found = rows(db, f"SELECT id FROM intake_tickets WHERE {where}", *args)
    for row in found:
        _drop_files(db, files, "ticket_id = ?", row["id"])
        db.execute("DELETE FROM intake_replies WHERE ticket_id = ?", (row["id"],))
        db.execute("DELETE FROM intake_tickets WHERE id = ?", (row["id"],))
    return len(found)


def remove(db, reader, form_id, project_open, files):
    """Only the owner. The form goes with all its tickets, their files and replies, because a ticket cannot outlive its form."""
    if reader.role != "owner":
        raise Refused(403, "Only the owner can delete a form")
    _form(db, reader, form_id, project_open)
    count = _erase(db, files, "form_id = ?", form_id)
    _drop_files(db, files, "form_id = ?", form_id)
    db.execute("DELETE FROM intake_forms WHERE id = ?", (form_id,))
    audit(db, reader.workspace_id, reader.user_id, "intake.delete", form_id)
    return {"deleted_tickets": count}


def sweep(db, files):
    """The hourly job: rejected tickets and every ticket's answers after 90 days, and uploads that never got a ticket after a day."""
    now = dates.now()
    stamp = lambda days: (now - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")
    _erase(db, files, "status = 'rejected' AND decided_at < ?", stamp(KEEP_REJECTED_DAYS))
    _drop_files(db, files, "ticket_id IS NULL AND created_at < ?", stamp(1))
    # the privacy line promises this: answers go after 90 days, the ticket row (a count) stays
    db.execute("UPDATE intake_tickets SET answers_json = '{}' WHERE answers_json != '{}' AND created_at < ?", (stamp(KEEP_REJECTED_DAYS),))


def export_csv(db, reader, project_open):
    _manage(reader)
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(["Code", "Form", "Title", "Status", "Severity", "Kind", "From", "Email", "Guest", "Sent", "Decided", "Reply"])
    # a cell that starts with = + - @ would run as a formula in a spreadsheet
    safe = lambda value: "'" + value if isinstance(value, str) and value[:1] in ("=", "+", "-", "@", "\t", "\r") else value
    found = rows(db, TICKET + "WHERE t.workspace_id = ?" + SHOWN + " ORDER BY t.seq", reader.workspace_id)
    for row in found:
        if project_open(row["project_id"]):
            writer.writerow([safe(value) for value in (_code(row["seq"]), row["form_title"], row["title"], row["status"], row["severity"] or "", row["kind"],
                                                       row["submitter_name"], row["submitter_email"] or "", "yes" if row["guest"] else "no",
                                                       row["created_at"], row["decided_at"] or "", row["reply"] or "")])
    return out.getvalue()
