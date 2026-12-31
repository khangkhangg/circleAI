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
        self.assertEqual(self.call("GET", "/projects/p1/features"), (200, {"features": ["t1"], "counts": {}, "ai": [], "private": {}}))
        self.assertEqual(self.call("DELETE", "/tasks/t1/feature")[0], 200)
        self.assertEqual(self.call("GET", "/projects/p1/features"), (200, {"features": [], "counts": {}, "ai": [], "private": {}}))

    def test_a_guest_cannot_mark_and_sees_no_features(self):
        self.call("PUT", "/tasks/t1/feature")
        self.assertEqual(self.call("PUT", "/tasks/t1/feature", "session=lukas")[0], 403)
        self.assertEqual(self.call("GET", "/projects/p1/features", "session=lukas"), (200, {"features": [], "counts": {}, "ai": [], "private": {}}))

    def test_a_sub_task_or_an_unreadable_task_is_refused(self):
        self.assertEqual(self.call("PUT", "/tasks/sub/feature")[0], 400)
        self.assertEqual(self.call("PUT", "/tasks/nope/feature")[0], 404)
        self.assertEqual(self.call("GET", "/projects/other/features")[0], 404)


if __name__ == "__main__":
    unittest.main()



class FeatureCounts(unittest.TestCase):
    def test_a_feature_counts_its_own_tasks_but_not_cancelled_ones(self):
        from circleai.work import feature_counts
        statuses = {"d": {"category": "completed"}, "o": {"category": "started"}, "x": {"category": "cancelled"}}
        tasks = [{"parent_task_id": "f", "status_id": s} for s in "ddox"] + [{"parent_task_id": "t", "status_id": "d"}]
        self.assertEqual(feature_counts(tasks, ["f", "g"], statuses), {"f": {"done": 2, "total": 3}, "g": {"done": 0, "total": 0}})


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

    def test_sub_tasks_of_plain_tasks_count_in_their_own_or_their_parents_milestone(self):
        from circleai.work import under_features
        tasks = [
            {"id": "p", "milestone_id": "m1"},
            {"id": "a", "parent_task_id": "p", "milestone_id": "m2"},
            {"id": "b", "parent_task_id": "p", "milestone_id": None},
            {"id": "c", "parent_task_id": "b", "milestone_id": None},
        ]
        got = {t["id"]: t["milestone_id"] for t in under_features(tasks, set())}
        self.assertEqual(got, {"p": "m1", "a": "m2", "b": "m1", "c": "m1"})

    def test_the_pi_shape_counts_288_tasks_and_66_done_at_three_levels(self):
        from circleai.work import under_features
        features = [{"id": f"f{i}"} for i in range(15)]
        level2 = [{"id": f"t{i}", "parent_task_id": f"f{i % 15}", "milestone_id": f"m{i % 7}" if i < 154 else None} for i in range(169)]
        level3 = [{"id": f"s{i}", "parent_task_id": f"t{i}"} for i in range(119)]
        got = under_features(features + level2 + level3, {f["id"] for f in features})
        self.assertEqual(len(got), 288)
        self.assertEqual(sum(1 for t in got if t["milestone_id"] is None), 15)
        self.assertEqual(sum(1 for t in got if t["milestone_id"] == "m0"), 22 + 17)
        cycle = under_features([{"id": "a", "parent_task_id": "b"}, {"id": "b", "parent_task_id": "a"}, {"id": "c", "parent_task_id": "gone"}], set())
        self.assertEqual(len(cycle), 3)
