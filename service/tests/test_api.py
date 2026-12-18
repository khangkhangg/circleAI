import json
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
        if self.path == "/api/v1/auth/me":
            return self.send(200, {"id": "u1", "name": "Maya Okafor", "email": "maya@example.test"})
        self.send(200, [{"id": "w1", "role": "member"}])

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


class Api(unittest.TestCase):
    def setUp(self):
        orbit = run(self, ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit))
        self.url = run(self, server(orbit, 0))

    def get(self, path, cookie=None):
        request = urllib.request.Request(self.url + path, headers={"Cookie": cookie} if cookie else {})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            with error:
                return error.code, json.load(error)

    def test_health_needs_no_sign_in(self):
        self.assertEqual(self.get("/ai/health"), (200, {"ok": True}))

    def test_signed_out_call_is_refused(self):
        self.assertEqual(self.get("/ai/workspaces/w1/me")[0], 401)
        self.assertEqual(self.get("/ai/workspaces/w1/me", "session=forged")[0], 401)

    def test_member_of_another_workspace_is_refused(self):
        self.assertEqual(self.get("/ai/workspaces/w2/me", "session=maya")[0], 403)

    def test_member_is_known(self):
        status, body = self.get("/ai/workspaces/w1/me", "session=maya")
        self.assertEqual((status, body["user_id"], body["role"]), (200, "u1", "member"))


if __name__ == "__main__":
    unittest.main()


class Compression(unittest.TestCase):
    def sent(self, accept):
        import gzip
        import io
        from circleai import api

        class Stub:
            headers = {"Accept-Encoding": accept}
            wfile = io.BytesIO()
            sent = {}
            send_response = lambda self, status: None
            send_header = lambda self, name, value: self.sent.__setitem__(name, value)
            end_headers = lambda self: None
        stub = Stub()
        api.Handler.send(stub, 200, {"words": "planning " * 500})
        return stub.sent, gzip.decompress(stub.wfile.getvalue()) if "Content-Encoding" in stub.sent else stub.wfile.getvalue()

    def test_a_big_answer_is_compressed_only_for_a_client_that_accepts_it(self):
        sent, body = self.sent("gzip, br")
        self.assertEqual(sent["Content-Encoding"], "gzip")
        self.assertIn(b"planning", body)
        sent, body = self.sent("")
        self.assertNotIn("Content-Encoding", sent)
