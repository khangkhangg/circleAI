"""QA-PLAN 4 and 5: quality counts, the release gate, sign-offs and the weekly summary.

The counts are read from the base app with the reader's own access (tasks with the Bug and Sev labels, the
Test matrix doc database), so a person never gets a count they could not open. Only counts, never titles,
are kept in the snapshot that the weekly job reads.
"""
import json
import logging
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone

from .dates import local_date, today as local_today
from . import decisions, releases, switches
from .notes import Refused, rows as _rows
from .work import audit

SEVERITIES = ("Sev1", "Sev2", "Sev3", "Sev4")
OLD_BUG_DAYS = 14  # a bug open longer than this needs a look
BLOCKED_DAYS = 3  # a blocked test older than this needs a look
DROP_POINTS = 10  # pass rate fall between two builds that Insights flags
READY_RATE = 90  # the gate wants at least this pass rate
MANUAL = {"rollback": "Rollback tested", "support": "Support told"}


def rows(db, sql, params=()):
    return _rows(db, sql, *params)


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def plural(n, word):
    return f"{n} {word}{'' if n == 1 else 's'}"


def _day(value):
    return str(value or "")[:10]


def _age(value, today):
    try:
        return (today - local_date(value)).days
    except ValueError:  # an odd date counts as 0 days old
        return 0


def staff(reader):
    if reader.role == "guest":
        raise Refused(403, "You cannot see this page.")


def _labels(base, project_id):
    found = {}
    for path in (f"{base.base}/labels", f"{base.base}/projects/{project_id}/labels"):
        for item in base.read(path):
            found[str(item.get("name") or "").casefold()] = item.get("id")
    return found


def _label_ids(base, project_id, name):
    """Every label with this name, the workspace's and the project's own copy: a task can carry either."""
    paths = (f"{base.base}/labels", f"{base.base}/projects/{project_id}/labels")
    return {i.get("id") for path in paths for i in base.read(path) if str(i.get("name") or "").casefold() == name}


def tracking(base, project_id):
    """Quality tracking is on when the project has the Bug and Sev labels and the Severity field."""
    labels = _labels(base, project_id)
    fields = {str(f.get("name") or "").casefold() for f in base.read(f"{base.base}/projects/{project_id}/fields")}
    return all(name.casefold() in labels for name in ("Bug", *SEVERITIES)) and "severity" in fields


def _table(detail):
    """A doc database as (column names, rows): each row has title, day and a cell per column, select names resolved."""
    props = [(str(p.get("name") or "").casefold(), p) for p in detail.get("properties", [])]
    rows = []
    for row in detail.get("rows", []):
        values, cells = row.get("values") or {}, {}
        for name, p in props:
            raw = values.get(p["id"])
            raw = (raw[:1] or [None])[0] if isinstance(raw, list) else raw  # multi-select or rich value: first item
            raw = raw.get("id") or raw.get("value") or raw.get("name") if isinstance(raw, dict) else raw
            raw = raw if isinstance(raw, (str, int, float, type(None))) else None  # never an unhashable key
            options = {o["id"]: o["name"] for o in (p.get("config") or {}).get("options", [])}
            cells[name] = options.get(raw, raw)
        rows.append({"title": row.get("title") or "", "at": str(row.get("updated_at") or ""), "cells": cells})
    return {n for n, _ in props}, rows


def _skip_broken(empty):
    """A doc that cannot be read counts as empty, so one bad page never fails the whole page."""
    def wrap(fn):
        def run(detail):
            try:
                return fn(detail)
            except (AttributeError, KeyError, TypeError, ValueError):
                logging.getLogger(__name__).warning("quality: skipped unreadable doc %s", detail.get("page_id"), exc_info=True)
                return empty
        return run
    return wrap


@_skip_broken([])
def _cases(detail):
    names, rows = _table(detail)
    if not {"result", "build"} <= names:
        return []
    return [{"title": r["title"], "result": r["cells"]["result"] or "Not run",
             "build": r["cells"]["build"].strip() if isinstance(r["cells"]["build"], str) else "",
             "at": r["at"], "feature": str(r["cells"].get("feature") or "").casefold()} for r in rows]


def _doc_tables(base, project_id, word):
    """Every doc database of this project's own docs (its teamspace) whose title has `word`."""
    spaces = {s["id"] for s in base.read(f"{base.base}/teamspaces") if s.get("project_id") == project_id}
    found = []
    for page in base.read(f"{base.base}/pages"):
        if page.get("teamspace_id") not in spaces:
            continue
        if page.get("kind") == "database" and word in str(page.get("title") or "").casefold():
            try:
                found.append({**base.orbit(f"{base.base}/databases/{page['id']}"), "page_id": page["id"]})
            except Refused:
                continue
    return found


def matrix_cases(base, project_id):
    """Every row of this project's Test matrix docs, and the first one's doc id."""
    tables = _doc_tables(base, project_id, "test matrix")
    return [c for detail in tables for c in _cases(detail)], tables[0]["page_id"] if tables else None


RISK_POINTS = {"low": 1, "medium": 2, "high": 3}
HIGH_RISK = 6  # shortcut: Likelihood x Impact on a 1 to 9 scale, Score wins when filled in, replace if owners want their own scale
CLOSED_RISK = ("mitigated", "accepted", "closed")


@_skip_broken(0)
def _open_high_risks(detail):
    count = 0
    for r in _table(detail)[1]:
        c = r["cells"]
        try:
            score = float(c.get("score"))
        except (TypeError, ValueError):
            score = RISK_POINTS.get(str(c.get("likelihood")).casefold(), 0) * RISK_POINTS.get(str(c.get("impact")).casefold(), 0)
        count += score >= HIGH_RISK and str(c.get("status") or "").casefold() not in CLOSED_RISK
    return count


@_skip_broken(0)
def _risk_rows(detail):
    return len(_table(detail)[1])


def risks(base, project_id):
    """Open high risks in this project's Risk register docs, or not found."""
    tables = _doc_tables(base, project_id, "risk register")
    return {"found": bool(tables), "rows": sum(_risk_rows(d) for d in tables), "open_high": sum(_open_high_risks(d) for d in tables),
            "risk_id": tables[0]["page_id"] if tables else None}


BURNUP_WEEKS = 7


def burnup(tasks, today):
    """Tasks done and all tasks per week, oldest first. A done task counts from its last edit, the base app keeps no closing time."""
    ends = [(today - timedelta(days=7 * i)).isoformat() for i in range(BURNUP_WEEKS - 1, -1, -1)]
    return [{"day": end, "scope": sum(1 for t in tasks if _day(t.get("created_at")) <= end),
             "done": sum(1 for t in tasks if t["done"] and _day(t.get("updated_at")) <= end)} for end in ends]


def _tested(base, task_id):
    data = base.orbit(f"{base.base}/tasks/{task_id}/relations")
    return any(r.get("type") == "tests" for r in (data.get("items", []) if isinstance(data, dict) else data))


def requirements(base, tasks, wanted, cases):
    """A requirement is a task with the Requirement label. Covered by a Tests relation or a Test matrix row whose Feature is its title."""
    reqs = [t for t in tasks if wanted & set(t.get("label_ids") or [])]
    features = {c["feature"] for c in cases if c["feature"]}
    open_ = [t for t in reqs if str(t["title"]).casefold() not in features]
    with ThreadPoolExecutor(4) as pool:
        linked = list(pool.map(lambda t: _tested(base, t["id"]), open_))
    return len(reqs), [t for t, ok in zip(open_, linked) if not ok]


def _rate(cases):
    run = [c for c in cases if str(c["result"]).casefold() in ("pass", "fail", "blocked")]
    passed = sum(1 for c in run if str(c["result"]).casefold() == "pass")
    return round(100 * passed / len(run)) if run else None


def _tests(cases, today):
    if not cases:
        return {"found": False}
    by_build = {}
    for case in cases:
        if case["build"]:
            by_build.setdefault(case["build"], []).append(case)
    order = sorted(by_build, key=lambda b: (max(c["at"] for c in by_build[b]), b))
    latest = by_build[order[-1]] if order else cases
    count = lambda name: sum(1 for c in latest if str(c["result"]).casefold() == name)
    before = order[-2] if len(order) > 1 else None
    return {"found": True, "build": order[-1] if order else None,
            "at": max((c["at"] for c in latest), default=""), "pass_rate": _rate(latest),
            "cases": len(latest), "passed": count("pass"), "failed": count("fail"), "blocked": count("blocked"),
            "not_run": count("not run"),
            "previous": {"build": before, "rate": _rate(by_build[before])} if before else None,
            "trend": [r for r in (_rate(by_build[b]) for b in order[-5:]) if r is not None],
            "blocked_list": [{"title": c["title"], "days": _age(c["at"], today)}
                             for c in latest if str(c["result"]).casefold() == "blocked"]}


_COUNTS = {}  # shortcut: per process and never pruned, replace with a shared cache if the service runs several processes
COUNTS_SECONDS = 10


def forget(base, project_id):
    """Drop the cached counts of one project, for every reader (the web asks for fresh=1 after a write)."""
    for key in [k for k in _COUNTS if k[0] == base.reader.workspace_id and k[2] == project_id]:
        del _COUNTS[key]


def _type_bugs(base, project_id, tasks):
    """Ids of the open tasks whose Type field is Bug (the label is the other way to be one)."""
    found = next((f for f in base.read(f"{base.base}/projects/{project_id}/fields") if str(f.get("name") or "").casefold() == "type"), None)
    bug = next((o["id"] for o in (found or {}).get("options") or [] if str(o.get("name") or "").casefold() == "bug"), None)
    if not bug or not tasks:
        return set()

    def one(task):
        values = base.read(f"{base.base}/tasks/{task['id']}/fields")
        return task["id"] if any(v.get("field_id") == found["id"] and v.get("value") == bug for v in values) else None

    with ThreadPoolExecutor(8) as pool:
        return {i for i in pool.map(one, tasks) if i}


def _severity_field(base, project_id, bugs):
    """Sev1 to Sev4 from the Severity field, by task id."""
    found = next((f for f in base.read(f"{base.base}/projects/{project_id}/fields")
                  if str(f.get("name") or "").casefold() == "severity"), None)
    names = {o["id"]: o["name"] for o in (found or {}).get("options") or [] if o.get("name") in SEVERITIES}
    if not names:
        return {}

    def one(task):
        values = base.read(f"{base.base}/tasks/{task['id']}/fields")
        return task["id"], next((names.get(v.get("value")) for v in values if v.get("field_id") == found["id"]), None)

    with ThreadPoolExecutor(8) as pool:
        return {k: v for k, v in pool.map(one, bugs) if v}


class _Scoped:
    """The base app with only the tasks of one release scope: milestones plus the tasks carrying its label."""

    def __init__(self, base, scope):
        self._base, self._milestones, self._labels = base, set(scope[0]), set(scope[1])

    def __getattr__(self, name):
        return getattr(self._base, name)

    def work(self, project_id):
        tasks, milestones = self._base.work(project_id)
        return [t for t in tasks if t.get("milestone_id") in self._milestones or self._labels & set(t.get("label_ids") or [])], milestones


def _scope(db, base, project_id, release_id):
    """The release row and its scope as (milestone ids, label ids), or (None, None) without a release."""
    if not release_id:
        return None, None
    rel = releases.get(db, project_id, release_id)
    label = _label_ids(base, project_id, rel["label"].casefold()) if rel["label"] else []
    return rel, (tuple(releases.milestone_ids(db, release_id)), tuple(sorted(label)))


def counts(base, project_id, today=None, scope=None):
    """The counts for this reader and project, reused for 10 s (the reads are slow on a big project)."""
    key = (base.reader.workspace_id, base.reader.user_id, project_id, today, scope)
    hit = _COUNTS.get(key)
    if hit and time.monotonic() - hit[0] < COUNTS_SECONDS:
        return hit[1]
    found = _counts(_Scoped(base, scope) if scope else base, project_id, today)
    if found["tracking"]:
        _COUNTS[key] = (time.monotonic(), found)
    return found


def _counts(base, project_id, today=None):
    """Slice 1: every number the Home block, Insights and the gate use. One place."""
    today = today or local_today()
    if not tracking(base, project_id):
        return {"tracking": False}
    labels = _labels(base, project_id)
    severity = {labels[s.casefold()]: s for s in SEVERITIES}
    tasks, _ = base.work(project_id)
    typed = _type_bugs(base, project_id, [t for t in tasks if not t["done"] and labels["bug"] not in (t.get("label_ids") or [])])
    bugs = [t for t in tasks if labels["bug"] in (t.get("label_ids") or []) or t["id"] in typed]
    open_bugs = [b for b in bugs if not b["done"]]  # only open bugs show a severity
    field = _severity_field(base, project_id, open_bugs)
    # the Severity field is the one source, the label only when the field is empty
    sev_of = lambda t: field.get(t["id"]) or next((severity[i] for i in t.get("label_ids") or [] if i in severity), None)
    week_ago = (today - timedelta(days=7)).isoformat()
    ages = [_age(b.get("created_at"), today) for b in open_bugs]
    cases, matrix_id = matrix_cases(base, project_id)
    tests = {**_tests(cases, today), "matrix_id": matrix_id}
    total, missing = requirements(base, tasks, _label_ids(base, project_id, "requirement"), cases)
    found = {"tracking": True, "day": today.isoformat(),
             "bugs": {"open": len(open_bugs), "by_severity": {s: sum(1 for b in open_bugs if sev_of(b) == s) for s in SEVERITIES},
                      "oldest_days": max(ages, default=None),
                      "opened_week": sum(1 for b in bugs if _day(b.get("created_at")) >= week_ago),
                      # shortcut: the base app keeps no closing time, so a done bug counts as closed when last edited, replace when it does
                      "closed_week": sum(1 for b in bugs if b["done"] and _day(b.get("updated_at")) >= week_ago),
                      "old": sum(1 for a in ages if a > OLD_BUG_DAYS)},
             "tests": tests,
             "requirements": {"total": total, "covered": total - len(missing), "uncovered": len(missing)},
             "risks": risks(base, project_id), "burnup": burnup(tasks, today)}
    row = lambda b: {"kind": "bug", "label": sev_of(b) or "Bug", "title": b["title"], "task_id": b["id"],
                          "days": _age(b.get("created_at"), today), "detail": f"Open {plural(_age(b.get('created_at'), today), 'day')}"}
    age = lambda b: -_age(b.get("created_at"), today)
    serious = [row(b) for b in sorted(open_bugs, key=lambda b: (sev_of(b) or "", age(b))) if sev_of(b) in ("Sev1", "Sev2")]
    old = [row(b) for b in sorted(open_bugs, key=age) if sev_of(b) not in ("Sev1", "Sev2") and _age(b.get("created_at"), today) > OLD_BUG_DAYS]
    blocked = [{"kind": "test", "label": "Blocked", "title": c["title"], "task_id": None, "days": c["days"],
                "detail": f"Blocked {plural(c['days'], 'day')}"} for c in tests.get("blocked_list", [])]
    untested = [{"kind": "requirement", "label": "No test", "title": t["title"], "task_id": t["id"],
                 "days": _age(t.get("created_at"), today), "detail": "Requirement with no test"} for t in missing]
    found["attention"] = (serious + blocked + untested + old)[:10]
    return found


def checklist(found, manual):
    """The gate rows, tied to the counts. State is pass, fail or wait; 'na' rows are not counted."""
    bugs, tests = found["bugs"], found["tests"]
    serious = bugs["by_severity"]["Sev1"] + bugs["by_severity"]["Sev2"]
    names = [r["title"] for r in found["attention"] if r["kind"] == "bug" and r["label"] in ("Sev1", "Sev2")][:2]
    rate, build = tests.get("pass_rate"), tests.get("build")
    out = [{"key": "serious", "title": "No open Sev1 or Sev2 bugs", "state": "fail" if serious else "pass",
            "value": f"{serious} open", "detail": ", ".join(names) or "No Sev1 or Sev2 bug is open."}]
    if not tests["found"] or rate is None:
        out.append({"key": "rate", "title": f"Pass rate at least {READY_RATE}%", "state": "wait", "value": "No run yet",
                    "detail": "No Test matrix result for a build."})
    else:
        out.append({"key": "rate", "title": f"Pass rate at least {READY_RATE}%", "state": "pass" if rate >= READY_RATE else "fail",
                    "value": f"{rate}%", "detail": f"{tests['passed']} of {tests['cases']} cases pass" + (f" on build {build}." if build else ".")})
    blocked = tests.get("blocked", 0)
    out.append({"key": "blocked", "title": "No blocked tests", "state": "fail" if blocked else "pass" if tests["found"] else "wait",
                "value": f"{blocked} blocked" if tests["found"] else "No run yet",
                "detail": ", ".join(b["title"] for b in tests.get("blocked_list", [])[:2])
                  or ("No case is blocked." if tests["found"] else "Run the Test matrix first.")})
    req = found.get("requirements") or {}
    gaps = [r["title"] for r in found.get("attention", []) if r["kind"] == "requirement"][:2]
    if req.get("total"):
        out.append({"key": "requirements", "title": "Every requirement has a test", "state": "fail" if req["uncovered"] else "pass",
                    "value": f"{req['covered']} of {req['total']} covered", "detail": ", ".join(gaps) + ". Covered when a matrix row's Feature matches the requirement title."})
    else:
        out.append({"key": "requirements", "title": "Every requirement has a test", "state": "na", "value": "Not tracked", "detail": ""})
    run = tests.get("cases", 0) - tests.get("not_run", 0)
    done = tests["found"] and tests["cases"] and not tests["not_run"]
    out.append({"key": "regression", "title": "Regression run on this build", "state": "pass" if done else "wait",
                "value": "Complete" if done else f"{run} of {tests.get('cases', 0)} run",
                "detail": f"{tests['not_run']} not run." if tests.get("not_run") else f"All {tests.get('cases', 0)} cases ran." if done else "Run the Test matrix first."})
    risk = found.get("risks") or {}
    if risk.get("found") and risk.get("rows"):
        out.append({"key": "risks", "title": "No open high risks", "state": "fail" if risk["open_high"] else "pass",
                    "value": f"{risk['open_high']} open", "detail": "From the Risk register doc."})
    else:
        out.append({"key": "risks", "title": "No open high risks", "state": "na", "value": "No risks listed yet" if risk.get("found") else "Not tracked", "detail": ""})
    for key, title in MANUAL.items():
        row = manual.get(key)
        out.append({"key": key, "title": title, "state": "pass" if row else "wait", "value": "Done" if row else "Not yet",
                    "detail": f"Ticked {row['at']}." if row else "Manual check. Tick when done.", "manual": True})
    return out


def verdict(found, manual=None):
    """The one place the verdict is decided: any red check is Not ready, any waiting check is At risk, else Ready."""
    items = [c for c in checklist(found, manual or {}) if c["state"] != "na"]
    fail = [c["title"] for c in items if c["state"] == "fail"]
    wait = [c["title"] for c in items if c["state"] == "wait"]
    state = "not_ready" if fail else "at_risk" if wait else "ready"
    return {"state": state, "pass": sum(1 for c in items if c["state"] == "pass"), "total": sum(1 for c in items if c["state"] != "na"),
            "fail": len(fail), "wait": len(wait), "reason": "; ".join((fail or wait)[:3])}


def _with_build(db, project_id, found):
    """The matrix Build column wins; when it is empty the build the owner typed stands in."""
    saved = rows(db, "SELECT build FROM quality_build WHERE project_id = ?", (project_id,))
    found = {**found, "saved_build": saved[0]["build"] if saved else ""}
    if saved and not found["tests"].get("build"):
        found["tests"] = {**found["tests"], "build": saved[0]["build"]}
    return found


def set_build(db, reader, project_id, body):
    if reader.role not in ("owner", "admin"):
        raise Refused(403, "Only owners and admins can set the build")
    build = str(body.get("build") or "").strip()[:60]
    db.execute("DELETE FROM quality_build WHERE project_id = ?", (project_id,))
    if build:
        db.execute("INSERT INTO quality_build VALUES (?, ?, ?, ?)", (project_id, reader.workspace_id, build, now()))
    audit(db, reader.workspace_id, reader.user_id, "quality.build", project_id)
    return {"ok": True}


def _manual(db, project_id):
    return {r["key"]: r for r in rows(db, "SELECT * FROM quality_checks WHERE project_id = ? AND done = 1", (project_id,))}


def view(db, base, reader, project_id, today=None, release_id=None):
    """The Home block, and the flag that shows the Release tab."""
    staff(reader)
    today = today or local_today()
    rel, scope = _scope(db, base, project_id, release_id)
    found = counts(base, project_id, today, scope)
    if not found["tracking"]:
        return found
    found = _with_build(db, project_id, found)
    if rel:
        seen = {r["task_id"] for r in found["attention"]}
        # shortcut: attention keeps 10 rows, so a crowded scope can list an inside Sev1 as outside, replace with a task-id count
        outside = [r["title"] for r in counts(base, project_id, today)["attention"]
                   if r["kind"] == "bug" and r["label"] == "Sev1" and r["task_id"] not in seen]
        found = {**found, "outside": outside, "release": {k: rel[k] for k in ("id", "name", "launch_date", "status")}}
    found["verdict"] = verdict(found, _manual(db, project_id))
    people = [s["user_id"] for s in signers(db, base, project_id)]
    name = base.projects.get(project_id, {}).get("name") or ""
    # the weekly summary stays about the whole project, so a release view writes no snapshot
    release_id or db.execute("INSERT OR REPLACE INTO quality_snapshots VALUES (?, ?, ?, ?)",
               (reader.workspace_id, project_id, today.isoformat(),
                json.dumps({"project": name, "counts": {k: v for k, v in found.items() if k != "attention"},
                            "verdict": found["verdict"], "people": people})))
    return found


def signers(db, base, project_id):
    """Who must sign: the list the owner set, else the project lead and the owners."""
    stored = [r["user_id"] for r in rows(db, "SELECT user_id FROM quality_signers WHERE project_id = ? ORDER BY rowid", (project_id,))]
    if not stored:
        lead = rows(db, "SELECT lead_id FROM project_values WHERE workspace_id = ? AND project_id = ?", (base.reader.workspace_id, project_id))
        owners = [m["user_id"] for m in base.read(f"{base.base}/members") if str(m.get("role")).lower() == "owner"]
        stored = list(dict.fromkeys([*(r["lead_id"] for r in lead if r["lead_id"]), *owners]))
    lead_ids = {r["lead_id"] for r in rows(db, "SELECT lead_id FROM project_values WHERE workspace_id = ? AND project_id = ?", (base.reader.workspace_id, project_id))}
    return [{"user_id": i, "name": base.members.get(i) or "Someone", "role": "Project lead" if i in lead_ids else "Required"}
            for i in stored if i in base.members]


def _open_signoffs(db, project_id):
    return {r["user_id"]: r for r in rows(db, "SELECT * FROM quality_signoffs WHERE project_id = ? AND undone = 0 AND release_id IS NULL ORDER BY id", (project_id,))}


def blockers(db, base, reader, project_id, found):
    """The failed rows with who owns each: a bug's assignee, else the project lead."""
    lead = next((r["lead_id"] for r in rows(db, "SELECT lead_id FROM project_values WHERE workspace_id = ? AND project_id = ?", (reader.workspace_id, project_id)) if r["lead_id"]), None)
    assignee = {t["id"]: next(iter(t.get("assignee_ids") or []), None) for t in base.work(project_id)[0]}
    out = []
    for r in found["attention"]:
        if r["kind"] == "bug" and r["label"] not in ("Sev1", "Sev2"):
            continue
        uid = assignee.get(r["task_id"]) or lead
        out.append({k: r[k] for k in ("kind", "title", "label", "days", "detail")} | {"owner": base.person(uid) if uid else None})
    return out


def release(db, base, reader, project_id, today=None, release_id=None):
    """Slice 4: the gate page."""
    chosen = releases.get(db, project_id, release_id) if release_id else releases.default(db, project_id)
    found = view(db, base, reader, project_id, today, chosen and chosen["id"])
    if not found["tracking"]:
        raise Refused(404, "Not found")
    manual = _manual(db, project_id)
    given = _open_signoffs(db, project_id)
    people = []
    for s in signers(db, base, project_id):
        vote = given.get(s["user_id"])
        people.append({**s, "state": vote["vote"] if vote else "pending", "at": vote["at"] if vote else None, "me": s["user_id"] == reader.user_id})
    pending = [p for p in people if p["state"] != "go"]
    admin = reader.role in ("owner", "admin")
    can_record = admin or any(p["me"] for p in people)
    go_label = None if not pending else "Waiting on " + (" and ".join(p["name"] for p in pending) if len(pending) < 3 else f"{pending[0]['name']}, {pending[1]['name']} and {len(pending) - 2} more")
    red = sum(1 for c in checklist(found, manual) if c["state"] == "fail")
    not_green = [c["title"] for c in checklist(found, manual) if c["state"] in ("fail", "wait")]
    past = [{**dict(r), "evidence": json.loads(r["evidence"])} for r in rows(
        db, "SELECT r.*, d.title, d.why FROM quality_releases r JOIN decisions d ON d.id = r.decision_id "
            "WHERE r.project_id = ? ORDER BY r.at DESC, r.rowid DESC LIMIT 20", (project_id,))]
    summary = rows(db, "SELECT week, body, created_at FROM quality_summaries WHERE project_id = ? ORDER BY week DESC LIMIT 1", (project_id,))
    launch = max((str(m.get("target_at") or "")[:10] for m in base.work(project_id)[1]), default="")
    return {**found, "project": base.projects.get(project_id, {}).get("name") or "", "launch": launch or None, "checked_at": now(),
            "blockers": blockers(db, base, reader, project_id, found), "checks": checklist(found, manual), "signers": people, "custom_signers": bool(rows(
                db, "SELECT 1 FROM quality_signers WHERE project_id = ? LIMIT 1", (project_id,))),
            "red": red, "not_green": not_green, "go_ok": not pending, "go_label": go_label,
            "no_go_ok": any(p["state"] == "no_go" for p in people), "can_record": can_record,
            "can_set_signers": admin, "can_sign": any(p["me"] for p in people), "past": past,
            "summary": {**json.loads(summary[0]["body"]), "week": summary[0]["week"]} if summary else None,
            "members": [{"id": i, "name": n} for i, n in base.members.items()] if admin else []}


def sign(db, base, reader, project_id, body):
    """Only the person themselves signs; a second call with `undo` takes it back."""
    staff(reader)
    who = str(body.get("user_id") or reader.user_id)
    if who != reader.user_id:
        raise Refused(403, "Only that person can sign for themselves")
    if reader.user_id not in [s["user_id"] for s in signers(db, base, project_id)]:
        raise Refused(403, "You are not a required signer")
    vote = body.get("vote") or "go"
    if vote not in ("go", "no_go", "undo"):
        raise Refused(400, "Sign off go or no-go")
    db.execute("UPDATE quality_signoffs SET undone = 1 WHERE project_id = ? AND user_id = ? AND release_id IS NULL AND undone = 0",
               (project_id, reader.user_id))
    if vote != "undo":
        db.execute("INSERT INTO quality_signoffs (workspace_id, project_id, user_id, vote, at) VALUES (?, ?, ?, ?, ?)",
                   (reader.workspace_id, project_id, reader.user_id, vote, now()))
    audit(db, reader.workspace_id, reader.user_id, f"quality.sign.{vote}", project_id)
    return {"ok": True}


def set_signers(db, base, reader, project_id, body):
    if reader.role not in ("owner", "admin"):
        raise Refused(403, "Only owners and admins set the required signers")
    ids = body.get("user_ids")
    if not isinstance(ids, list) or not ids or any(i not in base.members for i in ids):
        raise Refused(400, "Pick at least one person of this workspace")
    db.execute("DELETE FROM quality_signers WHERE project_id = ?", (project_id,))
    for i in dict.fromkeys(ids):
        db.execute("INSERT INTO quality_signers VALUES (?, ?, ?)", (reader.workspace_id, project_id, i))
    # a person taken off the list no longer counts toward the gate
    db.execute(f"UPDATE quality_signoffs SET undone = 1 WHERE project_id = ? AND release_id IS NULL AND user_id NOT IN ({','.join('?' * len(ids))})", (project_id, *ids))
    audit(db, reader.workspace_id, reader.user_id, "quality.signers", project_id)
    return {"ok": True}


def tick(db, reader, project_id, body):
    staff(reader)
    key = body.get("key")
    if key not in MANUAL:
        raise Refused(400, "Unknown check")
    db.execute("INSERT OR REPLACE INTO quality_checks VALUES (?, ?, ?, ?, ?, ?)",
               (reader.workspace_id, project_id, key, 1 if body.get("done", True) else 0, reader.user_id, now()))
    audit(db, reader.workspace_id, reader.user_id, "quality.check", f"{project_id}:{key}")
    return {"ok": True}


def record(db, base, reader, project_id, body, today=None):
    """Record go or no-go as a Decision, with the evidence as it stood. Red checks warn, they do not block."""
    gate = release(db, base, reader, project_id, today, body.get("release"))
    choice = body.get("verdict")
    if choice not in ("go", "no_go"):
        raise Refused(400, "Record go or no-go")
    if not gate["can_record"]:
        raise Refused(403, "Only a required signer or an admin records this")
    if choice == "go" and not gate["go_ok"]:
        raise Refused(409, gate["go_label"])
    forced = bool(gate["not_green"])
    if choice == "go" and forced and not (body.get("force") and reader.role in ("owner", "admin")):
        raise Refused(409, "Not green: " + ", ".join(gate["not_green"]))
    if choice == "no_go" and not gate["no_go_ok"]:
        raise Refused(409, "Needs one signer to sign no-go")
    switches.require(db, reader.workspace_id, "decisions")
    tests = gate["tests"]
    build = tests.get("build")
    title = f"Release {build}: {'go' if choice == 'go' else 'no-go'}" if build else f"Release: {'go' if choice == 'go' else 'no-go'}"
    signed = [f"{p['name']} signed {'go' if p['state'] == 'go' else 'no-go'}" for p in gate["signers"] if p["state"] != "pending"]
    auto = f"{gate['verdict']['pass']} of {gate['verdict']['total']} checks pass" + (f", {gate['red']} red" if gate["red"] else "") + ". " + ". ".join(signed)
    why = str(body.get("why") or "").strip()[:600] or auto[:900]
    made = decisions._insert(db, reader, project_id, title, why, base.person(reader.user_id)["name"] or "Someone")
    at = now()
    evidence = {"release": gate.get("release"), "at": at, "build": build, "verdict": gate["verdict"], "checks": gate["checks"], "signers": gate["signers"],
                "bugs": gate["bugs"], "tests": {k: v for k, v in tests.items() if k != "blocked_list"}, "red": gate["red"], "forced": forced and choice == "go", "not_green": gate["not_green"] if choice == "go" else []}
    db.execute("INSERT INTO quality_releases VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
               (made, reader.workspace_id, project_id, choice, build, json.dumps(evidence), reader.user_id, at))
    db.execute("UPDATE quality_signoffs SET release_id = ? WHERE project_id = ? AND undone = 0 AND release_id IS NULL", (made, project_id))
    audit(db, reader.workspace_id, reader.user_id, f"quality.record.{choice}", made)
    return {"id": made, "red": gate["red"]}


def _week(today):
    year, week, _ = today.isocalendar()
    return f"{year}-W{week:02d}"


def weekly(db, today=None):
    """Slice 5: once a week, for each project whose Quality tracking was seen in the last 7 days, keep a short
    summary and an Inbox notice for the required signers. No mail. Safe to call every hour."""
    today = today or local_today()
    week, made = _week(today), 0
    cut = (today - timedelta(days=7)).isoformat()
    for snap in rows(db, "SELECT s.* FROM quality_snapshots s WHERE s.day >= ? AND s.day = "
                         "(SELECT MAX(day) FROM quality_snapshots WHERE project_id = s.project_id)", (cut,)):
        if rows(db, "SELECT 1 FROM quality_summaries WHERE project_id = ? AND week = ?", (snap["project_id"], week)):
            continue
        body = json.loads(snap["body"])
        before = rows(db, "SELECT body FROM quality_snapshots WHERE project_id = ? AND day < ? ORDER BY day DESC LIMIT 1", (snap["project_id"], cut))
        now_bugs = body["counts"]["bugs"]
        was = json.loads(before[0]["body"])["counts"]["bugs"]["open"] if before else None
        change = f"{plural(now_bugs['opened_week'], 'bug')} opened and {now_bugs['closed_week']} closed this week" + (
            f", open bugs {was} to {now_bugs['open']}" if was is not None else "")
        sev = now_bugs["by_severity"]
        risk = ("Sev1 open: " + str(sev["Sev1"])) if sev["Sev1"] else body["verdict"]["reason"] or "No red check"
        lines = [change + ".", f"Top risk: {risk}.", f"Verdict: {body['verdict']['state'].replace('_', ' ')}."]
        db.execute("INSERT INTO quality_summaries VALUES (?, ?, ?, ?, ?)", (snap["workspace_id"], snap["project_id"], week,
                   json.dumps({"project": body["project"], "lines": lines, "verdict": body["verdict"], "counts": body["counts"]}), now()))
        for person in body["people"]:
            db.execute("INSERT OR IGNORE INTO quality_notices VALUES (?, ?, ?, ?, ?, ?, ?, NULL)",
                       (person, snap["workspace_id"], snap["project_id"], week, f"Weekly quality summary, {body['project']}", json.dumps(lines), now()))
        made += 1
    return made


def notices(db, reader):
    return [{"project_id": n["project_id"], "week": n["week"], "title": n["title"], "lines": json.loads(n["lines"]), "at": n["created_at"]}
            for n in rows(db, "SELECT * FROM quality_notices WHERE user_id = ? AND workspace_id = ? AND read_at IS NULL ORDER BY created_at DESC",
                          (reader.user_id, reader.workspace_id))]


def read_notices(db, reader):
    done = db.execute("UPDATE quality_notices SET read_at = ? WHERE user_id = ? AND workspace_id = ? AND read_at IS NULL",
                      (now(), reader.user_id, reader.workspace_id))
    return done.rowcount
