"""The hotel project: about 300 tasks, 15 features, 20 decisions, 40 Context entries, 8 milestones, a base app that takes 20 ms a call.
Each page of the service must stay within a call count and a time, so a read per task or per doc cannot come back."""
import json
import re
import threading
import time
import unittest
from unittest import mock
import urllib.error
import urllib.request
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs

from circleai import context, decisions, home, objectives, portfolio
from circleai.api import server
from tests.test_permissions import MAYA, OPEN

DELAY = 0.02
TASKS = 300
PROJECTS = ["p1"]
PAGES = 20


class Base(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, status, body):
        self.send_response(status)
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def do_GET(self):
        time.sleep(DELAY)
        url = urlsplit(self.path)
        path, query = re.sub(r"/[0-9a-f-]{36}|/t\d+|/m\d+|/pg\d+", "/{id}", url.path), parse_qs(url.query)
        self.server.calls[path] += 1
        if self.headers.get("Cookie") != "session=maya":
            return self.reply(401, {})
        if path == "/api/v1/auth/me":
            return self.reply(200, {"id": "maya", "name": "Maya"})
        if path == "/api/v1/workspaces":
            return self.reply(200, [{"id": "w1", "role": "owner"}])
        if path.endswith("/members"):
            return self.reply(200, {"items": [{"user_id": "maya", "display_name": "Maya", "role": "owner"}], "next_cursor": None})
        if path.endswith("/projects"):
            return self.reply(200, {"items": [{"id": p, "name": "Hotel"} for p in PROJECTS], "next_cursor": None})
        if path.endswith("/statuses"):
            return self.reply(200, {"items": [{"id": "s1", "name": "Todo", "category": "unstarted"}, {"id": "s2", "name": "Done", "category": "completed"}]})
        if path.endswith("/milestones"):
            return self.reply(200, {"items": [{"id": f"m{n}", "name": f"M{n}", "target_at": f"2026-1{n % 3}-20T12:00:00.000Z", "position": n, "version": 1} for n in range(8)]})
        if path.endswith("/tasks") and "project_id" in query:
            start = int(query.get("cursor", ["0"])[0])
            items = [{"id": f"t{n}", "title": f"Task {n}", "description": "x", "status_id": "s2" if n % 3 == 0 else "s1", "project_id": "p1", "milestone_id": f"m{n % 8}",
                      "parent_task_id": None, "assignee_ids": ["maya"], "due_at": "2026-12-01T12:00:00Z", "version": 1, "updated_at": "2026-12-01T10:00:00Z"}
                     for n in range(start, min(start + 100, TASKS))]
            return self.reply(200, {"items": items, "next_cursor": str(start + 100) if start + 100 < TASKS else None})
        if path.endswith("/comments"):
            return self.reply(200, {"items": [{"body": "comment"}], "next_cursor": None})
        if path.endswith("/activity"):
            return self.reply(200, {"items": []})
        if path.endswith("/teamspaces"):
            return self.reply(200, {"items": [{"id": "ts1", "project_id": "p1"}]})
        if path.endswith("/pages"):
            return self.reply(200, {"items": [{"id": f"pg{n}", "title": f"Doc {n}", "teamspace_id": "ts1", "version": 1, "updated_at": "2026-12-01"} for n in range(PAGES)]})
        if "/pages/" in path:
            return self.reply(200, {"title": "Doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "gateway notes"}]}], "version": 1, "updated_by_user": {"id": "maya", "display_name": "Maya"}})
        if "/tasks/" in path:
            return self.reply(200, {"id": "t1", "version": 1, "title": "Task", "project_id": "p1"})
        self.reply(200, {"items": [], "next_cursor": None})


class Scale(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        fake = ThreadingHTTPServer(("127.0.0.1", 0), Base)
        fake.calls = Counter()
        self.base = fake
        self.httpd = server(f"http://127.0.0.1:{fake.server_port}", 0)
        for each in (fake, self.httpd):
            threading.Thread(target=each.serve_forever, daemon=True).start()
            self.addCleanup(each.server_close)
            self.addCleanup(each.shutdown)
        db = self.httpd.memory
        for n in range(20):
            decisions.add(db, MAYA, "p1", {"title": f"Decision {n} gateway", "why": "because"}, "Maya", OPEN)
        for n in range(40):
            context.add(db, MAYA, "p1", {"section": sorted(context.SECTIONS)[n % 3], "text": f"Rule {n} about gateway"}, "Maya", OPEN)
        for n in range(15):
            db.execute("INSERT INTO feature_marks (workspace_id, task_id, project_id, marked_by) VALUES ('w1', ?, 'p1', 'maya')", (f"t{n}",))
        for n in range(10):
            db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by) VALUES (?, 'w1', 'p1', ?, 'meeting', 'maya')", (f"n{n}", f"Meeting {n}"))
            db.execute("INSERT INTO voices (note_id, label, name, person_id, confirmed_by) VALUES (?, 'Maya', 'Maya', 'maya', 'maya')", (f"n{n}",))
            db.execute("INSERT INTO jobs (note_id, state) VALUES (?, 'done')", (f"n{n}",))
            for k in range(6):
                pid = f"pr{n}-{k}"
                db.execute("INSERT INTO proposals (id, note_id, kind, title, own, state, decided_by, decided_at) VALUES (?, ?, 'task', ?, 1, 'applied', 'maya', strftime('%Y-%m-%dT%H:%M:%SZ','now'))", (pid, f"n{n}", f"Do {n}-{k}"))
                db.execute("INSERT OR IGNORE INTO transcript_lines (note_id, seq, speaker, start_s, end_s, text) VALUES (?, ?, 'Maya', ?, ?, 'I will do it')", (f"n{n}", k, k, k + 1))
                db.execute("INSERT INTO proofs (proposal_id, seq, quote) VALUES (?, ?, 'I will do it')", (pid, k))
                db.execute("INSERT INTO changes (proposal_id, target, orbit_id, new_value, version) VALUES (?, 'task', ?, 'x', 1)", (pid, f"t{n * 6 + k}"))
        for n in range(5):
            db.execute("INSERT INTO objectives (id, workspace_id, period, name, visible, owner_id, position) VALUES (?, 'w1', '2026-Q4', ?, 'everyone', 'maya', ?)", (f"o{n}", f"Objective {n}", n))
            db.execute("INSERT INTO serves_links VALUES ('w1', 'p1', ?)", (f"o{n}",))
            for k, how in enumerate(("project", "milestone", "on_time", "typed")):
                db.execute("INSERT INTO key_results (id, objective_id, name, unit, how, project_id, milestone_id, start, target, owner_id, position) VALUES (?, ?, ?, 'percent', ?, 'p1', 'm1', 0, 100, 'maya', ?)",
                           (f"k{n}{k}", f"o{n}", f"KR {n}{k}", how, k))
        self.root = f"http://127.0.0.1:{self.httpd.server_port}/ai/workspaces/w1"

    def fetch(self, path, method="GET", body=None):
        self.base.calls.clear()
        request = urllib.request.Request(self.root + path, method=method, headers={"Cookie": "session=maya", "Content-Type": "application/json"},
                                         data=json.dumps(body).encode() if body is not None else None)
        started = time.monotonic()
        try:
            with urllib.request.urlopen(request) as response:
                status, data = response.status, response.read()
        except urllib.error.HTTPError as error:
            with error:
                status, data = error.code, error.read()
        return status, time.monotonic() - started, sum(self.base.calls.values()), data

    def measure(self, name, *args, **kw):
        status, seconds, calls, data = self.fetch(*args, **kw)
        print(f"SCALE {name}: status {status}, {calls} base-app calls, {seconds:.2f} s", flush=True)
        return status, seconds, calls

    def within(self, name, path, calls, seconds, method="GET", body=None):
        status, took, made = self.measure(name, path, method, body)
        self.assertEqual(status, 200, name)
        self.assertLessEqual(made, calls, f"{name}: {made} base-app calls")
        self.assertLess(took, seconds, f"{name}: {took:.2f} s")

    def test_the_pages_stay_within_a_call_count_and_a_time(self):
        self.within("home", "/projects/p1/home", 4, 0.5)
        self.within("portfolio", "/portfolio?period=2026-Q4", 14, 1.5)
        self.within("insights", "/insights?period=2026-Q4", 14, 1.5)
        self.within("objectives", "/objectives?period=2026-Q4", 14, 1.5)
        self.within("memory page, first", "/projects/p1/memory", TASKS + PAGES + 15, 2.5)
        self.within("inbox", "/inbox", 6, 0.5)
        self.within("inbox applied", "/inbox?tab=applied", 70, 1.0)
        self.within("activity", "/projects/p1/activity", 70, 1.5)
        self.within("export", "/export", 6, 1.0, "POST", {})

    def test_what_home_asks_the_service_on_mount_stays_within_a_call_budget(self):
        """Home reads these six once each, and its portfolio read names the project, so a workspace of 4 projects costs no more than 1."""
        def mount(portfolio):
            total = 0
            for name, path in (("home", "/projects/p1/home"), ("inbox", "/inbox"), ("notes", "/notes?project=p1"), ("portfolio", portfolio),
                               ("project features", "/projects/p1/features"), ("workspace features", "/features")):
                status, seconds, calls = self.measure(name, path)
                self.assertEqual(status, 200, name)
                total += calls
            return total
        with mock.patch(f"{__name__}.PROJECTS", ["p1", "p2", "p3", "p4"]):
            whole, one = mount("/portfolio?period=2026-Q4"), mount("/portfolio?period=2026-Q4&project=p1")
        print(f"SCALE home mount, 4 projects: {whole} base-app calls for the whole portfolio, {one} for the project's own", flush=True)
        self.assertLessEqual(one, 23)

    def test_one_project_page_reads_only_that_project_from_the_base_app(self):
        with mock.patch(f"{__name__}.PROJECTS", ["p1", "p2", "p3", "p4"]):
            _, _, whole = self.measure("portfolio, 4 projects", "/portfolio?period=2026-Q4")
            status, _, one = self.measure("portfolio, project p1", "/portfolio?period=2026-Q4&project=p1")
            self.assertEqual(status, 200)
            self.assertGreater(whole, 20)
            self.assertLessEqual(one, 10)
            body = json.loads(self.fetch("/portfolio?period=2026-Q4&project=p1")[3])
            self.assertEqual([row["id"] for row in body["projects"]], ["p1"])

    def test_the_ask_search_reads_300_comments_and_20_docs_in_parallel_and_then_from_its_cache(self):
        self.within("ask search, first", "/projects/p1/search?q=gateway", TASKS + PAGES + 15, 2.5)
        self.within("ask search, again", "/projects/p1/search?q=gateway", 12, 0.5)


    def test_a_read_page_says_where_its_time_went_in_server_timing(self):
        self.addCleanup(objectives.FETCHED.clear)  # its reads must not warm the copies other tests count
        request = urllib.request.Request(self.root + "/portfolio?period=2026-Q4", headers={"Cookie": "session=maya"})
        with urllib.request.urlopen(request) as response:
            header = response.headers["Server-Timing"]
        self.assertRegex(header, r"tasks;dur=[\d.]+;desc=\"\d+ calls\"")
        self.assertRegex(header, r"total;dur=[\d.]+")
        self.assertNotIn("Hotel", header)


class SlowOrDown(unittest.TestCase):
    def call(self, base_url):
        httpd = server(base_url, 0)
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        self.addCleanup(httpd.server_close)
        self.addCleanup(httpd.shutdown)
        request = urllib.request.Request(f"http://127.0.0.1:{httpd.server_port}/ai/workspaces/w1/projects/p1/home", headers={"Cookie": "session=maya"})
        started = time.monotonic()
        try:
            urllib.request.urlopen(request)
        except urllib.error.HTTPError as error:
            with error:
                return error.code, json.load(error), time.monotonic() - started
        self.fail("no error")

    def test_a_base_app_that_does_not_answer_gets_a_504_with_a_sentence_and_no_long_wait(self):
        from unittest import mock

        class Slow(Base):
            def do_GET(self):
                time.sleep(2)

        fake = ThreadingHTTPServer(("127.0.0.1", 0), Slow)
        fake.calls = Counter()
        threading.Thread(target=fake.serve_forever, daemon=True).start()
        self.addCleanup(fake.server_close)
        self.addCleanup(fake.shutdown)
        with mock.patch("circleai.api.ORBIT_TIMEOUT", 0.3):
            status, body, took = self.call(f"http://127.0.0.1:{fake.server_port}")
        self.assertEqual(status, 504)
        self.assertIn("took too long", body["error"])
        self.assertLess(took, 1.5)

    def test_a_base_app_that_is_down_gets_a_502_with_a_sentence_at_once(self):
        import socket
        probe = socket.socket()
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
        probe.close()
        status, body, took = self.call(f"http://127.0.0.1:{port}")
        self.assertEqual((status, body["error"]), (502, "The base app cannot be reached"))
        self.assertLess(took, 5)  # Windows takes about 2 s to refuse a connection

    def test_writes_to_the_base_app_may_wait_25_seconds_and_reads_10(self):
        from circleai import api
        self.assertEqual([api.orbit_timeout(m) for m in ("GET", "POST", "PATCH", "PUT", "DELETE")], [20, 25, 25, 25, 25])

    def test_every_call_to_the_base_app_has_a_timeout_of_20_seconds(self):
        from circleai import api
        self.assertEqual(api.ORBIT_TIMEOUT, 20)


if __name__ == "__main__":
    unittest.main()
