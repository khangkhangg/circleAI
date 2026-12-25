import json
import threading
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from circleai.api import server

BASE = "/api/v1/workspaces/w1"
MEMBERS = {"items": [{"user_id": "u1", "name": "Maya", "email": "maya@x.io"}], "next_cursor": None}


class FakeOrbit(BaseHTTPRequestHandler):
    posted = []
    members = MEMBERS

    def reply(self, body, status=200):
        self.send_response(status)
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def do_GET(self):
        path, _, query = self.path.partition("?")
        path = path.removeprefix("/api/v1/")
        if path == "auth/me":
            return self.reply({"id": "u1", "name": "Maya"})
        if path == "workspaces":
            return self.reply([{"id": "w1", "role": "member"}])
        if path.endswith("/statuses"):
            return self.reply({"items": [{"id": "s1", "name": "Todo", "category": "unstarted"}], "next_cursor": None})
        if path.endswith("/labels"):  # a page with a second page behind it
            if "cursor=c2" in query:
                return self.reply({"items": [{"id": "L2", "name": "UI"}], "next_cursor": None})
            return self.reply({"items": [{"id": "L1", "name": "Bug"}], "next_cursor": "c2"})
        if path.endswith("/members"):
            return self.reply(type(self).members)
        self.reply({}, 404)

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        type(self).posted.append(body)
        self.reply({"id": f"t{len(type(self).posted)}", "version": 1})

    def log_message(self, *args):
        pass


class CsvImportOverHttp(unittest.TestCase):
    def setUp(self):
        FakeOrbit.posted, FakeOrbit.members = [], MEMBERS
        orbit = ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit)
        httpd = server(f"http://127.0.0.1:{orbit.server_port}", 0)
        for s in (orbit, httpd):
            threading.Thread(target=s.serve_forever, daemon=True).start()
            self.addCleanup(s.server_close)
            self.addCleanup(s.shutdown)
        self.url = f"http://127.0.0.1:{httpd.server_port}"

    def run_import(self, csv_text):
        body = {"csv_text": csv_text, "mapping": {"title": "Title", "assignee": "Who", "labels": "Labels"}}
        request = urllib.request.Request(f"{self.url}/ai/workspaces/w1/projects/p1/import/run", json.dumps(body).encode(),
                                         {"Cookie": "session=maya", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def test_run_reads_pages_of_labels_and_members(self):
        status, done = self.run_import("Title,Who,Labels\nFix,Maya,\"Bug,UI\"\n")
        self.assertEqual((status, done["created"]), (200, 1))
        self.assertEqual(FakeOrbit.posted[0]["label_ids"], ["L1", "L2"])
        self.assertEqual(FakeOrbit.posted[0]["assignee_ids"], ["u1"])

    def test_an_unexpected_error_is_a_json_500_with_a_message(self):
        FakeOrbit.members = {"items": [{"name": "No id"}], "next_cursor": None}
        status, body = self.run_import("Title,Who,Labels\nFix,No id,\n")
        self.assertEqual((status, body["error"]), (500, "The import could not finish. Try again."))


if __name__ == "__main__":
    unittest.main()
