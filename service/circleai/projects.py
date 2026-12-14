"""New project from a preset: everything in it is made, or nothing is (U15)."""
import urllib.error
from datetime import date, timedelta

from .inbox import day, first_status
from .notes import Refused
from .work import audit, mark

CHECKS = ["Collect evidence", "Test the control", "Record findings"]


def preset(name, word, invited, milestones):
    """Each milestone is (name, weeks from the start, tasks, workstreams)."""
    return {"name": name, "word": word, "access": "invited" if invited else "workspace", "guests": not invited,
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
        ("Fixes and sign-off", 8, ["Check each fix", "Get sign-off"])]),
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
        ("Interview", 7, ["Run interviews", "Collect scorecards"]), ("Offer", 9, ["Make the offer"])]),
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
            or ai not in ("workspace", "off") or not isinstance(draft, dict)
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
                if error.code != 409 or number == 9:
                    raise
                error.close()
        # audio is not deleted by anything yet, so no rule promises it
        db.execute("INSERT INTO project_rules (workspace_id, project_id, access, guests, ai) VALUES (?, ?, ?, ?, ?)",
                   (reader.workspace_id, project["id"], access, guests, ai))
        fill(db, reader, orbit, base, project["id"], chosen, start, body.get("add_tasks") is True)
    except Exception as error:
        if project:
            undo(db, reader, orbit, base, project)
        raise Refused(502, "The project was not made. Nothing was saved. Try again.") from error
    audit(db, reader.workspace_id, reader.user_id, "project.create", project["id"])
    return {"id": project["id"]}


def fill(db, reader, orbit, base, project_id, chosen, start, add_tasks):
    if not chosen["milestones"]:
        return
    status = first_status(orbit, base, project_id)

    def task(title, **where):
        return orbit(f"{base}/tasks", "POST", {"project_id": project_id, "status_id": status, "title": title, **where})

    for stage in chosen["milestones"]:
        due = (start + timedelta(weeks=stage["weeks"])).isoformat()
        milestone = orbit(f"{base}/projects/{project_id}/milestones", "POST",
                          {"name": stage["name"], "target_at": day(due)})["id"]
        for stream in stage["workstreams"]:
            parent = task(stream["name"], milestone_id=milestone)["id"]
            mark(db, reader.workspace_id, parent, project_id, reader.user_id)
            for title in stream["tasks"] if add_tasks else []:
                task(title, parent_task_id=parent)
        for title in stage["tasks"] if add_tasks else []:
            task(title, milestone_id=milestone)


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
