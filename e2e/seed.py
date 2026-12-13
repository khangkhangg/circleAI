"""Adds the Meridian sample data from design-debate FACTS through the API. Safe to run again.

Sign-in comes from CIRCLEAI_ACCOUNT (path to a JSON file with email and password)
or CIRCLEAI_EMAIL and CIRCLEAI_PASSWORD. CIRCLEAI_URL defaults to http://localhost:5275.
"""
import http.cookiejar
import json
import os
import time
import urllib.error
import urllib.request

URL = os.environ.get("CIRCLEAI_URL", "http://localhost:5275")
PROJECT = "Meridian patient portal"
WHO = {"MO": "Maya Okafor", "DR": "Daniel Reyes", "PN": "Priya Nair", "TS": "Tomás Silva"}
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))


class TimedOut(Exception):
    pass


def call(method, path, body=None):
    request = urllib.request.Request(
        URL + "/api/v1" + path, method=method,
        data=None if body is None else json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "Origin": URL})
    # A 500 means the write failed (SQLite "database is locked" on a slow disk), so it is safe to send again.
    # Timeouts are retried for reads only, because the write may have been saved.
    for attempt in range(8):
        try:
            with opener.open(request, timeout=120) as reply:
                return json.loads(reply.read() or "null")
        except urllib.error.HTTPError as error:
            # The server gave up and may or may not have saved, so start over and look first.
            if error.code == 408:
                raise TimedOut(f"{method} {path}")
            if error.code != 500 or attempt == 7:
                raise SystemExit(f"{method} {path}: {error.code} {error.read().decode()[:400]}")
        except OSError:
            if method != "GET" and path != "/auth/login" or attempt == 7:
                raise
        print("retrying", method, path, flush=True)
        time.sleep(10)


def items(path):
    found, cursor = [], ""
    while True:
        page = call("GET", path + (f"?cursor={cursor}" if cursor else ""))
        found += page["items"]
        cursor = page.get("next_cursor")
        if not cursor:
            return found


def ensure(existing, key, name, path, body):
    if name not in existing:
        existing[name] = call("POST", path, body)
        print("added", name, flush=True)
    return existing[name]


def day(text):
    return f"{text}T12:00:00Z" if text else None


# Milestone, due date
MILESTONES = [("M1 Discovery", "2026-11-06"), ("M2 Design system", "2026-11-27"),
              ("M3 Booking flow", "2026-12-18"), ("M4 Records and messaging", "2027-01-22"),
              ("M5 Launch", "2027-02-12")]

# Feature (a label, because the app has no feature record), milestone index, done count, open tasks.
# Open task: title, owner, state (P in progress, B blocked, T to do), due, start, note.
# Done task: title or (title, owner, due). Titles past the named ones are numbered filler.
FEATURES = [
    ("Clinic interviews", 0, 5, "MO", [], []),
    ("Project brief and scope", 0, 4, "MO", [], []),
    (None, 0, 2, "MO", [], []),
    ("Tokens and type", 1, 5, "DR", [], []),
    ("Core components", 1, 8, "DR", [], []),
    ("Booking patterns", 1, 3, "DR", [], []),
    ("Booking form and confirmation", 2, 3, "DR", [("Booking form validation", "DR", None)], [
        ("Booking confirmation email", "TS", "P", "2026-11-30", "2026-11-23", "")]),
    ("Slot picker", 2, 4, "PN", [("Slot picker loading state", "PN", "2026-12-02"),
                                 ("Keyboard and screen reader pass for slot picker", "DR", "2026-11-27"),
                                 ("Load free slots from test data", "PN", "2026-11-20"),
                                 ("Slot picker layout", "DR", "2026-11-13")], [
        ("Error states for slot picker", "DR", "T", "2026-12-01", None, ""),
        ("Fix the timezone bug in slot picker", "PN", "P", "2026-12-04", "2026-12-01",
         "Slots show in the patient's phone timezone. A patient who books from another timezone "
         "sees the wrong hour. Requirement 2 of the PRD says every time is in the clinic's timezone.")]),
    ("Clinic calendar sync", 2, 2, "TS", [], [
        ("Connect clinic calendar API", "TS", "B", "2026-12-15", "2026-11-24",
         "Blocked: Waiting for API keys from Meridian Clinic.")]),
    ("SMS reminders", 2, 1, "MO", [], [
        ("Write SMS reminder copy", "MO", "T", "2026-12-08", None, "")]),
    ("Reschedule and cancel", 2, 3, "PN", [], [
        ("Build reschedule and cancel screens", "PN", "P", "2026-12-11", "2026-11-26", "")]),
    (None, 2, 1, "MO", [("Write the M3 kickoff notes", "MO", None)], [
        ("Send revised booking screens to Lukas", "DR", "P", "2026-12-03", "2026-12-02", ""),
        ("Set up staging data for clinic staff test", "TS", "P", "2026-12-09", "2026-12-02", "")]),
    ("Patient records view", 3, 0, "PN", [], [
        ("Records list view", "PN", "P", "2027-01-08", "2026-11-30", ""),
        ("Records access log", "TS", "P", "2026-12-18", "2026-12-01", ""),
        ("Patient records API contract", "PN", "B", "2026-12-21", None,
         "Blocked: Waiting for the clinic's records vendor."),
        ("Draft the records view test cases", "PN", "T", "2026-12-16", None, ""),
        *[(f"Patient records view task {n}", "PN", "T", None, None, "") for n in (5, 6, 7)]]),
    ("Secure messaging", 3, 0, "TS", [], [
        ("Message encryption at rest", "TS", "P", "2027-01-05", "2026-12-02", ""),
        ("Message retention rules", "MO", "B", "2026-12-23", None,
         "Blocked: Waiting for the clinic's legal answer."),
        ("Message thread view", "PN", "T", "2027-01-15", None, ""),
        ("Message composer", "TS", "T", "2026-12-21", "2026-12-14", ""),
        *[(f"Secure messaging task {n}", "TS", "T", None, None, "") for n in (5, 6)]]),
    ("Staff admin", 3, 0, "DR", [], [
        ("Staff admin layout", "DR", "P", "2026-12-17", "2026-11-30", ""),
        ("Staff role list screen", "DR", "T", "2026-12-18", "2026-12-14", ""),
        ("Invite staff flow", "DR", "T", "2026-12-22", "2026-12-16", "")]),
    (None, 3, 0, "MO", [], [
        ("Plan the M4 kickoff", "MO", "T", "2026-12-14", None, ""),
        ("M4 stand-alone task 2", "MO", "T", None, None, "")]),
    ("Launch readiness", 4, 0, "MO", [], [
        ("Launch checklist review", "MO", "T", "2027-02-01", None, ""),
        ("Write the release notes", "TS", "T", None, None, ""),
        *[(f"Launch readiness task {n}", "MO", "T", None, None, "") for n in (3, 4, 5)]]),
    ("Client handover", 4, 0, "MO", [], [
        ("Client sign-off meeting", "MO", "T", "2027-02-08", None, ""),
        *[(f"Client handover task {n}", "MO", "T", None, None, "") for n in (2, 3)]]),
    (None, 4, 0, "MO", [], [("Plan the launch retro", "TS", "T", None, None, "")]),
]

# The open one goes first, because the app closes a parent as soon as all its sub-tasks are done.
SUBTASKS = [("Check the daylight saving case", False),
            ("Reproduce the bug with a clinic in another timezone", True),
            ("Store slot times in the clinic's timezone", True)]

COMMENTS = [("Fix the timezone bug in slot picker", "Can you check the daylight saving case too?"),
            ("Send revised booking screens to Lukas",
             "The screens are ready. Can you look before I send them? (Daniel, Wed 2 Dec)")]

BLOCKS = [("Connect clinic calendar API", "Fix the timezone bug in slot picker"),
          ("Fix the timezone bug in slot picker", "Set up staging data for clinic staff test"),
          ("Fix the timezone bug in slot picker", "Build reschedule and cancel screens")]

BRIEF = ("A patient portal for Meridian Clinic: booking, reschedule and cancel, patient records view, "
         "secure messaging, SMS reminders and staff admin. Billing, telehealth video and insurance card "
         "upload are out of scope. Launch target is Fri 12 Feb 2027.")

# Title, parent title, paragraphs
DOCS = [
    ("Project brief", None, [BRIEF]),
    ("Scope and changes", "Project brief", [
        "In scope: booking, reschedule and cancel, patient records view, secure messaging, SMS reminders, staff admin.",
        "Out of scope: billing, telehealth video, insurance card upload.",
        "SMS reminders added on 2026-11-24. Insurance card upload moved to phase 2 on 2026-12-01."]),
    ("Glossary", "Project brief", [
        "Slot: 1 bookable appointment time.",
        "Clinic staff test: Meridian Clinic staff try the portal on Mon 21 Dec.",
        "Phase 2: work that comes after the first launch."]),
    ("Booking flow spec", None, ["Booking form, slot picker, confirmation, reschedule and cancel."]),
    ("Product requirements (PRD)", "Booking flow spec", [
        "Problem. Patients book by phone today. They cannot see free times, so they call again when a time does not suit.",
        "Goal. A patient picks a free time in 3 taps or fewer.",
        "1. Show free slots for the next 14 days.",
        "2. Show every time in the clinic's timezone, and say so under the list.",
        "3. Show a loading state while slots load.",
        "4. Show an error state when slots cannot load, and when a slot was taken a moment ago.",
        "5. The picker works with a screen reader and at 200% text size.",
        "Open question. Which time does a slot show on the day the clocks change?"]),
    ("Booking flow test plan", "Booking flow spec", ["The clinic staff test runs on staging, not production."]),
    ("Design principles", None, ["Sample document."]),
    ("Clinic staff roles", None, ["Sample document."]),
    ("SMS reminder rules", None, ["SMS reminders go out 24 hours before the appointment."]),
    ("Launch checklist", None, ["Sample document."]),
]


def main():
    path = os.environ.get("CIRCLEAI_ACCOUNT")
    if path:
        with open(os.path.expanduser(path), encoding="utf-8") as file:
            account = json.load(file)
    else:
        account = {"email": os.environ["CIRCLEAI_EMAIL"], "password": os.environ["CIRCLEAI_PASSWORD"]}
    me = call("POST", "/auth/login", {"email": account["email"], "password": account["password"]})["user"]["id"]
    workspace = next(w for w in call("GET", "/workspaces") if w["name"] == "Harbor & Finch")
    root = f"/workspaces/{workspace['id']}"

    projects = {p["name"]: p for p in items(root + "/projects")}
    project = ensure(projects, "name", PROJECT, root + "/projects",
                     {"name": PROJECT, "key": "MER", "color": "#5e6ad2"})
    base = f"{root}/projects/{project['id']}"

    statuses = {s["name"]: s for s in items(base + "/statuses")}
    ensure(statuses, "name", "Blocked", base + "/statuses",
           {"name": "Blocked", "color": "#d1453b", "category": "started"})
    done = next(s for s in statuses.values() if s["category"] == "completed")
    state = {"P": statuses["In Progress"], "B": statuses["Blocked"], "T": statuses["Todo"], "D": done}

    milestones = {m["name"]: m for m in items(base + "/milestones")}
    for name, due in MILESTONES:
        ensure(milestones, "name", name, base + "/milestones", {"name": name, "target_at": day(due)})
    labels = {label["name"]: label for label in items(base + "/labels")}
    for name, *_ in FEATURES:
        if name:
            ensure(labels, "name", name, base + "/labels", {"name": name, "color": "#8b8f98"})

    tasks, cursor = {}, None
    while True:
        query = {"filter": {"op": "and", "children": [
                     {"field": "project", "operator": "is", "value": [project["id"]]}]},
                 "order_by": "created", "order_direction": "asc", "show_completed": "all",
                 "sub_issues": "flat", "limit": 100}
        if cursor:
            query["cursor"] = cursor
        page = call("POST", root + "/tasks/query", query)
        tasks.update({t["title"]: t for t in page["items"]})
        cursor = page.get("next_cursor")
        if not cursor:
            break

    def task(title, owner, status, **fields):
        note = fields.pop("note", "")
        text = f"Owner in the sample: {WHO[owner]}." + (f"\n\n{note}" if note else "")
        # Every task goes to the test user, because no other account exists.
        body = {"project_id": project["id"], "title": title, "status_id": state[status]["id"],
                "assignee_ids": [me], "description": text,
                **{k: v for k, v in fields.items() if v}}
        return ensure(tasks, "title", title, root + "/tasks", body)

    for feature, index, done_count, lead, named, open_tasks in FEATURES:
        common = {"milestone_id": milestones[MILESTONES[index][0]]["id"],
                  "label_ids": [labels[feature]["id"]] if feature else []}
        filler = feature or f"M{index + 1} stand-alone"
        for n in range(done_count):
            title, owner, due = named[n] if n < len(named) else (f"{filler} task {n + 1}", lead, None)
            task(title, owner, "D", due_at=day(due), **common)
        for title, owner, status, due, start, note in open_tasks:
            task(title, owner, status, due_at=day(due), due_start_at=day(start), note=note, **common)

    parent = tasks["Fix the timezone bug in slot picker"]
    for title, finished in SUBTASKS:
        task(title, "PN", "D" if finished else "T", parent_task_id=parent["id"])

    for title, text in COMMENTS:
        url = f"{root}/tasks/{tasks[title]['id']}/comments"
        if not call("GET", url)["items"]:
            call("POST", url, {"body": text})
            print("comment on", title, flush=True)

    for blocker, blocked in BLOCKS:
        url = f"{root}/tasks/{tasks[blocker]['id']}/relations"
        found = call("GET", url)
        if tasks[blocked]["id"] not in json.dumps(found):
            call("POST", url, {"type": "blocks", "task_id": tasks[blocked]["id"]})
            print("link", blocker, "->", blocked, flush=True)

    pages = {p["title"]: p for p in call("GET", root + "/pages")["items"]}
    for title, above, paragraphs in DOCS:
        body = {"title": title, "kind": "page", "private": False}
        if above:
            body["parent_id"] = pages[above]["id"]
        page = ensure(pages, "title", title, root + "/pages", body)
        full = call("GET", f"{root}/pages/{page['id']}")
        if not full.get("content"):
            call("PATCH", f"{root}/pages/{page['id']}", {
                "expected_version": full["version"],
                "content": [{"type": "paragraph", "content": p} for p in paragraphs]})

    print("done:", len(tasks), "tasks,", len(pages), "docs")


if __name__ == "__main__":
    for attempt in range(30):
        try:
            main()
            break
        except TimedOut as timed_out:
            print("timed out, starting over:", timed_out, flush=True)
    else:
        raise SystemExit("The server kept timing out. Run the script again later.")
