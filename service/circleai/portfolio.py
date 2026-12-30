"""The portfolio (the page named "Projects") and Insights. Rules in code only, so both read the same with the AI off."""
import threading
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime

from .dates import local_date, today as local_today
from .notes import Refused, rows
from . import closeout, objectives, quality
from .db import connect
from .objectives import QUIET_DAYS, amount, gone, is_admin, key_result, now, number, objectives_of, period_range, sees
from .work import audit

DUE_SOON_DAYS = 14
INSIGHTS_MILESTONE_READS = 120  # cold milestone reads one Insights call may make: about 5 s on the Pi at 8 at once, 300 ms each (estimate)
MAX_PROJECTS = 50  # D181: Projects and Insights read the 50 most recently active
WORK_SECONDS = 10
HEADER_SECONDS = 60  # a project past the 50 rows only feeds the header counts
HEADER_STALE_SECONDS = 3600  # a header copy older than 60 s is still shown for an hour while a background read renews it
_WORK = {}
_RENEWING = set()  # (workspace, person) with a background read running  # shortcut: per process, a repeat shows a change after 10 s, replace with a shared cache for several processes
FLAGS = 3  # late and blocked tasks named on a row, the rest are only counted
PEOPLE = 6  # the lead and the busiest task owners on a row


def plural(n, word):
    return f"{n} {word}{'' if n == 1 else 's'}"


def stored(base):
    found = rows(base.db, "SELECT * FROM project_values WHERE workspace_id = ?", base.reader.workspace_id)
    return {row["project_id"]: row for row in found}


def ranked(base, kept, archived=False):
    """D181: the order among the projects this reader may open. A new project is last."""
    return sorted((p for p in base.projects.values() if archived is None or bool(kept.get(p["id"], {}).get("archived_at")) == archived), key=lambda p: (kept.get(p["id"], {}).get("rank") is None,
                                                         kept.get(p["id"], {}).get("rank") or 0, p.get("created_at", ""), p["id"]))


def goals(base, period, today, only=None):
    """The objectives of a period this reader may see, with their key results.
    With `only`, a key result that neither belongs to an objective that project serves nor feeds it is listed but not measured."""
    found = []
    for objective in objectives_of(base.db, base.reader, period):
        krs = rows(base.db, "SELECT * FROM key_results WHERE objective_id = ? AND deleted_at IS NULL ORDER BY position", objective["id"])
        ids = [r[0] for r in base.db.execute("SELECT project_id FROM serves_links WHERE objective_id = ?", (objective["id"],))]
        # shortcut: an unmeasured key result has no state, fine while the panel only reads names and counts of other objectives
        measure = lambda kr: key_result(base, objective, kr, today, None) if only is None or only in ids or kr["project_id"] == only else {"id": kr["id"], "name": kr["name"], "project_id": kr["project_id"], "state": None}
        found.append({**objective, "key_results": [measure(kr) | {"owner_id": kr["owner_id"]} for kr in krs if sees(base.reader, objective, kr["unit"])], "project_ids": ids})
    return found


def milestone_line(base, project_id, milestone, tasks, today):
    own = [t for t in tasks if t.get("milestone_id") == milestone["id"]]
    done = sum(1 for t in own if t["done"])
    # only a meeting's date change is shown, so a private note gives nothing away
    proposed = base.db.execute(
        "SELECT p.due FROM proposals p JOIN notes n ON n.id = p.note_id WHERE n.workspace_id = ? AND n.project_id = ? "
        "AND n.type = 'meeting' AND p.kind = 'date_change' AND p.state = 'proposed' AND lower(p.title) = lower(?)",
        (base.reader.workspace_id, project_id, milestone["name"])).fetchone()
    state = ("Done" if own and done == len(own) else "At risk" if base.risk(project_id, today, milestone["id"])
             else "Started" if done else "Not started")
    return {"name": milestone["name"], "due": (milestone.get("target_at") or "")[:10] or None, "done": done,
            "total": len(own), "state": state, "proposed": proposed[0] if proposed else None}


def renew(base, ids, head):
    """Reads the projects of an old header copy again behind the answer, so the next visit is instant."""
    if head in _RENEWING:
        return
    _RENEWING.add(head)
    path = base.db.execute("PRAGMA database_list").fetchone()[2]

    def run():
        db = connect(path) if path else base.db  # the request's own connection is closed when it ends
        try:
            fresh = objectives.Base(db, base.reader, base.orbit, base.base)
            fresh.prefetch(ids)
            now = time.monotonic()
            for i in ids:
                _WORK[head + (i,)] = (now, fresh.work(i))
        except Exception:  # shortcut: a failed renewal keeps the old copy until it is too old, retried on the next visit
            pass
        finally:
            _RENEWING.discard(head)
            if path:
                db.close()
    threading.Thread(target=run, daemon=True).start()


_ROWS = {}
ROWS_SECONDS = 30  # shortcut: per process, any project write here clears it; other writes show within 30 s


def ids_of(text):
    return {i for i in str(text or "").split(",") if i}


def matches(row, owner, lead, objective):
    """A project matches a lead when they lead it or own an objective it serves."""
    served = {o["id"] for o in row["serves"]}
    # "none" is the web's No objective choice: a row that serves no visible objective
    if objective and not served & objective and not ("none" in objective and not served and not row["hidden_objective"]):
        return False
    return not lead or (row["lead"] or {}).get("id") in lead or any(owner.get(i) in lead for i in served)


def leads_of(base, kept, live, objectives):
    """People who lead a project or own an objective, from the copy: projects led, objectives owned."""
    led = Counter(kept.get(p["id"], {}).get("lead_id") for p in live)
    owns = Counter(o["owner_id"] for o in objectives)
    people = [{"id": u, "name": base.person(u)["name"], "avatar_url": None, "projects": led[u], "objectives": owns[u]}
              for u in (set(led) | set(owns)) - {None, ""}]
    return sorted(people, key=lambda x: (-x["projects"], x["name"] or ""))


def project_rows(base, period, today, only=None, archived=False, meta=None, cursor=0, team=None, lead=None, objective=None, whole=False, milestone_cap=None):
    """The rows are built once per reader and filters, then each cursor page is a slice of them."""
    if milestone_cap is not None:  # a partial read must not enter the row cache
        return _project_rows(base, period, today, only, archived, meta, cursor, team, whole, milestone_cap)
    if only or meta is None:
        return _project_rows(base, period, today, only, archived, meta, cursor, team, whole)
    r = base.reader
    key = (r.workspace_id, r.user_id, r.role, period, today, archived, team)
    hit = _ROWS.get(key)
    if not hit or time.monotonic() - hit[0] > ROWS_SECONDS:
        info = {}
        found, objectives = _project_rows(base, period, today, None, archived, info, 0, team, True)
        if len(_ROWS) >= 64:
            _ROWS.pop(next(iter(_ROWS), None), None)
        hit = _ROWS[key] = (time.monotonic(), found, objectives, info)
    _, found, objectives, info = hit
    newest = info["newest"]
    meta.update({k: v for k, v in info.items() if k != "newest"})
    lead, objective = ids_of(lead), ids_of(objective)
    if lead or objective:
        # shortcut: filters slice the copy per request, O(rows) in memory, fine at 1000s of projects
        owner = {o["id"]: o["owner_id"] for o in objectives}
        meta["no_objective"] = sum(1 for r in found if matches(r, owner, None, {"none"}))  # the same rule as the filter, so menu, headline and count line agree
        found = [r for r in found if matches(r, owner, lead, objective)]
        ok = {r["id"] for r in found}
        newest = [i for i in newest if i in ok]
        meta.update(truncated=False, next_cursor=None, counts={"total": len(found), **{k: sum(r["state"] == k for r in found) for k in ("on_track", "at_risk", "done")}})
    if len(newest) > MAX_PROJECTS and not whole:
        keep = set(newest[cursor:cursor + MAX_PROJECTS])
        found = [row for row in found if row["id"] in keep]
        meta.update(truncated=len(found) < len(newest), next_cursor=str(cursor + MAX_PROJECTS) if cursor + MAX_PROJECTS < len(newest) else None)
    return found, objectives


def _project_rows(base, period, today, only=None, archived=False, meta=None, cursor=0, team=None, whole=False, cap=None):
    db, reader = base.db, base.reader
    start, end = period_range(period)
    kept, objectives = stored(base), goals(base, period, today, only)
    found = []
    # one project's page reads only that project from the base app
    order = ranked(base, kept, archived)
    places = {p["id"]: i for i, p in enumerate(order, 1)}  # a one-project read keeps its place in the whole order
    shown = [p for p in ranked(base, kept, None) if p["id"] == only or (not only and p["id"] in places)]
    if team:  # the filter runs before paging and counts, ranks stay global
        shown = [p for p in shown if kept.get(p["id"], {}).get("team_id") == team]
    total = len(shown)
    everyone = shown
    newest = shown  # D184: the order is the rank, pages are slices of it
    if not only and total > MAX_PROJECTS and not whole:
        keep = {p["id"] for p in newest[cursor:cursor + MAX_PROJECTS]}
        shown = [p for p in shown if p["id"] in keep]
    if meta is not None:
        # one count everywhere: the workspace's projects that are not archived, before the team filter
        meta.update(newest=[p["id"] for p in newest], total_projects=len(ranked(base, kept)), leads=leads_of(base, kept, ranked(base, kept), objectives), truncated=len(shown) < total, next_cursor=str(cursor + MAX_PROJECTS) if cursor + MAX_PROJECTS < total else None)
    ids = [p["id"] for p in (everyone if meta is not None else shown)]
    now = time.monotonic()
    who = (base.orbit, reader.workspace_id, reader.user_id)
    # the row keys hold a per-request orbit, so they never hit; the header-only keys use the url prefix so they do
    old, used = [], set()
    rowed, head = {p["id"] for p in shown}, (base.base, reader.workspace_id, reader.user_id)
    key = lambda i: (who if i in rowed else head) + (i,)
    for i in ids:
        hit = _WORK.get(key(i))
        age = now - hit[0] if hit else None
        if hit and age < (WORK_SECONDS if i in rowed else HEADER_STALE_SECONDS):
            base.cache[i] = hit[1]
            used.add(i)
            if age >= HEADER_SECONDS:
                old.append(i)
    base.prefetch(ids, cap)
    if meta is not None and cap is not None:
        meta["unread"] = base.unread
    if old:
        renew(base, old, head)
    def look(project):
        tasks, milestones = base.work(project["id"])
        if project["id"] not in used and project["id"] not in base.unread:  # a copy that was used keeps its own age
            _WORK[key(project["id"])] = (now, (tasks, milestones))
        own = kept.get(project["id"], {})
        due = max((m["target_at"][:10] for m in milestones if m.get("target_at")), default=None)
        done = sum(1 for t in tasks if t["done"])
        finished = bool(tasks) and done == len(tasks)
        if project.get("created_at", "")[:10] > end.isoformat() or (due and due < start.isoformat() and finished):
            return None
        reason = None if finished else base.risk(project["id"], today)
        late_out = base.outside(project["id"], today)
        # Gap-4 ruling: late work in a later milestone, feature or sub-task also puts the row at risk
        if not reason and late_out and not finished:
            reason = f"{plural(late_out, 'task')} overdue outside the current milestone"
        days = (date.fromisoformat(due) - today).days if due else None
        return tasks, milestones, own, due, done, finished, reason, late_out, days

    looked = {p["id"]: look(p) for p in (everyone if meta is not None else shown)}
    if meta is not None:
        # D194: the header counts every project in the period, not only the 50 rows that load
        states = [("done" if v[5] else "at_risk" if v[6] else "on_track") for v in looked.values() if v]
        meta["counts"] = {"total": len(states), **{k: states.count(k) for k in ("on_track", "at_risk", "done")}}
    for project in shown:
        if not looked[project["id"]]:
            continue
        tasks, milestones, own, due, done, finished, reason, late_out, days = looked[project["id"]]
        completed = bool(kept.get(project["id"], {}).get("completed_at"))
        if completed:  # the owner closed it, so open work no longer marks it late
            finished, reason = True, None
        serves = [o for o in objectives if project["id"] in o["project_ids"]]
        linked = db.execute("SELECT 1 FROM serves_links s JOIN objectives o ON o.id = s.objective_id "
                            "WHERE s.project_id = ? AND o.period = ? AND o.deleted_at IS NULL", (project["id"], period)).fetchone()
        lead_id = own.get("lead_id")
        money = is_admin(reader) or lead_id == reader.user_id  # D173
        value, cost = (own.get("value"), own.get("cost")) if money else (None, None)
        owners = Counter(u for t in tasks for u in (t.get("assignee_ids") or []))
        people = [p for p in map(base.person, list(dict.fromkeys([lead_id, *(u for u, _ in owners.most_common())]))[:PEOPLE]) if p["id"] and p["name"]]
        ws = base.reader.workspace_id
        last = next(iter(rows(db, "SELECT id, title, created_at FROM notes WHERE workspace_id = ? AND project_id = ? AND type = 'meeting' ORDER BY created_at DESC LIMIT 1", ws, project["id"])), None)
        meeting = {"id": last["id"], "title": last["title"], "at": last["created_at"][:10]} if last else None
        asked = next(iter(rows(db, "SELECT p.id, p.title, p.due, p.was, n.title AS meeting, n.created_at AS at, (SELECT quote FROM proofs WHERE proposal_id = p.id ORDER BY seq LIMIT 1) AS quote, (SELECT v.name FROM proofs f JOIN transcript_lines l ON l.note_id = p.note_id AND l.seq = f.seq JOIN voices v ON v.note_id = l.note_id AND v.label = l.speaker WHERE f.proposal_id = p.id ORDER BY f.seq LIMIT 1) AS speaker FROM proposals p JOIN notes n ON n.id = p.note_id WHERE n.workspace_id = ? AND n.project_id = ? AND n.type = 'meeting' AND p.kind = 'date_change' AND p.state = 'proposed' ORDER BY p.created_at DESC LIMIT 1", ws, project["id"])), None)
        proposal = {"id": asked["id"], "quote": asked["quote"], "milestone": asked["title"], "was": (asked["was"] or "")[:10] or None, "due": (asked["due"] or "")[:10] or None, "speaker": asked["speaker"], "meeting": asked["meeting"], "at": asked["at"][:10]} if asked else None
        all_flags = base.flags(project["id"], today)
        moves = db.execute("SELECT COUNT(*) FROM proposals p JOIN notes n ON n.id = p.note_id WHERE n.workspace_id = ? AND n.project_id = ? AND p.kind = 'date_change' AND p.state IN ('applied', 'accepted') AND (n.type NOT IN ('one_to_one', 'voice_memo') OR ? IN (n.created_by, n.second_person))", (base.reader.workspace_id, project["id"], base.reader.user_id)).fetchone()[0]
        link_blocked, late_links = base.links(project["id"], today)
        other_waiting = db.execute("SELECT COUNT(*) FROM proposals p JOIN notes n ON n.id = p.note_id WHERE n.workspace_id = ? AND n.project_id = ? AND p.kind != 'date_change' AND p.state = 'proposed' AND (n.type NOT IN ('one_to_one', 'voice_memo') OR ? IN (n.created_by, n.second_person))", (base.reader.workspace_id, project["id"], base.reader.user_id)).fetchone()[0]
        row = {"id": project["id"], "name": project["name"], "archived": bool(kept.get(project["id"], {}).get("archived_at")), "completed": completed, "team_id": kept.get(project["id"], {}).get("team_id"), "rank": places.get(project["id"], 1), "done": done, "total": len(tasks),
               "finished": finished, "state": "done" if finished else "at_risk" if reason else "on_track", "reason": reason,
               "due": due, "days": days, "lead": base.person(lead_id) if lead_id else None,
               "serves": [{"id": o["id"], "name": o["name"], "state": "at_risk" if any(k["state"] == "at_risk" for k in o["key_results"]) else "on_track", "key_results": [{"id": k["id"], "name": k["name"], "state": k["state"], "percent": k["percent"],
                                                    "actual": k.get("actual"), "due": (k.get("due") or "")[:10] or None} for k in o["key_results"]]} for o in serves], "hidden_objective": bool(linked) and not serves,
               "feeds": [k["name"] for o in objectives for k in o["key_results"] if k["project_id"] == project["id"]],
               "money": money, "value": value, "cost": cost, "why": own.get("why") if money else None,
               "roi": round((value - cost) / cost * 100) if value is not None and cost else None,
               "typed_by": own.get("typed_by") if money else None, "typed_at": own.get("typed_at") if money else None,
               "can_value": is_admin(reader) or lead_id == reader.user_id,
               "mine": lead_id == reader.user_id or any(reader.user_id in (t.get("assignee_ids") or []) and not t["done"] for t in tasks),
               "start": min((d[:10] for d in [project.get("created_at"), *(t.get("due_start_at") or t.get("due_at") for t in tasks), *(m.get("target_at") for m in milestones)] if d), default=None),
               "meeting": meeting, "proposal": proposal, "people": people, "other_late": late_out, "link_blocked": link_blocked, "late_links": late_links, "feeds_at_risk": sum(1 for o in objectives for k in o["key_results"] if k["project_id"] == project["id"] and k["state"] == "at_risk"), "proposals_waiting": other_waiting, "flags": all_flags[:FLAGS], "flags_total": len(all_flags), "flags_late": sum(f["kind"] == "late" for f in all_flags),
               "needs_check_in": closeout.needs_check_in(serves, today),
               "finding": closeout.finding(serves, done, len(tasks), sum(f["kind"] == "late" for f in all_flags), moves, finished, today), "milestones": [milestone_line(base, project["id"], m, tasks, today) for m in milestones]}
        if not reason and days is not None and 0 <= days <= DUE_SOON_DAYS and not finished:
            row["reason"] = f"{plural(days, 'day')} left, {plural(len(tasks) - done, 'task')} open"
        found.append(row)
    return found, objectives


def portfolio(base, period, today=None, only=None, archived=False, cursor=None, team=None, lead=None, objective=None):
    today = today or local_today()
    if base.reader.role == "guest":
        raise Refused(403, "You cannot see this page.")
    start, end = period_range(period)
    more = {}
    found, objectives = project_rows(base, period, today, only, archived, more, int(cursor) if str(cursor).isdigit() else 0, team, lead, objective)
    if only:  # one project asked for (the panel): the other projects are not read, the counts are for it alone
        more = {"total_projects": more.get("total_projects", len(found)), "truncated": False, "counts": {"total": len(found), **{k: sum(r["state"] == k for r in found) for k in ("on_track", "at_risk", "done")}}}
    passed, total = gone(period, today)
    valued = [r for r in found if r["value"] is not None and r["cost"] is not None]
    value, cost = sum(r["value"] for r in valued), sum(r["cost"] for r in valued)
    results = [k for o in objectives for k in o["key_results"]]
    return {"period": period, "days_left": total - passed, "starts_in": max((start - today).days, 0),
            "can_rank": is_admin(base.reader), **more, "total": more["counts"]["total"], "projects": found,
            "objectives": [{"id": o["id"], "name": o["name"], "project_ids": (ids := [i for i in o["project_ids"] if i in base.projects]), "projects": len(ids), "level": o["level"], "period": o["period"],
                            "on_track": sum(k["state"] in ("on_track", "done") for k in o["key_results"]),
                            "results": len(o["key_results"])} for o in objectives],
            "on_track": sum(k["state"] in ("on_track", "done") for k in results), "results": len(results),
            "members": [{"id": i, "name": n} for i, n in base.members.items()],
            "sum": {"projects": len(valued), "value": value, "cost": cost,
                    "roi": round((value - cost) / cost * 100) if cost else None} if valued else None}


def editable_project(base, project_id):
    if project_id not in base.projects:
        raise Refused(404, "Not found")
    lead = stored(base).get(project_id, {}).get("lead_id")
    if not is_admin(base.reader) and lead != base.reader.user_id:
        raise Refused(403, "Only owners, admins and the project lead change this")


def keep(base, project_id, **values):
    _ROWS.clear()
    ws = base.reader.workspace_id
    base.db.execute("INSERT OR IGNORE INTO project_values (workspace_id, project_id) VALUES (?, ?)", (ws, project_id))
    base.db.execute(f"UPDATE project_values SET {', '.join(f'{k} = ?' for k in values)} WHERE workspace_id = ? AND project_id = ?",
                    (*values.values(), ws, project_id))


def rank_move(base, project_id, direction):
    """1 move at a time, so 2 admins cannot overwrite each other's order."""
    if not is_admin(base.reader):
        raise Refused(403, "Only owners and admins set the rank")
    kept = stored(base)
    order = [p["id"] for p in ranked(base, kept)]
    if direction not in ("up", "down", "top"):
        raise Refused(400, "Move up, down or top")
    if project_id not in order:
        raise Refused(404, "Not found")
    highest = max((row["rank"] or 0 for row in kept.values()), default=0)
    ranks = {}
    for found in order:
        rank = kept.get(found, {}).get("rank")
        if rank is None:
            highest += 1
            rank = highest
            keep(base, found, rank=rank)
        ranks[found] = rank
    if direction == "top":
        want = [project_id] + [i for i in order if i != project_id]
        moved = [(i, n) for n, i in enumerate(want, 1) if ranks[i] != n]
        for i, n in moved:
            keep(base, i, rank=n)
        if moved:
            audit(base.db, base.reader.workspace_id, base.reader.user_id, "project.rank", project_id)
        return
    other = order.index(project_id) + (-1 if direction == "up" else 1)
    if 0 <= other < len(order):
        keep(base, project_id, rank=ranks[order[other]])
        keep(base, order[other], rank=ranks[project_id])
        audit(base.db, base.reader.workspace_id, base.reader.user_id, "project.rank", project_id)


def set_value(base, project_id, body, name):
    editable_project(base, project_id)
    values = {}
    if "why" in body:
        values["why"] = str(body["why"] or "").strip()[:120] or None
    for key in ("value", "cost"):
        if key in body:
            values[key] = number(body[key])
    if "lead_id" in body:
        if not is_admin(base.reader) or (body["lead_id"] and body["lead_id"] not in base.members):
            raise Refused(403, "Only owners and admins name the lead")
        values["lead_id"] = body["lead_id"] or None
    if not values:
        return
    if {"value", "cost"} & set(values):
        values |= {"typed_by": name, "typed_at": now()}
    keep(base, project_id, **values)
    audit(base.db, base.reader.workspace_id, base.reader.user_id, "project.value", project_id)


def set_serves(base, project_id, body):
    """Ticks what a project serves in 1 period. Links the reader cannot see stay."""
    editable_project(base, project_id)
    period_range(body.get("period"))
    chosen = body.get("objective_ids")
    if not isinstance(chosen, list):
        raise Refused(400, "That cannot be saved")
    for objective in objectives_of(base.db, base.reader, body["period"]):
        base.db.execute("DELETE FROM serves_links WHERE project_id = ? AND objective_id = ?", (project_id, objective["id"]))
        if objective["id"] in chosen:
            base.db.execute("INSERT INTO serves_links VALUES (?, ?, ?)", (base.reader.workspace_id, project_id, objective["id"]))
    _ROWS.clear()
    audit(base.db, base.reader.workspace_id, base.reader.user_id, "project.serves", project_id)


def set_team(base, project_id, body):
    """A project belongs to one team, or to none."""
    editable_project(base, project_id)
    team = body.get("team_id") or None
    if team and not base.db.execute("SELECT 1 FROM teams WHERE id = ? AND workspace_id = ? AND deleted_at IS NULL", (team, base.reader.workspace_id)).fetchone():
        raise Refused(404, "Team not found")
    keep(base, project_id, team_id=team)
    audit(base.db, base.reader.workspace_id, base.reader.user_id, "project.team", project_id)


def channel_projects(base):
    # only projects this reader can open, like every other list here
    rows = base.db.execute("SELECT channel_id, project_id FROM channel_projects WHERE workspace_id = ?", (base.reader.workspace_id,))
    return {r[0]: r[1] for r in rows if r[1] in base.projects}


def set_channel_project(base, channel_id, body):
    """Links a chat channel to a project it may read, or clears the link."""
    project = body.get("project_id") or None
    if project and project not in base.projects:
        raise Refused(404, "Not found")
    ws = base.reader.workspace_id
    base.db.execute("DELETE FROM channel_projects WHERE workspace_id = ? AND channel_id = ?", (ws, channel_id))
    if project:
        base.db.execute("INSERT INTO channel_projects VALUES (?, ?, ?)", (ws, channel_id, project))


def set_archived(base, project_id, body):
    """Archive hides a project from Projects and Insights and deletes nothing. The lead and admins can undo it."""
    editable_project(base, project_id)
    archived = bool(body.get("archived"))
    keep(base, project_id, archived_at=now() if archived else None)
    audit(base.db, base.reader.workspace_id, base.reader.user_id, "project.archive" if archived else "project.unarchive", project_id)


def set_completed(base, project_id, body):
    """Complete closes a project that is still wanted. Open work needs `anyway`. Reopen undoes it."""
    editable_project(base, project_id)
    done = bool(body.get("completed"))
    if done and not body.get("anyway"):
        today = local_today()
        period = body.get("period") or f"{today.year}-Q{(today.month - 1) // 3 + 1}"
        row = project_rows(base, period, today, only=project_id)[0][0]
        tasks = row["total"] - row["done"]
        objectives = sum(1 for o in row["serves"] if any(k["state"] != "done" for k in o["key_results"]))
        if tasks or objectives:
            raise Refused(409, f"{plural(tasks, 'task')} and {plural(objectives, 'objective')} still open")
    keep(base, project_id, completed_at=now() if done else None)
    audit(base.db, base.reader.workspace_id, base.reader.user_id, "project.complete" if done else "project.reopen", project_id)


def insights(base, period, today=None):
    """The 9 rules of the Insights page. A row about something the reader may not see is not made."""
    today, reader, db = today or local_today(), base.reader, base.db
    if reader.role == "guest":
        raise Refused(403, "You cannot see this page.")
    meta = {}
    projects, objectives = project_rows(base, period, today, meta=meta, whole=True, milestone_cap=INSIGHTS_MILESTONE_READS)
    unread = meta["unread"]  # their dates are still being counted: no due date or late claim is made about them
    passed, _ = gone(period, today)
    hidden = {r["key"] for r in rows(db, "SELECT key, until FROM insight_states WHERE workspace_id = ?", reader.workspace_id)
              if r["until"] in (None, period)}
    problems, improvements, due = [], [], []

    def row(into, key, title, detail, owner=None, action=None, may=True, **more):
        if key not in hidden:
            into.append({"key": key, "title": title, "detail": detail, "owner": base.person(owner) if owner else None,
                         "action": action if may else None,
                         "waiting_for": None if may or not owner else base.members.get(owner), **more})

    for p in projects:  # 1: at risk, in rank order
        if p["state"] == "at_risk":
            fed = f" It feeds {plural(len(p['feeds']), 'key result')}: {', '.join(p['feeds'])}." if p["feeds"] else ""
            row(problems, f"risk:{p['id']}", f"{p['name']} is at risk", f"{p['reason']}.{fed}",
                p["lead"] and p["lead"]["id"], "project", project_id=p["id"])
    behind, quiet, unset = [], [], []
    for o in objectives:
        for k in o["key_results"]:
            if k["how"] != "typed":
                if k["target"] is None and k["how"] != "sum":
                    unset.append((o, k))
                continue
            latest = k["history"][0] if k["history"] else None
            age = (today - local_date(latest["at"])).days if latest else None
            stale = age is not None and age > QUIET_DAYS
            if k["state"] == "at_risk":
                short = abs(k["expected"] - k["actual"]) / (abs(k["target"] - k["start"]) or 1)
                behind.append((short, k, f" No new value for {age} days." if stale else ""))
            elif stale and k["state"] not in ("done", "not_started"):
                quiet.append((k, f"{k['name']} has no new value for {age} days",
                              f"Last value {amount(k['actual'], k['unit'])} of {amount(k['target'], k['unit'])}, "
                              f"typed by {latest['by_name']}."))
            elif not latest and passed > 14 and k["target"] is not None:  # D176: never a problem
                quiet.append((k, f"{k['name']} has no value yet", "Nobody has typed a value."))
            if k["target"] is None:
                unset.append((o, k))
    for _, k, stale in sorted(behind, key=lambda found: -found[0]):  # 2 and 3
        row(problems, f"behind:{k['id']}", f"{k['name']} is behind", k["reason"] + stale, k["owner"]["id"], "value",
            k["can_type"], result_id=k["id"])
    for p in projects:  # past its date with open tasks
        if p["days"] is not None and p["days"] < 0 and not p["finished"] and p["state"] != "at_risk":
            row(problems, f"late:{p['id']}", f"{p['name']} is {plural(-p['days'], 'day')} late",
                f"{plural(p['total'] - p['done'], 'task')} open.", p["lead"] and p["lead"]["id"], "project", project_id=p["id"])
    owner_of_workspace = reader.user_id if is_admin(reader) else None
    for p in projects:  # 4: serves no objective
        if objectives and not p["serves"] and not p["hidden_objective"] and not p["finished"]:
            lead = p["lead"] and p["lead"]["id"]
            row(improvements, f"serves:{p['id']}", f"{p['name']} serves no objective",
                "Link it to an objective.", lead or owner_of_workspace,
                "link", p["can_value"], project_id=p["id"], can_hide=is_admin(reader))
    for o in objectives:  # 5: an objective with no project
        if not o["project_ids"]:
            row(improvements, f"empty:{o['id']}", f"{o['name']} has no project", "No project serves it.", o["owner_id"],
                "link_project", is_admin(reader), objective_id=o["id"], can_hide=is_admin(reader))
    for k, title, detail in quiet:  # 6
        row(improvements, f"quiet:{k['id']}", title, detail, k["owner"]["id"], "value", k["can_type"],
            result_id=k["id"], can_hide=is_admin(reader))
    for o in objectives:  # 7: no key result, or no target
        if not o["key_results"] and not db.execute("SELECT 1 FROM key_results WHERE objective_id = ? AND deleted_at IS NULL", (o["id"],)).fetchone():
            row(improvements, f"nokr:{o['id']}", f"{o['name']} has no key result", "Nothing measures it.", o["owner_id"],
                objective_id=o["id"], can_hide=is_admin(reader))
    for o, k in unset:
        row(improvements, f"target:{k['id']}", f"{k['name']} has no target", o["name"], k["owner"]["id"],
            action="target" if is_admin(reader) else None, result_id=k["id"], can_hide=is_admin(reader))
    for p in projects:  # 8: no lead or no due date
        missing = " and ".join(x for x in ("no lead" if not p["lead"] else "", "no due date" if not p["due"] and p["id"] not in unread else "") if x)
        if missing and not p["finished"]:
            row(improvements, f"setup:{p['id']}", f"{p['name']} has {missing}", "Open the project to set it.",
                owner_of_workspace, "project", project_id=p["id"], can_hide=is_admin(reader))
    for p in sorted(projects, key=lambda p: p["days"] if p["days"] is not None else 10**6):  # 9: due soon (D187)
        if p["days"] is not None and 0 <= p["days"] <= DUE_SOON_DAYS and not p["finished"]:
            open_tasks = plural(p["total"] - p["done"], "task")
            row(due, f"due:{p['id']}", f"{p['name']} is due in {plural(p['days'], 'day')}",
                f"{plural(p['days'], 'day')} left, {open_tasks} open.", p["lead"] and p["lead"]["id"], "project", project_id=p["id"])
    # QA-PLAN 4: the Quality rules, only for projects with Quality tracking on. Sev1 and a falling pass rate
    # are problems (no hiding, like risk); old bugs and long-blocked tests can be hidden for the quarter.
    # the rows' work is cached by now, so the threads touch no database
    with ThreadPoolExecutor(2) as pool:
        counted = list(pool.map(lambda p: quality.counts(base, p["id"], today), projects))
    for p, found in zip(projects, counted):
        if not found["tracking"]:
            continue
        lead = p["lead"] and p["lead"]["id"]
        bugs, tests = found["bugs"], found["tests"]
        sev1 = [r for r in found["attention"] if r["label"] == "Sev1"]
        near = p["days"] is not None and 0 <= p["days"] <= quality.OLD_BUG_DAYS
        if sev1 and (near or any(r["days"] > 3 for r in sev1)):
            why = f"launch in {plural(p['days'], 'day')}" if near else f"open {plural(max(r['days'] for r in sev1), 'day')}"
            row(problems, f"quality:sev1:{p['id']}", f"{p['name']} has {plural(len(sev1), 'Sev1 bug')} open",
                f"{sev1[0]['title']}, {why}.", lead, "project", project_id=p["id"])
        before = (tests.get("previous") or {}).get("rate")
        if tests.get("pass_rate") is not None and before is not None and before - tests["pass_rate"] >= quality.DROP_POINTS:
            row(problems, f"quality:drop:{p['id']}", f"{p['name']} pass rate fell to {tests['pass_rate']}%",
                f"From {before}%" + "".join(f" on build {n}" for n in [(tests.get("previous") or {}).get("build")] if n)
                    + f" to {tests['pass_rate']}%" + "".join(f" on build {n}" for n in [tests.get("build")] if n) + ".",
                lead, "project", project_id=p["id"])
        miss = (found.get("requirements") or {}).get("uncovered")
        if miss:
            row(problems, f"quality:req:{p['id']}", f"{p['name']} has {plural(miss, 'requirement')} with no test",
                "Link a test task with Tests, or add a Test matrix row for it.", lead, "project", project_id=p["id"])
        if bugs["old"]:
            row(improvements, f"quality:old:{p['id']}", f"{p['name']} has {plural(bugs['old'], 'bug')} open over {quality.OLD_BUG_DAYS} days",
                f"The oldest has been open {plural(bugs['oldest_days'], 'day')}.", lead, "project", project_id=p["id"], can_hide=is_admin(reader))
        late = [b for b in tests.get("blocked_list", []) if b["days"] > quality.BLOCKED_DAYS]
        if late:
            row(improvements, f"quality:blocked:{p['id']}", f"{p['name']} has {plural(len(late), 'test')} blocked over {quality.BLOCKED_DAYS} days",
                f"{late[0]['title']}, blocked {plural(late[0]['days'], 'day')}.", lead, "project", project_id=p["id"], can_hide=is_admin(reader))
    return {"period": period, "problems": problems, "improvements": improvements, "partial": bool(unread), "skipped": len(unread), "summary": f"{sum(1 for p in projects if p['serves'])} of {plural(len(projects), 'project')} serve an objective.", "due": due}


def hide(db, reader, body):
    """"Needs none" keeps a row away for good, "Hide until next quarter" for 1 period. A problem cannot be hidden."""
    key = str(body.get("key") or "")
    if reader.role not in ("owner", "admin") or key.partition(":")[0] not in ("serves", "empty", "quiet", "nokr", "target", "setup", "quality"):
        raise Refused(403, "This row cannot be hidden")
    until = None if body.get("forever") else str(body.get("period"))
    db.execute("INSERT OR REPLACE INTO insight_states VALUES (?, ?, ?)", (reader.workspace_id, key[:100], until))
    audit(db, reader.workspace_id, reader.user_id, "insight.hide", key[:100])


def coverage(base, result):
    """Alignment numbers for the objectives page, from the same projects the reader may open."""
    visible = ranked(base, stored(base), False)
    found = result["objectives"]
    serving = {p for o in found for p in o["project_ids"]}
    loose = [{"id": p["id"], "name": p["name"]} for p in visible if p["id"] not in serving]
    team = [o for o in found if o["level"] == "team"]
    return {
        "projects_total": len(visible),
        "projects_serving": len(visible) - len(loose),
        "team_total": len(team),
        "team_with_parent": sum(1 for o in team if o["parent_id"]),
        "with_key_result": sum(1 for o in found if o["key_results"]),
        "not_aligned": {
            "objectives": sum(1 for o in found if o["level"] != "company" and not o["parent_id"] and not o["project_ids"]),
            "projects": loose[:200],
            "projects_count": len(loose),
        },
    }
