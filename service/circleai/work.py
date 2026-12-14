"""Work list data the base app does not have: which parent tasks are features."""


def features(db, workspace_id, project_id):
    rows = db.execute("SELECT task_id FROM feature_marks WHERE workspace_id = ? AND project_id = ? ORDER BY at, task_id", (workspace_id, project_id))
    return [row[0] for row in rows]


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
