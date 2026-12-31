"""Fresh install: owner account, workspace "Harbor & Finch", one member of each role. Writes credentials.txt (JSON) only
in the QA folder. Never prints passwords. Usage: python bootstrap.py <QA dir> <base url>"""
import http.cookiejar, json, os, secrets, subprocess, sys, urllib.error, urllib.request
qa, url = sys.argv[1], sys.argv[2]
cred_path = os.path.join(qa, "credentials.txt")

def client():
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def call(method, path, body=None):
        r = urllib.request.Request(url + "/api/v1" + path, method=method, data=None if body is None else json.dumps(body).encode(),
                                   headers={"Content-Type": "application/json", "Origin": url})
        try:
            with op.open(r, timeout=60) as f: return json.loads(f.read() or "null")
        except urllib.error.HTTPError as e: sys.exit(f"{method} {path}: {e.code} {e.read().decode()[:300]}")
    return call

people = {"owner": "Dana Harbor", "admin": "Alex Finch", "member1": "Minh Tran", "member2": "Priya Nair", "guest": "Gus Vendor"}
data = os.path.join(qa, "data")
call = client()
if os.path.exists(cred_path):   # resume after a failed run: sign in with the saved owner
    out = json.load(open(cred_path)); accounts = out["accounts"]; o = accounts["owner"]
    call("POST", "/auth/login", {"email": o["email"], "password": o["password"]})
else:
    accounts = {r: {"email": f"{r}@harborfinch.test", "password": secrets.token_urlsafe(18), "name": n} for r, n in people.items()}
    o = accounts["owner"]
    out = {"email": o["email"], "password": o["password"], "workspace": "Harbor & Finch", "url": url, "accounts": accounts}
    open(cred_path, "w").write(json.dumps(out, indent=1))
    run = subprocess.run([os.path.join(qa, "bin", "orbit.exe"), "--database", "orbit.sqlite", "--attachments", "attachments", "--backups", "backups",
                          "setup-token", "rotate"], cwd=data, capture_output=True, text=True,
                         env={**os.environ, "ORBIT_ENV": "development", "ORBIT_APP_KEY": open(os.path.join(data, "app.key")).read().strip()})
    token = (run.stdout.strip().split("token=") + [None])[1] or sys.exit("no setup token: " + run.stderr[-200:])
    call("POST", "/setup/complete", {"token": token, "email": o["email"], "display_name": o["name"], "password": o["password"]})
ws = next((w for w in call("GET", "/workspaces") if w["name"] == "Harbor & Finch"), None) or call("POST", "/workspaces", {"name": "Harbor & Finch"})
ws = ws.get("workspace", ws); wid = ws["id"]
def channels():
    r = call("GET", f"/workspaces/{wid}/chat/conversations")
    return r.get("items", r) if isinstance(r, dict) else r
if not any(c["name"] == "vendors" for c in channels()):
    call("POST", f"/workspaces/{wid}/chat/conversations", {"name": "vendors", "kind": "private"})
cid = next(c["id"] for c in channels() if c["name"] == "vendors")
have = {m.get("email") for m in (lambda r: r.get("items", r) if isinstance(r, dict) else r)(call("GET", f"/workspaces/{wid}/members"))}
for role in ("admin", "member1", "member2", "guest"):
    a = accounts[role]; kind = "member" if role.startswith("member") else role
    if a["email"] in have: continue
    inv = call("POST", f"/workspaces/{wid}/invitations", {"email": a["email"], "role": kind, "delivery": "manual", **({"conversation_ids": [cid]} if kind == "guest" else {})})
    client()("POST", "/workspaces/invitations/accept", {"token": inv["url"].split("token=")[1], "email": a["email"], "display_name": a["name"], "password": a["password"]})
print("bootstrap done: workspace", wid, "roles", ",".join(accounts))
