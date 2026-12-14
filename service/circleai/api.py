"""HTTP API of the service. Sign-in belongs to the base app, so its session cookie is checked there."""
import functools
import json
import mimetypes
import os
import re
import threading
import time
import traceback
import urllib.error
import urllib.parse
import urllib.request
import uuid
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from . import activity, home, inbox, notes, objectives, portfolio, privacy, projects
from .db import connect
from .extract import sample_extractor
from .models import FakeTranscriber
from .notes import Refused
from .readers import Item, Reader, can_read
from .transcript import load
from .work import ai_tasks, features, mark, unmark

SAMPLE = Path(__file__).parent.parent / "sample" / "meeting.json"


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.handle_route("GET")

    def do_POST(self):
        self.handle_route("POST")

    def do_PUT(self):
        self.handle_route("PUT")

    def do_PATCH(self):
        self.handle_route("PATCH")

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
            result = self.route(method, route[1], route[2])
            if isinstance(result, tuple) and isinstance(result[1], bytes):
                self.send_file(*result)
            elif isinstance(result, tuple):
                self.send_audio(*result)
            else:
                self.send(200, result)
        except Refused as error:
            self.send(error.status, {"error": error.message})
        except urllib.error.HTTPError as error:
            error.close()
            status = error.code if error.code in (401, 403, 404) else 502
            self.send(status, {"error": {401: "Sign in first", 403: "No access", 404: "Not found"}.get(status, "The base app failed")})
        except OSError:
            self.send(502, {"error": "The base app cannot be reached"})
        except Exception:
            traceback.print_exc()
            self.send(500, {"error": "CircleAI could not finish that. Try again."})

    def route(self, method, workspace_id, path):
        # a piece of audio reuses the sign-in of the last minute: asking again left a minute between pieces on a slow server
        key = (self.headers.get("Cookie"), workspace_id)
        piece = method == "PUT" and re.fullmatch(r"recordings/[\w-]+/chunks/\d+", path)
        known = self.server.signed_in.get(key) if piece else None
        if known and time.monotonic() - known[0] < 60:
            _, user, workspace = known
        else:
            # both are needed and the base app can be slow, so they are asked together
            with ThreadPoolExecutor(1) as beside:
                listed = beside.submit(self.orbit, "/api/v1/workspaces")
                user = self.orbit("/api/v1/auth/me")
                workspace = next((w for w in listed.result() if w["id"] == workspace_id), None)
            if not workspace:
                raise Refused(403, "Not a member of this workspace")
            self.server.signed_in[key] = (time.monotonic(), user, workspace)
        reader = Reader(user["id"], workspace_id, workspace["role"])
        base = f"/api/v1/workspaces/{workspace_id}"
        self.base = base
        if method == "GET" and path == "me":
            return {"user_id": reader.user_id, "workspace_id": workspace_id, "role": reader.role}
        if method == "GET" and (match := re.fullmatch(r"projects/([\w-]+)/features", path)):
            self.orbit(f"{base}/projects/{match[1]}/statuses")  # refuses a project the reader cannot open
            seen = can_read(reader, Item(workspace_id, "task"))
            return {"features": features(self.db(), workspace_id, match[1]) if seen else [], "ai": ai_tasks(self.db(), workspace_id, match[1]) if seen else [],
                    "private": activity.private_tasks(self.db(), reader, match[1], self.project_open) if seen else {}}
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
        if method == "GET" and path == "presets":
            return {"presets": projects.PRESETS}
        if method == "POST" and path == "projects":
            return projects.create(self.db(), reader, self.json_body(), self.orbit)
        if method == "GET" and path == "privacy":
            return privacy.summary(self.db(), reader)
        if method == "GET" and path == "audit":
            return {"rows": privacy.audit_log(self.db(), reader, self.query.get("person"), self.query.get("from"), self.query.get("to"))}
        if method == "POST" and path == "export":
            self.json_body()  # only this app can send JSON here
            data = privacy.export(self.db(), self.server.files, reader, functools.cache(self.project_open))
            return "export.zip", data
        if method == "GET" and (match := re.fullmatch(r"projects/([\w-]+)/activity", path)):
            return activity.feed(self.db(), reader, match[1], self.project_open)
        if re.match(r"(objectives|key-results|check-ins|periods|portfolio|insights)(/|$)|projects/[\w-]+/(rank-move|value|serves)$", path):
            return self.planning_route(method, path, reader, user)
        if match := re.fullmatch(r"projects/([\w-]+)/(home|scope|scope/([\w-]+)/move|milestones/([\w-]+)/date)", path):
            return self.home_route(method, match, base, reader, user)
        if path == "inbox" or path.startswith("proposals/") or (path.startswith("tasks/") and path.endswith("/proof")):
            return self.inbox_route(method, path, reader, user)
        return self.note_route(method, path, reader, user)

    def home_route(self, method, match, base, reader, user):
        project_id, what, line_id, milestone_id = match[1], match[2], match[3], match[4]
        if not self.project_open(project_id):
            raise Refused(404, "Not found")
        db, name = self.db(), user.get("name") or user.get("display_name") or "Someone"
        if method == "GET" and what == "home":
            return home.view(db, reader, project_id)
        if method == "POST" and what == "scope":
            home.add(db, reader, project_id, self.json_body(), name)
        elif method == "POST" and line_id:
            home.move(db, reader, project_id, line_id, self.json_body(), name)
        elif method == "PUT" and milestone_id:
            home.set_date(db, reader, base, project_id, milestone_id, self.json_body(), self.orbit, name)
        else:
            raise Refused(404, "Not found")
        return {"ok": True}

    def planning_route(self, method, path, reader, user):
        if reader.role == "guest":
            raise Refused(403, "You cannot see this page.")
        db, name = self.db(), user.get("name") or user.get("display_name") or "Someone"
        base = functools.partial(objectives.Base, db, reader, self.orbit, self.base)
        # a JSON body on every POST and PATCH, which a form on another site cannot send
        body = self.json_body() if method in ("POST", "PATCH") else {}
        parts = path.split("/")
        match (method, parts):
            case ("GET", ["objectives"]):
                return objectives.view(base(), self.query.get("period"))
            case ("POST", ["objectives"]):
                return objectives.add(db, reader, body)
            case ("PATCH", ["objectives", found]):
                objectives.change(base(), found, body)
            case ("DELETE", ["objectives", found]):
                objectives.remove(db, reader, found)
            case ("POST", ["objectives", found, "key-results"]):
                return objectives.add_key_result(base(), found, body)
            case ("POST", ["objectives", found, "preset"]):
                objectives.preset(base(), found, body.get("preset"))
            case ("PATCH", ["key-results", found]):
                objectives.change_key_result(base(), found, body)
            case ("DELETE", ["key-results", found]):
                objectives.remove_key_result(db, reader, found)
            case ("POST", ["key-results", found, "check-ins"]):
                return objectives.check_in(db, reader, found, body, name)
            case ("DELETE", ["check-ins", found]):
                objectives.undo_check_in(db, reader, found)
            case ("POST", ["periods", period, "close"]):
                objectives.close(base(), period, body, name)
            case ("POST", ["periods", period, "reopen"]):
                objectives.reopen(db, reader, period)
            case ("GET", ["portfolio"]):
                return portfolio.portfolio(base(), self.query.get("period"))
            case ("GET", ["insights"]):
                return portfolio.insights(base(), self.query.get("period"))
            case ("POST", ["insights", "hide"]):
                portfolio.hide(db, reader, body)
            case ("POST", ["projects", found, "rank-move"]):
                portfolio.rank_move(base(), found, body.get("direction"))
            case ("PATCH", ["projects", found, "value"]):
                portfolio.set_value(base(), found, body, name)
            case ("PATCH", ["projects", found, "serves"]):
                portfolio.set_serves(base(), found, body)
            case _:
                raise Refused(404, "Not found")
        return {"ok": True}

    def inbox_route(self, method, path, reader, user):
        db, is_open = self.db(), functools.cache(self.project_open)
        if method == "GET" and path == "inbox":
            return inbox.listing(db, reader, is_open, self.orbit, self.query.get("tab") == "applied")
        if method == "GET" and (match := re.fullmatch(r"tasks/([\w-]+)/proof", path)):
            return inbox.of_task(db, reader, match[1], is_open, self.orbit)
        match = re.fullmatch(r"proposals/([\w-]+)(?:/(accept|decline|restore|undo|comments))?", path)
        if match and method == "GET" and not match[2]:
            return inbox.one(db, reader, match[1], is_open)
        if not match or method != "POST" or not match[2]:
            raise Refused(404, "Not found")
        body = self.json_body()
        if match[2] == "accept":
            inbox.accept(db, reader, match[1], body, is_open, self.orbit)
        elif match[2] == "comments":
            author = user.get("name") or user.get("display_name") or "Someone"
            return inbox.comment(db, reader, match[1], author, body.get("body"), is_open)
        elif match[2] == "decline":
            inbox.decline(db, reader, match[1], body.get("reason"), is_open)
        elif match[2] == "restore":
            inbox.restore(db, reader, match[1], is_open)
        else:
            inbox.undo(db, reader, match[1], is_open, self.orbit)
        return {"ok": True}

    def note_route(self, method, path, reader, user):
        db, files, is_open = self.db(), self.server.files, functools.cache(self.project_open)
        if path == "notes" and method == "POST":
            return notes.create(db, reader, self.json_body(), is_open, user.get("name") or user.get("display_name") or "Someone")
        if path == "recordings" and method == "GET":
            return {"unfinished": notes.unfinished(db, reader), "notices": notes.notices(db, reader)}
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
        if match := re.fullmatch(r"notes/([\w-]+)(?:/(retry|names|me|kind|audio|lines/(\d+)))?", path):
            note = notes.readable(db, reader, match[1], is_open)
            action = match[2]
            if method == "GET" and not action:
                return {**notes.view(db, reader, note), "items": inbox.of_note(db, reader, note["id"], is_open)}
            if method == "GET" and action == "audio":
                return notes.audio(db, files, note["id"])
            if method == "POST" and action == "retry":
                notes.retry(db, note["id"])
                self.start_job(note["id"])
            elif method == "POST" and action == "names":
                notes.confirm_names(db, reader, note, self.json_body().get("names"))
                inbox.activate(db, reader, note["id"], self.orbit, is_open)
            elif method == "POST" and action == "me":
                label = self.json_body().get("label")
                notes.this_is_me(db, reader, note, label, user.get("name") or user.get("display_name") or "Me")
                inbox.activate(db, reader, note["id"], self.orbit, is_open, label)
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
                notes.process(db, server.files, note_id, server.transcriber, server.extractor)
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

    def orbit(self, path, method="GET", body=None):
        headers = {"Cookie": self.headers.get("Cookie", "")}
        if method != "GET" and self.headers.get("Origin"):
            headers["Origin"] = self.headers["Origin"]  # Orbit refuses a cookie write without it
        if body is not None:
            headers["Content-Type"] = "application/json"
        request = urllib.request.Request(self.server.orbit_url + path, method=method, headers=headers,
                                         data=None if body is None else json.dumps(body).encode())
        # a project's statuses do not change while 1 request runs
        kept = method == "GET" and path.endswith("/statuses")
        self.seen = getattr(self, "seen", {})
        if kept and path in self.seen:
            return self.seen[path]
        for wait in (0.5, 1, 2, 4, None):
            try:
                with urllib.request.urlopen(request, timeout=60) as r:
                    text = r.read()
                break
            except urllib.error.HTTPError as error:
                # the base app also answers 401 when its database is busy, and then nothing was written
                # 503 is its "could not check", repeated for reads only, as a write may be half done
                if not (error.code == 401 or error.code == 503 and method == "GET") or wait is None:
                    raise
                error.close()
                time.sleep(wait)
        found = json.loads(text) if text else None
        if kept:
            self.seen[path] = found
        return found

    def send_file(self, name, data):
        self.send_response(200)
        self.send_header("Content-Type", "application/zip")
        self.send_header("Content-Disposition", f'attachment; filename="{name}"')
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def send_audio(self, name, parts):
        sizes = [part.stat().st_size for part in parts]
        total = sum(sizes)
        start, end = 0, total - 1
        asked = re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers.get("Range", ""))
        if asked and (asked[1] or asked[2]):
            if asked[1]:
                start, end = int(asked[1]), min(int(asked[2] or end), end)
            else:
                start = max(total - int(asked[2]), 0)
        if start > end:
            return self.send(416, {"error": "No such part of the recording"})
        # the file name is the uploader's, so only sound and video types are passed on
        kind = mimetypes.guess_type(name)[0] or ""
        self.send_response(206 if asked else 200)
        self.send_header("Content-Type", kind if kind.startswith(("audio/", "video/")) else "application/octet-stream")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "private, no-store")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        if asked:
            self.send_header("Content-Range", f"bytes {start}-{end}/{total}")
        self.end_headers()
        offset = 0
        for part, size in zip(parts, sizes):
            first, last = max(start - offset, 0), min(end - offset + 1, size)
            if first < last:
                with part.open("rb") as source:
                    source.seek(first)
                    self.wfile.write(source.read(last - first))
            offset += size

    def send(self, status, body):
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def server(orbit_url, port, db_path=None, files=None, transcriber=None, inline=False, extractor=None):
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    httpd.orbit_url = orbit_url
    httpd.signed_in = {}
    if db_path is None:  # tests: a shared in-memory database that lives as long as the server
        db_path = f"file:circleai-{uuid.uuid4()}?mode=memory&cache=shared"
        httpd.memory = connect(db_path)
    httpd.db_path = db_path
    httpd.files = files or f"{db_path}.files"
    # no speech model is installed: every recording gets the sample transcript
    httpd.transcriber = transcriber or FakeTranscriber(load(json.loads(SAMPLE.read_text(encoding="utf-8"))["segments"]))
    # no language model is installed either
    httpd.extractor = extractor or sample_extractor(load(json.loads(SAMPLE.read_text(encoding="utf-8"))["segments"]),
                                                    SAMPLE.with_name("proposals.json").read_text(encoding="utf-8"))
    httpd.inline = inline
    startup = connect(db_path)
    startup.execute("UPDATE jobs SET state = 'failed', error = 'The server restarted' WHERE state IN ('queued', 'running')")
    inbox.backfill(startup, httpd.extractor)
    # kept open: closing the last connection checkpoints the database and blocks every writer
    httpd.startup = startup
    return httpd


if __name__ == "__main__":
    server(os.environ.get("CIRCLEAI_ORBIT_URL", "http://127.0.0.1:8080"), int(os.environ.get("CIRCLEAI_PORT", "8787")),
           os.environ.get("CIRCLEAI_DB", "circleai.sqlite"), files=os.environ.get("CIRCLEAI_FILES")).serve_forever()
