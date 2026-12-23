import io
import json
import shutil
import tempfile
import unittest
import unittest.mock
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from circleai.api import server
from circleai import projects
from circleai.db import connect
from circleai.readers import Reader
from tests.test_notes import PEOPLE, run


class FakeOrbit(BaseHTTPRequestHandler):
    def do_GET(self):
        self.answer("GET")

    def do_POST(self):
        self.answer("POST")

    def do_DELETE(self):
        self.answer("DELETE")

    def answer(self, method):
        store, who = self.server.store, PEOPLE.get(self.headers.get("Cookie"))
        length = int(self.headers.get("Content-Length") or 0)
        body = json.loads(self.rfile.read(length)) if length else None
        url = urllib.parse.urlsplit(self.path)
        path = url.path.removeprefix("/api/v1/workspaces/w1/")
        if url.path == "/api/v1/auth/me":
            return self.send(200, {"id": who[0], "name": who[0].title()})
        if url.path == "/api/v1/workspaces":
            return self.send(200, [{"id": "w1", "role": who[1]}])
        if method == "DELETE":
            store["deleted"].append(path + (f"?{url.query}" if url.query else ""))
            return self.send(204)
        if path == "projects":
            if body["key"] in store["keys"]:
                return self.send(store.get("clash", 409), {"error": "key already used"})
            store["project"] = body
            return self.send(201, {"id": "p9", "version": 1, **body})
        if method == "GET" and (path == "tasks" or path.endswith("milestones")):
            return self.send(200, {"items": store["tasks" if path == "tasks" else "milestones"], "next_cursor": None})
        if path.endswith("/statuses"):
            return self.send(200, {"items": [{"id": "s1", "name": "Todo", "category": "unstarted"}]})
        if store["fail_at"] == len(store["tasks"]) and path == "tasks":
            return self.send(500)
        kind = "milestones" if path.endswith("milestones") else "tasks"
        made = {"id": f"{kind[0]}{len(store[kind]) + 1}", "version": 1, **body}
        store[kind].append(made)
        return self.send(201, made)

    def send(self, status, body=None):
        self.send_response(status)
        self.end_headers()
        if body is not None:
            self.wfile.write(json.dumps(body).encode())

    def log_message(self, *args):
        pass


class Undo(unittest.TestCase):
    def test_removes_only_what_nobody_changed(self):
        db, deleted = connect(":memory:"), []
        tasks = {i: {"id": i, "version": 1, "parent_task_id": p, "milestone_id": m}
                 for i, p, m in (("w", None, "m1"), ("s", "w", None), ("t", None, "m2"))}

        def orbit(path, method="GET", body=None):
            if method == "DELETE":
                return deleted.append(path.split("?")[0].rsplit("/", 1)[1])
            found = [{"id": i, "version": 1} for i in ("m1", "m2")] if "milestones" in path else list(tasks.values())
            return {"items": [dict(item) for item in found], "next_cursor": None}

        reader = Reader("u1", "w1", "owner")
        projects.remember(db, reader, orbit, "/api/v1/workspaces/w1", "p1", {"w": None, "s": "w", "t": None}, ["m1", "m2"])
        tasks["s"]["version"] = 2
        self.assertEqual(projects.undo_preset(db, reader, orbit, "p1"),
                         {"tasks": 1, "workstreams": 0, "milestones": 1, "kept": 2})
        self.assertEqual(deleted, ["t", "m2"])


class Projects(unittest.TestCase):
    def setUp(self):
        orbit = ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit)
        orbit.store = self.orbit = {"milestones": [], "tasks": [], "deleted": [], "keys": [], "fail_at": None}
        files = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, files, True)
        self.httpd = server(run(self, orbit), 0, files=files, inline=True)
        self.url = run(self, self.httpd)

    def make(self, who="maya", **change):
        body = {"project": {"name": "Review", "key": "REVIE", "color": "#8b5cf6"}, "preset": "Audit or compliance review",
                "start": "2026-12-03", "access": "invited", "guests": False, "ai": "workspace", "add_tasks": True, **change}
        request = urllib.request.Request(self.url + "/ai/workspaces/w1/projects", data=json.dumps(body).encode(),
                                         headers={"Cookie": f"session={who}", "Content-Type": "application/json",
                                                  "Origin": "http://app.test"})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            with error:
                return error.code, json.load(error)

    def sql(self, statement):
        db = connect(self.httpd.db_path)
        try:
            return db.execute(statement).fetchall()
        finally:
            db.close()

    def test_the_audio_rule_is_kept(self):
        self.assertEqual(self.make(audio=30)[0], 400)
        self.assertEqual(self.make(audio=7)[0], 200)
        self.assertEqual(self.sql("SELECT audio_delete_days FROM project_rules")[0][0], 7)

    def test_a_preset_makes_milestones_workstreams_and_tasks_with_no_owner_or_date(self):
        self.assertEqual(self.make()[0], 200)
        self.assertTrue(self.orbit["project"]["private"])
        self.assertEqual([m["target_at"][:10] for m in self.orbit["milestones"]],
                         ["2026-12-10", "2026-12-31", "2027-01-14", "2027-01-28"])
        tasks = self.orbit["tasks"]
        self.assertEqual(len(tasks), 19)  # 16 tasks and 3 workstreams
        self.assertFalse([t for t in tasks if t.get("assignee_ids") or t.get("due_at")])
        self.assertEqual(self.sql("SELECT COUNT(*) FROM feature_marks"), [(3,)])
        self.assertEqual(self.sql("SELECT access, guests, ai, audio_delete_days FROM project_rules"),
                         [("invited", 0, "workspace", None)])

    def test_without_starter_tasks_the_workstreams_stay(self):
        self.make(add_tasks=False)
        self.assertEqual([t["title"] for t in self.orbit["tasks"]],
                         ["Access control", "Data retention", "Incident response"])

    def test_a_failure_leaves_nothing(self):
        self.orbit["fail_at"] = 8
        status, body = self.make()
        self.assertEqual((status, body["error"]), (502, "The project was not made. Nothing was saved. Try again."))
        self.assertEqual(self.orbit["deleted"], ["projects/p9?expected_version=1", "projects/p9/permanent"])
        self.assertEqual(self.sql("SELECT (SELECT COUNT(*) FROM project_rules) + (SELECT COUNT(*) FROM feature_marks)"), [(0,)])

    def test_a_failure_is_written_to_the_log(self):
        self.orbit["fail_at"] = 8
        with unittest.mock.patch("sys.stderr", new_callable=io.StringIO) as log:
            self.make()
        self.assertIn("Traceback", log.getvalue())

    def test_a_taken_key_gets_a_number(self):
        self.orbit["keys"] = ["REVIE"]
        self.assertEqual(self.make(preset="Blank")[0], 200)
        self.assertEqual((self.orbit["project"]["key"], self.orbit["tasks"]), ("REVIE2", []))

    def test_every_key_taken_is_a_clear_409(self):
        for clash in (409, 422):
            self.orbit["keys"] = ["REVIE"] + [f"REVIE{n}" for n in range(2, 10)]
            self.orbit["clash"] = clash
            status, body = self.make()
            self.assertEqual(status, 409, clash)
            self.assertIn("already used", body["error"])
            self.assertEqual(self.orbit["tasks"], [])

    def test_guests_and_unknown_rules_are_refused(self):
        self.assertEqual(self.make("lukas")[0], 403)
        for change in ({"access": "public"}, {"ai": "remote"}, {"guests": "yes"}, {"preset": "Nope"}, {"start": "soon"}):
            self.assertEqual(self.make(**change)[0], 400, change)
        self.assertNotIn("project", self.orbit)
