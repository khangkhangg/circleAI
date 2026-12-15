import json
import threading
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from circleai.api import server
from circleai.db import connect

PEOPLE = {"maya": ("u1", "member"), "daniel": ("u2", "member")}


class FakeOrbit(BaseHTTPRequestHandler):
    def do_GET(self):
        who = PEOPLE.get(self.headers.get("Cookie", "").removeprefix("session="))
        path = self.path.split("?")[0].removeprefix("/api/v1/")
        if not who:
            return self.send(401, {})
        if path == "auth/me":
            return self.send(200, {"id": who[0], "name": "Maya Okafor"})
        if path == "workspaces":
            return self.send(200, [{"id": "w1", "role": who[1]}])
        if path == "workspaces/w1/projects/new/statuses":
            return self.send(404, {})
        if path == "workspaces/w1/projects/p1/statuses":
            return self.send(200 if who[0] == "u1" else 404, {"items": []})
        self.send(200, {"items": [], "next_cursor": None})

    def send(self, status, body):
        self.send_response(status)
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def log_message(self, *args):
        pass


class SourcesRoute(unittest.TestCase):
    def setUp(self):
        orbit = ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit)
        httpd = server(f"http://127.0.0.1:{orbit.server_port}", 0)
        for s in (orbit, httpd):
            threading.Thread(target=s.serve_forever, daemon=True).start()
            self.addCleanup(s.server_close)
            self.addCleanup(s.shutdown)
        self.url = f"http://127.0.0.1:{httpd.server_port}"
        db = connect(httpd.db_path)
        self.addCleanup(db.close)
        db.execute("INSERT INTO questions (id, workspace_id, project_id, asker, text) VALUES ('q1', 'w1', 'p1', 'u1', 'Why?')")
        db.execute("INSERT INTO answers (question_id, state, sources, sentences) VALUES ('q1', 'done', '[]', '[]')")

    def get(self, who):
        request = urllib.request.Request(f"{self.url}/ai/workspaces/w1/asks/q1/sources", headers={"Cookie": f"session={who}"})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, response.headers["Content-Type"], response.read()
        except urllib.error.HTTPError as error:
            return error.code, None, b""

    def test_the_asker_gets_a_csv(self):
        status, kind, body = self.get("maya")
        self.assertEqual((status, kind), (200, "text/csv; charset=utf-8"))
        self.assertIn(b"number,kind,title,link,at", body)

    def test_someone_else_is_refused(self):
        self.assertIn(self.get("daniel")[0], (403, 404))

    def test_a_project_not_made_yet_has_no_features(self):
        request = urllib.request.Request(f"{self.url}/ai/workspaces/w1/projects/new/features", headers={"Cookie": "session=maya"})
        with urllib.request.urlopen(request) as response:
            self.assertEqual(json.load(response), {"features": [], "ai": [], "private": {}})
