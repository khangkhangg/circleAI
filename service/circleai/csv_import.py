"""Import tasks into a project from a CSV file (Linear, Jira and Notion exports are CSV)."""
import csv
import hashlib
import io
import json
import re
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone

from . import dates
from .inbox import day
from .notes import orbit_list, Refused, fold, rows
from .objectives import now

MAX_BYTES = 2 * 1024 * 1024
MAX_ROWS = 5000
MAX_FIELD = 20000
WORKERS = 4
SAMPLE = 5
# header words per field, in order of preference
GUESS = {
    "title": ("title", "summary", "name", "issue"),
    "status": ("status", "state"),
    "assignee": ("assignee", "assigned to", "owner"),
    "due": ("due date", "due"),
    "estimate": ("estimate", "story points", "points"),
    "labels": ("labels", "label", "tags", "tag"),
    "description": ("description", "details", "body"),
    "priority": ("priority",),
}
PRIORITY = {"low": "low", "lowest": "low", "minor": "low", "medium": "medium", "normal": "medium",
            "high": "high", "major": "high", "urgent": "urgent", "highest": "urgent",
            "critical": "urgent", "blocker": "urgent", "none": "none"}
DATES = ("%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y", "%d %b %Y", "%b %d, %Y", "%d/%b/%y")


def _allow(reader):
    if reader.role not in ("owner", "admin", "member"):
        raise Refused(403, "Guests cannot import tasks.")


def parse(text):
    """Header names and one dict per data row. Values are kept as typed: nothing is evaluated."""
    if not isinstance(text, str) or len(text.encode("utf-8")) > MAX_BYTES:
        raise Refused(413, "The file is over 2 MB.")
    text = text.lstrip("\ufeff")
    head = text.split("\n", 1)[0]
    try:
        delimiter = csv.Sniffer().sniff(head, delimiters=",;\t").delimiter
    except csv.Error:
        delimiter = max(",;\t", key=head.count)
    csv.field_size_limit(MAX_BYTES)
    try:
        table = list(csv.reader(io.StringIO(text, newline=""), delimiter=delimiter))
    except csv.Error:
        raise Refused(400, "This file is not a valid CSV.") from None
    table = [r for r in table if any(c.strip() for c in r)]
    if len(table) - 1 > MAX_ROWS:
        raise Refused(413, f"The file has more than {MAX_ROWS:,} rows.")
    if not table:
        return [], []
    columns = [c.strip()[:MAX_FIELD] for c in table[0]]
    return columns, [{c: v[:MAX_FIELD] for c, v in zip(columns, r + [""] * (len(columns) - len(r)))}
                     for r in table[1:]]


def guess(columns):
    named = {fold(c).strip(): c for c in columns}
    found = {}
    for field, words in GUESS.items():
        hit = next((named[w] for w in words if w in named), None)
        if hit and hit not in found.values():
            found[field] = hit
    return found


def preview(db, orbit, base, reader, project_id, text):
    _allow(reader)
    columns, table = parse(text)
    errors = [] if columns else ["The file has no header row."]
    return {"columns": columns, "sample": table[:SAMPLE], "mapping": guess(columns), "errors": errors}


def _order(table, column):
    """d/m/Y or m/d/Y for a whole column: a part above 12 decides, else day first.
    Returns (order, ambiguous), ambiguous when only dates like 03/04/2025 are present."""
    first = second = ambiguous = False
    for row in table:
        found = re.match(r"(\d{1,2})[/.-](\d{1,2})[/.-]\d{4}$", row.get(column, "").strip()) if column else None
        if found:
            a, b = int(found[1]), int(found[2])
            first, second = first or a > 12, second or b > 12
            ambiguous = ambiguous or (a != b and a <= 12 and b <= 12)
    return ("mdy" if second and not first else "dmy"), ambiguous and not (first or second)


def _due(value, order="dmy"):
    value = value.strip()
    if re.match(r"\d{4}-\d\d-\d\d", value):  # an ISO date or date time
        value = value[:10]
    for form in sorted(DATES, key=lambda f: order == "mdy" and f != "%m/%d/%Y"):
        try:
            return day(datetime.strptime(value, form).strftime("%Y-%m-%d"))
        except ValueError:
            continue
    return None


def _task(row, mapping, lookup, status_map, assignee_map, order="dmy"):
    """The Orbit body for one row, the unknown status when there is one, and a note about a bad date."""
    def cell(field):
        return row.get(mapping.get(field) or "", "").strip()

    body = {"title": cell("title")}
    note, value = None, cell("status")
    status = status_map.get(value) or value
    found = lookup["statuses"].get(fold(status))
    unknown = value if value and not found else None
    body["status_id"] = found or lookup["first"]
    who = assignee_map.get(cell("assignee")) or cell("assignee")
    person = lookup["people"].get(fold(who))
    if person:
        body["assignee_ids"] = [person]
    if cell("description"):
        body["description"] = row.get(mapping["description"], "")
    if cell("due"):
        due = _due(cell("due"), order)
        if due:
            body["due_at"] = due
        else:
            note = "Due date not understood, left empty."
    try:
        points = float(cell("estimate").replace(",", "."))
        if 0 <= points <= 1000:
            body["estimate"] = int(points) if points == int(points) else points
    except ValueError:
        pass
    ids = [lookup["labels"][fold(t)] for t in re.split(r"[,;|]", cell("labels")) if fold(t).strip() in lookup["labels"]]
    if ids:
        body["label_ids"] = ids
    if PRIORITY.get(fold(cell("priority")).strip()):
        body["priority"] = PRIORITY[fold(cell("priority")).strip()]
    return body, unknown, note


def _lookup(orbit, base, project_id):
    statuses = orbit_list(orbit(f"{base}/projects/{project_id}/statuses"))
    people = {}
    members = orbit_list(orbit(f"{base}/members?limit=100"), lambda c: orbit(f"{base}/members?limit=100&cursor={c}"))
    for m in members:
        for key in (m.get("email"), m.get("name"), m.get("display_name")):
            if key:
                people.setdefault(fold(key), m["user_id"])
    try:
        path = f"{base}/projects/{project_id}/labels"
        labels = orbit_list(orbit(path), lambda c: orbit(f"{path}?cursor={c}"))
    except Exception:  # a project with no label list still imports
        labels = []
    return {"first": statuses[0]["id"] if statuses else None,
            "first_name": statuses[0]["name"] if statuses else None,
            "statuses": {**{fold(s["name"]): s["id"] for s in statuses}, **{fold(s["id"]): s["id"] for s in statuses}},
            "people": people, "labels": {fold(x["name"]): x["id"] for x in labels}}


def row_hash(project_id, row, n=0):
    return hashlib.sha256(json.dumps([project_id, row] + ([n] if n else []), ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def _claim(db, project_id, digest, import_id):
    """A pending claim older than 10 minutes is a crashed run's and is free again.
    Returns False when the row is taken or already imported, else (True, task id of a dead run or None)."""
    if db.execute("INSERT OR IGNORE INTO csv_import_rows (project_id, row_hash, import_id, created_at, state, claimed_at) "
                  "VALUES (?, ?, ?, ?, 'pending', ?)", (project_id, digest, import_id, now(), now())).rowcount:
        return True, None
    stale = (dates.now() - timedelta(minutes=10)).strftime("%Y-%m-%dT%H:%M:%SZ")
    if not db.execute("UPDATE csv_import_rows SET import_id = ?, claimed_at = ? WHERE project_id = ? AND row_hash = ? "
                      "AND state = 'pending' AND claimed_at < ?", (import_id, now(), project_id, digest, stale)).rowcount:
        return False
    return True, db.execute("SELECT task_id FROM csv_import_rows WHERE project_id = ? AND row_hash = ?",
                            (project_id, digest)).fetchone()[0]


def _touch(db, project_id, import_id):
    """Keeps this run's unfinished claims from looking crashed while a long import goes on."""
    db.execute("UPDATE csv_import_rows SET claimed_at = ? WHERE project_id = ? AND import_id = ? AND state = 'pending'",
               (now(), project_id, import_id))


def run(db, orbit, base, reader, project_id, body):
    _allow(reader)
    mapping, status_map, assignee_map = (body.get(k) or {} for k in ("mapping", "status_map", "assignee_map"))
    if not all(isinstance(m, dict) for m in (mapping, status_map, assignee_map)) or not all(
            isinstance(v, str) for m in (mapping, status_map, assignee_map) for v in m.values()):
        raise Refused(400, "Send the column mapping as an object.")
    _, table = parse(body.get("csv_text"))
    if not mapping.get("title"):
        raise Refused(400, "Choose the column that holds the title.")
    lookup = _lookup(orbit, base, project_id)
    import_id = uuid.uuid4().hex
    skipped, failed, warnings, unknown, jobs = 0, [], [], [], []
    order, ambiguous = _order(table, mapping.get("due"))
    if ambiguous:
        warnings.append({"row": 1, "reason": "Dates like 03/04/2025 are read day first"})
    seen = {}
    for number, row in enumerate(table, start=2):
        body_, bad_status, note = _task(row, mapping, lookup, status_map, assignee_map, order)
        same = seen[json.dumps(row, sort_keys=True)] = seen.get(json.dumps(row, sort_keys=True), -1) + 1
        digest = row_hash(project_id, row, same)
        claimed = body_["title"] and _claim(db, project_id, digest, import_id)
        if number % 100 == 0:
            _touch(db, project_id, import_id)
        if not claimed:
            skipped += 1
            continue
        if claimed[1]:  # a dead run already made this task: record it, do not make another
            db.execute("UPDATE csv_import_rows SET state = 'done' WHERE project_id = ? AND row_hash = ? AND import_id = ?",
                       (project_id, digest, import_id))
            skipped += 1
            continue
        if bad_status and bad_status not in unknown:
            unknown.append(bad_status)
        if note:
            warnings.append({"row": number, "reason": note})
        jobs.append((number, digest, {"project_id": project_id, **body_}))
    db.commit()

    def create(job):
        try:
            return orbit(f"{base}/tasks", "POST", job[2]).get("id"), None
        except Exception as error:
            return None, str(error) or "Orbit refused the task."

    created = 0
    with ThreadPoolExecutor(WORKERS) as pool:
        futures = {pool.submit(create, job): job for job in jobs}
        try:
            for count, future in enumerate(as_completed(futures), 1):
                number, digest, _ = futures[future]
                task_id, reason = future.result()
                # every statement names import_id: a run that lost its claim must not touch the new owner's row
                if reason:
                    # free the claim so the same file can be run again for the rows that failed
                    db.execute("DELETE FROM csv_import_rows WHERE project_id = ? AND row_hash = ? AND import_id = ?",
                               (project_id, digest, import_id))
                    failed.append({"row": number, "reason": reason})
                else:
                    created += 1
                    db.execute("UPDATE csv_import_rows SET task_id = ?, state = 'done' "
                               "WHERE project_id = ? AND row_hash = ? AND import_id = ?",
                               (task_id, project_id, digest, import_id))
                if count % 100 == 0:
                    _touch(db, project_id, import_id)
        except BaseException:
            pool.shutdown(wait=False, cancel_futures=True)
            raise
    failed.sort(key=lambda f: f["row"])
    done = {"import_id": import_id, "created": created, "skipped": skipped, "failed": failed,
            "warnings": warnings, "unknown_statuses": unknown,
            "first_status": lookup["first_name"]}
    db.execute("INSERT INTO csv_imports (id, project_id, workspace_id, user_id, result, created_at) VALUES (?, ?, ?, ?, ?, ?)",
               (import_id, project_id, reader.workspace_id, reader.user_id, json.dumps(done), now()))
    db.commit()
    return done


def result(db, reader, project_id, import_id):
    _allow(reader)
    found = rows(db, "SELECT result FROM csv_imports WHERE id = ? AND project_id = ? AND workspace_id = ?",
                 import_id, project_id, reader.workspace_id)
    if not found:
        raise Refused(404, "Not found")
    return json.loads(found[0]["result"])
