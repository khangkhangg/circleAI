import json
import re
import threading
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from circleai.api import server


class FakeOrbit(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get("Cookie") != "session=maya":
            return self.send(401, {})
        path = self.path.split("?")[0]
        if path == "/api/v1/auth/me":
            return self.send(200, {"id": "u1", "name": "Maya"})
        if path == "/api/v1/workspaces":
            return self.send(200, [{"id": "w1", "role": "member"}])
        self.send(200, {"items": []})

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


class CalendarRouteTest(unittest.TestCase):
    def setUp(self):
        orbit = run(self, ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit))
        self.url = run(self, server(orbit, 0))

    def call(self, method, path, cookie=True):
        headers = {"Content-Type": "application/json"} | ({"Cookie": "session=maya"} if cookie else {})
        request = urllib.request.Request(self.url + path, method=method, headers=headers, data=b"{}" if method != "GET" else None)
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, response.headers, response.read().decode()
        except urllib.error.HTTPError as error:
            with error:
                return error.code, error.headers, error.read().decode()

    def test_link_lifecycle(self):
        self.assertEqual(self.call("POST", "/ai/workspaces/w1/calendar/token", cookie=False)[0], 401)
        status, _, body = self.call("POST", "/ai/workspaces/w1/calendar/token")
        self.assertEqual(status, 200)
        path = re.search(r"/ai/calendar/[\w-]+\.ics", json.loads(body)["url"]).group(0)
        status, headers, text = self.call("GET", path, cookie=False)
        self.assertEqual(status, 200)
        self.assertEqual(headers["Content-Type"], "text/calendar; charset=utf-8")
        self.assertEqual(headers["Cache-Control"], "private, no-store")
        self.assertTrue(text.startswith("BEGIN:VCALENDAR\r\n"))
        self.assertTrue(json.loads(self.call("GET", "/ai/workspaces/w1/calendar/token")[2])["on"])
        self.assertEqual(self.call("DELETE", "/ai/workspaces/w1/calendar/token")[0], 200)
        self.assertEqual(self.call("GET", path, cookie=False)[0], 404)
        self.assertEqual(self.call("GET", "/ai/calendar/wrong.ics", cookie=False)[0], 404)


if __name__ == "__main__":
    unittest.main()
