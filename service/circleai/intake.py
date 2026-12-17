"""Intake forms (docs/build/INTAKE-FORMS.md, step 1): forms for signed-in members and invited guests. Their tickets wait in the Inbox."""
import json
import re
import uuid
from datetime import date, datetime, timedelta, timezone

from . import home, inbox, mail, shares
from .notes import Refused, rows
from .work import audit

KINDS = ("bug", "change", "question")
ACCESS = ("guests", "members")
TYPES = ("text", "longtext", "dropdown", "checkbox", "number", "date", "email", "note")
# the severity answer sets the priority of the task
PRIORITY = {"low": "low", "medium": "medium", "high": "high", "blocker": "urgent"}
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
        found = orbit(f"{base}/projects/{project_id}/milestones")["items"]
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


def _view(row):
    return {**{key: row[key] for key in ("id", "project_id", "milestone_id", "title", "intro", "kind", "access",
                                         "post_to", "limit_hour", "closed_at")},
            "fields": json.loads(row["fields_json"]), "show_email": bool(row["show_email"]), "month": row["month"],
            "link": f"/projects/{row['project_id']}/intake/{row['id']}"}


FORM = ("SELECT f.*, (SELECT COUNT(*) FROM intake_tickets t WHERE t.form_id = f.id AND t.created_at >= ?) AS month "
        "FROM intake_forms f WHERE f.workspace_id = ? ")


def _month():
    return inbox.now()[:8] + "01T00:00:00Z"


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
    return {"forms": [_view(row) for row in found], "can_manage": manager}


def one(db, reader, form_id, project_open):
    return _view(_form(db, reader, form_id, project_open))


def add(db, reader, project_id, body, project_open, orbit, base):
    _manage(reader)
    if not project_open(project_id):
        raise Refused(404, "Not found")
    values = {"kind": "bug", "access": "guests", **_values(reader, body, orbit, base, project_id)}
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
        if kind == "note":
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


def _send(db, form, key, name, email, guest, body, announce):
    """One ticket, counted and written in 1 statement, so that parallel presses cannot pass the limit."""
    if form["closed_at"]:
        raise Refused(403, "This form is closed")
    if not isinstance(body, dict):
        raise Refused(400, "Send the answers as a form")
    answers = _answers(json.loads(form["fields_json"]), body.get("answers"))
    title = _text(body.get("title"), "Give a title", 200)
    description = _text(body.get("description"), "Describe it", 5000)
    severity = str(answers.get("severity") or "").lower()
    made, since = str(uuid.uuid4()), (datetime.now(timezone.utc) - timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    done = db.execute(
        "INSERT INTO intake_tickets (id, workspace_id, project_id, form_id, seq, submitter, submitter_name, "
        "submitter_email, guest, title, description, answers_json, severity) "
        "SELECT ?, ?, ?, ?, (SELECT COALESCE(MAX(seq), 0) + 1 FROM intake_tickets WHERE workspace_id = ?), ?, ?, ?, ?, ?, ?, ?, ? "
        "WHERE (SELECT COUNT(*) FROM intake_tickets WHERE form_id = ? AND submitter = ? AND created_at >= ?) < ?",
        (made, form["workspace_id"], form["project_id"], form["id"], form["workspace_id"], key, name, email,
         int(guest), title, description, json.dumps(answers), severity if severity in PRIORITY else None,
         form["id"], key, since, form["limit_hour"])).rowcount
    if not done:
        raise Refused(429, "Too many tickets on this form. Try again in an hour.")
    seq = db.execute("SELECT seq FROM intake_tickets WHERE id = ?", (made,)).fetchone()[0]
    audit(db, form["workspace_id"], key, "intake.submit", made)
    if announce:
        label = ", ".join([_code(seq), *([severity.title()] if severity in PRIORITY else []), form["title"]])
        announce(f"**{title}**\n{label}\nFrom: {name}{f' ({email})' if form['show_email'] and email else ''}\n"
                 # the chat shows a whole address as a link, and not Markdown link text
                 + (f"{url}/inbox?tab=tickets" if (url := mail.app_url(db, form["workspace_id"])) else "Open it in the Inbox, Tickets tab."))
    return {"id": made, "code": _code(seq)}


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
    found = rows(db, TICKET + "WHERE t.id = ? AND t.workspace_id = ?", ticket_id, reader.workspace_id)
    # a member reads only the tickets they sent
    if not found or not project_open(found[0]["project_id"]) or not (
            home.can_edit(reader) or found[0]["submitter"] == f"u:{reader.user_id}"):
        raise Refused(404, "Not found")
    return found[0]


def _row(row, manager):
    return {**{key: row[key] for key in ("id", "project_id", "form_id", "title", "severity", "status", "task_id",
                                         "reply", "created_at", "decided_at", "kind", "milestone_id")},
            "code": _code(row["seq"]), "form": row["form_title"], "from": row["submitter_name"],
            "guest": bool(row["guest"]), **({"email": row["submitter_email"]} if manager else {})}


def listing_tickets(db, reader, project_open):
    manager = home.can_edit(reader)
    if reader.role == "guest":
        raise Refused(403, "Guests have no inbox here yet")
    found = rows(db, TICKET + "WHERE t.workspace_id = ?" + ("" if manager else " AND t.submitter = ?")
                 + " ORDER BY t.seq DESC LIMIT 500", reader.workspace_id, *([] if manager else [f"u:{reader.user_id}"]))
    found = [row for row in found if project_open(row["project_id"])]
    return {"waiting": [_row(r, manager) for r in found if r["status"] == "new"],
            "decided": [_row(r, manager) for r in found if r["status"] != "new"], "can_decide": manager}


def one_ticket(db, reader, ticket_id, project_open):
    row = _ticket(db, reader, ticket_id, project_open)
    labels = {f["id"]: f["label"] for f in json.loads(row["fields_json"])}
    twin = row["duplicate_of"] and db.execute("SELECT seq FROM intake_tickets WHERE id = ?", (row["duplicate_of"],)).fetchone()
    return {**_row(row, home.can_edit(reader)), "description": row["description"],
            "answers": [{"label": labels.get(k, k), "value": v} for k, v in json.loads(row["answers_json"]).items()],
            "duplicate_of": _code(twin[0]) if twin else None, "duplicate_of_id": row["duplicate_of"]}


def _move(db, reader, ticket_id, state, reply=None, twin=None):
    """One winner when 2 people press at once."""
    done = db.execute("UPDATE intake_tickets SET status = ?, decided_by = ?, decided_at = ?, reply = ?, duplicate_of = ? "
                      "WHERE id = ? AND status = 'new'", (state, reader.user_id, inbox.now(), reply, twin, ticket_id))
    if done.rowcount != 1:
        raise Refused(409, "Someone else already decided this")
    audit(db, reader.workspace_id, reader.user_id, "intake." + {"accepted": "accept", "rejected": "reject"}.get(state, "duplicate"), ticket_id)


def accept(db, reader, ticket_id, project_open, orbit, base):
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
    return {"task_id": made["id"]}


def reject(db, reader, ticket_id, body, project_open):
    _manage(reader)
    _ticket(db, reader, ticket_id, project_open)
    _move(db, reader, ticket_id, "rejected", _text(body.get("reply"), "Write a reply to say why", 500))


def duplicate(db, reader, ticket_id, body, project_open):
    _manage(reader)
    row = _ticket(db, reader, ticket_id, project_open)
    other = _ticket(db, reader, str(body.get("of") or ""), project_open)
    if other["id"] == ticket_id or other["project_id"] != row["project_id"]:
        raise Refused(400, "Pick another ticket of this project")
    _move(db, reader, ticket_id, "duplicate", None, other["id"])
    db.execute("UPDATE intake_tickets SET task_id = ? WHERE id = ?", (other["task_id"], ticket_id))
