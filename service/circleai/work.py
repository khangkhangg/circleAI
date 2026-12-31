"""Work list data the base app does not have: which parent tasks are features."""


def features(db, workspace_id, project_id):
    rows = db.execute("SELECT task_id FROM feature_marks WHERE workspace_id = ? AND project_id = ? ORDER BY at, task_id", (workspace_id, project_id))
    return [row[0] for row in rows]


def feature_counts(tasks, marked, statuses):
    """Findings 76, 77, 83-86: each feature's own tasks, done and all, counted from every task the base app holds."""
    counts = {f: {"done": 0, "total": 0} for f in marked}
    for task in tasks:
        status = statuses.get(task.get("status_id"), {})
        count = counts.get(task.get("parent_task_id"))
        if count is None or status.get("category") in ("cancelled", "duplicate"):
            continue
        count["total"] += 1
        count["done"] += status.get("category") == "completed"
    return counts


def under_features(tasks, marked):
    """D102 revised 2: every task counts, sub-tasks too; only marked feature containers do not.
    A task counts in its own milestone, else its parent's (up the chain)."""
    by_id = {t["id"]: t for t in tasks}

    def milestone(task):
        for _ in range(8):
            if task.get("milestone_id"):
                return task["milestone_id"]
            task = by_id.get(task.get("parent_task_id"))
            if task is None:
                return None
        return None

    return [{**t, "milestone_id": milestone(t)} for t in tasks if t["id"] not in marked]


def ai_tasks(db, workspace_id, project_id):
    """Tasks a proposal created and nobody undid, for the AI badge."""
    found = db.execute("SELECT c.orbit_id FROM changes c JOIN proposals p ON p.id = c.proposal_id JOIN notes n ON n.id = p.note_id "
                       "WHERE n.workspace_id = ? AND COALESCE(p.task_project_id, n.project_id) = ? AND c.target = 'created' AND c.undone_at IS NULL ORDER BY c.id", (workspace_id, project_id))
    return [row[0] for row in found]


def audit(db, workspace_id, user_id, action, target):
    db.execute("INSERT INTO audit_events (workspace_id, actor_id, action, target) VALUES (?, ?, ?, ?)", (workspace_id, user_id, action, target))


def mark(db, workspace_id, task_id, project_id, user_id):
    db.execute("INSERT OR REPLACE INTO feature_marks (workspace_id, task_id, project_id, marked_by) VALUES (?, ?, ?, ?)", (workspace_id, task_id, project_id, user_id))
    audit(db, workspace_id, user_id, "feature.mark", task_id)


def unmark(db, workspace_id, task_id, user_id):
    db.execute("DELETE FROM feature_marks WHERE workspace_id = ? AND task_id = ?", (workspace_id, task_id))
    audit(db, workspace_id, user_id, "feature.unmark", task_id)
