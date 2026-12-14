-- U18: comments on an objective or a project
CREATE TABLE planning_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('objective', 'project')),
    item_id TEXT NOT NULL,
    author_id TEXT NOT NULL,
    author TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX planning_comments_item ON planning_comments (workspace_id, kind, item_id);
