CREATE TABLE feature_marks (
    workspace_id TEXT NOT NULL,
    task_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    marked_by TEXT NOT NULL,
    at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (workspace_id, task_id)
);
CREATE INDEX feature_marks_project ON feature_marks (workspace_id, project_id);
