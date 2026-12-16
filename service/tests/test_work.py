import json
import threading
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from circleai.api import server
from circleai.db import connect

SESSIONS = {"session=maya": ("u1", "member"), "session=lukas": ("u9", "guest")}


class FakeOrbit(BaseHTTPRequestHandler):
    def do_GET(self):
        who = SESSIONS.get(self.headers.get("Cookie"))
        if not who:
            return self.send(401, {})
        if self.path == "/api/v1/auth/me":
            return self.send(200, {"id": who[0]})
        if self.path == "/api/v1/workspaces":
            return self.send(200, [{"id": "w1", "role": who[1]}])
        if self.path == "/api/v1/workspaces/w1/projects/p1/statuses":
            return self.send(200, {"id": "p1"})
        if self.path == "/api/v1/workspaces/w1/tasks/t1":
            return self.send(200, {"id": "t1", "project_id": "p1", "parent_task_id": None})
        if self.path == "/api/v1/workspaces/w1/tasks/sub":
            return self.send(200, {"id": "sub", "project_id": "p1", "parent_task_id": "t1"})
        return self.send(404, {})

    def send(self, status, body):
        self.send_response(status)
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def log_message(self, *args):
        pass


def run(test, httpd):
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    test.addCleanup(httpd.server_close)
    test.addCleanup(httpd.shutdown)
    return f"http://127.0.0.1:{httpd.server_port}"


class Features(unittest.TestCase):
    def setUp(self):
        orbit = run(self, ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit))
        httpd = server(orbit, 0)
        self.url, self.db_path = run(self, httpd), httpd.db_path

    def test_a_project_with_ai_off_says_so(self):
        connect(self.db_path).execute("INSERT INTO project_rules (workspace_id, project_id, ai) VALUES ('w1', 'p1', 'off')")
        self.assertIs(self.call("GET", "/projects/p1/features")[1]["ai_off"], True)

    def call(self, method, path, cookie="session=maya"):
        request = urllib.request.Request(self.url + "/ai/workspaces/w1" + path, method=method, headers={"Cookie": cookie})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            with error:
                return error.code, json.load(error)

    def test_a_member_marks_and_unmarks_a_feature(self):
        self.assertEqual(self.call("PUT", "/tasks/t1/feature")[0], 200)
        self.assertEqual(self.call("GET", "/projects/p1/features"), (200, {"features": ["t1"], "ai": [], "private": {}}))
        self.assertEqual(self.call("DELETE", "/tasks/t1/feature")[0], 200)
        self.assertEqual(self.call("GET", "/projects/p1/features"), (200, {"features": [], "ai": [], "private": {}}))

    def test_a_guest_cannot_mark_and_sees_no_features(self):
        self.call("PUT", "/tasks/t1/feature")
        self.assertEqual(self.call("PUT", "/tasks/t1/feature", "session=lukas")[0], 403)
        self.assertEqual(self.call("GET", "/projects/p1/features", "session=lukas"), (200, {"features": [], "ai": [], "private": {}}))

    def test_a_sub_task_or_an_unreadable_task_is_refused(self):
        self.assertEqual(self.call("PUT", "/tasks/sub/feature")[0], 400)
        self.assertEqual(self.call("PUT", "/tasks/nope/feature")[0], 404)
        self.assertEqual(self.call("GET", "/projects/other/features")[0], 404)


if __name__ == "__main__":
    unittest.main()



class UnderFeatures(unittest.TestCase):
    def test_a_feature_child_counts_in_its_own_milestone_else_the_features(self):
        from circleai.work import under_features
        tasks = [
            {"id": "f", "milestone_id": None},
            {"id": "g", "milestone_id": "m1"},
            {"id": "a", "parent_task_id": "f", "milestone_id": "m2"},
            {"id": "b", "parent_task_id": "g", "milestone_id": None},
        ]
        got = {t["id"]: t["milestone_id"] for t in under_features(tasks, {"f", "g"})}
        self.assertEqual(got, {"a": "m2", "b": "m1"})
