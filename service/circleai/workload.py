"""Workload: who carries how much, whether they meet their objectives, and asking a colleague for help.
Estimates live on the Orbit task (its `estimate` field), so this service stores only the unit, the capacity of a person and help requests."""
import uuid
from datetime import date, datetime, timedelta, timezone

from . import objectives
from .notes import Refused, rows
from .objectives import is_admin, now
from .work import features as marked_features

UNITS = ("points", "hours")
DEFAULT_WEEK = {"points": 10.0, "hours": 40.0}
SCALE = {"week": 1, "month": 4.33, "quarter": 13, "year": 52}
MISSING_ESTIMATE = 1  # a task without an estimate counts as 1 point or 1 hour
TREND = 6
SPRINT_DAYS = 14  # shortcut: a sprint without a cycle in Orbit is 2 calendar weeks, replace when every project has cycles


def unit_of(db, workspace_id):
    found = db.execute("SELECT unit FROM workload_setting WHERE workspace_id = ?", (workspace_id,)).fetchone()
    return found[0] if found else "points"


def set_unit(db, reader, body):
    if not is_admin(reader):
        raise Refused(403, "Only an owner or admin sets the unit.")
    if body.get("unit") not in UNITS:
        raise Refused(400, "The unit is points or hours.")
    db.execute("INSERT INTO workload_setting (workspace_id, unit) VALUES (?, ?) ON CONFLICT (workspace_id) DO UPDATE SET unit = excluded.unit",
               (reader.workspace_id, body["unit"]))
    return {"unit": body["unit"]}


def _amount(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not 0 <= value <= 1000:
        raise Refused(400, "Capacity is a number from 0 to 1000.")
    return float(value)


def set_capacity(db, base, reader, user_id, body):
    """One person (user_id) or many ({"capacities": [{"user_id", "amount"}]}), owners and admins only."""
    if not is_admin(reader):
        raise Refused(403, "Only an owner or admin sets capacity.")
    items = body.get("capacities") if user_id is None else [{"user_id": user_id, "amount": body.get("amount")}]
    if not isinstance(items, list) or not items:
        raise Refused(400, "Send the capacities to save.")
    checked = []
    for item in items:
        if item.get("user_id") not in base.members:
            raise Refused(404, "Not a member of this workspace.")
        checked.append((reader.workspace_id, item["user_id"], _amount(item.get("amount"))))
    db.executemany("INSERT INTO member_capacity (workspace_id, user_id, amount) VALUES (?, ?, ?) "
                   "ON CONFLICT (workspace_id, user_id) DO UPDATE SET amount = excluded.amount", checked)
    return {"saved": len(checked)}


def settings(db, base, reader):
    unit = unit_of(db, reader.workspace_id)
    stored = {r[0]: r[1] for r in db.execute("SELECT user_id, amount FROM member_capacity WHERE workspace_id = ?", (reader.workspace_id,))}
    return {"unit": unit, "default_week": DEFAULT_WEEK[unit], "set": sorted(stored),
            "capacity": {u: stored.get(u, DEFAULT_WEEK[unit]) for u in base.members if is_admin(reader) or u == reader.user_id}}


def set_estimate(base, reader, task_id, body):
    """Writes the estimate to the Orbit task, so every other screen sees the same number."""
    task = base.orbit(f"{base.base}/tasks/{task_id}")
    if not is_admin(reader) and reader.user_id not in (task.get("assignee_ids") or []):
        raise Refused(403, "Only an owner, an admin or the assignee sets the estimate.")
    value = body.get("estimate")
    if value is not None and (isinstance(value, bool) or not isinstance(value, int) or value < 0):
        raise Refused(400, "An estimate is a whole number or empty.")
    base.orbit(f"{base.base}/tasks/{task_id}", "PATCH", {"expected_version": task["version"], "estimate": value})
    return {"estimate": value}


def _day(value):
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value / 1000, timezone.utc).date().isoformat()
    return (value or "")[:10]


def _monday(day):
    return day - timedelta(days=day.weekday())


def _cycles(base, project_ids):
    found = []
    for pid in project_ids:
        try:
            found += [(_day(c.get("starts_at")), _day(c.get("ends_at"))) for c in base.read(f"{base.base}/projects/{pid}/cycles")]
        except OSError:
            pass  # a project that refuses its cycles has none for this page
    return [(s, e) for s, e in found if s and e]


def span(period, anchor, cycles=()):
    """The first and last day of the period holding `anchor`, and its length in weeks."""
    if period == "week":
        start = _monday(anchor)
        return start, start + timedelta(days=6), 1
    if period == "sprint":
        day = anchor.isoformat()
        hit = next(((s, e) for s, e in sorted(cycles) if s <= day <= e), None)
        if hit:
            start, end = date.fromisoformat(hit[0]), date.fromisoformat(hit[1])
        else:
            start = _monday(anchor) - timedelta(weeks=(_monday(anchor).toordinal() // 7) % 2)
            end = start + timedelta(days=SPRINT_DAYS - 1)
        return start, end, ((end - start).days + 1) / 7
    label = {"month": f"{anchor:%Y-%m}", "quarter": f"{anchor.year}-Q{(anchor.month - 1) // 3 + 1}", "year": str(anchor.year)}.get(period)
    if not label:
        raise Refused(400, "The period is sprint, week, month, quarter or year.")
    start, end = objectives.period_range(label)
    return start, end, SCALE[period]


def _tasks(base, project_ids):
    """Every counted task of the chosen projects with its project, and which of them are features."""
    base.prefetch(project_ids)
    found = []
    for pid in project_ids:
        tasks, _ = base.work(pid)
        marked = marked_features(base.db, base.reader.workspace_id, pid)
        try:
            labels = {x["id"]: str(x.get("name") or "").casefold() for x in base.read(f"{base.base}/projects/{pid}/labels")}
        except OSError:
            labels = {}
        for t in tasks:
            feature = t["id"] in marked or "feature" in {labels.get(i) for i in t.get("label_ids") or []}
            found.append({**t, "project_id": pid, "feature": feature,
                          "points": t.get("estimate") if t.get("estimate") is not None else MISSING_ESTIMATE,
                          "due": _day(t.get("due_at")), "finished": _day(t.get("completed_at") or t.get("updated_at"))})
    return found


def _measure(tasks, user_id, start, end, today):
    s, e, t0 = start.isoformat(), end.isoformat(), today.isoformat()
    mine = [t for t in tasks if user_id in (t.get("assignee_ids") or [])]
    open_ = [t for t in mine if not t["done"]]
    current = s <= t0 <= e
    counted = [t for t in open_ if t["due"] and (s <= t["due"] <= e or (current and t["due"] < t0))]
    done = [t for t in mine if t["done"] and s <= t["finished"] <= e]
    return {"load": sum(t["points"] for t in counted), "done": sum(t["points"] for t in done),
            "overdue": sum(1 for t in open_ if t["due"] and t["due"] < t0), "blocked": sum(1 for t in open_ if t["is_blocked"]),
            "features_done": sum(1 for t in done if t["feature"])}, done


def _objectives(base, user_id, period, start, today):
    label = {"year": str(start.year), "quarter": f"{start.year}-Q{(start.month - 1) // 3 + 1}"}.get(period, f"{start:%Y-%m}")
    found = []
    for objective in objectives.shown(base.db, base.reader, label):
        mine = [kr for kr in rows(base.db, "SELECT * FROM key_results WHERE objective_id = ? AND deleted_at IS NULL", objective["id"])
                if kr["owner_id"] == user_id and objectives.sees(base.reader, objective, kr["unit"])]
        if mine:
            closed = objectives.closing(base.db, base.reader.workspace_id, objective["period"])
            found.append((objective, [objectives.key_result(base, objective, kr, today, closed) for kr in mine]))
    return found


def _summary(found):
    states = []
    for _, krs in found:
        got = [k["state"] for k in krs]
        states.append("achieved" if all(s == "done" for s in got) else "at_risk" if "at_risk" in got else "on_track")
    percents = [k["percent"] for _, krs in found for k in krs if k["percent"] is not None]
    return {"total": len(found), "on_track": states.count("on_track"), "at_risk": states.count("at_risk"),
            "achieved": states.count("achieved"), "avg_progress": round(sum(percents) / len(percents)) if percents else None}


def _who(base, reader, user_id=None):
    if reader.role == "guest":
        raise Refused(403, "You cannot see this page.")
    if is_admin(reader):
        return [user_id] if user_id else list(base.members)
    if user_id not in (None, reader.user_id):
        raise Refused(403, "You can only see your own workload.")
    return [reader.user_id]


def _projects(base, project_id):
    if project_id and not base.knows(project_id):
        raise Refused(404, "Not found")
    return [project_id] if project_id else list(base.projects)


def _range(query, base, project_ids, today):
    period = query.get("period") or "week"
    anchor = date.fromisoformat(query["from"]) if query.get("from") else today
    cycles = _cycles(base, project_ids) if period == "sprint" else ()
    return (period, *span(period, anchor, cycles), cycles)


def team(db, base, reader, query, today=None):
    today = today or date.today()
    who = _who(base, reader)
    project_ids = _projects(base, query.get("project_id"))
    period, start, end, weeks, cycles = _range(query, base, project_ids, today)
    tasks, unit = _tasks(base, project_ids), unit_of(db, reader.workspace_id)
    stored = {r[0]: r[1] for r in db.execute("SELECT user_id, amount FROM member_capacity WHERE workspace_id = ?", (reader.workspace_id,))}
    back = []  # the periods before this one, oldest first, ending at the one before
    edge = start
    for _ in range(TREND):
        edge = span(period, edge - timedelta(days=1), cycles)[0]
        back.append(edge)
    members = []
    for uid in who:
        capacity = round(stored.get(uid, DEFAULT_WEEK[unit]) * weeks, 1)
        measured, _ = _measure(tasks, uid, start, end, today)
        trend = []
        for s in reversed(back):
            _, e, _ = span(period, s, cycles)
            past, _ = _measure(tasks, uid, s, e, today)
            trend.append({"from": s.isoformat(), "load": past["load"], "done": past["done"]})
        members.append({"user": base.person(uid), "capacity": capacity, **measured,
                        "objectives": _summary(_objectives(base, uid, period, start, today)), "trend": trend})
    return {"unit": unit, "period": period, "from": start.isoformat(), "to": end.isoformat(), "members": members}


def member(db, base, reader, user_id, query, today=None):
    today = today or date.today()
    _who(base, reader, user_id)
    if user_id not in base.members:
        raise Refused(404, "Not found")
    project_ids = _projects(base, query.get("project_id"))
    period, start, end, _, _ = _range(query, base, project_ids, today)
    tasks = _tasks(base, project_ids)
    measured, done = _measure(tasks, user_id, start, end, today)
    by_week = {}
    for t in tasks:
        if user_id in (t.get("assignee_ids") or []) and not t["done"] and t["due"] and t["due"] <= end.isoformat():
            week = _monday(date.fromisoformat(t["due"])).isoformat()
            by_week.setdefault(week, []).append({"id": t["id"], "title": t["title"], "project_id": t["project_id"], "due": t["due"], "points": t["points"], "blocked": t["is_blocked"], "version": t.get("version")})
    found = _objectives(base, user_id, period, start, today)
    year = [t for t in tasks if user_id in (t.get("assignee_ids") or []) and t["done"] and t["feature"] and t["finished"][:4] == str(start.year)]
    monthly = {f"{start.year}-{m:02}": sum(1 for t in year if t["finished"][5:7] == f"{m:02}") for m in range(1, 13)}
    return {"unit": unit_of(db, reader.workspace_id), "user": base.person(user_id), "period": period, "from": start.isoformat(), "to": end.isoformat(),
            **measured, "weeks": [{"week": w, "tasks": ts} for w, ts in sorted(by_week.items())],
            "key_results": [{"objective": o["name"], "id": k["id"], "name": k["name"], "percent": k["percent"], "state": k["state"], "reason": k["reason"]} for o, krs in found for k in krs],
            "objectives": _summary(found),
            "features_done": [{"id": t["id"], "title": t["title"], "project_id": t["project_id"], "done": t["finished"]} for t in done if t["feature"]],
            "features_by_month": monthly}


def _notice(db, workspace_id, user_id, text):
    db.execute("INSERT INTO workload_notice (id, workspace_id, user_id, text, created_at) VALUES (?, ?, ?, ?, ?)",
               (uuid.uuid4().hex, workspace_id, user_id, text, now()))


def notices(db, reader):
    return {"notices": rows(db, "SELECT id, text, created_at, read_at FROM workload_notice WHERE workspace_id = ? AND user_id = ? ORDER BY created_at DESC LIMIT 50",
                            reader.workspace_id, reader.user_id)}


def ask_help(db, base, reader, body):
    to_user, task_id = body.get("to_user"), body.get("task_id")
    if reader.role == "guest" or to_user not in base.members or to_user == reader.user_id:
        raise Refused(400, "Pick a colleague to ask.")
    if task_id:
        task = base.orbit(f"{base.base}/tasks/{task_id}")  # Orbit refuses a task this person cannot open
        if reader.user_id not in (task.get("assignee_ids") or []):
            raise Refused(403, "You can only ask for help with your own task.")
    found = uuid.uuid4().hex
    db.execute("INSERT INTO help_request (id, workspace_id, from_user, to_user, task_id, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
               (found, reader.workspace_id, reader.user_id, to_user, task_id, str(body.get("message") or "")[:500], now()))
    _notice(db, reader.workspace_id, to_user, f"{base.person(reader.user_id)['name']} asks for your help.")
    return {"id": found, "status": "open"}


def help_requests(db, reader):
    mine = "(from_user = ? OR to_user = ?)"
    found = rows(db, f"SELECT * FROM help_request WHERE workspace_id = ? AND {mine} ORDER BY created_at DESC LIMIT 100",
                 reader.workspace_id, reader.user_id, reader.user_id)
    return {"received": [r for r in found if r["to_user"] == reader.user_id], "sent": [r for r in found if r["from_user"] == reader.user_id]}


def decide(db, base, reader, request_id, accept):
    found = rows(db, "SELECT * FROM help_request WHERE id = ? AND workspace_id = ?", request_id, reader.workspace_id)
    if not found or found[0]["to_user"] != reader.user_id:
        raise Refused(404, "Not found")
    request = found[0]
    if request["status"] != "open":
        raise Refused(409, "Someone already decided this request.")
    if accept and request["task_id"]:
        task = base.orbit(f"{base.base}/tasks/{request['task_id']}")
        base.orbit(f"{base.base}/tasks/{request['task_id']}", "PATCH", {"expected_version": task["version"], "assignee_ids": [reader.user_id]})
    state = "accepted" if accept else "declined"
    db.execute("UPDATE help_request SET status = ?, decided_at = ? WHERE id = ? AND status = 'open'", (state, now(), request_id))
    _notice(db, reader.workspace_id, request["from_user"], f"{base.person(reader.user_id)['name']} {state} your request for help.")
    return {"status": state}
