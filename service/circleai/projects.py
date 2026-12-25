"""New project from a preset: everything in it is made, or nothing is (U15)."""
import json
import time
import traceback
import urllib.error
import urllib.parse
from datetime import date, timedelta

from .inbox import day, first_status
from .notes import orbit_list, Refused
from .work import audit, mark

CHECKS = ["Collect evidence", "Test the control", "Record findings"]


def preset(name, word, invited, milestones, audio=None):
    """Each milestone is (name, weeks from the start, tasks, workstreams)."""
    return {"audio": audio, "name": name, "word": word, "access": "invited" if invited else "workspace", "guests": not invited,
            "milestones": [{"name": m[0], "weeks": m[1], "tasks": m[2],
                            "workstreams": [{"name": w, "tasks": CHECKS} for w in (m[3] if len(m) > 3 else [])]}
                           for m in milestones]}


PRESETS = [
    preset("Blank", "Feature", False, []),
    preset("Client project", "Feature", False, [
        ("Discovery", 3, ["Write the project brief", "Agree the scope with the client", "Name the client's contact"]),
        ("Design", 6, []), ("Build", 12, []),
        ("Client test", 14, ["Confirm the list of test users", "Run the client test"]),
        ("Launch", 16, ["Launch checklist review", "Client sign-off meeting", "Hand over"])]),
    preset("Product release", "Feature", False, [
        ("Plan", 2, ["Write the release goal", "List the features in this release"]), ("Build", 8, []),
        ("Test", 10, ["Write the test plan", "Fix or defer every open bug"]),
        ("Release", 12, ["Write the release notes", "Go or no-go meeting"])]),
    preset("Audit or compliance review", "Workstream", True, [
        ("Scope and plan", 1, ["Agree the scope with the requester", "List the systems in scope", "Name an owner per control"]),
        ("Evidence", 4, [], ["Access control", "Data retention", "Incident response"]),
        ("Findings", 6, ["Write the findings report", "Review the findings with each owner"]),
        ("Fixes and sign-off", 8, ["Check each fix", "Get sign-off"])], 7),
    preset("Case or matter", "Workstream", True, [
        ("Intake", 1, ["Check for conflicts", "Record who the client is and who may see this matter", "Write the matter brief"]),
        ("Fact finding", 6, ["List the documents to collect", "Build the timeline of events"]), ("Position", 10, []),
        ("Close", 12, ["Send the closing letter", "Set the date to delete the files"])]),
    preset("Research study", "Workstream", True, [
        ("Plan", 2, ["Write the research plan", "Write the consent form", "Write the question guide"]),
        ("Recruit", 4, ["Recruit participants"]), ("Sessions", 7, ["Run the sessions"]),
        ("Report", 9, ["Sort the findings by theme", "Present the findings"])]),
    preset("Hiring", "Workstream", True, [
        ("Open the role", 1, ["Write the role brief", "Agree the pay range", "Post the job"]),
        ("Screen", 4, ["Screen applications", "Answer every applicant"]),
        ("Interview", 7, ["Run interviews", "Collect scorecards"]), ("Offer", 9, ["Make the offer"])], 7),
]


def create(db, reader, body, orbit):
    if reader.role == "guest":
        raise Refused(403, "Guests cannot make projects")
    chosen = next((p for p in PRESETS if p["name"] == body.get("preset")), None)
    draft, access, guests, ai = (body.get(key) for key in ("project", "access", "guests", "ai"))
    try:
        start = date.fromisoformat(body.get("start"))
    except (TypeError, ValueError):
        start = None
    # the workspace is the loosest rule there is, so a known value is never looser than it
    if (not chosen or not start or access not in ("workspace", "invited") or not isinstance(guests, bool)
            or ai not in ("workspace", "off") or body.get("audio") not in (None, 7) or not isinstance(draft, dict)
            or not str(draft.get("name") or "").strip() or not str(draft.get("key") or "")):
        raise Refused(400, "Give a name, a start date and the data rules")
    base = f"/api/v1/workspaces/{reader.workspace_id}"
    project = None
    try:
        for number in ("", *range(2, 10)):
            try:
                project = orbit(f"{base}/projects", "POST", {**draft, "key": f"{draft['key']}{number}",
                                                             "private": access == "invited"})
                break
            except urllib.error.HTTPError as error:
                # 409 is a taken key. Some orbit builds answer 400 or 422 for a key held by an archived project.
                if error.code not in (400, 409, 422):
                    raise
                if error.code != 409 and b"key" not in error.read().lower():
                    raise
                error.close()
                if number == 9:
                    raise Refused(409, "That key is already used by another project, archived ones included. Pick a different key.")
        db.execute("INSERT INTO project_rules (workspace_id, project_id, access, guests, ai, audio_delete_days) VALUES (?, ?, ?, ?, ?, ?)",
                   (reader.workspace_id, project["id"], access, guests, ai, body.get("audio")))
        fill(db, reader, orbit, base, project["id"], chosen, start, body.get("add_tasks") is True)
    except Refused:
        raise
    except Exception as error:
        traceback.print_exc()  # the answer says nothing of the cause, so the log must
        if project:
            undo(db, reader, orbit, base, project)
        raise Refused(502, "The project was not made. Nothing was saved. Try again.") from error
    audit(db, reader.workspace_id, reader.user_id, "project.create", project["id"])
    return {"id": project["id"]}


def fill(db, reader, orbit, base, project_id, chosen, start, add_tasks):
    if not chosen["milestones"]:
        return
    status = first_status(orbit, base, project_id)
    parents, milestones = {}, []

    def task(title, **where):
        made = orbit(f"{base}/tasks", "POST", {"project_id": project_id, "status_id": status, "title": title, **where})
        parents[made["id"]] = where.get("parent_task_id")
        return made

    for stage in chosen["milestones"]:
        due = (start + timedelta(weeks=stage["weeks"])).isoformat()
        milestone = orbit(f"{base}/projects/{project_id}/milestones", "POST",
                          {"name": stage["name"], "target_at": day(due)})["id"]
        milestones.append(milestone)
        for stream in stage["workstreams"]:
            parent = task(stream["name"], milestone_id=milestone)["id"]
            mark(db, reader.workspace_id, parent, project_id, reader.user_id)
            for title in stream["tasks"] if add_tasks else []:
                task(title, parent_task_id=parent)
        for title in stage["tasks"] if add_tasks else []:
            task(title, milestone_id=milestone)
    remember(db, reader, orbit, base, project_id, parents, milestones)


UNDO_SECONDS = 600


def stamp(item):
    return item.get("version", item.get("updated_at"))


def current(orbit, base, project_id):
    """The tasks and milestones of the project as they are now, by ID."""
    tasks, cursor = {}, ""
    while cursor is not None:
        page = orbit(f"{base}/tasks?project_id={project_id}&limit=100{cursor}")
        tasks |= {t["id"]: t for t in page["items"]}
        cursor = page.get("next_cursor") and "&cursor=" + urllib.parse.quote(page["next_cursor"])
    found = orbit_list(orbit(f"{base}/projects/{project_id}/milestones"))
    return tasks, {m["id"]: m for m in found}


def remember(db, reader, orbit, base, project_id, parents, milestones):
    """Versions are read after everything is made, because adding a sub-task may change its parent."""
    tasks, found = current(orbit, base, project_id)
    made = {"tasks": [{"id": i, "parent": p, "version": stamp(tasks[i])} for i, p in parents.items() if i in tasks],
            "milestones": [{"id": i, "version": stamp(found[i])} for i in milestones if i in found]}
    db.execute("INSERT OR REPLACE INTO preset_runs VALUES (?, ?, ?, ?, ?)",
               (reader.workspace_id, project_id, reader.user_id, json.dumps(made), int(time.time())))


def undo_preset(db, reader, orbit, project_id):
    """Removes what nobody changed, and keeps the project and its data rules."""
    where = (reader.workspace_id, project_id)
    run = db.execute("SELECT maker_id, made, at FROM preset_runs WHERE workspace_id = ? AND project_id = ?", where).fetchone()
    if not run or run[0] != reader.user_id:
        raise Refused(404, "Not found")
    if time.time() - run[2] > UNDO_SECONDS:
        raise Refused(409, "Undo ended 10 minutes after the project was made")
    base = f"/api/v1/workspaces/{reader.workspace_id}"
    made = json.loads(run[1])
    tasks, milestones = current(orbit, base, project_id)
    made_ids = {t["id"] for t in made["tasks"]}
    keep = {t["id"] for t in made["tasks"] if t["id"] in tasks and stamp(tasks[t["id"]]) != t["version"]}
    # deleting a parent deletes its sub-tasks, so a parent of anything kept stays
    keep |= {t.get("parent_task_id") for i, t in tasks.items() if i in keep or i not in made_ids}
    removed = workstreams = 0
    for task in reversed(made["tasks"]):
        if task["id"] not in tasks or task["id"] in keep:
            continue
        orbit(f"{base}/tasks/{task['id']}?expected_version={tasks[task['id']]['version']}", "DELETE")
        parent = any(t["parent"] == task["id"] for t in made["tasks"])
        workstreams, removed = workstreams + parent, removed + (not parent)
        db.execute("DELETE FROM feature_marks WHERE workspace_id = ? AND task_id = ?", (reader.workspace_id, task["id"]))
    used = {t.get("milestone_id") for i, t in tasks.items() if i in keep or i not in made_ids}
    gone = 0
    for item in made["milestones"]:
        now = milestones.get(item["id"])
        if now and item["id"] not in used and stamp(now) == item["version"]:
            query = f"?expected_version={now['version']}" if "version" in now else ""
            orbit(f"{base}/projects/{project_id}/milestones/{item['id']}{query}", "DELETE")
            gone += 1
    db.execute("DELETE FROM preset_runs WHERE workspace_id = ? AND project_id = ?", where)
    audit(db, reader.workspace_id, reader.user_id, "project.preset_undo", project_id)
    return {"tasks": removed, "workstreams": workstreams, "milestones": gone, "kept": len(keep & made_ids)}


def undo(db, reader, orbit, base, project):
    for table in ("project_rules", "feature_marks"):
        db.execute(f"DELETE FROM {table} WHERE workspace_id = ? AND project_id = ?", (reader.workspace_id, project["id"]))
    try:
        orbit(f"{base}/projects/{project['id']}?expected_version={project['version']}", "DELETE")
    except OSError as error:
        raise Refused(502, "The project was only partly made. Delete it in Projects, then try again.") from error
    try:
        orbit(f"{base}/projects/{project['id']}/permanent", "DELETE")
    except OSError:
        pass  # it stays in the trash, where an admin can remove it
