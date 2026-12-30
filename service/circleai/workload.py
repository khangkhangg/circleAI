"""Workload: who carries how much, whether they meet their objectives, and asking a colleague for help.
Estimates live on the Orbit task (its `estimate` field), so this service stores only the unit, the capacity of a person and help requests."""
import json
import time
import re
import uuid
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone

from .dates import local_date, today as local_today
from . import objectives, teams
from .notes import Refused, rows
from .objectives import is_admin, now
from .work import features as marked_features

UNITS = ("points", "hours")
DEFAULT_WEEK = {"points": 10.0, "hours": 40.0}
SCALE = {"week": 1, "month": 4.33, "quarter": 13, "year": 52}
MISSING_ESTIMATE = 1  # a task without an estimate counts as 1 point or 1 hour
TREND = 6
MAX_PROJECTS = 50
MAX_SCAN = 200  # shortcut: only the 200 most recently updated projects are read to pick the 50, raise it if a workspace outgrows that
SPRINT_DAYS = 14  # shortcut: a sprint without a cycle in Orbit is 2 calendar weeks, replace when every project has cycles


def unit_of(db, workspace_id):
    found = db.execute("SELECT unit FROM workload_setting WHERE workspace_id = ?", (workspace_id,)).fetchone()
    return found[0] if found else "points"


def set_unit(db, reader, body):
    _TEAM.clear()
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
    _TEAM.clear()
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
        checked.append((reader.workspace_id, item["user_id"], None if item.get("amount") is None else _amount(item.get("amount"))))  # null: back to the default
    db.executemany("DELETE FROM member_capacity WHERE workspace_id = ? AND user_id = ?", [c[:2] for c in checked if c[2] is None])
    checked = [c for c in checked if c[2] is not None]
    db.executemany("INSERT INTO member_capacity (workspace_id, user_id, amount) VALUES (?, ?, ?) "
                   "ON CONFLICT (workspace_id, user_id) DO UPDATE SET amount = excluded.amount", checked)
    return {"saved": len(items)}


def settings(db, base, reader):
    unit = unit_of(db, reader.workspace_id)
    stored = {r[0]: r[1] for r in db.execute("SELECT user_id, amount FROM member_capacity WHERE workspace_id = ?", (reader.workspace_id,))}
    return {"unit": unit, "default_week": DEFAULT_WEEK[unit], "set": sorted(stored),
            "capacity": {u: stored.get(u, DEFAULT_WEEK[unit]) for u in base.members if is_admin(reader) or u == reader.user_id}}


def set_estimate(base, reader, task_id, body):
    _TEAM.clear()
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
    work = {pid: base.work(pid)[0] for pid in project_ids}

    def read_labels(path, keep=0):
        try:
            return {x["id"]: str(x.get("name") or "").casefold() for x in base.read(f"{base.base}/{path}", *((False, keep) if keep else ()))}
        except OSError:
            return {}
    # labels only matter to a task that has one, and the reads go side by side like prefetch
    need = [pid for pid in project_ids if any(t.get("label_ids") for t in work[pid])]
    # the workspace's labels come in one cached read, so a project is read alone only for a label of its own
    shared = read_labels("labels", objectives.KEEP_SECONDS) if need else {}
    need = [pid for pid in need if any(i not in shared for t in work[pid] for i in t.get("label_ids") or [])]
    with ThreadPoolExecutor(4) as pool:
        label_names = {pid: {**shared, **own} for pid, own in zip(need, pool.map(lambda pid: read_labels(f"projects/{pid}/labels"), need))}
    found = []
    for pid in project_ids:
        tasks = work[pid]
        marked = marked_features(base.db, base.reader.workspace_id, pid)
        labels = label_names.get(pid, shared)
        for t in tasks:
            feature = t["id"] in marked or "feature" in {labels.get(i) for i in t.get("label_ids") or []}
            found.append({**t, "project_id": pid, "feature": feature,
                          "points": t.get("estimate") if t.get("estimate") is not None else MISSING_ESTIMATE,
                          "due": _day(t.get("due_at")), "started": t.get("started"), "finished": _day(t.get("completed_at") or t.get("updated_at"))})
    return found


def _counted(open_, s, e, t0):
    # an undated open task counts only once started, and only while today is in the period
    now = s <= t0 <= e
    return [t for t in open_ if (s <= t["due"] <= e or (now and t["due"] < t0) if t["due"] else now and t.get("started"))]


def _measure(tasks, user_id, start, end, today):
    s, e, t0 = start.isoformat(), end.isoformat(), today.isoformat()
    mine = [t for t in tasks if user_id in (t.get("assignee_ids") or [])]
    open_ = [t for t in mine if not t["done"]]
    counted = _counted(open_, s, e, t0)
    done = [t for t in mine if t["done"] and s <= t["finished"] <= e]
    return {"load": sum(t["points"] for t in counted), "done": sum(t["points"] for t in done),
            "overdue": sum(1 for t in open_ if t["due"] and t["due"] < t0), "blocked": sum(1 for t in open_ if t["is_blocked"]),
            # open tasks with no date that are not started add no load yet, so the page can say so
            "uncounted": sum(1 for t in open_ if not t["due"] and not t["started"]),
            "features_done": sum(1 for t in done if t["feature"])}, done


def _objectives(base, user_id, period, start, today, memo=None):
    memo = {} if memo is None else memo
    label = {"year": str(start.year), "quarter": f"{start.year}-Q{(start.month - 1) // 3 + 1}"}.get(period, f"{start:%Y-%m}")
    found = []
    if 'shown' not in memo:
        memo['shown'] = list(objectives.shown(base.db, base.reader, label))
    for objective in memo['shown']:
        if ("kr", objective["id"]) not in memo:
            memo[("kr", objective["id"])] = rows(base.db, "SELECT * FROM key_results WHERE objective_id = ? AND deleted_at IS NULL", objective["id"])
        mine = [kr for kr in memo[("kr", objective["id"])]
                if kr["owner_id"] == user_id and objectives.sees(base.reader, objective, kr["unit"])]
        if mine:
            closed = objectives.closing(base.db, base.reader.workspace_id, objective["period"])
            found.append((objective, [objectives.key_result(base, objective, kr, today, closed) for kr in mine]))
    return found


def _state(krs):
    got = [k["state"] for k in krs]
    return "achieved" if all(s == "done" for s in got) else "at_risk" if "at_risk" in got else "on_track"


def _summary(found):
    states = []
    for _, krs in found:
        states.append(_state(krs))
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


def _band(load, capacity):
    """Where a load stands, in a word: members see this for teammates, never the numbers."""
    return "over" if load > capacity else "near" if load >= capacity * 0.8 and capacity else "free"


def _peers(base, reader, query, who):
    """The teammates a member sees, as bands only: people with tasks in the one project they can read."""
    if is_admin(reader) or not query.get("project_id") or query.get("team"):
        return []
    seen = {u for t in _tasks(base, _projects(base, query["project_id"])) for u in t.get("assignee_ids") or []}
    try:  # people with no tasks yet are on the strip too, as Free
        seen |= {m["user_id"] for m in base.read(f"{base.base}/projects/{query['project_id']}/members")}
    except (OSError, Refused):
        pass
    return sorted(u for u in seen if u in base.members and u not in who)


def _members_of(db, base, reader, query):
    who = _who(base, reader)
    if not query.get("team"):
        return who
    ids = teams.find(db, reader, query["team"])["member_ids"]
    return [u for u in who if u in ids]


def _projects(base, project_id):
    if project_id and not base.knows(project_id):
        raise Refused(404, "Not found")
    return [project_id] if project_id else list(base.projects)[:MAX_PROJECTS]


def _from(value):
    try:
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
            raise ValueError
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        raise Refused(400, "The from date must look like 2026-12-31.")


def _range(query, base, project_ids, today):
    period = query.get("period") or "week"
    anchor = _from(query["from"]) if query.get("from") else today
    cycles = _cycles(base, project_ids) if period == "sprint" else ()
    return (period, *span(period, anchor, cycles), cycles)


_TEAM = {}  # shortcut: per process, cleared on any write here; replace with a shared cache for several processes


def _cached(kind, base, reader, query, today, make, extra=None):
    key = (kind, extra, reader.workspace_id, reader.user_id, reader.role, today, tuple(sorted(query.items())))
    # a rev means the page saw an edit its own PATCH may not have landed yet, so a copy cached under that rev can be stale
    hit = None if query.get("rev") else _TEAM.get(key)
    if hit and time.monotonic() - hit[0] < 30:
        return hit[1]
    found = make()
    if len(_TEAM) >= 256:
        del _TEAM[next(iter(_TEAM))]  # oldest first
    _TEAM[key] = (time.monotonic(), found)
    return found


def team(db, base, reader, query, today=None):
    return _cached("team", base, reader, query, today, lambda: _team(db, base, reader, query, today))


def _team(db, base, reader, query, today=None):
    today = today or local_today()
    who = _members_of(db, base, reader, query)
    peers = _peers(base, reader, query, who)
    project_ids, tasks, scope = _scope(base, who, query.get("project_id"))
    period, start, end, weeks, cycles = _range(query, base, project_ids, today)
    unit = unit_of(db, reader.workspace_id)
    stored = {r[0]: r[1] for r in db.execute("SELECT user_id, amount FROM member_capacity WHERE workspace_id = ?", (reader.workspace_id,))}
    back = []  # the periods before this one, oldest first, ending at the one before
    edge = start
    for _ in range(TREND):
        edge = span(period, edge - timedelta(days=1), cycles)[0]
        back.append(edge)
    members, memo = [], {}
    for uid in who + peers:
        capacity = round(stored.get(uid, DEFAULT_WEEK[unit]) * weeks)
        measured, _ = _measure(tasks, uid, start, end, today)
        if uid in peers:
            members.append({"user": base.person(uid), "band": _band(measured["load"], capacity)})
            continue
        trend = []
        for s in reversed(back):
            _, e, _ = span(period, s, cycles)
            past, _ = _measure(tasks, uid, s, e, today)
            trend.append({"from": s.isoformat(), "load": past["load"], "done": past["done"]})
        members.append({"user": base.person(uid), "capacity": capacity, "band": _band(measured["load"], capacity), **measured,
                        "objectives": _summary(_objectives(base, uid, period, start, today, memo)), "trend": trend})
    return {"unit": unit, "period": period, "from": start.isoformat(), "to": end.isoformat(), "members": members,
            **scope}


def member(db, base, reader, user_id, query, today=None):
    return _cached("member", base, reader, query, today, lambda: _member(db, base, reader, user_id, query, today), user_id)


def _scope(base, who, project_id=None):
    """The projects the numbers cover, with their tasks, and what was left out. Without a project filter these are
    the MAX_PROJECTS where `who` have the most open estimated tasks."""
    if project_id:
        ids = _projects(base, project_id)
        return ids, _tasks(base, ids), {"truncated": False, "total_projects": 1, "left_out": []}
    recent = sorted(base.projects, key=lambda p: base.projects[p].get("updated_at") or "", reverse=True)[:MAX_SCAN]
    tasks = _tasks(base, recent)
    open_ = Counter(t["project_id"] for t in tasks if not t["done"] and t.get("estimate") is not None and set(t.get("assignee_ids") or []) & set(who))
    order = sorted(recent, key=lambda p: -open_[p])  # stable, so a tie keeps the newest first; projects with none fill any spare room
    ids = order[:MAX_PROJECTS]
    left = [base.projects[p].get("name") or p for p in order[MAX_PROJECTS:] if open_[p]]
    return ids, [t for t in tasks if t["project_id"] in ids], {"truncated": bool(left), "total_projects": len(ids) + len(left), "left_out": left[:10]}


def _member(db, base, reader, user_id, query, today=None):
    today = today or local_today()
    _who(base, reader, user_id)
    if user_id not in base.members:
        raise Refused(404, "Not found")
    project_ids, tasks, _ = _scope(base, _members_of(db, base, reader, query), query.get("project_id"))
    period, start, end, _, _ = _range(query, base, project_ids, today)
    measured, done = _measure(tasks, user_id, start, end, today)
    by_week = {}
    for t in tasks:
        if user_id in (t.get("assignee_ids") or []) and not t["done"] and t["due"] and t["due"] <= end.isoformat():
            week = _monday(date.fromisoformat(t["due"])).isoformat()
            by_week.setdefault(week, []).append({"id": t["id"], "title": t["title"], "project_id": t["project_id"], "due": t["due"], "points": t["points"], "blocked": t["is_blocked"], "version": t.get("version")})
    found = _objectives(base, user_id, period, start, today)
    year = [t for t in tasks if user_id in (t.get("assignee_ids") or []) and t["done"] and t["feature"] and t["finished"][:4] == str(start.year)]
    monthly = {f"{start.year}-{m:02}": sum(1 for t in year if t["finished"][5:7] == f"{m:02}") for m in range(1, 13)}
    per_day = {}
    for t in tasks:
        if user_id in (t.get("assignee_ids") or []) and not t["done"] and t["due"]:
            per_day[t["due"][:10]] = per_day.get(t["due"][:10], 0) + t["points"]
    days = [{"date": d.isoformat(), "points": per_day.get(d.isoformat(), 0)}
            for d in (start + timedelta(days=n) for n in range((end - start).days + 1))] if period in ("week", "sprint") else []
    return {"unit": unit_of(db, reader.workspace_id), "user": base.person(user_id), "period": period, "from": start.isoformat(), "to": end.isoformat(), "days": days,
            **measured, **_drill(base, query, tasks, user_id, done, today), "weeks": [{"week": w, "tasks": ts} for w, ts in sorted(by_week.items())],
            "key_results": [{"objective": o["name"], "id": k["id"], "name": k["name"], "percent": k["percent"], "state": k["state"], "reason": k["reason"]} for o, krs in found for k in krs],
            "objectives": _summary(found),
            "features_done": [{"id": t["id"], "title": t["title"], "project_id": t["project_id"], "done": t["finished"]} for t in done if t["feature"]],
            "features_by_month": monthly}


def _notice(db, workspace_id, user_id, text):
    db.execute("INSERT INTO workload_notice (id, workspace_id, user_id, text, created_at) VALUES (?, ?, ?, ?, ?)",
               (uuid.uuid4().hex, workspace_id, user_id, text, now()))


def notices(db, reader, query=None):
    unread = "" if (query or {}).get("all") else " AND read_at IS NULL"
    return {"notices": rows(db, "SELECT id, text, created_at, read_at FROM workload_notice WHERE workspace_id = ? AND user_id = ?"
                            + unread + " ORDER BY created_at DESC LIMIT 50", reader.workspace_id, reader.user_id)}


def notice_read(db, reader, notice_id):
    if db.execute("UPDATE workload_notice SET read_at = COALESCE(read_at, ?) WHERE id = ? AND workspace_id = ? AND user_id = ?",
                  (now(), notice_id, reader.workspace_id, reader.user_id)).rowcount != 1:
        raise Refused(404, "Not found")
    return {"read": 1}


def notices_read_all(db, reader):
    done = db.execute("UPDATE workload_notice SET read_at = ? WHERE workspace_id = ? AND user_id = ? AND read_at IS NULL",
                      (now(), reader.workspace_id, reader.user_id))
    return {"read": done.rowcount}


def ask_help(db, base, reader, body):
    to_user, task_id = body.get("to_user"), body.get("task_id")
    if reader.role == "guest" or to_user not in base.members or to_user == reader.user_id:
        raise Refused(400, "Pick a colleague to ask.")
    if task_id is not None and not (isinstance(task_id, str) and re.fullmatch(r"[A-Za-z0-9_-]{1,64}", task_id)):
        raise Refused(400, "That task id is not valid.")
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
    if accept and request["status"] == "accepted":
        return {"status": "accepted"}  # a repeat click gives the first result and no second notice
    if request["status"] != "open":
        raise Refused(409, "Someone already decided this request.")
    task = None
    if accept and request["task_id"]:
        try:
            task = base.orbit(f"{base.base}/tasks/{request['task_id']}")
        except (OSError, Refused):
            raise Refused(502, "The task could not be read. Try again.")
        if request["from_user"] not in (task.get("assignee_ids") or []):
            db.execute("UPDATE help_request SET status = 'stale', decided_at = ? WHERE id = ? AND status = 'open'", (now(), request_id))
            raise Refused(409, "The task is no longer assigned to the person who asked.")
    state = "accepted" if accept else "declined"
    if db.execute("UPDATE help_request SET status = ?, decided_at = ? WHERE id = ? AND status = 'open'", (state, now(), request_id)).rowcount != 1:
        raise Refused(409, "Someone already decided this request.")
    if task:
        try:
            base.orbit(f"{base.base}/tasks/{request['task_id']}", "PATCH", {"expected_version": task["version"], "assignee_ids": [reader.user_id]})
        except (OSError, Refused):
            db.execute("UPDATE help_request SET status = 'open', decided_at = NULL WHERE id = ?", (request_id,))
            raise Refused(502, "The task could not be updated. The request is still open.")
    _notice(db, reader.workspace_id, request["from_user"], f"{base.person(reader.user_id)['name']} {state} your request for help.")
    return {"status": state}


def team_list(db, reader):
    return {"teams": [{"id": t["id"], "name": t["name"], "member_count": len(t["member_ids"])} for t in teams.listing(db, reader)]}


def objectives_matrix(db, base, reader, query, today=None):
    return _cached("matrix", base, reader, query, today, lambda: _matrix(db, base, reader, query, today))


def _matrix(db, base, reader, query, today=None):
    """Members by objectives: each cell is that person's key results on the objective."""
    today = today or local_today()
    who = _members_of(db, base, reader, query)
    project_ids, _, _ = _scope(base, who, query.get("project_id"))
    period, start, *_ = _range(query, base, project_ids, today)
    cells, memo = {}, {}
    for uid in who:
        for o, krs in _objectives(base, uid, period, start, today, memo):
            if query.get("project_id"):  # only the key results that serve the chosen project
                krs = [k for k in krs if k.get("project_id") == query["project_id"]]
                if not krs:
                    continue
            row = cells.setdefault(o["id"], {"objective_id": o["id"], "title": o["name"], "cells": {}})
            percents = [k["percent"] for k in krs if k["percent"] is not None]
            row["cells"][uid] = {"user_id": uid, "state": _state(krs) if krs else "none",
                                 "percent": round(sum(percents) / len(percents)) if percents else None}
    none = lambda uid: {"user_id": uid, "state": "none", "percent": None}
    return {"period": period, "from": start.isoformat(),
            "objectives": [{"objective_id": r["objective_id"], "title": r["title"],
                            "members": [r["cells"].get(u) or none(u) for u in who]} for r in cells.values()]}


def _drill(base, query, tasks, user_id, done, today):
    kind = query.get("filter")
    if not kind:
        return {}
    t0 = today.isoformat()
    mine = [t for t in tasks if user_id in (t.get("assignee_ids") or []) and not t["done"]]
    picked = {"open": mine, "overdue": [t for t in mine if t["due"] and t["due"] < t0],
              "blocked": [t for t in mine if t["is_blocked"]], "features": [t for t in done if t["feature"]]}.get(kind)
    if picked is None:
        raise Refused(400, "The filter is overdue, blocked, features or open.")
    return {"filter": kind, "tasks": [{"id": t["id"], "title": t["title"], "project_id": t["project_id"],
                                       "project": base.projects[t["project_id"]]["name"], "due": t["due"],
                                       "points": t["points"], "blocked": t["is_blocked"], "version": t.get("version")} for t in picked]}


def rebalance(db, base, reader, query, today=None):
    """Smallest unblocked tasks move from over-capacity people to those with most room, never past 90%."""
    today = today or local_today()
    found = team(db, base, reader, query, today)
    s, e, t0 = found["from"], found["to"], today.isoformat()
    load = {m["user"]["id"]: m["load"] for m in found["members"]}
    cap = {m["user"]["id"]: m["capacity"] for m in found["members"]}
    names = {m["user"]["id"]: m["user"]["name"] for m in found["members"]}
    # nobody over capacity means no task list is needed to say so
    over = any(load[u] > cap[u] for u in load)
    tasks = _scope(base, [m["user"]["id"] for m in found["members"]], query.get("project_id"))[1] if over else []
    before, plan, why, by = dict(load), {}, set(), {}
    for src in sorted(load):
        open_ = [t for t in tasks if src in (t.get("assignee_ids") or []) and not t["done"]]
        if load[src] > cap[src] and any(t["is_blocked"] for t in _counted(open_, s, e, t0)):
            why.add("blocked")
            by.setdefault(src, "blocked")
        mine = [t for t in tasks if src in (t.get("assignee_ids") or []) and not t["done"] and not t["is_blocked"]]
        for t in sorted(_counted(mine, s, e, t0), key=lambda t: (t["points"], t["id"])):
            if load[src] <= cap[src]:
                break
            room = [u for u in load if u != src and load[u] + t["points"] <= cap[u] * 0.9]
            if not room:
                by[src] = "no_room"
                why.add(by[src])
                continue
            to = min(room, key=lambda u: (load[u] - cap[u], u))
            load[src] -= t["points"]
            load[to] += t["points"]
            move = plan.setdefault((src, to), {"from_user": src, "to_user": to, "task_ids": [], "points": 0})
            move["task_ids"].append(t["id"])
            move["points"] += t["points"]
    for (src, to), move in plan.items():
        move.update(from_before=before[src], from_after=load[src], to_before=before[to], to_after=load[to],
                    reason=f"{names[src]} is over capacity ({before[src]:g} of {cap[src]:g} {found['unit']}), "
                    f"{names[to]} has room ({before[to]:g} of {cap[to]:g}).",
                    reason_key="over_capacity_move_small",
                    reason_args={"from": names[src], "to": names[to], "from_load": before[src], "from_cap": cap[src],
                                 "unit": found["unit"], "to_load": before[to], "to_cap": cap[to]})
    return {"unit": found["unit"], "period": found["period"], "from": s, "to": e, "suggestions": list(plan.values()),
            "blocked": [{"user_id": u, "reason": r} for u, r in by.items() if u not in {k[0] for k in plan}],
            "blocked_reason": None if plan else next((r for r in ("no_room", "blocked") if r in why), None)}


def _admin(reader):
    if not is_admin(reader):
        raise Refused(403, "Only an owner or admin can move work.")


def _reassign(base, task_id, change):
    _TEAM.clear()
    """Sets the assignees through Orbit; returns the old list, or None when it did not apply."""
    try:
        task = base.orbit(f"{base.base}/tasks/{task_id}")
        old = task.get("assignee_ids") or []
        new = change(old)
        if new is None:
            return None
        base.orbit(f"{base.base}/tasks/{task_id}", "PATCH", {"expected_version": task["version"], "assignee_ids": new})
        return old
    except (OSError, Refused):
        return None


def rebalance_apply(db, base, reader, body):
    _admin(reader)
    src, to, ids = body.get("from_user"), body.get("to_user"), body.get("task_ids")
    if not (isinstance(src, str) and isinstance(to, str) and src != to and src in base.members and to in base.members
            and isinstance(ids, list) and ids and all(re.fullmatch(r"[\w-]+", str(i)) for i in ids)):
        raise Refused(400, "Pick two people and the tasks to move.")
    moved, failed, undo, after = [], [], [], {}
    for task_id in ids:
        def move(a, task_id=task_id):
            after[task_id] = list(dict.fromkeys(to if u == src else u for u in a)) if src in a else None
            return after[task_id]
        old = _reassign(base, task_id, move)
        if old is None:
            failed.append(task_id)
        else:
            moved.append(task_id)
            undo.append({"task_id": task_id, "before": old})
    apply_id = None
    if moved:
        apply_id = uuid.uuid4().hex
        db.execute("INSERT INTO rebalance_apply (id, workspace_id, actor, moves, created_at, applied_state) VALUES (?, ?, ?, ?, ?, ?)",
                   (apply_id, reader.workspace_id, reader.user_id, json.dumps(undo), now(), json.dumps({m: after[m] for m in moved})))
    return {"apply_id": apply_id, "moved": moved, "failed": failed}


def rebalance_undo(db, base, reader, body):
    _admin(reader)
    found = rows(db, "SELECT * FROM rebalance_apply WHERE id = ? AND workspace_id = ?",
                 body.get("apply_id"), reader.workspace_id)
    if not found:
        raise Refused(404, "Not found")
    if found[0]["undone_at"]:
        raise Refused(409, "This move was already undone.")
    applied = json.loads(found[0]["applied_state"]) if found[0]["applied_state"] else None  # None: row from before this was stored
    claim = "UPDATE rebalance_apply SET undone_at = ? WHERE id = ? AND undone_at IS NULL"
    if db.execute(claim, (now(), found[0]["id"])).rowcount != 1:
        raise Refused(409, "This move was already undone.")
    restored, failed, skipped = [], [], []
    for m in json.loads(found[0]["moves"]):
        changed = []

        def back(cur, m=m, changed=changed):
            if applied is not None and sorted(cur) != sorted(applied.get(m["task_id"]) or []):
                changed.append(1)
                return None
            return m["before"]
        old = _reassign(base, m["task_id"], back)
        if old is not None:
            restored.append(m["task_id"])
        elif changed:
            skipped.append({"task_id": m["task_id"], "reason": "changed_since"})
        else:
            failed.append(m["task_id"])
    if failed:  # let the admin try again
        db.execute("UPDATE rebalance_apply SET undone_at = NULL WHERE id = ?", (found[0]["id"],))
    return {"apply_id": found[0]["id"], "restored": restored, "skipped": skipped, "failed": failed}
