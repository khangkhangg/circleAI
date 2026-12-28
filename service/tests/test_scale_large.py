"""Scale test: 1,000 projects, 100,000 tasks, 200 members behind a fake Orbit.

Slow, so it runs only with CIRCLEAI_SCALE=1. Every measured request has a wall-time
and a fake-Orbit-call budget (see BUDGETS). Notes on the figures are in docs/build/SCALE.md.
"""
import json
import os
import re
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from collections import Counter
from datetime import date, datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from circleai import objectives, portfolio, quality, retention, workload
from circleai.api import server

PROJECTS, PER_PROJECT, MEMBERS = 1000, 100, 200
DELAY = float(os.environ.get("CIRCLEAI_SCALE_DELAY", "0"))  # seconds of fake Orbit latency per call
TODAY = date.today()
USERS = ["maya"] + [f"u{i}" for i in range(1, MEMBERS)]
SEV = ["Sev1", "Sev2", "Sev3", "Sev4"]
# name: (max calls, max seconds cold, max seconds warm). Warm is the same request again.
BUDGETS = {
    "workload week": (610, 3.0, 1.0),
    "workload quarter": (610, 3.0, 1.0),
    "workload team": (610, 3.0, 1.0),
    "workload rebalance": (660, 3.0, 1.0),
    "gate one project": (40, 1.0, 0.5),
    "gate workspace": (3100, 8.0, 1.0),
    "portfolio one project": (20, 1.0, 0.5),
    "insights page": (960, 3.0, 1.0),
    "inbox": (4, 1.0, 1.0),
    "inbox applied": (80, 1.0, 1.0),
    "calendar refresh": (400, 2.0, 2.0),
    "calendar feed": (0, 0.5, 0.5),
}
SWEEP_BUDGETS = {"weekly summary sweep": (0, 3.0), "retention sweep": (0, 5.0)}
_made = {}


def _tasks(p):
    if p not in _made:
        base = int(p[1:]) * PER_PROJECT
        items = []
        for k in range(PER_PROJECT):
            n = base + k
            items.append({
                "id": f"t{n}", "title": f"Task {n}", "description": "", "status_id": "s2" if n % 10 < 3 else "s1",
                "project_id": p, "milestone_id": f"{p}m{n % 8}", "parent_task_id": None,
                "assignee_ids": [USERS[(n * 7) % MEMBERS]],
                "due_at": (datetime.combine(TODAY, datetime.min.time()) + timedelta(days=n % 40 - 15)).strftime("%Y-%m-%dT10:00:00.000Z"),
                "version": 1, "created_at": (TODAY - timedelta(days=n % 30)).isoformat(),
                "updated_at": (TODAY - timedelta(days=n % 9)).isoformat(),
                "label_ids": ["lb"] if n % 10 in (0, 5) else ["lr"] if n % 33 == 0 else [],
            })
        _made[p] = json.dumps({"items": items, "next_cursor": None}).encode()
    return _made[p]


PAGES = json.dumps({"items": [{"id": f"m{i}", "kind": "database", "title": "Test matrix", "teamspace_id": f"ts{i}"}
                              for i in range(1, PROJECTS + 1)]}).encode()
MATRIX = json.dumps({"properties": [
    {"id": "r", "name": "Result", "config": {"options": [{"id": "p", "name": "Pass"}, {"id": "f", "name": "Fail"}]}},
    {"id": "b", "name": "Build", "config": {}}],
    "rows": [{"title": f"C{i}", "updated_at": "2026-12-20", "values": {"r": "p" if i % 4 else "f", "b": "118" if i < 6 else "119"}}
             for i in range(12)]}).encode()


class Orbit(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, body):
        data = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        time.sleep(DELAY)
        url = urlsplit(self.path)
        path, query = url.path, parse_qs(url.query)
        self.server.calls[re.sub(r"/(p|t|m|ts)\d+", "/{id}", path)] += 1
        if self.headers.get("Cookie") != "session=maya":
            self.send_response(401)
            self.end_headers()
            return
        empty = {"items": [], "next_cursor": None}
        if path == "/api/v1/auth/me":
            return self.reply({"id": "maya", "name": "Maya"})
        if path == "/api/v1/workspaces":
            return self.reply([{"id": "w1", "role": "owner"}])
        pid = re.search(r"/projects/(p\d+)/", path + "/")
        if path.endswith("/members"):
            return self.reply({"items": [{"user_id": u, "display_name": u.title(), "role": "owner" if u == "maya" else "member"}
                                         for u in USERS], "next_cursor": None})
        if path.endswith("/projects"):
            return self.reply({"items": [{"id": f"p{i}", "name": f"Project {i}"} for i in range(1, PROJECTS + 1)], "next_cursor": None})
        if path.endswith("/statuses"):
            return self.reply({"items": [{"id": "s1", "name": "Todo", "category": "unstarted"}, {"id": "s2", "name": "Done", "category": "completed"}]})
        if path.endswith("/milestones"):
            return self.reply({"items": [{"id": f"{pid[1]}m{n}", "name": f"M{n}", "target_at": f"2027-01-{n + 1:02d}T00:00:00.000Z", "position": n, "version": 1}
                                         for n in range(8)], "next_cursor": None})
        if path.endswith("/tasks") and "project_id" in query:
            return self.reply(_tasks(query["project_id"][0]))
        if path.endswith("/labels"):
            names = [("lb", "Bug"), ("lr", "Requirement")] + [(f"l{s}", s) for s in SEV]
            return self.reply({"items": [{"id": i, "name": n} for i, n in names], "next_cursor": None})
        if path.endswith("/fields") and "/tasks/" not in path:
            return self.reply({"items": [{"id": "sv", "name": "Severity", "options": [{"id": f"o{i}", "name": s} for i, s in enumerate(SEV, 1)]}]})
        if path.endswith("/fields"):
            return self.reply({"items": [{"field_id": "sv", "value": "o2"}], "next_cursor": None})
        if path.endswith("/relations"):
            return self.reply(empty)
        if path.endswith("/teamspaces"):
            return self.reply({"items": [{"id": f"ts{i}", "project_id": f"p{i}"} for i in range(1, PROJECTS + 1)], "next_cursor": None})
        if path.endswith("/pages"):
            return self.reply(PAGES)
        if "/databases/" in path:
            return self.reply(MATRIX)
        if re.search(r"/tasks/t\d+$", path):
            return self.reply({"id": path.rsplit("/", 1)[1], "version": 1, "title": "Task", "project_id": "p1", "assignee_ids": ["maya"]})
        self.reply(empty)


@unittest.skipUnless(os.environ.get("CIRCLEAI_SCALE") == "1", "set CIRCLEAI_SCALE=1 to run the scale test")
class ScaleLarge(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fake = ThreadingHTTPServer(("127.0.0.1", 0), Orbit)
        cls.fake.calls = Counter()
        cls.httpd = server(f"http://127.0.0.1:{cls.fake.server_port}", 0)
        cls.files = Path(tempfile.mkdtemp())
        for each in (cls.fake, cls.httpd):
            threading.Thread(target=each.serve_forever, daemon=True).start()
        cls.db = cls.httpd.memory
        cls.seed(cls.db)

    @classmethod
    def tearDownClass(cls):
        for each in (cls.fake, cls.httpd):
            each.shutdown()
            each.server_close()

    @staticmethod
    def seed(db):
        now = datetime.now(timezone.utc)
        iso = lambda d: d.strftime("%Y-%m-%dT%H:%M:%SZ")
        db.execute("BEGIN")
        db.execute("INSERT INTO teams (id, workspace_id, name) VALUES ('t1', 'w1', 'Team one')")
        db.executemany("INSERT INTO team_members VALUES ('t1', ?)", [(u,) for u in USERS[:40]])
        # weekly sweep: one snapshot per project, today
        body = lambda i: json.dumps({"project": f"Project {i}", "counts": {"bugs": {"open": i % 9, "opened_week": 2, "closed_week": 1, "by_severity": {"Sev1": i % 2}}},
                                     "verdict": {"state": "pass", "reason": "ok", "total": 4, "passed": 4}, "people": ["maya", "u1"]})
        db.executemany("INSERT INTO quality_snapshots VALUES ('w1', ?, ?, ?)", [(f"p{i}", TODAY.isoformat(), body(i)) for i in range(1, PROJECTS + 1)])
        # retention: 2,000 recordings past a 7 day limit
        db.executemany("INSERT INTO project_rules (workspace_id, project_id, audio_delete_days) VALUES ('w1', ?, 7)", [(f"p{i}",) for i in range(1, PROJECTS + 1)])
        old = iso(now - timedelta(days=100))
        notes = [(f"r{n}", f"p{n % PROJECTS + 1}", f"Call {n}", old) for n in range(2000)]
        db.executemany("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by, created_at) VALUES (?, 'w1', ?, ?, 'meeting', 'maya', ?)", notes)
        db.executemany("INSERT INTO recordings (id, note_id, file_name, size) VALUES (?, ?, 'a.mp3', 10)", [(f"rec{n}", f"r{n}") for n in range(2000)])
        db.executemany("INSERT INTO jobs (note_id, state) VALUES (?, 'done')", [(f"r{n}",) for n in range(2000)])
        # inbox: 300 meetings with 6 proposals each: 2 waiting, 3 applied, 1 declined
        db.executemany("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by) VALUES (?, 'w1', 'p1', ?, 'meeting', 'maya')", [(f"n{n}", f"Meeting {n}") for n in range(300)])
        db.executemany("INSERT INTO voices (note_id, label, name, person_id, confirmed_by) VALUES (?, 'Maya', 'Maya', 'maya', 'maya')", [(f"n{n}",) for n in range(300)])
        db.executemany("INSERT INTO jobs (note_id, state) VALUES (?, 'done')", [(f"n{n}",) for n in range(300)])
        stamp = iso(now)
        for n in range(300):
            db.executemany(
                "INSERT INTO proposals (id, note_id, kind, title, own, state, decided_by, decided_at) VALUES (?, ?, 'task', ?, 1, ?, ?, ?)",
                [(f"pr{n}-{k}", f"n{n}", f"Do {n}-{k}", "proposed" if k < 2 else "applied" if k < 5 else "declined", None if k < 2 else "maya", None if k < 2 else stamp) for k in range(6)])
            db.executemany("INSERT INTO transcript_lines (note_id, seq, speaker, start_s, end_s, text) VALUES (?, ?, 'Maya', ?, ?, 'I will do it')", [(f"n{n}", k + 1, k, k + 1) for k in range(6)])
            db.executemany("INSERT INTO proofs (proposal_id, seq, quote) VALUES (?, ?, 'I will do it')", [(f"pr{n}-{k}", k + 1) for k in range(6)])
            db.executemany("INSERT INTO changes (proposal_id, target, orbit_id, new_value, version) VALUES (?, 'task', ?, 'x', 1)", [(f"pr{n}-{k}", f"t{n * 6 + k + 100}") for k in range(2, 5)])
        db.execute("COMMIT")

    def fetch(self, path, method="GET", body=None, base="/ai/workspaces/w1/"):
        request = urllib.request.Request(f"http://127.0.0.1:{self.httpd.server_port}{base}{path}", method=method,
                                         headers={"Cookie": "session=maya", "Content-Type": "application/json"},
                                         data=None if body is None else json.dumps(body).encode())
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, response.read()
        except urllib.error.HTTPError as error:
            with error:
                return error.code, error.read()

    def timed(self, name, fn, budget):
        self.fake.calls.clear()
        started = time.monotonic()
        result = fn()
        took, calls = time.monotonic() - started, sum(self.fake.calls.values())
        print(f"SCALE {name}: {calls} calls {took:.2f} s top {self.fake.calls.most_common(4)}", flush=True)
        self.assertLessEqual(calls, budget[0], f"{name}: {calls} calls")
        return result, took

    def request(self, name, path, **kw):
        calls, cold, warm = BUDGETS[name]
        portfolio._WORK.clear()
        objectives.FETCHED.clear()  # cold: no reads kept from the earlier request
        workload._TEAM.clear()
        quality._COUNTS.clear()
        (status, _), took = self.timed(f"{name} cold", lambda: self.fetch(path, **kw), (calls, cold))
        self.assertEqual(status, 200, name)
        self.assertLessEqual(took, cold, f"{name} cold {took:.2f} s")
        (status, _), took = self.timed(f"{name} warm", lambda: self.fetch(path, **kw), (calls, warm))
        self.assertEqual(status, 200, name)
        self.assertLessEqual(took, warm, f"{name} warm {took:.2f} s")

    def test_budgets(self):
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM quality_snapshots").fetchone()[0], PROJECTS)
        self.assertEqual(PROJECTS * PER_PROJECT, 100000)
        self.request("workload week", "workload?period=week")
        # a points edit in one project: only that project is read again, the other 199 keep their copy
        self.fake.calls.clear()
        status, _ = self.fetch("workload?period=week&rev=7&touched=p5")
        self.assertEqual(status, 200)
        self.assertLessEqual(sum(self.fake.calls.values()), 12, "workload after a points edit")
        # the task copies are old now but the status copies live 10 min: only the tasks are read again
        for key, (at, found) in list(objectives.FETCHED.items()):
            if not key[2].endswith("/statuses"):
                objectives.FETCHED[key] = (at - 60, found)
        workload._TEAM.clear()
        self.fake.calls.clear()
        self.fetch("workload?period=week")
        self.assertEqual(self.fake.calls["/api/v1/workspaces/w1/projects/{id}/statuses"], 0)
        self.assertGreater(self.fake.calls["/api/v1/workspaces/w1/tasks"], 0)

        self.request("workload quarter", "workload?period=quarter")
        self.request("workload team", "workload?period=month&team=t1")
        self.request("workload rebalance", "workload/rebalance?period=sprint")
        self.request("gate one project", "projects/p5/release")
        self.request("gate workspace", "portfolio?period=2026-Q4")
        self.request("portfolio one project", "portfolio?period=2026-Q4&project=p7")
        self.request("insights page", "insights?period=2026-Q4")
        self.request("inbox", "inbox")
        self.request("inbox applied", "inbox?tab=applied")

        # calendar: making the link copies the person's events (all 1,000 projects), then the feed is served from that copy
        calls, cold, _ = BUDGETS["calendar refresh"]
        objectives.FETCHED.clear()
        self.fake.calls.clear()
        started = time.monotonic()
        status, body = self.fetch("calendar/token", "POST", {})
        took, made = time.monotonic() - started, sum(self.fake.calls.values())
        print(f"SCALE calendar refresh: {made} calls {took:.2f} s top {self.fake.calls.most_common(4)}", flush=True)
        self.assertEqual(status, 200)
        self.assertLessEqual(made, calls)
        self.assertLessEqual(took, cold)
        token = json.loads(body)["url"].rsplit("/", 1)[1].removesuffix(".ics")
        calls, cold, _ = BUDGETS["calendar feed"]
        self.fake.calls.clear()
        started = time.monotonic()
        status, ics = self.fetch(f"calendar/{token}.ics", base="/ai/")
        took = time.monotonic() - started
        print(f"SCALE calendar feed: {sum(self.fake.calls.values())} calls {took:.2f} s {len(ics)} bytes", flush=True)
        self.assertEqual(status, 200)
        self.assertLessEqual(took, cold)
        self.assertEqual(sum(self.fake.calls.values()), calls)

        # sweeps work on the database only
        for name, run in (("weekly summary sweep", lambda: quality.weekly(self.db)), ("retention sweep", lambda: retention.sweep(self.db, self.files))):
            _, took = self.timed(name, run, SWEEP_BUDGETS[name])
            self.assertLessEqual(took, SWEEP_BUDGETS[name][1], f"{name} {took:.2f} s")
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM quality_summaries").fetchone()[0], PROJECTS)


if __name__ == "__main__":
    unittest.main()
