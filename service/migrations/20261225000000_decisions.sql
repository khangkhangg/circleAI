-- U10: a decision is replaced, never edited, so no column here is updated
CREATE TABLE decisions (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    why TEXT,
    by_name TEXT NOT NULL,
    note_id TEXT REFERENCES notes (id), -- a private note limits who reads the decision
    replaces TEXT UNIQUE REFERENCES decisions (id),
    entry_id TEXT REFERENCES context_entries (id),
    change TEXT, -- the scope change that came with it
    at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE TABLE decision_tasks (
    decision_id TEXT NOT NULL REFERENCES decisions (id),
    task_id TEXT NOT NULL,
    PRIMARY KEY (decision_id, task_id)
);
CREATE TABLE context_entries (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    section TEXT NOT NULL CHECK (section IN ('brief', 'rules', 'guardrails', 'policies', 'glossary')),
    removed INTEGER NOT NULL DEFAULT 0 CHECK (removed IN (0, 1))
);
CREATE TABLE context_versions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id TEXT NOT NULL REFERENCES context_entries (id),
    text TEXT NOT NULL,
    by_name TEXT NOT NULL,
    at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
