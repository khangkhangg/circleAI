"""Fills the local workspace from the existing e2e/sim/*.json scenarios (the same files the sim-*.spec.js specs use), through
the same API calls, so no second seed format exists. 8 small scenarios x4 phases, hotel x2, plus e2e/seed.py (Meridian) = 34 projects.
Usage: CIRCLEAI_ACCOUNT=<credentials.txt> CIRCLEAI_URL=<url> python seed_sims.py <audio wav path>"""
import glob, json, os, sys, time, urllib.error, urllib.request
E2E = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, E2E)
import seed  # e2e/seed.py: call(), ensure(), items(); main() only runs when executed directly

acct = json.load(open(os.path.expanduser(os.environ["CIRCLEAI_ACCOUNT"]), encoding="utf8"))
seed.call("POST", "/auth/login", {"email": acct["email"], "password": acct["password"]})
ws = next(w for w in seed.call("GET", "/workspaces") if w["name"] == "Harbor & Finch")
root = f"/workspaces/{ws['id']}"; ai = f"/ai/workspaces/{ws['id']}"
people = [m["user_id"] for m in seed.items(root + "/members") if m["role"] != "guest"]
COLORS = ["#5e6ad2", "#d1453b", "#4cb782", "#f2c94c", "#8b5cf6", "#0ea5e9", "#f97316", "#64748b"]

_call = seed.call
def call429(*a, **k):  # the default rate limit is 600 a minute, so wait it out
    for _ in range(12):
        try: return _call(*a, **k)
        except SystemExit as e:
            if "429" not in str(e): raise
            time.sleep(10)
    raise SystemExit("still rate limited")
seed.call = call429

def ai_call(method, path, body=None):  # the AI service speaks the same JSON, under /ai
  for _ in range(12):
    try: return _ai_call(method, path, body)
    except urllib.error.HTTPError as e:
        if e.code != 429: raise
        time.sleep(10)

def _ai_call(method, path, body=None):
    req = urllib.request.Request(seed.URL + path, method=method, data=None if body is None else json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "Origin": seed.URL})
    with seed.opener.open(req, timeout=120) as r: return json.loads(r.read() or "null")

existing = {p["name"] for p in seed.items(root + "/projects")}

def build(d, title, keep, n):
    if title in existing: print("exists", title); return
    key = "".join(w[0] for w in title.replace("PW sim", "").split() if w.isalpha())[:3].upper() or "SIM"
    p = seed.call("POST", root + "/projects", {"name": title, "key": f"{key}{n}", "color": COLORS[n % len(COLORS)]})
    p = p.get("project", p); base = f"{root}/projects/{p['id']}"
    sts = {s["name"]: s for s in seed.items(base + "/statuses")}
    todo = next((s for s in sts.values() if s["category"] in ("unstarted", "backlog")), None) or list(sts.values())[0]
    done = next((s for s in sts.values() if s["category"] == "completed"), todo)
    ms = {}
    for i, m in enumerate(d.get("milestones", [])):
        ms[m["name"]] = seed.call("POST", base + "/milestones", {"name": m["name"], "target_at": m["due"] + "T12:00:00.000Z"})
    parents = {}
    for f in d.get("features", []):
        parents[f] = seed.call("POST", root + "/tasks", {"project_id": p["id"], "status_id": todo["id"], "title": f})["id"]
    tasks = d.get("tasks", [])
    for i, t in enumerate(tasks[: max(1, int(len(tasks) * keep))]):
        body = {"project_id": p["id"], "status_id": done["id"] if t.get("status") == "done" else todo["id"], "title": t["title"],
                "assignee_ids": [people[i % len(people)]]}
        if t.get("milestone") in ms: body["milestone_id"] = ms[t["milestone"]]["id"]
        if t.get("feature") in parents: body["parent_task_id"] = parents[t["feature"]]
        if t.get("due"): body["due_at"] = t["due"] + "T12:00:00.000Z"
        seed.call("POST", root + "/tasks", body)
    for o in d.get("objectives", []):
        made = ai_call("POST", ai + "/objectives", {"name": o["name"], "period": "2026-Q4", "project_ids": [p["id"]]})
        for kn in o.get("krs", []):
            kr = ai_call("POST", f"{ai}/objectives/{made['id']}/key-results", {"name": kn, "unit": "number", "how": "typed", "start": 0, "target": 100})
            ai_call("POST", f"{ai}/key-results/{kr['id']}/check-ins", {"value": 10 + 7 * n % 60})
    for doc in d.get("docs", []):
        pg = seed.call("POST", root + "/pages", {"title": doc["title"], "kind": "page", "private": False})
        full = seed.call("GET", f"{root}/pages/{pg['id']}")
        seed.call("PATCH", f"{root}/pages/{pg['id']}", {"expected_version": full["version"],
                  "content": [{"type": "paragraph", "content": ln} for ln in doc.get("lines", [])]})
    for m in d.get("meetings", [])[:3]:
        wav = open(sys.argv[1], "rb").read()
        made = ai_call("POST", ai + "/notes", {"title": m["title"], "type": "meeting", "size": len(wav), "project_id": p["id"], "consent": True,
                                              "file_name": "sim.wav", "met_on": m.get("date")})
        rq = urllib.request.Request(f"{seed.URL}{ai}/recordings/{made['recording_id']}/chunks/0", method="PUT", data=wav,
                                    headers={"Content-Type": "application/octet-stream", "Origin": seed.URL})
        seed.opener.open(rq, timeout=120).read()
        ai_call("POST", f"{ai}/recordings/{made['recording_id']}/done", {"chunks": 1})
    print("project", title, len(tasks), "tasks", flush=True)

n = 0
for f in sorted(glob.glob(os.path.join(E2E, "sim", "*.json"))):
    d = json.load(open(f, encoding="utf8")); base = d["name"].replace("PW sim ", "PW sim ")
    phases = [("", 1)] if "hotel" in f else [("", 1), (" - phase 2", .5), (" - phase 3", .5), (" - phase 4", .25)]
    if "hotel" in f: phases.append((" - rollout", .33))
    for suffix, keep in phases:
        build(d, base + suffix, keep, n); n += 1
print("sims done:", n, "projects")
