"""Objectives and key results. Every number and state here is a rule, and no model writes any of them (D76)."""
import json
import math
import os
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
import re
import uuid
from datetime import date, datetime, timedelta, timezone
from urllib.parse import quote

from . import dates
from .dates import local_date, today as local_today
from . import teams
from . import rich
from .notes import Refused, rows
from .readers import Item, can_read
from .work import audit, feature_counts, features, under_features

UNITS, HOWS = ("number", "percent", "money", "done"), ("typed", "project", "milestone", "on_time", "bugs", "sum")
REOPEN_DAYS, QUIET_DAYS = 14, 14
NUDGE_DAYS = 7  # the weekly check-in: a typed key result with none for this long is quiet
CONFIDENCE = ("on_track", "at_risk", "off_track")
PRESETS = {  # D188: name, unit, how, target
    "deliver": [("Tasks done in a milestone", "number", "milestone", None), ("Tasks done in a project", "number", "project", None)],
    "income": [("Invoiced", "money", "typed", None), ("New clients signed", "number", "typed", None)],
    "hire": [("People hired", "number", "typed", None), ("Interviews held", "number", "typed", None)],
    "ship": [("Milestones done by their date", "number", "on_time", None), ("Open bugs at release", "number", "bugs", 0)],
    "keep": [("Clients on a retainer", "number", "typed", None), ("Projects delivered on the promised date", "number", "typed", None)],
}


def now():
    return dates.now().strftime("%Y-%m-%dT%H:%M:%SZ")


def period_range(period):
    month = re.fullmatch(r"(\d{4})-(0[1-9]|1[0-2])", str(period))
    if month:
        year, number = int(month[1]), int(month[2])
        return date(year, number, 1), (date(year + number // 12, number % 12 + 1, 1) - timedelta(days=1))
    year, _, part = str(period).partition("-Q")
    try:
        year, quarter = int(year), int(part) if part else 0
        if _ and quarter not in (1, 2, 3, 4):
            raise ValueError(part)
        if not quarter:
            return date(year, 1, 1), date(year, 12, 31)
        end = date(year + (quarter == 4), quarter * 3 % 12 + 1, 1) - timedelta(1)
        return date(year, quarter * 3 - 2, 1), end
    except (ValueError, OverflowError):
        raise Refused(400, "No such period") from None


def gone(period, today):
    """(days passed, days in all), and today counts as passed."""
    start, end = period_range(period)
    total = (end - start).days + 1
    return min(max((today - start).days + 1, 0), total), total


def paged(orbit, path):
    cursor = ""
    while cursor is not None:
        page = orbit(f"{path}{'&' if '?' in path else '?'}limit=100{cursor}")
        yield from page["items"]
        cursor = page.get("next_cursor") and "&cursor=" + quote(page["next_cursor"])


CALL_SECONDS, PREFETCH_WORKERS = 20, 8  # one slow read waits 20 s; at most 8 projects read at once
READS_PER_MINUTE, READS_PER_PROJECT = 300, 2  # Orbit answers 429 past 600 calls a minute per client address, and the service shares it


class ReadBudget:
    """Token bucket: at most `rate` base reads per rolling `window` seconds in this process."""

    def __init__(self, rate=READS_PER_MINUTE, window=60.0, clock=time.monotonic):
        self.rate, self.window, self.clock = rate, window, clock
        self.tokens, self.at, self.lock = float(rate), clock(), threading.Lock()

    def _refill(self):
        now = self.clock()
        self.tokens = min(self.rate, self.tokens + (now - self.at) * self.rate / self.window)
        self.at = now

    def available(self):
        with self.lock:
            self._refill()
            return int(self.tokens)

    def spend(self, n=1):
        """A read that must go (a page waits for it) is counted, never refused."""
        with self.lock:
            self._refill()
            self.tokens = max(0.0, self.tokens - n)


BASE_READS = ReadBudget()
KEEP_SECONDS = 600  # statuses and milestones change rarely, so their copies live this long; other reads live 3 to 120 s
LOADING_LOCK = threading.Lock()
LOADING = {}
NO_BATCH_UNTIL = 0  # time.monotonic() before which the batch route is not tried
FETCHED = {}  # what the base app said, by workspace, person and path, for a few seconds


def forget(reader, project_id=None):
    """Drop this person's copy of the base app, after a write that goes through our routes.
    With a project_id only that project's reads go, so the other projects keep their copy."""
    mine = lambda k: k[:2] == (reader.workspace_id, reader.user_id) and (
        project_id is None or f"/projects/{project_id}/" in k[2] or k[2].split("project_id=")[-1].split("&")[0] == project_id)
    with LOADING_LOCK:
        # statuses and milestones are shared by everyone, so a write drops every person's copy of them
        for key in [k for k in FETCHED if mine(k) or (project_id and k[0] == reader.workspace_id and f"/projects/{project_id}/" in k[2] and k[2].endswith(("/statuses", "/milestones")) or (project_id and k[0] == reader.workspace_id and "/projects/" not in k[2] and k[2].endswith("/statuses")))]:
            FETCHED.pop(key, None)
        # a read still running began before the write, so nobody may share or keep its answer
        for key in [k for k in LOADING if mine(k)]:
            LOADING.pop(key, None)


MADE = threading.local()  # .bases: the bases a request thread made, for api.server_timing


class Base:
    """What the base app lets this reader see, read once per request."""

    def __init__(self, db, reader, orbit, base, ttl=0, milestones=True, keep_members=False):
        self.db, self.reader, self.base, self.ttl, self.milestones = db, reader, base, ttl, milestones
        self.keep_members = KEEP_SECONDS if keep_members else 0
        self.spent, self.raw, self.lock = {}, {}, threading.Lock()
        if hasattr(MADE, "bases"):  # only a request thread that api.handle_route opened one
            MADE.bases.append(self)  # spent: what the base app cost this request, by kind
        self.orbit = self.timed(orbit)
        with ThreadPoolExecutor(1) as pool:
            # the two reads are independent, so they go out together
            projects = pool.submit(self.read, f"{base}/projects")
            members = self.read(f"{base}/members", False, self.keep_members)
        self.unread = set()
        self.projects = {p["id"]: p for p in projects.result()}
        self.members = {m["user_id"]: m["display_name"] for m in members if m["role"].lower() != "guest"}
        self.cache = {}
        self.feature_names = {}

    def timed(self, orbit):
        def call(path, *args, **kwargs):
            started = time.perf_counter()
            BASE_READS.spend()
            try:
                return orbit(path, *args, **kwargs)
            finally:
                kind = next((k for k in ("tasks", "statuses", "milestones", "members", "projects") if k in path.split("?")[0].rsplit("/", 1)[-1]), "other")
                with self.lock:
                    count, seconds = self.spent.get(kind, (0, 0.0))
                    self.spent[kind] = (count + 1, seconds + time.perf_counter() - started)
        return call

    def read(self, path, once=False, keep=0):
        """Every page of a list from the base app. With a time to live, the same person in the same workspace reuses a copy for a few seconds, and pages asking at the same moment wait for one read."""
        ttl = self.ttl and (keep or self.ttl)  # keep: how long a copy of this kind of read may live
        if not ttl:
            return list(self.orbit(path)["items"]) if once else list(paged(self.orbit, path))
        key = (self.reader.workspace_id, self.reader.user_id, path)
        while True:
            with LOADING_LOCK:
                hit = FETCHED.get(key)
                if hit and time.monotonic() - hit[0] < ttl:
                    return hit[1]
                other = LOADING.get(key)
                if other is None:
                    LOADING[key] = mine = threading.Event()
            if other is not None:
                other.wait(30)  # shortcut: a read that takes over 30 s is read again, when the base app is that slow
                continue
            try:
                found = list(self.orbit(path)["items"]) if once else list(paged(self.orbit, path))
                with LOADING_LOCK:
                    now = time.monotonic()
                    if len(FETCHED) > 300:
                        for old in [k for k, (at, _) in FETCHED.items() if now - at >= KEEP_SECONDS]:
                            FETCHED.pop(old, None)
                    if LOADING.get(key) is mine:
                        FETCHED[key] = (now, found)
                return found
            finally:
                with LOADING_LOCK:
                    if LOADING.get(key) is mine:
                        LOADING.pop(key, None)
                mine.set()

    def refresh(self):
        """A lookup by id missed: read the person's projects and members again, once, before answering Not found."""
        forget(self.reader)
        self.raw.clear()
        self.cache.clear()
        self.projects = {p["id"]: p for p in self.read(f"{self.base}/projects")}

    def knows(self, project_id):
        if project_id not in self.projects:
            self.refresh()
        return project_id in self.projects

    def fetch(self, project_id, found=None, read_milestones=True):
        """The base app's side of a project's work: its tasks, statuses and milestones. It touches no database, so it can run on a thread."""
        path = f"{self.base}/projects/{project_id}"
        pool = ThreadPoolExecutor(2)
        try:
            # statuses and milestones do not depend on the task pages
            statuses = pool.submit(self.statuses_of, project_id)
            milestones = pool.submit(self.read, f"{path}/milestones", True, KEEP_SECONDS) if self.milestones and read_milestones else None
            if found is None:
                found = self.read(f"{self.base}/tasks?project_id={project_id}")
            try:
                late = milestones.result(timeout=CALL_SECONDS) if milestones else []
            except (OSError, Refused):
                # a slow or failed read keeps the last copy, however old; no copy means the error stands
                old = FETCHED.get((self.reader.workspace_id, self.reader.user_id, f"{path}/milestones"))
                if not old:
                    raise
                late = old[1]
            return found, {s["id"]: s for s in statuses.result()}, late
        finally:
            pool.shutdown(wait=False)

    def statuses_of(self, project_id):
        """The workspace's statuses come in one cached read, not one read per project."""
        try:
            found = [x for x in self.read(f"{self.base}/statuses", False, KEEP_SECONDS) if x.get("project_id") == project_id]
        except (OSError, Refused):
            found = []
        # shortcut: a base app without the route is read per project, drop this once every base app has it
        return found or self.read(f"{self.base}/projects/{project_id}/statuses", True, KEEP_SECONDS)

    def tasks_of(self, project_ids):
        """The tasks of many projects in one query, by project. Empty when the base app has no such route:
        each project is then read on its own."""
        body = {"filter": {"op": "and", "children": [{"field": "project", "operator": "includes_any", "value": list(project_ids)}]},
                "order_by": "manual", "order_direction": "asc", "show_completed": "all", "sub_issues": "flat", "limit": 100}
        key = lambda p: (self.reader.workspace_id, self.reader.user_id, f"{self.base}/tasks?project_id={p}")
        if self.ttl:  # a project whose copy is still fresh is not read again
            now = time.monotonic()
            with LOADING_LOCK:
                project_ids = [p for p in project_ids if key(p) not in FETCHED or now - FETCHED[key(p)][0] >= self.ttl]
        if len(project_ids) < 2:
            return {}
        by, cursor = {p: [] for p in project_ids}, None
        by_ids = set(project_ids)
        try:
            while True:
                page = self.orbit(f"{self.base}/tasks/query", "POST", {**body, "cursor": cursor})
                for t in page["items"]:
                    by.setdefault(t.get("project_id"), []).append(t)
                after, cursor = cursor, page.get("next_cursor")
                if not cursor or cursor == after or not page["items"]:
                    break
        except (OSError, Refused, KeyError, TypeError):
            return {}
        by = {p: v for p, v in by.items() if p in by_ids}
        if not any(by.values()):
            return {}  # an empty answer may be a base app without the route: read each project
        if self.ttl:
            now = time.monotonic()
            with LOADING_LOCK:
                FETCHED.update({key(p): (now, found) for p, found in by.items() if p in project_ids})
        return by

    def milestones_of(self, project_ids):
        """The milestones of many projects in one call, kept as each project's own copy.
        Nothing happens when the base app has no such route: each project then reads its own."""
        global NO_BATCH_UNTIL
        key = lambda p: (self.reader.workspace_id, self.reader.user_id, f"{self.base}/projects/{p}/milestones")
        now = time.monotonic()
        mine = threading.Event()
        with LOADING_LOCK:
            project_ids = [p for p in project_ids if (FETCHED.get(key(p)) or (-KEEP_SECONDS, 0))[0] + KEEP_SECONDS <= now]
            if not project_ids or now < NO_BATCH_UNTIL:
                return
            for p in project_ids:
                LOADING[key(p)] = mine
        by = {}
        try:
            items = self.orbit(f"{self.base}/milestones/query", "POST", {"project_ids": list(project_ids)})["items"]
            by = {p: [] for p in project_ids}
            for m in items:
                by[m["project_id"]].append(m)
        except (OSError, Refused, KeyError, TypeError):
            # shortcut: any failure turns the batch off for 5 minutes, replace with a 404 only check when Refused carries it
            NO_BATCH_UNTIL = now + 300
        finally:
            with LOADING_LOCK:
                # a write (forget) during the call took our key, so a stale answer is not kept
                FETCHED.update({key(p): (now, found) for p, found in by.items() if LOADING.get(key(p)) is mine})
                for p in project_ids:
                    if LOADING.get(key(p)) is mine:
                        LOADING.pop(key(p))
            mine.set()

    def warm(self, project_id):
        got = FETCHED.get((self.reader.workspace_id, self.reader.user_id, f"{self.base}/projects/{project_id}/milestones"))
        return bool(got) and time.monotonic() - got[0] < KEEP_SECONDS

    def prefetch(self, project_ids, cap=None):
        """Reads the projects' work from the base app side by side, so the page waits for the slowest one and not for all of them."""
        wanted = [p for p in project_ids if p in self.projects and p not in self.cache and p not in self.raw]
        if len(wanted) > 1:
            batch = self.tasks_of(wanted)
            if self.milestones and self.ttl:
                self.milestones_of(wanted)
            # cap and the read budget: read at most this many cold milestone lists; the rest stay unread and a later call warms more
            if self.milestones:
                limit = BASE_READS.available() // READS_PER_PROJECT
                self.unread = set([p for p in wanted if not self.warm(p)][limit if cap is None else min(cap, limit):])
                # no cap means a page that has no partial flag (Projects): the skipped ones are read when its row asks, never shown without dates
                if cap is None:
                    wanted = [p for p in wanted if p not in self.unread]
            with ThreadPoolExecutor(max(1, min(len(wanted), PREFETCH_WORKERS))) as pool:
                self.raw.update(zip(wanted, pool.map(lambda p: self.fetch(p, batch.get(p), p not in self.unread), wanted)))

    def person(self, user_id):
        return {"id": user_id, "name": self.members.get(user_id)}

    def feature_counts(self, project_id, marked):
        found, statuses, _ = self.fetch(project_id, read_milestones=False)
        return feature_counts(found, marked, statuses)

    def work(self, project_id):
        """The counted tasks (not feature containers, D102 revised 2) and the milestones of a project."""
        if project_id not in self.cache:
            found, statuses, milestones_read = self.raw.pop(project_id, None) or self.fetch(project_id)
            marked = set(features(self.db, self.reader.workspace_id, project_id))
            self.feature_names.update({t["id"]: t.get("title") for t in found if t["id"] in marked})
            tasks = []
            for task in under_features(found, marked):
                status = statuses.get(task.get("status_id"), {})
                if status.get("category") in ("cancelled", "duplicate"):
                    continue
                done = status.get("category") == "completed"
                tasks.append({**task, "done": done, "is_blocked": not done and status.get("name") == "Blocked",
                          "started": status.get("category") == "started"})
            milestones = sorted(milestones_read, key=lambda m: m.get("position", 0))
            self.cache[project_id] = (tasks, milestones)
        return self.cache[project_id]

    def risk(self, project_id, today, milestone_id=None):
        key = ("risk", project_id, today, milestone_id)
        if key not in self.cache:
            self.cache[key] = self._risk(project_id, today, milestone_id)
        return self.cache[key]

    def _risk(self, project_id, today, milestone_id=None):
        """D33 and D89: the reason a project or a milestone is at risk, or None."""
        tasks, milestones = self.work(project_id)
        first = next((m for m in milestones if any(t.get("milestone_id") == m["id"] and not t["done"] for t in tasks)), None)
        current = next((m for m in milestones if m["id"] == milestone_id), None) if milestone_id else first
        if not current:
            return None
        open_tasks = [t for t in tasks if t.get("milestone_id") == current["id"] and not t["done"]]
        late = sum(1 for t in open_tasks if (t.get("due_at") or "9999")[:10] < today.isoformat())
        blocked = sum(1 for t in open_tasks if t["is_blocked"])
        if current is not first:  # D89: only an overdue task puts a later milestone at risk
            return f"{late} {'task' if late == 1 else 'tasks'} overdue in {current['name']}" if late else None
        counts = " and ".join(x for x in (f"{late} {'task' if late == 1 else 'tasks'} overdue" if late else "",
                                          f"{blocked} blocked" if late and blocked else
                                          f"{blocked} {'task' if blocked == 1 else 'tasks'} blocked" if blocked else "") if x)
        proposed = self.db.execute(
            "SELECT 1 FROM proposals p JOIN notes n ON n.id = p.note_id WHERE n.workspace_id = ? AND n.project_id = ? "
            "AND p.kind = 'date_change' AND p.state = 'proposed' AND lower(p.title) = lower(?)",
            (self.reader.workspace_id, project_id, current["name"])).fetchone()
        passed = open_tasks and (current.get("target_at") or "9999")[:10] < today.isoformat()
        said = ", and ".join(x for x in (counts and f"{counts} in {current['name']}", "a date change is proposed" if proposed else "",
                                         f"{current['name']} is past its date" if passed and not counts else "") if x)
        return said or None


    def outside(self, project_id, today):
        """Gap-4: overdue open tasks that sit outside the current milestone."""
        tasks, milestones = self.work(project_id)
        current = next((m for m in milestones if any(t.get("milestone_id") == m["id"] and not t["done"] for t in tasks)), None)
        cutoff = today.isoformat()
        return sum(1 for t in tasks if not t["done"] and (current is None or t.get("milestone_id") != current["id"]) and (t.get("due_at") or "9999")[:10] < cutoff)

    def links(self, project_id, today):
        """Gap-3: (open tasks waiting on a linked task, those that are also overdue)."""
        tasks, _ = self.work(project_id)
        open_ids = {t["id"] for t in tasks if not t["done"]}
        waiting = [t for t in tasks if t.get("blocked") and not t["done"]]

        def blocked_by(task):
            data = self.orbit(f"{self.base}/tasks/{task['id']}/relations")
            found = data.get("items", []) if isinstance(data, dict) else data
            return any(r.get("type") == "blocks" and r.get("direction") == "incoming" and (r["task"]["id"] in open_ids or r["task"]["id"] not in {t["id"] for t in tasks}) for r in found)

        with ThreadPoolExecutor(4) as pool:
            hits = [t for t, hit in zip(waiting, pool.map(blocked_by, waiting)) if hit]
        return len(hits), sum(1 for t in hits if (t.get("due_at") or "9999")[:10] < today.isoformat())

    def flags(self, project_id, today, limit=None):
        """Gap-2: the late and blocked open tasks of the current milestone, late ones first."""
        tasks, milestones = self.work(project_id)
        current = next((m for m in milestones if any(t.get("milestone_id") == m["id"] and not t["done"] for t in tasks)), None)
        if not current:
            return []
        found = []
        owner = lambda t: next((n for n in (self.person(u)["name"] for u in t.get("assignee_ids") or []) if n), None)
        for t in tasks:
            if t.get("milestone_id") != current["id"] or t["done"]:
                continue
            due = (t.get("due_at") or "9999")[:10]
            if due < today.isoformat():
                found.append({"task_id": t["id"], "title": t.get("title"), "kind": "late", "days": (today - date.fromisoformat(due)).days, "due": due, "owner": owner(t)})
            elif t["is_blocked"]:
                found.append({"task_id": t["id"], "title": t.get("title"), "kind": "blocked", "days": None, "due": (t.get("due_at") or "")[:10] or None, "owner": owner(t), "waits_on": (re.search(r"^Blocked: (.*?)\.?\s*$", t.get("description") or "", re.M) or [None, None])[1]})
        return sorted(found, key=lambda f: f["kind"] != "late")[:limit]

def is_admin(reader):
    return reader.role in ("owner", "admin")


def sees(reader, objective, unit=None):
    """D173 and D174: a hidden objective and a money key result are for owners and admins."""
    kind = "admin_planning" if objective["visible"] == "admins" or unit == "money" else "planning"
    return can_read(reader, Item(objective["workspace_id"], kind))


def many(db, sql, ids):
    """Rows for a list of ids in one query; the {} in the sql stands for the placeholders."""
    if not ids:
        return []
    cursor = db.execute(sql.format(",".join("?" * len(ids))), tuple(ids))
    names = [c[0] for c in cursor.description]
    return [dict(zip(names, row)) for row in cursor.fetchall()]


def quarter_of(month):
    return f"{month[:4]}-Q{(int(month[5:]) - 1) // 3 + 1}"


def shown(db, reader, period):
    """What a page for this period lists: a year also lists its quarters, a month lists the quarter that holds it."""
    if re.fullmatch(r"\d{4}", str(period)):
        found = rows(db, "SELECT * FROM objectives WHERE workspace_id = ? AND (period = ? OR period LIKE ?) AND deleted_at IS NULL ORDER BY period, position", reader.workspace_id, period, period + "-Q%")
        return [o for o in found if sees(reader, o)]
    if re.fullmatch(r"\d{4}-\d\d", str(period)):
        found = rows(db, "SELECT * FROM objectives WHERE workspace_id = ? AND period IN (?, ?) AND deleted_at IS NULL ORDER BY position", reader.workspace_id, period, quarter_of(period))
        return [o for o in found if sees(reader, o)]
    return objectives_of(db, reader, period)


def objectives_of(db, reader, period):
    found = rows(db, "SELECT * FROM objectives WHERE workspace_id = ? AND period = ? AND deleted_at IS NULL ORDER BY position", reader.workspace_id, period)
    return [o for o in found if sees(reader, o)]


def measure(base, objective, kr, today, history=None):
    """(actual, target, source words, source state reason)."""
    how, project_id = kr["how"], kr["project_id"]
    if how == "sum":
        quarters = rows(base.db, "SELECT k.*, o.visible, o.workspace_id, o.period FROM key_results k JOIN objectives o ON o.id = k.objective_id "
                        "WHERE o.workspace_id = ? AND o.period LIKE ? AND k.unit = ? AND k.how != 'sum' AND k.deleted_at IS NULL AND o.deleted_at IS NULL",
                        base.reader.workspace_id, objective["period"] + "-Q%", kr["unit"])
        values = [measure(base, q, q, today)[0] for q in quarters if sees(base.reader, q, q["unit"])]
        return sum(v for v in values if v is not None), kr["target"], "Sum of quarters", None
    if how == "typed":
        if history is None:
            history = rows(base.db, "SELECT value FROM check_ins WHERE key_result_id = ? ORDER BY id DESC LIMIT 1", kr["id"])
        return (history[0]["value"] if history else None), kr["target"], None, None
    if not project_id:
        return None, None, "Pick the project", None
    if project_id not in base.projects:  # D210: not even its name or its counts
        return None, None, "Not shown to you", None
    tasks, milestones = base.work(project_id)
    name = base.projects[project_id]["name"]
    if how == "bugs":
        from .quality import _labels
        bug = _labels(base, project_id).get("bug")
        open_bugs = sum(1 for t in tasks if not t["done"] and bug in (t.get("label_ids") or []))
        return open_bugs, kr["target"], f"Open bugs in {name}", base.risk(project_id, today)
    if how == "on_time":
        done = 0
        for m in milestones:
            own = [t for t in tasks if t.get("milestone_id") == m["id"]]
            # shortcut: the base app keeps no completion time, so the last change of a done task stands for it
            done += bool(own) and all(t["done"] and t["updated_at"][:10] <= (m.get("target_at") or "9999")[:10] for t in own)
        return done, len(milestones), f"From {name}", base.risk(project_id, today)
    if how == "milestone":
        milestone = next((m for m in milestones if m["id"] == kr["milestone_id"]), None)
        if not milestone:
            return None, None, "Pick the milestone", None
        tasks = [t for t in tasks if t.get("milestone_id") == milestone["id"]]
        name = milestone["name"]
    return (sum(1 for t in tasks if t["done"]), len(tasks), f"From {name}",
            base.risk(project_id, today, kr["milestone_id"] if how == "milestone" else None))


def amount(value, unit):
    text = f"{value:,.0f}" if value == int(value) else f"{value:,.2f}"
    return f"${text}" if unit == "money" else f"{text}%" if unit == "percent" else text


def text_of(value, unit):
    return None if value is None else amount(value, unit)


def outcome(kr):
    """What closing writes for a key result: the same test as close(). No target stays open."""
    actual, target, start = kr["actual"], kr["target"], kr["start"] or 0
    if target is None:
        return "open"
    won = actual is not None and (actual >= target if target >= start else actual <= target)
    return "achieved" if won else "missed"


def period_label(period):
    year, _, part = str(period).partition("-")
    if not part:
        return year
    return f"{part} {year}" if part.startswith("Q") else f"{dates.MONTHS[int(part) - 1].title()} {year}"


def quarter_parts(base, objective, kr):
    """The quarter key results that a year "sum" key result adds up (same rule as measure())."""
    found = rows(base.db, "SELECT k.*, o.visible, o.workspace_id, o.period FROM key_results k JOIN objectives o ON o.id = k.objective_id "
                 "WHERE o.workspace_id = ? AND o.period LIKE ? AND k.how != 'sum' AND k.deleted_at IS NULL AND o.deleted_at IS NULL "
                 "AND k.unit = ? ORDER BY o.period", base.reader.workspace_id, objective["period"] + "-Q%", kr["unit"])
    return [{"id": q["id"], "period": q["period"], "target": q["target"], "target_text": text_of(q["target"], q["unit"])}
            for q in found if sees(base.reader, q, q["unit"]) and (not q["project_id"] or q["project_id"] in base.projects)]


def born(kr, start):
    """A key result with no check-in is quiet from the day it was made, not from the start of its period."""
    made = local_date(kr["created_at"]) if kr["created_at"] else start
    return max(start, made)


def follow_up(objective, kr, history, state, closed, today):
    """What the owner said about the number, whether that disagrees with the rule, and how long it has been quiet."""
    said = history[0]["confidence"] if history else None
    start, end = period_range(objective["period"])
    since = local_date(history[0]["at"]) if history else born(kr, start)
    days = (today - since).days
    open_typed = kr["how"] == "typed" and kr["target"] is not None and not closed and start < today <= end
    return {"confidence": said,
            "gap": said is not None and state in ("on_track", "at_risk") and (said == "on_track") != (state == "on_track"),
            "quiet_days": days if open_typed and days >= NUDGE_DAYS else None}


def check_ins_due(db, reader, today=None):
    """The weekly nudge: typed key results this person owns with no check-in for NUDGE_DAYS."""
    today, found = today or local_today(), []
    for k in rows(db, "SELECT k.id, k.name, k.target, k.created_at, o.period FROM key_results k JOIN objectives o ON o.id = k.objective_id "
                      "WHERE o.workspace_id = ? AND k.owner_id = ? AND k.how = 'typed' AND k.deleted_at IS NULL AND o.deleted_at IS NULL",
                  reader.workspace_id, reader.user_id):
        start, end = period_range(k["period"])
        if k["target"] is None or not start < today <= end or closing(db, reader.workspace_id, k["period"]):
            continue
        last = db.execute("SELECT MAX(at) FROM check_ins WHERE key_result_id = ?", (k["id"],)).fetchone()[0]
        days = (today - (local_date(last) if last else born(k, start))).days
        if days >= NUDGE_DAYS:
            found.append({"id": k["id"], "name": k["name"], "days": days})
    return found


def key_result(base, objective, kr, today, closed, history=None):
    actual, target, source, reason = measure(base, objective, kr, today, history)
    if closed and kr["result"]:
        actual = kr["final"]
    start, unit = kr["start"], kr["unit"]
    target = 1 if unit == "done" else target
    passed, total = gone(objective["period"], today)
    percent = expected = None
    if actual is not None and target is not None and (target != start or kr["how"] != "typed"):
        span = target - start
        percent = round(min(max((actual - start) / span, 0), 1) * 100) if span else 0
        expected = start + math.copysign(math.floor(abs(span) * passed / total), span)  # D194: rounded down
    reached = percent == 100 and target is not None and (actual >= target if target >= start else actual <= target)
    why = None
    if closed and kr["result"]:
        state = kr["result"]
    elif not passed:
        state = "not_started"
    elif actual is None:
        state = "no_value"
    elif target is None:
        state = "no_target"
    elif reached:
        state = "done"
    elif kr["how"] not in ("typed", "sum"):
        state, why = ("at_risk", reason) if reason else ("on_track", None)
    else:
        behind = expected is not None and (actual < expected if target >= start else actual > expected)
        state = "at_risk" if behind and passed >= 14 else "on_track"  # D176
        if state == "at_risk":
            why = f"{amount(actual, unit)} of {amount(target, unit)}. {amount(expected, unit)} was expected by today."
    if history is None:
        history = rows(base.db, "SELECT id, value, note, by_name, at, by_id, confidence FROM check_ins WHERE key_result_id = ? ORDER BY id DESC", kr["id"])
    mine = kr["owner_id"] == base.reader.user_id
    # a private project's ids stay with the people who can open it
    hidden = kr["project_id"] and kr["project_id"] not in base.projects
    return {**{k: None if hidden and k in ("project_id", "milestone_id") else kr[k]
               for k in ("id", "name", "unit", "how", "project_id", "milestone_id", "start", "due", "tag")}, "direction": "down" if target is not None and kr["start"] > target else "up", "target": target,
            "actual": actual, "percent": percent, "expected": expected, "state": state, "reason": why, "source": source,
            "owner": base.person(kr["owner_id"]), "can_type": (mine or is_admin(base.reader)) and kr["how"] == "typed" and not closed, "history": history[:2], "history_count": len(history),
        "pace": round(passed * 100 / total), "counted": kr["how"] != "typed",
        "admins_only": kr["unit"] == "money" or objective["visible"] == "admins",
        "last_check_in": history[0]["at"] if history else None,
        "text": {"actual": text_of(actual, kr["unit"]), "target": text_of(target, kr["unit"]),
                 "start": text_of(kr["start"], kr["unit"]), "expected": text_of(expected, kr["unit"])},
        "parts": quarter_parts(base, objective, kr) if kr["how"] == "sum" else None, **follow_up(objective, kr, history, state, closed, today)}


def closing(db, workspace_id, period):
    found = rows(db, "SELECT by_name, at FROM closed_periods WHERE workspace_id = ? AND period = ?", workspace_id, period)
    return found[0] if found else None


def moved(base, links, key_result_id, with_tasks=False):
    """The work linked to a key result that this reader can open, with done and total counted like a counted key result."""
    found = []
    for link in links:
        project_id = link["project_id"]
        if link["key_result_id"] != key_result_id or project_id not in base.projects:
            continue
        tasks, milestones = base.work(project_id)
        kind, ref = link["kind"], link["ref_id"]
        if kind == "project":
            name, own = base.projects[project_id]["name"], tasks
        elif kind == "milestone":
            name = next((m["name"] for m in milestones if m["id"] == ref), None)
            own = [t for t in tasks if t.get("milestone_id") == ref]
        else:
            name = base.feature_names.get(ref)
            # shortcut: direct children only, not sub-tasks of sub-tasks; replace if the web counts deeper
            own = [t for t in tasks if t.get("parent_task_id") == ref]
        if name:
            found.append({"kind": kind, "ref_id": ref, "project_id": project_id, "name": name,
                          "done": sum(1 for t in own if t["done"]), "total": len(own),
                      **({"tasks": [{"id": t["id"], "title": t.get("title"), "due": (t.get("due_at") or "")[:10] or None, "done": bool(t["done"]), "assignee_ids": t.get("assignee_ids") or []} for t in own[:50]]} if with_tasks else {})})
    return found


def move_link(base, reader, body):
    """Point a project, milestone or feature at one key result; no key_result_id takes the link away."""
    db = base.db
    if reader.role == "guest":
        raise Refused(403, "You cannot see this page.")
    kind, project_id, ref = body.get("kind"), str(body.get("project_id")), str(body.get("ref_id"))
    if kind not in ("project", "milestone", "feature") or not base.knows(project_id):
        raise Refused(404, "Not found")
    if kind == "project":
        ref = project_id
    elif kind == "milestone":
        known = [m["id"] for m in base.work(project_id)[1]]
    else:
        known = features(db, reader.workspace_id, project_id)
    if kind != "project" and ref not in known:
        base.refresh()
        known = [m["id"] for m in base.work(project_id)[1]] if kind == "milestone" else features(db, reader.workspace_id, project_id)
        if ref not in known:
            raise Refused(404, "Not found")
    target = body.get("key_result_id")
    if target:
        kr = find_key_result(db, reader, str(target))
        if closing(db, reader.workspace_id, kr["period"]):
            raise Refused(409, "This period is closed")
    db.execute("DELETE FROM moves_links WHERE workspace_id = ? AND kind = ? AND ref_id = ?", (reader.workspace_id, kind, ref))
    if target:
        db.execute("INSERT INTO moves_links VALUES (?, ?, ?, ?, ?)", (reader.workspace_id, kind, ref, project_id, kr["id"]))
    audit(db, reader.workspace_id, reader.user_id, "key_result.moves", ref)
    forget(reader)
    return {"id": ref}


def project_rows(base, found):
    """The projects this reader may open, with progress, due date and lead for those that serve an objective."""
    from .portfolio import ranked, stored  # shortcut: portfolio imports this module, so the import waits until the call

    kept, serving = stored(base), {p for o in found for p in o["project_ids"]}
    off = {r[0] for r in base.db.execute("SELECT project_id FROM project_rules WHERE workspace_id = ? AND ai = 'off'", (base.reader.workspace_id,))}
    rows = []
    for p in ranked(base, kept, False):
        row = {"id": p["id"], "name": p["name"], "ai_off": p["id"] in off}
        if p["id"] in serving:
            tasks, milestones = base.work(p["id"])
            lead = kept.get(p["id"], {}).get("lead_id")
            row.update(
                score=round(sum(t["done"] for t in tasks) / len(tasks) * 100) if tasks else 0,
                due=max((m["target_at"][:10] for m in milestones if m.get("target_at")), default=None),
                lead=base.person(lead) if lead else None,
            )
        rows.append(row)
    return rows


PRESET_TITLES = {"deliver": "Deliver on time", "income": "Grow income", "hire": "Hire", "ship": "Ship a release", "keep": "Keep clients"}


def v2_extras(base, result, closed, found):
    """Objectives v2 boards: header counts, close preview, closed summary, rank, viewer and presets. Additive only."""
    krs = [r for o in found for r in o["key_results"]]
    scope = "year" if "-" not in result["period"] else "quarter" if "-Q" in result["period"] else "month"
    preview = None
    if scope == "quarter" and result["ended"] and not closed and is_admin(base.reader):
        preview = {"ends": result["end"], "reopen_days": REOPEN_DAYS, "key_results": [
            {"id": r["id"], "name": r["name"], "objective_id": o["id"], "objective": o["name"], "owner": r["owner"], "actual": r["actual"],
             "target": r["target"], "percent": r["percent"], "text": r["text"], "outcome": outcome(r)} for o in found for r in o["key_results"]]}
        preview.update({k: sum(1 for r in preview["key_results"] if r["outcome"] == k) for k in ("achieved", "missed", "open")})
    if closed:
        closed = {**closed, "reopen_days": REOPEN_DAYS, "reopen_until": (local_date(closed["at"]) + timedelta(REOPEN_DAYS)).isoformat(),
                  **{k: sum(1 for r in krs if r["state"] == k) for k in ("achieved", "missed")}}
    return {
        "scope": scope, "period_label": period_label(result["period"]), "closed": closed, "close_preview": preview,
        "viewer": {"id": base.reader.user_id, "role": base.reader.role, "admin": is_admin(base.reader)},
        "summary": {"objectives": len(found), "key_results": len(krs), "mine": sum(1 for r in krs if r["owner"]["id"] == base.reader.user_id),
                    "on_track": sum(1 for r in krs if r["state"] in ("on_track", "done", "achieved")),
                    "at_risk": [{"id": r["id"], "name": r["name"], "objective_id": o["id"]} for o in found for r in o["key_results"] if r["state"] == "at_risk"]},
        "objectives": [{**o, "rank": i} for i, o in enumerate(result["objectives"], 1)],
        "presets": [{"name": n, "title": PRESET_TITLES[n], "key_results": [
            {"name": k[0], "unit": k[1], "how": k[2], "target": k[3], "needs": k[2] if k[2] in ("project", "milestone") else None}
            for k in kr]} for n, kr in PRESETS.items()],
    }


def view(base, period, today=None, with_tasks=False):
    started = time.perf_counter()
    today, reader, db = today or local_today(), base.reader, base.db
    if reader.role == "guest":
        raise Refused(403, "You cannot see this page.")
    start, end = period_range(period)
    closed = closing(db, reader.workspace_id, period)
    links = rows(db, "SELECT * FROM moves_links WHERE workspace_id = ?", reader.workspace_id)
    found = []
    listed = shown(db, reader, period)
    # one query each for every objective's key results, histories and projects, not one per row
    ids = [o["id"] for o in listed]
    by_objective, serves, histories = {}, {}, {}
    for kr in many(db, "SELECT * FROM key_results WHERE deleted_at IS NULL AND objective_id IN ({}) ORDER BY position", ids):
        by_objective.setdefault(kr["objective_id"], []).append(kr)
    for link in many(db, "SELECT objective_id, project_id FROM serves_links WHERE objective_id IN ({})", ids):
        serves.setdefault(link["objective_id"], []).append(link["project_id"])
    for item in many(db, "SELECT id, key_result_id, value, note, by_name, at, by_id, confidence FROM check_ins WHERE key_result_id IN ({}) ORDER BY id DESC", [kr["id"] for krs in by_objective.values() for kr in krs]):
        histories.setdefault(item.pop("key_result_id"), []).append(item)
    after_sql = time.perf_counter()
    # the projects the page counts work in, read from the base app side by side
    base.prefetch({link["project_id"] for link in links if link["key_result_id"] in {kr["id"] for krs in by_objective.values() for kr in krs}}
                  | {kr["project_id"] for krs in by_objective.values() for kr in krs if kr["project_id"] and kr["how"] in ("on_time", "milestone")})
    after_base = time.perf_counter()
    for objective in listed:
        krs = [key_result(base, objective, kr, today, closed, histories.get(kr["id"], [])) for kr in by_objective.get(objective["id"], []) if sees(reader, objective, kr["unit"])]
        serving = serves.get(objective["id"], [])
        found.append({**{k: objective[k] for k in ("id", "name", "visible", "period", "level", "team_id", "parent_id", "risk_reason")}, "owner": base.person(objective["owner_id"]), "hidden_results": len(by_objective.get(objective["id"], [])) - len(krs),
                      "project_ids": [p for p in serving if p in base.projects], "projects": sum(p in base.projects for p in serving), "key_results": [{**r, "moves": moved(base, links, r["id"], with_tasks)} for r in krs],
                      "on_track": sum(1 for k in krs if k["state"] in ("on_track", "done", "achieved"))})
    passed, total = gone(period, today)
    result = {"period": period, "start": start.isoformat(), "end": end.isoformat(), "days_left": total - passed,
            "starts_in": max((start - today).days, 0), "gone": round(passed * 100 / total), "ended": today > end,
            "closed": closed, "can_edit": is_admin(reader) and not closed,
            "can_reopen": bool(closed and is_admin(reader) and
                               (today - local_date(closed["at"])).days <= REOPEN_DAYS),
            "projects": project_rows(base, found),
            "members": [{"id": i, "name": n} for i, n in base.members.items()], "within": quarter_of(period) if re.fullmatch(r"\d{4}-\d\d", str(period)) else None,
            "objectives": scored(found), "teams": teams.listing(db, reader)}
    result.update(v2_extras(base, result, closed, found))
    if os.environ.get("CIRCLEAI_TIMING"):
        # one line per page: where the milliseconds went, for finding what is slow on a real server
        ms = lambda seconds: round(seconds * 1000)
        sys.stderr.write(json.dumps({"page": "objectives", "period": period, "objectives": len(found), "key_results": sum(len(o["key_results"]) for o in found),
                                     "sqlite_ms": ms(after_sql - started), "base_app_ms": ms(after_base - after_sql), "build_ms": ms(time.perf_counter() - after_base),
                                     "base_calls": {k: [c, ms(s)] for k, (c, s) in base.spent.items()}, "bytes": len(json.dumps(result))}) + "\n")
    return result


LEVELS = ("company", "team", "person")


def placement(db, reader, body, objective=None):
    """Where an objective sits: a company one has no parent, a team one names its team, and a parent is one level up in the same period."""
    here = objective or {"level": "company", "team_id": None, "parent_id": None, "period": body["period"], "id": None}
    level, team_id, parent_id = (body.get(k, here[k]) for k in ("level", "team_id", "parent_id"))
    if level not in LEVELS or (level == "team" and not team_id):
        raise Refused(400, "That cannot be saved")
    team_id = (team_id or None) if level == "team" else None
    if team_id and not rows(db, "SELECT 1 FROM teams WHERE id = ? AND workspace_id = ? AND deleted_at IS NULL", team_id, reader.workspace_id):
        raise Refused(404, "Not found")
    if parent_id and here["id"] == parent_id:
        raise Refused(400, "An objective cannot be its own parent")
    parent_id = (parent_id or None) if level != "company" else None
    if parent_id:
        parent = rows(db, "SELECT level, period FROM objectives WHERE id = ? AND workspace_id = ? AND deleted_at IS NULL", parent_id, reader.workspace_id)
        if not parent or parent[0]["period"] != here["period"] or LEVELS.index(parent[0]["level"]) >= LEVELS.index(level):
            raise Refused(400, "That cannot be saved")
    if here["id"] and any(LEVELS.index(k["level"]) <= LEVELS.index(level) for k in rows(db, "SELECT level FROM objectives WHERE parent_id = ? AND deleted_at IS NULL", here["id"])):
        raise Refused(409, "Move its child objectives first")
    return level, team_id, parent_id


def scored(found):
    """Roll-up rules 4 and 5: an objective scores the mean of its key results (no value counts 0, no target is left out), a parent the mean of its
    children, and one child at risk puts the parent at risk."""
    kids, done = {}, {}
    for o in found:
        kids.setdefault(o["parent_id"], []).append(o)

    def walk(o):
        if o["id"] in done:
            return done[o["id"]]
        below = [walk(k) for k in kids.get(o["id"], [])]
        own = [min(r["percent"], 100) if r["percent"] is not None else 0 for r in o["key_results"] if r["state"] not in ("no_target", "no_value")]
        parts = [b[0] for b in below if b[0] is not None] if below else own
        score = round(sum(parts) / len(parts)) if parts else None
        risk = any(r["state"] == "at_risk" for r in o["key_results"]) or (not o["risk_reason"] and any(b[1] == "at_risk" for b in below))
        people = {o["owner"]["id"]} | {r["owner"]["id"] for r in o["key_results"] if r["owner"]["id"]}
        for b in below:
            people |= b[2]
        done[o["id"]] = score, "at_risk" if risk else "on_track" if score is not None else None, people
        return done[o["id"]]

    return [{**o, "score": walk(o)[0], "state": walk(o)[1], "people": len(walk(o)[2])} for o in found]


def editable(db, reader, objective_id, deleted=False):
    if not is_admin(reader):
        raise Refused(403, "Only owners and admins change objectives")
    found = rows(db, "SELECT * FROM objectives WHERE id = ? AND workspace_id = ? AND deleted_at IS " + ("NOT NULL" if deleted else "NULL"), objective_id, reader.workspace_id)
    if not found:
        raise Refused(404, "Not found")
    if closing(db, reader.workspace_id, found[0]["period"]):
        raise Refused(409, "This period is closed")
    return found[0]


def text(value, message, limit=200):
    value = str(value or "").strip()[:limit]
    if not value:
        raise Refused(400, message)
    return value


def number(value):
    if value is None or value == "":
        return None
    try:
        found = float(value)
    except (TypeError, ValueError):
        raise Refused(400, "Type a number") from None
    if not math.isfinite(found):
        raise Refused(400, "Type a number")
    return found


def add(db, reader, body, base=None):
    if not is_admin(reader):
        raise Refused(403, "Only owners and admins change objectives")
    period, name = str(body.get("period")), text(body.get("name"), "Give the objective a name")
    period_range(period)
    if closing(db, reader.workspace_id, period):
        raise Refused(409, "This period is closed")
    visible = "admins" if body.get("visible") == "admins" else "everyone"
    made = str(uuid.uuid4())
    level, team_id, parent_id = placement(db, reader, {**body, "period": period})
    db.execute("INSERT INTO objectives (id, workspace_id, period, name, visible, owner_id, level, team_id, parent_id, position) "
               "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(position), 0) + 1 FROM objectives))",
               (made, reader.workspace_id, period, name, visible, reader.user_id, level, team_id, parent_id))
    audit(db, reader.workspace_id, reader.user_id, "objective.add", made)
    ids = body.get("project_ids")
    if isinstance(ids, list) and base:  # base is a function, so the base app is read only when projects are sent
        for project_id in set(ids) & set(base().projects):
            db.execute("INSERT INTO serves_links VALUES (?, ?, ?)", (reader.workspace_id, project_id, made))
    return {"id": made}


def change(base, objective_id, body):
    db, reader = base.db, base.reader
    objective = editable(db, reader, objective_id)
    name = text(body.get("name", objective["name"]), "Give the objective a name")
    visible = body.get("visible", objective["visible"])
    owner = body.get("owner_id", objective["owner_id"])
    if visible not in ("everyone", "admins") or ("owner_id" in body and owner not in base.members):
        raise Refused(400, "That cannot be saved")
    level, team_id, parent_id = placement(db, reader, body, objective)
    # a reason from the owner keeps a child at risk from flagging this objective; its own key results still count
    reason = text(body["risk_reason"], "", 300) if body.get("risk_reason") else None if "risk_reason" in body else objective["risk_reason"]
    db.execute("UPDATE objectives SET name = ?, visible = ?, owner_id = ?, level = ?, team_id = ?, parent_id = ?, risk_reason = ? WHERE id = ?",
               (name, visible, owner, level, team_id, parent_id, reason, objective_id))
    if isinstance(body.get("project_ids"), list):
        for project_id in base.projects:  # links to projects this reader cannot open stay
            db.execute("DELETE FROM serves_links WHERE objective_id = ? AND project_id = ?", (objective_id, project_id))
        for project_id in set(body["project_ids"]) & set(base.projects):
            db.execute("INSERT INTO serves_links VALUES (?, ?, ?)", (reader.workspace_id, project_id, objective_id))
    audit(db, reader.workspace_id, reader.user_id, "objective.change", objective_id)


def remove(db, reader, objective_id):
    editable(db, reader, objective_id)
    db.execute("UPDATE objectives SET deleted_at = ? WHERE id = ?", (now(), objective_id))
    audit(db, reader.workspace_id, reader.user_id, "objective.delete", objective_id)
    forget(reader)


def restore(db, reader, objective_id):
    editable(db, reader, objective_id, deleted=True)
    db.execute("UPDATE objectives SET deleted_at = NULL WHERE id = ?", (objective_id,))
    audit(db, reader.workspace_id, reader.user_id, "objective.restore", objective_id)
    return {"id": objective_id}


def fields(base, kr, body):
    merged = {**kr, **{k: body[k] for k in kr if k in body}}
    merged["name"] = text(merged["name"], "Give the key result a name")
    merged["start"], merged["target"] = number(merged["start"]) or 0.0, number(merged["target"])
    merged["tag"] = merged.get("tag") or None
    if merged["unit"] not in UNITS or merged["how"] not in HOWS or merged["tag"] not in (None, "committed", "stretch"):
        raise Refused(400, "That cannot be saved")
    if merged["how"] == "typed" and merged["target"] == merged["start"] and merged["unit"] != "done":
        if not (merged["start"] == 0 and "start" not in body):  # "Open bugs" with target 0 gets its start next
            raise Refused(400, "The target must differ from the start.")
    if merged["project_id"] and merged["project_id"] != kr["project_id"] and not base.knows(merged["project_id"]):
        raise Refused(404, "Not found")
    if merged.get("due"):
        try:
            merged["due"] = date.fromisoformat(str(merged["due"])[:10]).isoformat()
        except ValueError:
            raise Refused(400, "Give the due date as a day") from None
    else:
        merged["due"] = None
    if "owner_id" in body and merged["owner_id"] not in base.members:
        raise Refused(400, "That cannot be saved")
    return merged


COLUMNS = ("name", "unit", "how", "project_id", "milestone_id", "start", "target", "owner_id", "due", "tag")


def add_key_result(base, objective_id, body):
    db, reader = base.db, base.reader
    editable(db, reader, objective_id)
    empty = {"name": None, "unit": "number", "how": "typed", "project_id": None, "milestone_id": None,
             "start": 0.0, "target": None, "owner_id": reader.user_id, "due": None, "tag": None}
    kr = fields(base, empty, body)
    if kr["how"] == "typed" and kr["unit"] != "done" and kr["target"] is None:
        raise Refused(400, "Enter a target.")
    made = str(uuid.uuid4())
    db.execute(f"INSERT INTO key_results (id, objective_id, position, {', '.join(COLUMNS)}) VALUES (?, ?, "
               f"(SELECT COALESCE(MAX(position), 0) + 1 FROM key_results), {', '.join('?' * len(COLUMNS))})",
               (made, objective_id, *(kr[c] for c in COLUMNS)))
    db.execute("UPDATE key_results SET created_at = ? WHERE id = ?", (now(), made))
    audit(db, reader.workspace_id, reader.user_id, "key_result.add", made)
    forget(reader)
    return {"id": made}


def preset(base, objective_id, name):
    if name not in PRESETS:
        raise Refused(404, "No such preset")
    for title, unit, how, target in PRESETS[name]:
        add_key_result(base, objective_id, {"name": title, "unit": unit, "how": how, "target": target})


def find_key_result(db, reader, key_result_id):
    found = rows(db, "SELECT k.*, o.visible, o.workspace_id, o.period FROM key_results k JOIN objectives o ON o.id = k.objective_id "
                 "WHERE k.id = ? AND o.workspace_id = ? AND k.deleted_at IS NULL AND o.deleted_at IS NULL", key_result_id, reader.workspace_id)
    if not found or not sees(reader, found[0], found[0]["unit"]):
        raise Refused(404, "Not found")
    return found[0]


def my_year(base, year, today=None):
    """The score of the objectives I own, quarter by quarter, for the My year card."""
    if base.reader.role == "guest":
        raise Refused(403, "You cannot see this page.")
    if not re.fullmatch(r"\d{4}", str(year)):
        raise Refused(400, "No such period")
    quarters = []
    for q in (1, 2, 3, 4):
        found = [o for o in view(base, f"{year}-Q{q}", today)["objectives"] if o["owner"]["id"] == base.reader.user_id and o["score"] is not None]
        quarters.append({"period": f"{year}-Q{q}", "score": round(sum(o["score"] for o in found) / len(found)) if found else None, "objectives": len(found)})
    return {"year": str(year), "quarters": quarters}


def history(db, reader, key_result_id):
    """The check-ins of one key result, newest first. The page carries only the last two, so this is read when the panel opens."""
    kr = find_key_result(db, reader, key_result_id)
    history = rows(db, "SELECT id, value, note, note_json, by_name, at, by_id, confidence FROM check_ins "
                   "WHERE key_result_id = ? ORDER BY id DESC LIMIT 100", kr["id"])
    for item in history:
        item["note_json"] = rich.load(item["note_json"])
        item["text"] = text_of(item["value"], kr["unit"])
    return {"history": history}


def change_key_result(base, key_result_id, body):
    kr = find_key_result(base.db, base.reader, key_result_id)
    editable(base.db, base.reader, kr["objective_id"])
    merged = fields(base, kr, body)
    base.db.execute(f"UPDATE key_results SET {', '.join(f'{c} = ?' for c in COLUMNS)} WHERE id = ?",
                    (*(merged[c] for c in COLUMNS), key_result_id))
    audit(base.db, base.reader.workspace_id, base.reader.user_id, "key_result.change", key_result_id)


def remove_key_result(db, reader, key_result_id):
    editable(db, reader, find_key_result(db, reader, key_result_id)["objective_id"])
    db.execute("UPDATE key_results SET deleted_at = ? WHERE id = ?", (now(), key_result_id))
    audit(db, reader.workspace_id, reader.user_id, "key_result.delete", key_result_id)
    forget(reader)


def restore_key_result(db, reader, key_result_id):
    """Undo of a delete: the key result comes back with its check-ins, because a delete only hides it."""
    found = rows(db, "SELECT k.*, o.visible, o.workspace_id, o.period FROM key_results k JOIN objectives o ON o.id = k.objective_id "
                 "WHERE k.id = ? AND o.workspace_id = ? AND k.deleted_at IS NOT NULL", key_result_id, reader.workspace_id)
    if not found or not sees(reader, found[0], found[0]["unit"]):
        raise Refused(404, "Not found")
    editable(db, reader, found[0]["objective_id"])
    db.execute("UPDATE key_results SET deleted_at = NULL WHERE id = ?", (key_result_id,))
    audit(db, reader.workspace_id, reader.user_id, "key_result.restore", key_result_id)
    return {"id": key_result_id}


def check_in(db, reader, key_result_id, body, name, today=None):
    kr = find_key_result(db, reader, key_result_id)
    if (kr["owner_id"] != reader.user_id and not is_admin(reader)) or kr["how"] != "typed":
        raise Refused(403, "Only the owner of a typed key result, or an owner or admin, types its value")
    if closing(db, reader.workspace_id, kr["period"]):
        raise Refused(409, "This period is closed")
    value = number(body.get("value"))
    if value is None:
        raise Refused(400, "Type a number")
    confidence = body.get("confidence") or None
    if confidence not in (None, *CONFIDENCE):
        raise Refused(400, "That cannot be saved")
    previous = db.execute("SELECT value FROM check_ins WHERE key_result_id = ? ORDER BY id DESC LIMIT 1", (key_result_id,)).fetchone()
    at = now()
    if body.get("date"):
        # a check-in may be dated back inside its period, never ahead of today
        start, end = period_range(kr["period"])
        try:
            given = date.fromisoformat(str(body["date"])[:10])
        except ValueError:
            raise Refused(400, "That date cannot be read") from None
        if given > (today or local_today()) or not start <= given <= end:
            raise Refused(400, "Pick a date from this period that is not ahead of today")
        at = f"{given.isoformat()}T12:00:00Z"
    made = db.execute("INSERT INTO check_ins (key_result_id, value, note, by_id, by_name, at, confidence, note_json) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                      (key_result_id, value, str(body.get("note") or "").strip()[:500] or None, reader.user_id, name, at, confidence,
         rich.blocks(body, "note_json")))
    audit(db, reader.workspace_id, reader.user_id, "key_result.check_in", key_result_id)
    return {"id": made.lastrowid, "value": value, "previous": previous[0] if previous else None, "unit": kr["unit"], "target": kr["target"],
            "text": text_of(value, kr["unit"]), "target_text": text_of(kr["target"], kr["unit"])}


def undo_check_in(db, reader, check_in_id):
    found = rows(db, "SELECT c.*, o.period, o.workspace_id FROM check_ins c JOIN key_results k ON k.id = c.key_result_id "
                 "JOIN objectives o ON o.id = k.objective_id WHERE c.id = ?", check_in_id)
    if not found or found[0]["workspace_id"] != reader.workspace_id or found[0]["by_id"] != reader.user_id:
        raise Refused(404, "Not found")
    if closing(db, reader.workspace_id, found[0]["period"]):
        raise Refused(409, "This period is closed")
    db.execute("DELETE FROM check_ins WHERE id = ?", (check_in_id,))
    audit(db, reader.workspace_id, reader.user_id, "key_result.undo", found[0]["key_result_id"])


def close(base, period, body, name, today=None):
    """D172: a key result at or past its target ends as achieved, and any other as missed."""
    today, db, reader = today or local_today(), base.db, base.reader
    if not is_admin(reader):
        raise Refused(403, "Only owners and admins close a period")
    if today <= period_range(period)[1]:
        raise Refused(409, "This period has not ended")
    if closing(db, reader.workspace_id, period):
        raise Refused(409, "This period is closed")
    values = body.get("values") if isinstance(body.get("values"), dict) else {}
    for objective in objectives_of(db, reader, period):
        for kr in rows(db, "SELECT * FROM key_results WHERE objective_id = ? AND deleted_at IS NULL", objective["id"]):
            actual, target, _, _ = measure(base, objective, kr, today)
            if kr["how"] == "typed" and kr["id"] in values:
                typed = number(values[kr["id"]])
                if typed is not None and typed != actual:  # a check-in, so Reopen keeps it
                    db.execute("INSERT INTO check_ins (key_result_id, value, note, by_id, by_name, at) VALUES (?, ?, NULL, ?, ?, ?)",
                               (kr["id"], typed, reader.user_id, name, now()))
                actual = typed
            target = 1 if kr["unit"] == "done" else target
            if target is None:  # nothing to reach, so nothing to call missed: it stays open
                continue
            won = actual is not None and target is not None and (actual >= target if target >= kr["start"] else actual <= target)
            db.execute("UPDATE key_results SET final = ?, result = ? WHERE id = ?",
                       (actual, "achieved" if won else "missed", kr["id"]))
    db.execute("INSERT INTO closed_periods VALUES (?, ?, ?, ?)", (reader.workspace_id, period, name, now()))
    audit(db, reader.workspace_id, reader.user_id, "period.close", period)


def reopen(db, reader, period, today=None):
    closed = closing(db, reader.workspace_id, period)
    if not is_admin(reader) or not closed:
        raise Refused(403, "Only owners and admins reopen a closed period")
    if ((today or local_today()) - local_date(closed["at"])).days > REOPEN_DAYS:
        raise Refused(409, f"A period can be reopened for {REOPEN_DAYS} days")
    db.execute("DELETE FROM closed_periods WHERE workspace_id = ? AND period = ?", (reader.workspace_id, period))
    db.execute("UPDATE key_results SET final = NULL, result = NULL WHERE objective_id IN "
               "(SELECT id FROM objectives WHERE workspace_id = ? AND period = ?)", (reader.workspace_id, period))
    audit(db, reader.workspace_id, reader.user_id, "period.reopen", period)


def swap(db, table, item, siblings, direction):
    """Moves 1 row 1 place among the rows its reader sees."""
    if direction not in ("up", "down"):
        raise Refused(400, "That cannot be saved")
    order = [row["id"] for row in siblings]
    other = order.index(item["id"]) + (-1 if direction == "up" else 1)
    if 0 <= other < len(order):
        db.execute(f"UPDATE {table} SET position = ? WHERE id = ?", (siblings[other]["position"], item["id"]))
        db.execute(f"UPDATE {table} SET position = ? WHERE id = ?", (item["position"], order[other]))


def move(db, reader, objective_id, direction):
    objective = editable(db, reader, objective_id)
    siblings = objectives_of(db, reader, objective["period"])
    if direction == "top":
        # each row takes the position of the row above it, the moved row takes the first
        ids = [objective["id"]] + [r["id"] for r in siblings if r["id"] != objective["id"]]
        for row_id, pos in zip(ids, [r["position"] for r in siblings]):
            db.execute("UPDATE objectives SET position = ? WHERE id = ?", (pos, row_id))
    else:
        swap(db, "objectives", objective, siblings, direction)
    audit(db, reader.workspace_id, reader.user_id, "objective.move", objective_id)


def move_key_result(db, reader, key_result_id, direction):
    kr = find_key_result(db, reader, key_result_id)
    objective = editable(db, reader, kr["objective_id"])
    found = rows(db, "SELECT * FROM key_results WHERE objective_id = ? AND deleted_at IS NULL ORDER BY position", kr["objective_id"])
    swap(db, "key_results", kr, [k for k in found if sees(reader, objective, k["unit"])], direction)
    audit(db, reader.workspace_id, reader.user_id, "key_result.move", key_result_id)


def next_period(period):
    if re.fullmatch(r"\d{4}-\d\d", period):  # a month rolls to the next month, December to January
        year, month = int(period[:4]), int(period[5:])
        return f"{year + month // 12}-{month % 12 + 1:02d}"
    year, _, quarter = period.partition("-Q")
    if not quarter:
        return str(int(year) + 1)
    return f"{int(year) + (quarter == '4')}-Q{int(quarter) % 4 + 1}"


def copy(db, reader, objective_id):
    """The same objective in the next period, with no values yet. A closed period can be copied from."""
    if not is_admin(reader):
        raise Refused(403, "Only owners and admins change objectives")
    found = rows(db, "SELECT * FROM objectives WHERE id = ? AND workspace_id = ?", objective_id, reader.workspace_id)
    if not found:
        raise Refused(404, "Not found")
    objective = found[0]
    made = add(db, reader, {**objective, "period": next_period(objective["period"]), "parent_id": None})["id"]
    db.execute("UPDATE objectives SET owner_id = ? WHERE id = ?", (objective["owner_id"], made))
    for kr in rows(db, "SELECT * FROM key_results WHERE objective_id = ? AND deleted_at IS NULL ORDER BY position", objective_id):
        db.execute(f"INSERT INTO key_results (id, objective_id, position, {', '.join(COLUMNS)}) VALUES (?, ?, "
                   f"(SELECT COALESCE(MAX(position), 0) + 1 FROM key_results), {', '.join('?' * len(COLUMNS))})",
                   (str(uuid.uuid4()), made, *(kr[c] for c in COLUMNS)))
    return {"id": made}

