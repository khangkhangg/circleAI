"""HTTP API of the service. Sign-in belongs to the base app, so its session cookie is checked there."""
import functools
import json
import os
import re
import threading
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from . import notes
from .db import connect
from .models import FakeTranscriber
from .notes import Refused
from .readers import Item, Reader, can_read
from .transcript import load
from .work import features, mark, unmark

SAMPLE = Path(__file__).parent.parent / "sample" / "meeting.json"


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.handle_route("GET")

    def do_POST(self):
        self.handle_route("POST")

    def do_PUT(self):
        self.handle_route("PUT")

    def do_DELETE(self):
        self.handle_route("DELETE")

    def handle_route(self, method):
        if method == "GET" and self.path == "/ai/health":
            return self.send(200, {"ok": True})
        url = urllib.parse.urlsplit(self.path)
        self.query = dict(urllib.parse.parse_qsl(url.query))
        route = re.fullmatch(r"/ai/workspaces/([\w-]+)/(.+)", url.path)
        try:
            if not route:
                raise Refused(404, "Not found")
            self.send(200, self.route(method, route[1], route[2]))
        except Refused as error:
            self.send(error.status, {"error": error.message})
        except urllib.error.HTTPError as error:
            error.close()
            status = error.code if error.code in (401, 403, 404) else 502
            self.send(status, {"error": {401: "Sign in first", 403: "No access", 404: "Not found"}.get(status, "The base app failed")})
        except OSError:
            self.send(502, {"error": "The base app cannot be reached"})

    def route(self, method, workspace_id, path):
        user = self.orbit("/api/v1/auth/me")
        workspace = next((w for w in self.orbit("/api/v1/workspaces") if w["id"] == workspace_id), None)
        if not workspace:
            raise Refused(403, "Not a member of this workspace")
        reader = Reader(user["id"], workspace_id, workspace["role"])
        base = f"/api/v1/workspaces/{workspace_id}"
        self.base = base
        if method == "GET" and path == "me":
            return {"user_id": reader.user_id, "workspace_id": workspace_id, "role": reader.role}
        if method == "GET" and (match := re.fullmatch(r"projects/([\w-]+)/features", path)):
            self.orbit(f"{base}/projects/{match[1]}/statuses")  # refuses a project the reader cannot open
            seen = can_read(reader, Item(workspace_id, "task"))
            return {"features": features(self.db(), workspace_id, match[1]) if seen else []}
        if method in ("PUT", "DELETE") and (match := re.fullmatch(r"tasks/([\w-]+)/feature", path)):
            if reader.role == "guest":
                raise Refused(403, "Guests cannot change features")
            task = self.orbit(f"{base}/tasks/{match[1]}")
            if method == "DELETE":
                unmark(self.db(), workspace_id, task["id"], reader.user_id)
            elif task.get("parent_task_id"):
                raise Refused(400, "A sub-task cannot be a feature")
            else:
                mark(self.db(), workspace_id, task["id"], task["project_id"], reader.user_id)
            return {"ok": True}
        return self.note_route(method, path, reader, user)

    def note_route(self, method, path, reader, user):
        db, files, is_open = self.db(), self.server.files, functools.cache(self.project_open)
        if path == "notes" and method == "POST":
            return notes.create(db, reader, self.json_body(), is_open)
        if path == "notes" and method == "GET":
            return {"notes": notes.listing(db, reader, self.query.get("project"), is_open)}
        if path == "search" and method == "GET":
            words = self.query.get("q", "").strip()
            return {"lines": notes.search(db, reader, words, is_open) if words else []}
        if match := re.fullmatch(r"recordings/([\w-]+)(?:/(done|chunks/(\d+)))?", path):
            record = notes.recording(db, reader, match[1])
            if method == "GET" and not match[2]:
                return {"chunks": notes.chunk_numbers(db, record["id"])}
            if method == "PUT" and match[3]:
                notes.add_chunk(db, files, record, int(match[3]), self.body(notes.MAX_CHUNK))
                return {"ok": True}
            if method == "POST" and match[2] == "done":
                chunks = self.json_body().get("chunks")
                if notes.queue(db, record, chunks if isinstance(chunks, int) and 0 < chunks < 100_000 else 0):
                    self.start_job(record["note_id"])
                return {"note_id": record["note_id"]}
        if match := re.fullmatch(r"notes/([\w-]+)(?:/(retry|names|me|kind|lines/(\d+)))?", path):
            note = notes.readable(db, reader, match[1], is_open)
            action = match[2]
            if method == "GET" and not action:
                return notes.view(db, reader, note)
            if method == "POST" and action == "retry":
                notes.retry(db, note["id"])
                self.start_job(note["id"])
            elif method == "POST" and action == "names":
                notes.confirm_names(db, reader, note, self.json_body().get("names"))
            elif method == "POST" and action == "me":
                notes.this_is_me(db, reader, note, self.json_body().get("label"), user.get("name") or user.get("display_name") or "Me")
            elif method == "POST" and action == "kind":
                body = self.json_body()
                notes.set_kind(db, reader, note, body.get("type"), body.get("second_person"))
            elif method == "PUT" and match[3]:
                notes.move_line(db, reader, note, int(match[3]), self.json_body().get("speaker"))
            else:
                raise Refused(404, "Not found")
            return {"ok": True}
        raise Refused(404, "Not found")

    def body(self, limit):
        length = int(self.headers.get("Content-Length") or 0)
        if not 0 < length <= limit:
            raise Refused(413 if length else 400, "The request is empty or too large")
        return self.rfile.read(length)

    def json_body(self):
        # a form on another site cannot send this type without a preflight
        if self.headers.get("Content-Type", "").split(";")[0] != "application/json":
            raise Refused(400, "Send JSON")
        try:
            body = json.loads(self.body(64 * 1024))
        except ValueError:
            raise Refused(400, "Send JSON") from None
        if not isinstance(body, dict):
            raise Refused(400, "Send JSON")
        return body

    def project_open(self, project_id):
        if not re.fullmatch(r"[\w-]+", str(project_id)):
            return False
        try:
            self.orbit(f"{self.base}/projects/{project_id}/statuses")
        except urllib.error.HTTPError as error:
            error.close()
            if error.code in (403, 404):
                return False
            raise
        return True

    def start_job(self, note_id):
        server = self.server

        def job():
            db = connect(server.db_path)
            try:
                notes.process(db, server.files, note_id, server.transcriber)
            finally:
                db.close()

        if server.inline:
            job()
        else:
            threading.Thread(target=job, daemon=True).start()

    def db(self):
        # one connection per request thread
        self.connection_db = getattr(self, "connection_db", None) or connect(self.server.db_path)
        return self.connection_db

    def finish(self):
        super().finish()
        if getattr(self, "connection_db", None):
            self.connection_db.close()

    def orbit(self, path):
        headers = {"Cookie": self.headers.get("Cookie", "")}
        with urllib.request.urlopen(urllib.request.Request(self.server.orbit_url + path, headers=headers), timeout=60) as r:
            return json.load(r)

    def send(self, status, body):
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def server(orbit_url, port, db_path=None, files=None, transcriber=None, inline=False):
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    httpd.orbit_url = orbit_url
    if db_path is None:  # tests: a shared in-memory database that lives as long as the server
        db_path = f"file:circleai-{id(httpd)}?mode=memory&cache=shared"
        httpd.memory = connect(db_path)
    httpd.db_path = db_path
    httpd.files = files or f"{db_path}.files"
    # no speech model is installed: every recording gets the sample transcript
    httpd.transcriber = transcriber or FakeTranscriber(load(json.loads(SAMPLE.read_text(encoding="utf-8"))["segments"]))
    httpd.inline = inline
    startup = connect(db_path)
    startup.execute("UPDATE jobs SET state = 'failed', error = 'The server restarted' WHERE state IN ('queued', 'running')")
    startup.close()
    return httpd


if __name__ == "__main__":
    server(os.environ.get("CIRCLEAI_ORBIT_URL", "http://127.0.0.1:8080"), int(os.environ.get("CIRCLEAI_PORT", "8787")),
           os.environ.get("CIRCLEAI_DB", "circleai.sqlite"), files=os.environ.get("CIRCLEAI_FILES")).serve_forever()
