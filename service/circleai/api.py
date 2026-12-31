"""HTTP API of the service. Sign-in belongs to the base app, so its session cookie is checked there."""
import functools
import gzip
import io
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
from datetime import date
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from .dates import local_date, today as local_today
from . import backup, calendar_feed, quality, releases, activity, ask, comments, context, decisions, home, inbox, intake, mail, memory, notes, objectives, portfolio, privacy, projects, providers, requirements, retention, saved_views, settings, shares, switches, teams, templates, voice, workload
from .db import connect
from . import csv_import
from .extract import sample_extractor
from .models import FakeTranscriber
from .notes import Refused
from .readers import Item, Reader, can_read
from .transcript import load
from .work import ai_tasks, features, mark, unmark

SAMPLE = Path(__file__).parent.parent / "sample" / "meeting.json"


REV_COPY_SECONDS = 120
BASE_COPY_SECONDS = 3  # a planning page may reuse what the base app said to the same person a moment ago
ORBIT_TIMEOUT = int(os.environ.get("CIRCLEAI_ORBIT_TIMEOUT", "20"))  # seconds a call to the base app may take, so a slow base app answers 504 and is never waited on for a minute
ORBIT_WRITE_TIMEOUT = 25  # a write may wait the base app's 5 s database lock plus its retries


def orbit_timeout(method):
    return ORBIT_TIMEOUT if method == "GET" else ORBIT_WRITE_TIMEOUT


def server_timing():
    """One metric per kind of base read this request made, as `kind;dur=ms;desc="N calls"`, and the total."""
    spent = {}
    for base in objectives.MADE.__dict__.pop("bases", []):
        for kind, (count, seconds) in base.spent.items():
            old = spent.get(kind, (0, 0.0))
            spent[kind] = (old[0] + count, old[1] + seconds)
    if not spent:
        return ""
    metrics = [f'{k};dur={s * 1000:.1f};desc="{c} calls"' for k, (c, s) in spent.items()]
    return ", ".join(metrics + [f'total;dur={sum(s for _, s in spent.values()) * 1000:.1f};desc="{sum(c for c, _ in spent.values())} calls"'])


class Handler(BaseHTTPRequestHandler):
    timeout = 60  # seconds: a client that stops sending or reading is dropped
    def log_message(self, format, *args):
        # a guest link is a key, so it stays out of every log line, whatever the method
        hide = lambda text: re.sub(r"(guest/|public/intake/|calendar/)[^\s\"'?#]+", r"\1-", text)
        self.requestline = hide(getattr(self, "requestline", ""))  # newer Pythons log it directly
        super().log_message("%s", hide(format % args))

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
        try:
            self.handle_route_once(method)
        finally:
            if method != "GET":
                portfolio._ROWS.clear()  # any write drops the copied project rows

    def handle_route_once(self, method):
        objectives.MADE.bases = []
        if method == "GET" and self.path == "/ai/health":
            return self.send(200, {"ok": True})
        url = urllib.parse.urlsplit(self.path)
        if method == "GET" and re.fullmatch(r"/ai/calendar/[\w-]+\.ics", url.path):
            return self.calendar_feed()
        if url.path.startswith("/ai/guest/"):
            return self.guest_route(method, url.path.removeprefix("/ai/guest/"))
        if url.path.startswith("/ai/public/intake/"):
            return self.public_intake(method, url.path.removeprefix("/ai/public/intake/"))
        self.query = dict(urllib.parse.parse_qsl(url.query))
        route = re.fullmatch(r"/ai/workspaces/([\w-]+)/(.+)", url.path)
        if (admin := re.fullmatch(r"/ai/(admin/backups(?:/drill(?:/[\w-]+)?)?)", url.path)) and self.query.get("workspace"):
            route = (None, self.query["workspace"], admin[1])  # the caller names the workspace whose role counts
        try:
            if not route:
                raise Refused(404, "Not found")
            result = self.route(method, route[1], route[2])
            if isinstance(result, tuple) and isinstance(result[1], bytes):
                self.send_file(*result)
            elif isinstance(result, tuple):
                self.send_audio(*result)
            else:
                self.send(202 if isinstance(result, backup.Accepted) else 200, result)
        except Refused as error:
            self.send(error.status, {"error": error.message})
        except urllib.error.HTTPError as error:
            error.close()
            status = error.code if error.code in (401, 403, 404, 429) else 502
            words = {401: "Sign in first", 403: "No access", 404: "Not found", 429: "Too many requests. Try again in a moment."}
            after = status == 429 and error.headers and error.headers.get("Retry-After")
            self.send(status, {"error": words.get(status, "The base app failed")}, {"Retry-After": after} if after else {})
        except OSError as error:
            slow = isinstance(error, TimeoutError) or isinstance(getattr(error, "reason", None), TimeoutError)
            self.send(504 if slow else 502, {"error": "The base app took too long to answer. Try again." if slow else "The base app cannot be reached"})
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
        if path in ("admin/backups", "admin/backups/drill") or path.startswith("admin/backups/drill/"):
            return self.backups_route(method, path, reader)
        if method == "GET" and path == "me":
            if calendar_feed.stale(self.db(), reader):
                self.later(lambda other: calendar_feed.refresh(other, self.copy_of_base(other, reader), reader))
            return {"user_id": reader.user_id, "workspace_id": workspace_id, "role": reader.role}
        if path == "calendar/token":
            return self.calendar_route(method, reader)
        if method == "GET" and (match := re.fullmatch(r"projects/([\w-]+)/features", path)):
            if match[1] == "new":  # the New project page asks before any project exists
                return {"features": [], "ai": [], "private": {}}
            self.orbit(f"{base}/projects/{match[1]}/statuses")  # refuses a project the reader cannot open
            seen = can_read(reader, Item(workspace_id, "task"))
            marked = features(self.db(), workspace_id, match[1]) if seen else []
            return {"features": marked, "counts": self.feature_counts(reader, match[1], marked), "ai": ai_tasks(self.db(), workspace_id, match[1]) if seen else [],
                    "private": activity.private_tasks(self.db(), reader, match[1], self.project_open) if seen else {},
                    **({"ai_off": True} if seen and context.ai_off(self.db(), workspace_id, match[1]) else {})}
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
        if match := re.fullmatch(r"(features|tasks)/([\w-]+)/(requirements|requirement|declined)", path):
            return self.requirement_route(method, match, base, reader, user)
        if method == "GET" and path == "presets":
            return {"presets": projects.PRESETS}
        if method == "POST" and path == "projects":
            return projects.create(self.db(), reader, self.json_body(), self.orbit)
        if method == "DELETE" and (match := re.fullmatch(r"projects/([\w-]+)/preset", path)):
            if not self.project_open(match[1]):
                raise Refused(404, "Not found")
            return projects.undo_preset(self.db(), reader, self.orbit, match[1])
        if match := re.fullmatch(r"templates(?:/([\w-]+))?", path):
            return self.template_route(method, match[1], reader, user)
        if path == "features" or re.fullmatch(r"(projects/[\w-]+/)?(decisions|context)(/.*)?", path):
            return self.circle_route(method, path, base, reader, user)
        if match := re.fullmatch(r"(?:projects/([\w-]+)/)?shares(?:/([\w-]+))?", path):
            return self.share_route(method, match[1], match[2], base, reader, user)
        if method == "POST" and (match := re.fullmatch(r"projects/([\w-]+)/access-request", path)):
            self.json_body()  # only this app can send JSON here
            name = user.get("name") or user.get("display_name") or "Someone"
            return privacy.ask_access(self.db(), reader, match[1], name, self.orbit, self.later)
        if match := re.fullmatch(r"projects/([\w-]+)/(memory|search|asks)|asks/([\w-]+)(?:/(retry|sources|doc|stop|deeper|send|accept|decline|put))?", path):
            return self.memory_route(method, match, reader)
        if path.startswith("settings/"):
            return self.settings_route(method, path[len("settings/"):], reader, user)
        if method == "GET" and path == "privacy":
            return privacy.summary(self.db(), reader)
        if method == "GET" and path == "audit":
            return {"rows": privacy.audit_log(self.db(), reader, functools.cache(self.project_open),
                                              self.query.get("person"), self.query.get("from"), self.query.get("to"))}
        if method == "POST" and path == "export":
            self.json_body()  # only this app can send JSON here
            data = privacy.export(self.db(), self.server.files, reader, functools.cache(self.project_open))
            return "export.zip", data
        if method == "GET" and (match := re.fullmatch(r"projects/([\w-]+)/activity", path)):
            return activity.feed(self.db(), reader, match[1], self.project_open, self.orbit)
        if path == "workload" or path.startswith("workload/") or re.fullmatch(r"tasks/[\w-]+/estimate", path):
            return self.workload_route(method, path, reader, user)
        if match := re.fullmatch(r"projects/([\w-]+)/import/(preview|run|[\w-]+)", path):
            return self.import_route(method, match, reader)
        if re.match(r"(comments|objectives|key-results|check-ins|moves|teams|periods|portfolio|insights|my-year|channel-projects)(/|$)|projects/[\w-]+/(rank-move|value|serves|archive|complete|team)$", path):
            return self.planning_route(method, path, reader, user)
        if match := re.fullmatch(r"projects/([\w-]+)/releases(?:/([\w-]+)(/scope)?)?", path):
            return self.releases_route(method, match, reader, user)
        if match := re.fullmatch(r"projects/([\w-]+)/(quality|release)(?:/(sign|signers|check|record|build|nudge))?", path):
            return self.quality_route(method, match, reader, user)
        if match := re.fullmatch(r"projects/([\w-]+)/(home|scope|scope/([\w-]+)(?:/move)?|milestones/([\w-]+)/date)", path):
            return self.home_route(method, match, base, reader, user)
        if re.fullmatch(r"(projects/[\w-]+/)?intake(/[\w-]+)*", path):
            return self.intake_route(method, path, base, reader, user)
        if path == "inbox" or path == "inbox/notices/read" or path.startswith("proposals/") or (path.startswith("tasks/") and path.endswith("/proof")):
            return self.inbox_route(method, path, reader, user)
        return self.note_route(method, path, reader, user)

    def feature_counts(self, reader, project_id, marked):
        if not marked:
            return {}
        try:
            base = objectives.Base(self.db(), reader, self.orbit, self.base, ttl=BASE_COPY_SECONDS)
            return base.feature_counts(project_id, marked)
        except (OSError, Refused):
            return {}  # shortcut: no counts when the base app fails, the page then counts the tasks it has

    def copy_of_base(self, db, reader):
        return objectives.Base(db, reader, self.orbit, self.base, ttl=BASE_COPY_SECONDS)

    def host_origin(self):
        return f"{self.headers.get('X-Forwarded-Proto') or 'http'}://{self.headers.get('Host', '')}"

    def backups_route(self, method, path, reader):
        admins = {u for u in os.environ.get("CIRCLEAI_BACKUP_ADMINS", "").replace(" ", "").split(",") if u}
        if reader.user_id not in admins if admins else (
                reader.role not in ("owner", "admin") or ("/drill" in path and reader.role != "owner")):
            raise Refused(403, "No access")
        folder = os.environ.get("CIRCLEAI_BACKUP_DIR")
        if not folder:
            if method == "GET" and path == "admin/backups":
                return {"backups": None}  # 200 so the browser console stays quiet
            raise Refused(404, "Backups are off")
        if method == "GET" and path == "admin/backups":
            return {"backups": backup.entries(folder)}
        if method == "GET" and path.startswith("admin/backups/drill/"):
            found = backup.drill_status(self.db(), path.rsplit("/", 1)[1])
            if not found:
                raise Refused(404, "Not found")
            return found
        if method == "POST" and path == "admin/backups/drill":
            latest = backup.newest(folder)
            if not latest:
                raise Refused(404, "No verified backup yet")
            if os.environ.get("CIRCLEAI_DRILL_SYNC"):  # tests wait for the answer
                return backup.drill(latest, quiet=True)
            started = backup.start_drill(latest, self.server.db_path)
            if not started:
                raise Refused(409, "A restore drill is already running")
            return backup.Accepted({"id": started, "status": "running"})
        raise Refused(404, "Not found")

    def calendar_route(self, method, reader):
        """The link is made or replaced here and shown once; only its hash is kept."""
        if method == "GET":
            return calendar_feed.status(self.db(), reader)
        self.json_body()  # only this app can send JSON here
        if method == "DELETE":
            return calendar_feed.revoke(self.db(), reader)
        if method != "POST":
            raise Refused(404, "Not found")
        made = calendar_feed.create(self.db(), self.copy_of_base(self.db(), reader), reader)
        return {"url": f"{made['origin'] or self.host_origin()}{made['path']}"}

    def calendar_feed(self):
        """No sign-in: the token in the link is the key, so it stays out of the log."""
        self.requestline = "GET /ai/calendar/- HTTP/1.1"
        token = urllib.parse.urlsplit(self.path).path.removeprefix("/ai/calendar/").removesuffix(".ics")
        try:
            data = calendar_feed.feed(self.db(), token, self.host_origin())
        except Refused as error:
            return self.send(error.status, {"error": error.message})
        self.send_response(200)
        for name, value in (("Content-Type", "text/calendar; charset=utf-8"), ("Cache-Control", "private, no-store"),
                            ("Content-Length", str(len(data)))):
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(data)

    def guest_route(self, method, token):
        """The one path with no sign-in. It reads the service's own copy and never the base app."""
        # a guest link is a key, so it stays out of the log
        self.requestline = f"{method} /ai/guest/- HTTP/1.1"
        try:
            found = re.fullmatch(r"([\w-]+)(/replies|/intake(?:/[\w-]+(?:/files)?)?)?", token)
            if found and found[2] and found[2] != "/replies":
                self.send(200, self.guest_intake(method, found[1], found[2].removeprefix("/intake").lstrip("/")))
                return
            if not found or method != ("POST" if found[2] else "GET"):
                raise Refused(404, "Not found")
            if found[2]:
                shares.link(self.db(), found[1])  # an unknown link is refused before its body is read
                self.send(200, shares.reply(self.db(), found[1], self.json_body(8 * 1024)))
            else:
                self.send(200, shares.public(self.db(), found[1]))
        except Refused as error:
            self.send(error.status, {"error": error.message})

    def public_intake(self, method, path):
        """The public link of an intake form: no sign-in, and the link or the status token is a key, so it stays out of the log."""
        self.requestline = f"{method} /ai/public/intake/- HTTP/1.1"
        # the service answers only the proxy in front of it, which adds the visitor's address at the end
        ip = (self.headers.get("X-Forwarded-For") or self.client_address[0]).split(",")[-1].strip()
        try:
            match method, path.split("/"):
                case "GET", ["ticket", token]:
                    result = intake.status(self.db(), token)
                case "POST", ["ticket", token, "confirm"]:
                    result = intake.confirm(self.db(), token)
                case "POST", ["ticket", token, "note"]:
                    result = intake.note(self.db(), token, self.json_body(8 * 1024))
                case "GET", [slug]:
                    result = intake.public_form(self.db(), slug)
                case "GET", [slug, "challenge"]:
                    result = intake.public_challenge(self.db(), slug)
                case "POST", [slug, "files"]:
                    result = intake.upload_public(self.db(), self.server.files, slug, ip, *self.file_upload())
                case "POST", [slug]:
                    result = intake.public_submit(self.db(), slug, self.json_body(32 * 1024), ip, self.later)
                case _:
                    raise Refused(404, "Not found")
            self.send(200, result)
        except Refused as error:
            self.send(error.status, {"error": error.message})

    def file_upload(self):
        """The raw bytes of a file, and the name the browser sent for it."""
        return urllib.parse.unquote(self.headers.get("X-File-Name") or ""), self.body(intake.MAX_FILE)

    def guest_intake(self, method, token, rest):
        form_id, _, more = rest.partition("/")
        if more == "files" and method == "POST":
            return intake.upload_guest(self.db(), self.server.files, token, form_id, *self.file_upload())
        if more:
            raise Refused(404, "Not found")
        if method == "GET" and not form_id:
            return intake.guest_forms(self.db(), token)
        if method == "GET":
            return intake.guest_form(self.db(), token, form_id)
        if method != "POST":
            raise Refused(404, "Not found")
        return intake.guest_submit(self.db(), token, form_id, self.json_body(16 * 1024))

    def intake_route(self, method, path, base, reader, user):
        db, is_open = self.db(), functools.cache(self.project_open)
        # a JSON body on every write, which a form on another site cannot send
        body = self.json_body() if method in ("POST", "PATCH") and not path.endswith("/files") else {}
        match method, path.split("/"):
            case "GET", ["projects", project_id, "intake"]:
                return intake.listing(db, reader, project_id, is_open)
            case "POST", ["projects", project_id, "intake"]:
                return intake.add(db, reader, project_id, body, is_open, self.orbit, base)
            case "GET", ["intake", "tickets"]:
                return intake.listing_tickets(db, reader, is_open)
            case "GET", ["intake", "export"]:
                return "intake-tickets.csv", intake.export_csv(db, reader, is_open).encode()
            case "GET", ["intake", "tickets", found, "files", file_id]:
                name, data = intake.download(db, self.server.files, reader, found, file_id, is_open)
                return name, data, True
            case "POST", ["intake", found, "files"]:
                return intake.upload_member(db, self.server.files, reader, found, is_open, *self.file_upload())
            case "DELETE", ["intake", found]:
                return intake.remove(db, reader, found, is_open, self.server.files)
            case "GET", ["intake", "tickets", found]:
                return intake.one_ticket(db, reader, found, is_open)
            case "POST", ["intake", "tickets", found, "accept"]:
                return intake.accept(db, reader, found, is_open, self.orbit, base, body.get("reply"), user.get("name") or user.get("display_name") or "The team", self.later)
            case "POST", ["intake", "tickets", found, "reject"]:
                intake.reject(db, reader, found, body, is_open, user.get("name") or user.get("display_name") or "The team", self.later)
            case "POST", ["intake", "tickets", found, "duplicate"]:
                intake.duplicate(db, reader, found, body, is_open, self.later)
            case "POST", ["intake", "tickets", found, "release"]:
                return intake.release(db, reader, found, is_open, self.later)
            case "DELETE", ["intake", "tickets", found]:
                return intake.discard(db, reader, found, is_open, self.server.files)
            case "GET", ["intake", found]:
                return intake.one(db, reader, found, is_open)
            case "PATCH", ["intake", found]:
                intake.change(db, reader, found, body, is_open, self.orbit, base)
            case "POST", ["intake", found, "tickets"]:
                name = user.get("name") or user.get("display_name") or "Someone"
                return intake.submit(db, reader, found, body, is_open, self.orbit, base, name, user.get("email"))
            case _:
                raise Refused(404, "Not found")
        return {"ok": True}

    def share_route(self, method, project_id, share_id, base, reader, user):
        db, name = self.db(), user.get("name") or user.get("display_name") or "Someone"
        is_open = functools.cache(self.project_open)
        body = self.json_body() if method == "POST" else {}
        if method == "POST" and project_id and not share_id:
            return shares.create(db, reader, project_id, body, name, is_open, self.orbit, base)
        if method == "GET" and project_id and not share_id:
            return shares.listing(db, reader, project_id, is_open, self.orbit, base)
        if method != "DELETE" or project_id or not share_id:
            raise Refused(404, "Not found")
        shares.revoke(db, reader, share_id)
        return {"ok": True}

    def circle_route(self, method, path, base, reader, user):
        db, name = self.db(), user.get("name") or user.get("display_name") or "Someone"
        is_open = functools.cache(self.project_open)
        # a JSON body on every write, which a form on another site cannot send
        body = self.json_body() if method in ("POST", "PUT", "PATCH") else {}
        if path == "features":
            if method == "PUT":
                return switches.switch(db, reader, body)
            return {"off": switches.off(db, reader.workspace_id)}
        parts = path.split("/")
        project_id = parts[1] if parts[0] == "projects" else None
        kind, *rest = parts[2:] if project_id else parts
        switches.require(db, reader.workspace_id, kind)
        match (method, kind, project_id, rest):
            case ("GET", "decisions", _, []):
                return decisions.listing(db, reader, project_id, is_open, self.orbit, base)
            case ("POST", "decisions", str(), []):
                return decisions.add(db, reader, project_id, body, name, is_open)
            case ("PUT", "decisions", None, [found]):
                return decisions.change(db, reader, found, body, is_open)
            case ("DELETE", "decisions", None, [found]):
                return decisions.remove(db, reader, found, is_open)
            case ("POST", "decisions", None, [found, "tasks"]):
                return decisions.add_task(db, reader, found, body, self.orbit, base, is_open)
            case ("GET", "context", str(), []):
                return context.view(db, reader, project_id, is_open)
            case ("POST", "context", str(), []):
                return context.add(db, reader, project_id, body, name, is_open)
            case ("PATCH", "context", None, [found]):
                context.change(db, reader, found, body, name, is_open)
            case ("DELETE", "context", None, [found]):
                context.remove(db, reader, found, is_open)
            case _:
                raise Refused(404, "Not found")
        return {"ok": True}

    def template_route(self, method, template_id, reader, user):
        db, name = self.db(), user.get("name") or user.get("display_name") or "Someone"
        is_open = functools.cache(self.project_open)
        if method == "GET" and not template_id:
            return templates.listing(db, reader, is_open)
        if method == "POST" and not template_id:
            return templates.add(db, reader, self.json_body(), is_open, name)
        if method == "PATCH" and template_id:
            templates.change(db, reader, template_id, self.json_body(), is_open, name)
        elif method == "DELETE" and template_id:
            templates.remove(db, reader, template_id, is_open)
        else:
            raise Refused(404, "Not found")
        return {"ok": True}

    def home_route(self, method, match, base, reader, user):
        project_id, what, line_id, milestone_id = match[1], match[2], match[3], match[4]
        if not self.project_open(project_id):
            raise Refused(404, "Not found")
        db, name = self.db(), user.get("name") or user.get("display_name") or "Someone"
        if method == "GET" and what == "home":
            return home.view(db, reader, project_id)
        if method == "POST" and what == "scope":
            return {"ok": True, "id": home.add(db, reader, project_id, self.json_body(), name)}
        elif method == "POST" and line_id and what.endswith("/move"):
            home.move(db, reader, project_id, line_id, self.json_body(), name)
        elif method == "PUT" and line_id:
            home.rename(db, reader, project_id, line_id, self.json_body(), name)
        elif method == "DELETE" and line_id:
            home.delete(db, reader, project_id, line_id)
        elif method == "PUT" and milestone_id:
            home.set_date(db, reader, base, project_id, milestone_id, self.json_body(), self.orbit, name)
        else:
            raise Refused(404, "Not found")
        return {"ok": True}

    def quality_route(self, method, match, reader, user):
        project_id, page, action = match.groups()
        if not self.project_open(project_id):
            raise Refused(404, "Not found")
        db = self.db()
        base = objectives.Base(db, reader, self.orbit, self.base, ttl=BASE_COPY_SECONDS)
        if method == "GET" and self.query.get("flag"):
            quality.staff(reader)
            return {"tracking": quality.tracking(base, project_id)}
        if method == "GET" and self.query.get("fresh") == "1":
            objectives.forget(reader)  # the 3 s base copy would hand back the old tasks
            quality.forget(base, project_id)
        if method == "GET" and not action:
            return quality.view(db, base, reader, project_id, None, self.query.get("release")) if page == "quality" else quality.release(db, base, reader, project_id, None, self.query.get("release"))
        if method != "POST" or page != "release":
            raise Refused(404, "Not found")
        body = self.json_body()
        match action:
            case "sign":
                return quality.sign(db, base, reader, project_id, body)
            case "signers":
                return quality.set_signers(db, base, reader, project_id, body)
            case "check":
                return quality.tick(db, reader, project_id, body)
            case "record":
                return quality.record(db, base, reader, project_id, body)
            case "nudge":
                return releases.nudge(db, base, reader, project_id, body)
            case "build":
                return quality.set_build(db, reader, project_id, body)
        raise Refused(404, "Not found")

    def releases_route(self, method, match, reader, user):
        project_id, release_id, scope = match.groups()
        if not self.project_open(project_id):
            raise Refused(404, "Not found")
        db = self.db()
        base = objectives.Base(db, reader, self.orbit, self.base, ttl=BASE_COPY_SECONDS)
        body = self.json_body() if method in ("POST", "PATCH", "PUT") else {}
        if method == "GET" and not release_id:
            return releases.listing(db, base, project_id)
        if method == "POST" and not release_id:
            return releases.create(db, reader, project_id, body)
        if method == "PATCH" and release_id and not scope:
            return releases.patch(db, reader, project_id, release_id, body)
        if method == "PUT" and scope:
            quality.forget(base, project_id)
            return releases.put_scope(db, base, reader, project_id, release_id, body)
        if method == "DELETE" and release_id and not scope:
            return releases.delete(db, reader, project_id, release_id)
        raise Refused(404, "Not found")

    def workload_route(self, method, path, reader, user):
        if reader.role == "guest":
            raise Refused(403, "You cannot see this page.")
        db = self.db()
        rev, touched = self.query.get("rev"), self.query.get("touched") or ""
        touched = touched if re.fullmatch(r"[\w-]{1,64}", touched) else None
        if rev:  # the page saw a task change: drop the copy of that project (all of them when it is not named)
            objectives.forget(reader, touched)
        # shortcut: with the project named, other projects' copies up to 2 min old are used, so a base app edit made elsewhere shows within 2 min
        base = objectives.Base(db, reader, self.orbit, self.base, ttl=REV_COPY_SECONDS if rev and touched else BASE_COPY_SECONDS, milestones=False, keep_members=True)  # the load numbers read tasks only
        body = self.json_body() if method in ("POST", "PUT") else {}  # a JSON body on every write, which a form on another site cannot send
        match (method, path.split("/")):
            case ("GET", ["workload"]):
                return workload.team(db, base, reader, self.query)
            case ("GET", ["workload", "teams"]):
                return workload.team_list(db, reader)
            case ("GET", ["workload", "objectives"]):
                return workload.objectives_matrix(db, base, reader, self.query)
            case ("GET", ["workload", "rebalance"]):
                return workload.rebalance(db, base, reader, self.query)
            case ("POST", ["workload", "rebalance", "apply"]):
                return workload.rebalance_apply(db, base, reader, body)
            case ("POST", ["workload", "rebalance", "undo"]):
                return workload.rebalance_undo(db, base, reader, body)
            case ("GET", ["workload", "member", user_id]):
                return workload.member(db, base, reader, user_id, self.query)
            case ("GET", ["workload", "settings"]):
                return workload.settings(db, base, reader)
            case ("PUT", ["workload", "settings"]):
                return workload.set_unit(db, reader, body)
            case ("PUT", ["workload", "capacity"]):
                return workload.set_capacity(db, base, reader, None, body)
            case ("PUT", ["workload", "capacity", user_id]):
                return workload.set_capacity(db, base, reader, user_id, body)
            case ("PUT", ["tasks", task_id, "estimate"]):
                return workload.set_estimate(base, reader, task_id, body)
            case ("GET", ["workload", "help-requests"]):
                return workload.help_requests(db, reader)
            case ("POST", ["workload", "help-requests"]):
                return workload.ask_help(db, base, reader, body)
            case ("POST", ["workload", "help-requests", request_id, ("accept" | "decline") as verb]):
                return workload.decide(db, base, reader, request_id, verb == "accept")
            case ("GET", ["workload", "notices"]):
                return workload.notices(db, reader, self.query)
            case ("POST", ["workload", "notices", "read-all"]):
                return workload.notices_read_all(db, reader)
            case ("POST", ["workload", "notices", notice_id, "read"]):
                return workload.notice_read(db, reader, notice_id)
        raise Refused(404, "Not found")

    def planning_route(self, method, path, reader, user):
        if reader.role == "guest":
            raise Refused(403, "You cannot see this page.")
        db, name = self.db(), user.get("name") or user.get("display_name") or "Someone"
        base = functools.cache(functools.partial(objectives.Base, db, reader, self.orbit, self.base, ttl=BASE_COPY_SECONDS))  # one Base per request, so its projects, members and work are read once
        # a JSON body on every POST and PATCH, which a form on another site cannot send
        body = self.json_body() if method in ("POST", "PATCH") else {}
        parts = path.split("/")
        match (method, parts):
            case ("GET", ["comments", kind, found]):
                return {"comments": comments.listing(base(), kind, found)}
            case ("POST", ["comments", kind, found]):
                comments.add(base(), kind, found, body.get("body"), name)
            case ("PATCH", ["comments", kind, found, comment_id]):
                comments.change(base(), kind, found, comment_id, body.get("body") or "")
            case ("DELETE", ["comments", kind, found, comment_id]):
                comments.change(base(), kind, found, comment_id)
            case ("POST", ["objectives", found, "move"]):
                objectives.move(db, reader, found, body.get("direction"))
            case ("POST", ["objectives", found, "copy"]):
                return objectives.copy(db, reader, found)
            case ("POST", ["key-results", found, "move"]):
                objectives.move_key_result(db, reader, found, body.get("direction"))
            case ("GET", ["objectives"]):
                found = base()
                result = objectives.view(found, self.query.get("period"), with_tasks=bool(self.query.get("tasks")))
                return {**result, "coverage": portfolio.coverage(found, result)}
            case ("POST", ["objectives"]):
                return objectives.add(db, reader, body, base)
            case ("PATCH", ["objectives", found]):
                objectives.change(base(), found, body)
            case ("POST", ["objectives", found, "restore"]):
                return objectives.restore(db, reader, found)
            case ("DELETE", ["objectives", found]):
                objectives.remove(db, reader, found)
            case ("POST", ["objectives", found, "key-results"]):
                return objectives.add_key_result(base(), found, body)
            case ("POST", ["objectives", found, "preset"]):
                objectives.preset(base(), found, body.get("preset"))
            case ("GET", ["my-year"]):
                return objectives.my_year(base(), self.query.get("year") or str(local_today().year))
            case ("GET", ["key-results", found, "history"]):
                return objectives.history(db, reader, found)
            case ("PATCH", ["key-results", found]):
                objectives.change_key_result(base(), found, body)
            case ("POST", ["key-results", found, "restore"]):
                return objectives.restore_key_result(db, reader, found)
            case ("DELETE", ["key-results", found]):
                objectives.remove_key_result(db, reader, found)
            case ("POST", ["key-results", found, "check-ins"]):
                return objectives.check_in(db, reader, found, body, name)
            case ("DELETE", ["check-ins", found]):
                objectives.undo_check_in(db, reader, found)
            case ("GET", ["teams"]):
                return {"teams": teams.listing(db, reader), "members": [{"id": i, "name": n} for i, n in base().members.items()]}
            case ("POST", ["teams"]):
                return teams.add(db, reader, base().members, body)
            case ("PATCH", ["teams", found]):
                return teams.change(db, reader, base().members, found, body)
            case ("DELETE", ["teams", found]):
                return teams.remove(db, reader, found)
            case ("POST", ["moves"]):
                return objectives.move_link(base(), reader, body)
            case ("POST", ["periods", period, "close"]):
                objectives.close(base(), period, body, name)
            case ("POST", ["periods", period, "reopen"]):
                objectives.reopen(db, reader, period)
            case ("GET", ["portfolio"]):
                return portfolio.portfolio(base(), self.query.get("period"), only=self.query.get("project"), archived=self.query.get("archived") == "1", cursor=self.query.get("cursor"), team=self.query.get("team"), lead=self.query.get("lead"), objective=self.query.get("objective"))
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
            case ("PATCH", ["projects", found, "team"]):
                return portfolio.set_team(base(), found, body)
            case ("GET", ["channel-projects"]):
                return {"channels": portfolio.channel_projects(base())}
            case ("PATCH", ["channel-projects", channel_id]):
                return portfolio.set_channel_project(base(), channel_id, body)
            case ("PATCH", ["projects", found, "archive"]):
                portfolio.set_archived(base(), found, body)
            case ("PATCH", ["projects", found, "complete"]):
                portfolio.set_completed(base(), found, body)
            case _:
                raise Refused(404, "Not found")
        return {"ok": True}

    def requirement_route(self, method, match, base, reader, user):
        if reader.role == "guest":  # D91: a guest gets no proof chips and writes nothing
            raise Refused(403, "You cannot see this page.")
        body = self.json_body() if method != "GET" else {}
        if method == "PUT" and match[3] == "requirement" and not re.fullmatch(r"[\w-]+", str(body.get("feature_id"))):
            raise Refused(400, "Name the feature.")
        db, what = self.db(), match[3]
        task = self.orbit(f"{base}/tasks/{match[2]}")  # refuses a task this person cannot read
        if method == "GET" and what == "requirements":
            found, declined = requirements.links(db, reader.workspace_id, match[2])
            ids = [match[2], *filter(None, self.query.get("tasks", "").split(","))][:500]
            meetings = requirements.meetings(db, reader, task["project_id"], ids, functools.cache(self.project_open))
            return {"links": found, "declined": declined, "meetings": meetings}
        line = str(body.get("line") or "").strip()[:500]
        if not line:
            raise Refused(400, "Name the requirement line.")
        if method == "PUT" and what == "requirement":
            feature = self.orbit(f"{base}/tasks/{body.get('feature_id')}")
            if task.get("parent_task_id") != feature["id"]:
                raise Refused(400, "Only a task of this feature can follow its requirements.")
            requirements.link(db, reader.workspace_id, feature["id"], task["id"], line, reader.user_id)
        elif method == "POST" and what == "declined":
            requirements.decline(db, reader.workspace_id, task["id"], line, reader.user_id)
        else:
            raise Refused(404, "Not found")
        return {"ok": True}

    def memory_route(self, method, match, reader):
        project_id, what, question_id, action = match.groups()
        db, is_open = self.db(), functools.cache(self.project_open)
        # a JSON body on every write, which a form on another site cannot send
        body = self.json_body() if method == "POST" else {}

        def later(work):
            def job():
                other = connect(self.server.db_path)
                try:
                    work(other)
                finally:
                    other.close()
            self.later(job)

        match (method, what or "question", action):
            case ("GET", "memory", _):
                return memory.view(db, reader, project_id, self.orbit, self.base, is_open)
            case ("GET", "search", _):
                return memory.find(db, reader, project_id, self.query.get("q"), self.orbit, self.base, is_open)
            case ("GET", "asks", _):
                return ask.listing(db, reader, project_id, is_open)
            case ("POST", "asks", _):
                return ask.ask(db, reader, project_id, body, self.orbit, self.base, is_open, later)
            case ("GET", "question", None):
                return ask.view(db, reader, question_id, self.orbit, self.base, is_open)
            case ("DELETE", "question", None):
                return ask.remove(db, reader, question_id, is_open)
            case ("GET", "question", "sources"):
                return ask.sources_csv(db, reader, question_id, self.orbit, self.base, is_open)
            case ("POST", "question", "retry"):
                return ask.retry(db, reader, question_id, self.orbit, self.base, is_open, later)
            case ("POST", "question", "stop"):
                return ask.stop(db, reader, question_id, is_open)
            case ("POST", "question", "deeper"):
                return ask.deeper(db, reader, question_id, self.orbit, self.base, is_open, later)
            case ("POST", "question", "send"):
                return ask.send(db, reader, question_id, body, self.orbit, self.base, is_open)
            case ("POST", "question", "accept"):
                return ask.accept(db, reader, question_id, body, self.orbit, self.base, is_open)
            case ("POST", "question", "decline"):
                return ask.decline(db, reader, question_id, body, is_open)
            case ("POST", "question", "put"):
                return ask.put(db, reader, question_id, body, self.orbit, self.base, is_open)
            case ("POST", "question", "doc"):
                return ask.save(db, reader, question_id, body, self.orbit, self.base, is_open)
        raise Refused(404, "Not found")

    def settings_route(self, method, what, reader, user):
        db = self.db()
        # a JSON body on every write, which a form on another site cannot send; a logo needs the room
        body = self.json_body(512 * 1024) if method in ("PUT", "POST") else {}
        match (method, what):
            case ("GET", "ai"):
                return providers.view(db, reader)
            case ("PUT", "ai"):
                return providers.configure(db, reader, body, user.get("root") is True)
            case ("POST", "ai/test"):
                return providers.test(db, reader, body.get("part"))
            case ("GET", "voice"):
                return voice.view(db, reader)
            case ("PUT", "voice"):
                return voice.change(db, reader, body, user.get("root") is True)
            case ("POST", "voice/test"):
                return voice.test(db, reader, body, user.get("root") is True)
            case ("POST", "voice/download"):
                return voice.download(reader)
            case ("GET", "email"):
                return mail.view(db, reader)
            case ("PUT", "email"):
                key, sender = mail.configure(db, reader, body)
                base = self.give_base_mail(mail.smtp(key, sender)) if key and sender else None
                return {**mail.view(db, reader), "base": base}
            case ("POST", "email/test"):
                return mail.test(db, reader, user.get("email"))
            case ("GET", "saved-views"):
                return saved_views.listing(db, reader)
            case ("PUT", "saved-views"):
                return saved_views.replace(db, reader, body)
            case ("GET", "workspace"):
                return settings.view(db, reader)
            case ("PUT", "workspace"):
                return settings.change(db, reader, body)
        raise Refused(404, "Not found")

    def later(self, job):
        if self.server.inline:
            job()
        else:
            threading.Thread(target=job, daemon=True).start()

    def give_base_mail(self, server_settings):
        """The base app sends invites and password recovery itself, and only its own owner may change how."""
        try:
            self.orbit("/api/v1/admin/settings/smtp", "PUT", server_settings)
        except urllib.error.HTTPError as error:
            error.close()
            return "not_allowed" if error.code == 403 else "failed"
        return "set"

    def inbox_route(self, method, path, reader, user):
        db, is_open = self.db(), functools.cache(self.project_open)
        if method == "POST" and path == "inbox/notices/read":
            return inbox.read_notices(db, reader)
        if method == "GET" and path == "inbox":
            return {**inbox.listing(db, reader, is_open, self.orbit, self.query.get("tab") == "applied", self.query.get("cursor")), "check_ins_due": objectives.check_ins_due(db, reader)}
        if method == "GET" and (match := re.fullmatch(r"tasks/([\w-]+)/proof", path)):
            # of_task refuses first when the reader cannot open the task
            return {**inbox.of_task(db, reader, match[1], is_open, self.orbit),
                    "guest": shares.guest_comments(db, reader.workspace_id, match[1])}
        match = re.fullmatch(r"proposals/([\w-]+)(?:/(accept|decline|restore|undo|comments|date|link))?", path)
        if match and method == "GET" and not match[2]:
            return inbox.one(db, reader, match[1], is_open)
        if not match or method != "POST" or not match[2]:
            raise Refused(404, "Not found")
        body = self.json_body()
        if match[2] == "date":
            inbox.set_date(db, reader, match[1], body.get("due"), is_open)
        elif match[2] == "accept":
            inbox.accept(db, reader, match[1], body, is_open, self.orbit)
            mail.accepted_for(db, self.orbit, reader, match[1], self.later)
        elif match[2] == "comments":
            author = user.get("name") or user.get("display_name") or "Someone"
            return inbox.comment(db, reader, match[1], author, body.get("body"), is_open)
        elif match[2] == "link":
            inbox.link(db, reader, match[1], is_open, self.orbit)
        elif match[2] == "decline":
            inbox.decline(db, reader, match[1], body.get("reason"), is_open)
        elif match[2] == "restore":
            inbox.restore(db, reader, match[1], is_open)
        else:
            inbox.undo(db, reader, match[1], is_open, self.orbit)
        return {"ok": True}

    def note_route(self, method, path, reader, user):
        db, files, is_open = self.db(), self.server.files, functools.cache(self.project_open)
        if path == "notes/suggest-project" and method == "POST":
            return notes.suggest_project(db, reader, is_open, self.json_body())
        if path == "ask-audio" and method == "POST":
            return voice.hear(db, self.server.files, reader, self.body(8 * 1024 * 1024), self.query.get("type", ""), self.query.get("project"))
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
        if match := re.fullmatch(r"notes/([\w-]+)(?:/(retry|names|me|kind|visibility|audio|lines/(\d+)))?", path):
            note = notes.readable(db, reader, match[1], is_open)
            action = match[2]
            if method == "GET" and not action:
                return {**notes.view(db, reader, note), "items": inbox.of_note(db, reader, note["id"], is_open)}
            if method == "DELETE" and not action:
                notes.delete(db, files, reader, note)
                return {"ok": True}
            if method == "GET" and action == "audio":
                if reader.role == "guest":  # D149: guests get no audio, even of a 1:1 they were in
                    raise Refused(404, "Not found")
                return notes.audio(db, files, note["id"])
            if method == "POST" and action == "retry":
                self.json_body()  # a form on another site cannot send JSON
                notes.retry(db, note["id"])
                self.start_job(note["id"])
            elif method == "POST" and action == "names":
                notes.confirm_names(db, reader, note, self.json_body().get("names"))
                inbox.activate(db, reader, note["id"], self.orbit, is_open)
                mail.items_waiting(db, self.orbit, reader, note, self.later)
            elif method == "POST" and action == "me":
                label = self.json_body().get("label")
                notes.this_is_me(db, reader, note, label, user.get("name") or user.get("display_name") or "Me")
                inbox.activate(db, reader, note["id"], self.orbit, is_open, label)
            elif method == "POST" and action == "kind":
                body = self.json_body()
                notes.set_kind(db, reader, note, body.get("type"), body.get("second_person"))
            elif method == "POST" and action == "visibility":
                notes.set_visibility(db, reader, note, self.json_body(), is_open)
            elif method == "PUT" and match[3]:
                notes.move_line(db, reader, note, int(match[3]), self.json_body().get("speaker"))
            else:
                raise Refused(404, "Not found")
            return {"ok": True}
        raise Refused(404, "Not found")

    def body(self, limit):
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            raise Refused(400, "The request length is not a number") from None
        if not 0 < length <= limit:
            raise Refused(413 if length else 400, "The request is empty or too large")
        return self.rfile.read(length)

    def json_body(self, limit=64 * 1024):
        # a form on another site cannot send this type without a preflight
        if self.headers.get("Content-Type", "").split(";")[0] != "application/json":
            raise Refused(400, "Send JSON")
        if self.headers.get("Content-Length", "0").strip() in ("", "0"):
            return {}  # accept and decline carry no fields
        try:
            body = json.loads(self.body(limit))
        except (ValueError, RecursionError):
            raise Refused(400, "Send JSON") from None
        if not isinstance(body, dict):
            raise Refused(400, "Send JSON")
        return body

    def import_route(self, method, match, reader):
        """CSV import of tasks. JSON only: a multipart form on another site could be sent with the cookie."""
        project_id, step = match[1], match[2]
        if not self.project_open(project_id):
            raise Refused(404, "Not found")
        db = self.db()
        if method == "GET" and step not in ("preview", "run"):
            return csv_import.result(db, reader, project_id, step)
        if method != "POST" or step not in ("preview", "run"):
            raise Refused(404, "Not found")
        body = self.json_body(limit=csv_import.MAX_BYTES * 3)
        if step == "preview":
            return csv_import.preview(db, self.orbit, self.base, reader, project_id, body.get("csv_text"))
        try:
            return csv_import.run(db, self.orbit, self.base, reader, project_id, body)
        except (Refused, OSError):
            raise
        except Exception:
            traceback.print_exc()  # goes to service.log
            raise Refused(500, "The import could not finish. Try again.")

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
                notes.process(db, server.files, note_id,
                              *providers.for_note(db, note_id, server.transcriber, server.extractor))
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
        again = False  # a write that found the database locked is sent once more, and only when sending it twice is safe
        for wait in (0.5, 1, 2, 4, None):
            try:
                with urllib.request.urlopen(request, timeout=orbit_timeout(method)) as r:
                    text = r.read()
                break
            except urllib.error.HTTPError as error:
                if error.code == 500 and wait is not None and not again and (method in ("PUT", "DELETE") or (method == "PATCH" and isinstance(body, dict) and "expected_version" in body)):
                    detail = error.read()
                    error.fp = io.BytesIO(detail)  # shortcut: the body is read once here and put back for whoever shows the error
                    if b"database is locked" in detail:
                        again = True
                        time.sleep(0.3)
                        continue
                # the base app also answers 401 when its database is busy, and then nothing was written
                # 503 is its "could not check", repeated for reads only, as a write may be half done
                if not (error.code == 401 or error.code in (500, 503) and method == "GET") or wait is None:
                    raise
                error.close()
            except OSError as error:
                # a loaded base app drops connections. A timeout or a refused connection is not repeated, because it already took ORBIT_TIMEOUT
                if method != "GET" or wait is None or isinstance(getattr(error, "reason", error), (TimeoutError, ConnectionRefusedError)):
                    raise
                time.sleep(wait)
        found = json.loads(text) if text else None
        if kept:
            self.seen[path] = found
        return found

    def send_file(self, name, data, opaque=False):
        self.send_response(200)
        # a sender's file is opaque bytes for download, never something the browser may show or run
        self.send_header("Content-Type", "application/octet-stream" if opaque else "text/csv; charset=utf-8" if name.endswith(".csv") else "application/zip")
        self.send_header("Content-Disposition", 'attachment; filename="' + re.sub(r'[^\w.\- ]', "_", name) + '"')
        if opaque:
            self.send_header("X-Content-Type-Options", "nosniff")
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

    def send(self, status, body, headers={}):
        data = json.dumps(body).encode()
        if len(data) > 1024 and "gzip" in self.headers.get("Accept-Encoding", ""):
            data, headers = gzip.compress(data, 3), {**headers, "Content-Encoding": "gzip", "Vary": "Accept-Encoding"}  # a planning page is 100 KB of repeated words
        self.send_response(status)
        if getattr(self, "command", "") == "GET" and (timing := server_timing()):
            self.send_header("Server-Timing", timing)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        for name, value in headers.items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(data)


class Server(ThreadingHTTPServer):
    # the default backlog of 5 drops connections under load, and a dropped one waits 1, 2, 4... s to be sent again
    request_queue_size = 128


def server(orbit_url, port, db_path=None, files=None, transcriber=None, inline=False, extractor=None):
    httpd = Server(("127.0.0.1", port), Handler)
    httpd.orbit_url = orbit_url
    httpd.signed_in = {}
    if db_path is None:  # tests: a shared in-memory database that lives as long as the server
        db_path = f"file:circleai-{uuid.uuid4()}?mode=memory&cache=shared"
        httpd.memory = connect(db_path)
    httpd.db_path = db_path
    httpd.files = files or f"{db_path}.files"
    # no speech model is installed: a note keeps its audio and says so; CIRCLEAI_DEMO_SPEECH=1 gives the sample transcript
    httpd.transcriber = transcriber or (
        FakeTranscriber(load(json.loads(SAMPLE.read_text(encoding="utf-8"))["segments"]))
        if os.environ.get("CIRCLEAI_DEMO_SPEECH") == "1" else providers.NoSpeech())
    # no language model is installed either
    httpd.extractor = extractor or sample_extractor(load(json.loads(SAMPLE.read_text(encoding="utf-8"))["segments"]),
                                                    SAMPLE.with_name("proposals.json").read_text(encoding="utf-8"))
    httpd.inline = inline
    startup = connect(db_path)
    startup.execute("UPDATE jobs SET state = 'failed', error = 'The server restarted' WHERE state IN ('queued', 'running')")
    inbox.backfill(startup, httpd.extractor)
    startup.execute("UPDATE answers SET state = 'failed' WHERE state = 'writing'")
    # kept open: closing the last connection checkpoints the database and blocks every writer
    httpd.startup = startup
    return httpd


if __name__ == "__main__":
    httpd = server(os.environ.get("CIRCLEAI_ORBIT_URL", "http://127.0.0.1:8080"), int(os.environ.get("CIRCLEAI_PORT", "8787")),
           os.environ.get("CIRCLEAI_DB", "circleai.sqlite"), files=os.environ.get("CIRCLEAI_FILES"))
    threading.Thread(target=retention.run_hourly, args=(httpd.db_path, httpd.files), daemon=True).start()
    httpd.serve_forever()
