-- U15: saved templates, and what a preset made so that it can be undone
CREATE TABLE templates (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('feature', 'task', 'doc', 'note')),
    name TEXT NOT NULL,
    scope TEXT NOT NULL CHECK (scope IN ('me', 'project', 'workspace')),
    project_id TEXT,
    content TEXT NOT NULL, -- {"headings": [], "tasks": []}
    private INTEGER NOT NULL DEFAULT 0 CHECK (private IN (0, 1)), -- from a private note, so never wider than 'me'
    maker_id TEXT NOT NULL,
    maker_name TEXT NOT NULL,
    changed_by TEXT NOT NULL,
    changed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE TABLE preset_runs (
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    maker_id TEXT NOT NULL,
    made TEXT NOT NULL, -- {"tasks": [{id, version, parent}], "milestones": [{id, version}]}
    at INTEGER NOT NULL,
    PRIMARY KEY (workspace_id, project_id)
);
