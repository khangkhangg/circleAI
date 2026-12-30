import json
import threading
import time
import unittest
import urllib.request
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from unittest import mock

from circleai import objectives, portfolio
from circleai.api import server
from circleai.db import connect
from circleai.readers import Reader

ADMIN, MEMBER = Reader("hana", "w1", "owner"), Reader("max", "w1", "member")
DAY = date(2026, 12, 3)


def orbit_of(names):
    projects = [{"id": n, "name": n, "created_at": "2026-10-01", "updated_at": "2026-12-0" + str(i + 1)} for i, n in enumerate(names)]

    def orbit(path, method="GET", body=None):
        items = projects if path.split("?")[0].endswith("/projects") else []
        if path.split("?")[0].endswith("/members"):
            items = [{"user_id": "hana", "display_name": "Hana", "role": "owner"}]
        return {"items": items, "next_cursor": None}

    return orbit


class Orbit(BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?")[0]
        body = {"id": "maya", "name": "Maya"} if path.endswith("/auth/me") else [{"id": "w1", "role": "owner"}] if path.endswith("/workspaces") else {"items": [], "next_cursor": None}
        if path.endswith("/members"):
            body["items"] = [{"user_id": "maya", "display_name": "Maya", "role": "owner"}]
        if path.endswith("/projects"):
            body["items"] = [{"id": p, "name": p, "created_at": "2026-10-01"} for p in ("p1", "p2")]
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def log_message(self, *args):
        pass


class Rows(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        objectives.FETCHED.clear()
        self.addCleanup(portfolio._ROWS.clear)
        self.addCleanup(objectives.FETCHED.clear)
        self.db = connect(":memory:")
        self.addCleanup(self.db.close)

    def ids(self, reader, names):
        base = objectives.Base(self.db, reader, orbit_of(names), "/b", ttl=60)
        return [p["id"] for p in portfolio.portfolio(base, "2026-Q4", DAY)["projects"]]

    def test_a_member_never_gets_rows_copied_from_an_admins_request(self):
        self.assertEqual(sorted(self.ids(ADMIN, ["p1", "p2", "private"])), ["p1", "p2", "private"])
        self.assertEqual(sorted(self.ids(MEMBER, ["p1", "p2"])), ["p1", "p2"])  # the member's base app hides "private"
        self.assertEqual(len(portfolio._ROWS), 2)

    def test_the_copy_expires_after_30_s(self):
        clock = [time.monotonic()]
        with mock.patch("circleai.portfolio.time.monotonic", lambda: clock[0]), \
                mock.patch.object(portfolio, "_project_rows", wraps=portfolio._project_rows) as built:
            self.ids(ADMIN, ["p1", "p2"])
            clock[0] += 29
            self.ids(ADMIN, ["p1", "p2"])
            self.assertEqual(built.call_count, 1)
            clock[0] += 2
            self.ids(ADMIN, ["p1", "p2"])
            self.assertEqual(built.call_count, 2)

    def test_a_write_through_the_api_drops_the_copy_and_a_read_keeps_it(self):
        who = Reader("maya", "w1", "owner")
        fake = ThreadingHTTPServer(("127.0.0.1", 0), Orbit)
        httpd = server(f"http://127.0.0.1:{fake.server_port}", 0)
        for each in (fake, httpd):
            threading.Thread(target=each.serve_forever, daemon=True).start()
            self.addCleanup(each.server_close)
            self.addCleanup(each.shutdown)
        root = f"http://127.0.0.1:{httpd.server_port}/ai/workspaces/w1"

        def call(path, method="GET", body=None):
            request = urllib.request.Request(root + path, method=method, headers={"Cookie": "session=maya", "Content-Type": "application/json"},
                                             data=None if body is None else json.dumps(body).encode())
            with urllib.request.urlopen(request) as answer:
                return json.load(answer)

        serves = lambda: [len(p["serves"]) for p in call("/portfolio?period=2026-Q4")["projects"] if p["id"] == "p1"]
        self.assertEqual(serves(), [0])
        call("/portfolio?period=2026-Q4")
        self.assertTrue(portfolio._ROWS)  # a read leaves the copy
        made = objectives.add(httpd.memory, who, {"period": "2026-Q4", "name": "Income", "visible": "everyone"})["id"]
        call("/projects/p1/serves", "PATCH", {"period": "2026-Q4", "objective_ids": [made]})
        self.assertFalse(portfolio._ROWS)  # any non-GET drops it
        self.assertEqual(serves(), [1])


if __name__ == "__main__":
    unittest.main()
