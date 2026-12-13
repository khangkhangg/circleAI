"""HTTP API of the service. Sign-in belongs to the base app, so its session cookie is checked there."""

import json
import os
import re
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from .db import connect


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/ai/health":
            return self.send(200, {"ok": True})
        route = re.fullmatch(r"/ai/workspaces/([\w-]+)/me", self.path)
        if not route:
            return self.send(404, {"error": "Not found"})
        try:
            user = self.orbit("/api/v1/auth/me")
            workspaces = self.orbit("/api/v1/workspaces")
        except urllib.error.HTTPError as error:
            error.close()
            return self.send(401 if error.code == 401 else 502, {"error": "Sign in first"})
        except OSError:
            return self.send(502, {"error": "The base app cannot be reached"})
        workspace = next((w for w in workspaces if w["id"] == route[1]), None)
        if not workspace:
            return self.send(403, {"error": "Not a member of this workspace"})
        self.send(200, {"user_id": user["id"], "workspace_id": workspace["id"], "role": workspace["role"]})

    def orbit(self, path):
        headers = {"Cookie": self.headers.get("Cookie", "")}
        with urllib.request.urlopen(urllib.request.Request(self.server.orbit_url + path, headers=headers), timeout=10) as r:
            return json.load(r)

    def send(self, status, body):
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def server(orbit_url, port):
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    httpd.orbit_url = orbit_url
    return httpd


if __name__ == "__main__":
    connect(os.environ.get("CIRCLEAI_DB", "circleai.sqlite")).close()
    server(os.environ.get("CIRCLEAI_ORBIT_URL", "http://127.0.0.1:8080"), int(os.environ.get("CIRCLEAI_PORT", "8787"))).serve_forever()
