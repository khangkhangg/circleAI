"""S0 steps 3 to 8 against a running Orbit. Start it with run.ps1, then: python -I s0.py <setup-token>.

Serves 2 local ports itself: a proxy (Orbit plus /ai/whoami) and a webhook receiver.
Writes out/s0.json (evidence) and out/accounts.json (local test logins).
"""
import base64, hashlib, hmac, json, re, secrets, sys, threading, time, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "out"
ORBIT, PROXY, HOOK = "http://127.0.0.1:18180", "http://127.0.0.1:18181", "http://127.0.0.1:18182"
SPEC = json.loads((HERE / "../design-debate/run/orbit/packages/api/src/generated/openapi.json").read_text(encoding="utf-8"))
hooks, result = [], {}


def call(method, url, body=None, cookie=None, token=None):
    headers = {"Origin": PROXY}
    if body is not None:
        headers["Content-Type"] = "application/json"
    if cookie:
        headers["Cookie"] = cookie
    if token:
        headers["Authorization"] = "Bearer " + token
    request = urllib.request.Request(url, None if body is None else json.dumps(body).encode(), headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=30) as r:
            status, got, raw = r.status, r.headers, r.read()
    except urllib.error.HTTPError as e:
        status, got, raw = e.code, e.headers, e.read()
    try:
        data = json.loads(raw) if raw else None
    except ValueError:
        data = raw.decode("utf-8", "replace")
    set_cookie = got.get("Set-Cookie")
    return status, data, set_cookie.split(";")[0] if set_cookie else None


def ok(method, url, body=None, **auth):
    status, data, cookie = call(method, url, body, **auth)
    if status >= 300:
        raise SystemExit(f"{method} {url} -> {status} {data}")
    return data, cookie


class Proxy(BaseHTTPRequestHandler):
    """The CircleAI service stand-in: /ai/whoami asks Orbit who owns the cookie, all else is forwarded."""

    def do_GET(self):
        if self.path == "/ai/whoami":
            status, me, _ = call("GET", ORBIT + "/api/v1/auth/me", cookie=self.headers.get("Cookie"))
            return self.reply(status, "application/json", json.dumps(me).encode())
        headers = {k: v for k, v in self.headers.items() if k.lower() != "host"}
        try:
            with urllib.request.urlopen(urllib.request.Request(ORBIT + self.path, headers=headers), timeout=30) as r:
                self.reply(r.status, r.headers.get("Content-Type"), r.read())
        except urllib.error.HTTPError as e:
            self.reply(e.code, e.headers.get("Content-Type"), e.read())

    def reply(self, status, kind, raw):
        self.send_response(status)
        self.send_header("Content-Type", kind or "application/octet-stream")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, *_):
        pass


class Hook(Proxy):
    def do_POST(self):
        body = self.rfile.read(int(self.headers["Content-Length"])).decode()
        hooks.append(({k.lower(): v for k, v in self.headers.items()}, body))
        self.reply(200, "text/plain", b"ok")


def serve(handler, url):
    server = ThreadingHTTPServer(("127.0.0.1", int(url.rsplit(":", 1)[1])), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()


serve(Proxy, PROXY)
serve(Hook, HOOK)
accounts = {}

# Step 3, root account and workspace
password = secrets.token_urlsafe(18)
_, owner = ok("POST", ORBIT + "/api/v1/setup/complete", {"display_name": "Hana Kimura", "email": "hana@example.com", "password": password, "token": sys.argv[1]})
if not owner:
    _, owner = ok("POST", ORBIT + "/api/v1/auth/login", {"email": "hana@example.com", "password": password})
accounts["hana@example.com"] = password
ws = ok("POST", ORBIT + "/api/v1/workspaces", {"name": "Harbor & Finch"}, cookie=owner)[0]
ws_id = ws.get("id") or ws["workspace"]["id"]
app = f"{ORBIT}/api/v1/workspaces/{ws_id}"
pub = f"{ORBIT}/api/public/v1/workspaces/{ws_id}"
me = ok("GET", ORBIT + "/api/v1/auth/me", cookie=owner)[0]
result["step3"] = {"me": me, "workspace": ws}


def join(name, email, role, **extra):
    invite = ok("POST", app + "/invitations", {"email": email, "role": role, "delivery": "manual", **extra}, cookie=owner)[0]
    token = re.search(r"(?:token=|#)([A-Za-z0-9_\-.]+)$", invite["url"]).group(1)
    pw = secrets.token_urlsafe(18)
    _, cookie = ok("POST", ORBIT + "/api/v1/workspaces/invitations/accept", {"token": token, "display_name": name, "email": email, "password": pw})
    if not cookie:
        _, cookie = ok("POST", ORBIT + "/api/v1/auth/login", {"email": email, "password": pw})
    accounts[email] = pw
    return cookie


# Step 4, sample project through an API token
# A service account takes task scopes only, so pages need a second, personal token
def issue(name, scopes, service):
    body = {"name": name, "scopes": scopes, "all_projects": True, "service_account": service}
    return ok("POST", app + "/api-tokens", body, cookie=owner)[0]["token"]


token, docs_token = issue("s0-tasks", ["tasks:write"], True), issue("s0-docs", ["docs:write"], False)
api = lambda method, path, body=None: ok(method, pub + path, body, token=token)[0]
project = api("POST", "/projects", {"key": "MPP", "name": "Meridian patient portal"})
pid = project.get("id") or project["project"]["id"]
milestone = api("POST", f"/projects/{pid}/milestones", {"name": "M3 Booking flow", "target_at": "2026-12-18T00:00:00Z"})
statuses = api("GET", f"/projects/{pid}/statuses")
statuses = statuses if isinstance(statuses, list) else statuses.get("items") or statuses.get("statuses")


def task(title, parent=None):
    t = api("POST", "/tasks", {"title": title, "project_id": pid, "status_id": statuses[0]["id"], "milestone_id": milestone["id"], "parent_task_id": parent})
    return t.get("task", t)


feature = task("Feature: booking")
work = task("Fix the timezone bug in slot picker", feature["id"])
sub = task("Add a test for the slot picker", work["id"])
review = task("Review accessibility of the booking form", feature["id"])
relation = api("POST", f"/tasks/{work['id']}/relations", {"type": "blocks", "task_id": review["id"]})
comment = api("POST", f"/tasks/{work['id']}/comments", {"body": "Slot times show in UTC."})
page = ok("POST", pub + "/docs", {"title": "Meridian scope", "markdown": "Internal. Billing is out of scope."}, token=docs_token)[0]
result["step4"] = {"project": project, "milestone": milestone, "feature": feature, "task": work, "sub_task": sub,
                   "relations": api("GET", f"/tasks/{work['id']}/relations"), "comment": comment, "page": page,
                   "milestone_readback": api("GET", f"/projects/{pid}/milestones"),
                   "task_readback": api("GET", f"/tasks/{sub['id']}")}

# Step 5, task.updated webhook
webhook = ok("POST", app + "/webhooks", {"name": "s0", "url": HOOK + "/hook", "event_types": ["task.updated"], "project_ids": [pid]}, cookie=owner)[0]
current = api("GET", f"/tasks/{work['id']}")
current = current.get("task", current)
api("PATCH", f"/tasks/{work['id']}", {"status_id": statuses[2]["id"], "expected_version": current["version"]})
for _ in range(120):
    if hooks:
        break
    time.sleep(0.5)
result["step5"] = {"received": bool(hooks)}
if hooks:
    head, body = hooks[0]
    key = base64.b64decode(webhook["signing_secret"].removeprefix("whsec_"))
    mac = hmac.new(key, f"{head['webhook-id']}.{head['webhook-timestamp']}.{body}".encode(), hashlib.sha256)
    result["step5"].update(type=head.get("orbit-event-type"), signature_ok="v1," + base64.b64encode(mac.digest()).decode() in head["webhook-signature"], body=json.loads(body))

# Step 6, identify a member behind the same proxy
join("Daniel Reyes", "daniel@example.com", "member")
_, member = ok("POST", ORBIT + "/api/v1/auth/login", {"email": "daniel@example.com", "password": accounts["daniel@example.com"]})
who = call("GET", PROXY + "/ai/whoami", cookie=member)
result["step6"] = {"cookie_name": member.split("=")[0], "with_cookie": who[:2], "without_cookie": call("GET", PROXY + "/ai/whoami")[:2],
                   "forged_cookie": call("GET", PROXY + "/ai/whoami", cookie=member.split("=")[0] + "=forged")[:2]}

# Step 7, 2-person page and mention notification
other = join("Priya Nair", "priya@example.com", "member")
private = ok("POST", app + "/pages", {"title": "1:1 Daniel and Hana", "private": True}, cookie=member)[0]
private = private.get("page", private)
team = ok("POST", app + "/pages", {"title": "Team page"}, cookie=member)[0]
team = team.get("page", team)
read = lambda p, c: call("GET", f"{app}/pages/{p['id']}", cookie=c)[0]
notes = lambda: ok("GET", app + "/notifications", cookie=member)[0]
before = notes()
api("POST", f"/tasks/{work['id']}/comments", {"body": "@Daniel Reyes please check this."})
time.sleep(3)
by_service = notes()
personal = issue("s0-personal", ["tasks:write"], False)
ok("POST", f"{pub}/tasks/{work['id']}/comments", {"body": "@Daniel Reyes and this one."}, token=personal)
time.sleep(3)
by_token = notes()
# Control: a signed-in comment that names the member's id does notify, so the check itself works
daniel = ok("GET", ORBIT + "/api/v1/auth/me", cookie=member)[0]["id"]
ok("POST", f"{app}/tasks/{work['id']}/comments", {"body": "@Daniel Reyes from the app.", "mentioned_user_ids": [daniel]}, cookie=owner)
time.sleep(3)
result["step7"] = {
    "private_page": {"author": read(private, member), "workspace_owner": read(private, owner), "other_member": read(private, other)},
    "teamspace_page_other_member": read(team, other),
    "share_endpoints": [p for p in SPEC["paths"] if "pages/{page_id}" in p and re.search("share|access|member|permission", p)],
    "notifications_before": before, "after_service_account_mention": by_service, "after_personal_token_mention": by_token, "after_signed_in_mention": notes()}

# Step 8, guest sweep over every GET operation
# Orbit invites a guest only into a private channel
channel = lambda name: ok("POST", app + "/chat/conversations", {"kind": "private", "name": name}, cookie=owner)[0]
shared, internal = channel("meridian-client"), channel("meridian-internal")
shared, internal = shared["result"], internal["result"]
message = ok("POST", f"{app}/chat/conversations/{internal['id']}/messages", {"body": "Internal budget talk.", "nonce": secrets.token_hex(8)}, cookie=owner)[0]["result"]
guest = join("Lukas Brandt", "lukas@example.com", "guest", conversation_ids=[shared["id"]])
ids = {"workspace_id": ws_id, "project_id": pid, "task": work["id"], "task_id": work["id"], "page_id": page.get("id") or page.get("page", {}).get("id"),
       "milestone_id": milestone["id"], "webhook_id": webhook["id"], "comment_id": comment.get("id"), "conversation_id": shared["id"],
       "root_id": message["id"], "user_id": ok("GET", ORBIT + "/api/v1/auth/me", cookie=other)[0]["id"]}  # Priya shares no channel with the guest
rows, skipped = [], []
for path, ops in SPEC["paths"].items():
    if "get" not in ops:
        continue
    names = re.findall(r"{(\w+)}", path)
    if any(not ids.get(n) for n in names):
        skipped.append(path)
        continue
    url = ORBIT + path.format(**ids)
    for suffix, query in (("chat/search", "?query=budget"), ("pages/search", "?q=scope"), ("{page_id}/export", "?format=markdown"), ("mail/outbound", "?view=sent")):
        if path.endswith(suffix):
            url += query
    try:
        status, data, _ = call("GET", url, cookie=guest)
    except (TimeoutError, OSError) as e:
        status, data = 0, str(e)
    rows.append({"path": path, "status": status, "body": json.dumps(data)[:4000]})
result["step8"] = {"every_status": {r["path"]: r["status"] for r in rows}, "bad_request": [r for r in rows if r["status"] == 400], "other_private_channel": call("GET", f"{app}/chat/conversations/{internal['id']}/messages", cookie=guest)[0],
                   "tried": len(rows), "skipped_no_sample_id": skipped, "ok": [r for r in rows if r["status"] == 200],
                   "statuses": {s: sum(r["status"] == s for r in rows) for s in {r["status"] for r in rows}}}

(OUT / "accounts.json").write_text(json.dumps(accounts, indent=1))
(OUT / "s0.json").write_text(json.dumps(result, indent=1))
print("done: webhook", result["step5"]["received"], "| whoami", who[0], "| guest GETs", result["step8"]["statuses"])
