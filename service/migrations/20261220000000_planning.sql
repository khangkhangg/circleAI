-- U18: objectives, key results, check-ins, what a project serves and is worth, and the rows a person set aside
CREATE TABLE objectives (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    period TEXT NOT NULL,  -- "2026-Q4" or "2026"
    name TEXT NOT NULL,
    visible TEXT NOT NULL DEFAULT 'everyone' CHECK (visible IN ('everyone', 'admins')),
    owner_id TEXT NOT NULL,
    position INTEGER NOT NULL
);
CREATE TABLE key_results (
    id TEXT PRIMARY KEY,
    objective_id TEXT NOT NULL REFERENCES objectives (id),
    name TEXT NOT NULL,
    unit TEXT NOT NULL DEFAULT 'number' CHECK (unit IN ('number', 'percent', 'money', 'done')),
    how TEXT NOT NULL DEFAULT 'typed' CHECK (how IN ('typed', 'project', 'milestone', 'on_time', 'sum')),
    project_id TEXT,
    milestone_id TEXT,
    start REAL NOT NULL DEFAULT 0,
    target REAL,
    owner_id TEXT NOT NULL,
    position INTEGER NOT NULL,
    final REAL,    -- kept when the period closes
    result TEXT CHECK (result IN ('achieved', 'missed'))
);
CREATE TABLE check_ins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key_result_id TEXT NOT NULL REFERENCES key_results (id),
    value REAL NOT NULL,
    note TEXT,
    by_id TEXT NOT NULL,
    by_name TEXT NOT NULL,
    at TEXT NOT NULL
);
CREATE TABLE closed_periods (
    workspace_id TEXT NOT NULL, period TEXT NOT NULL, by_name TEXT NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (workspace_id, period)
);
CREATE TABLE serves_links (
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    objective_id TEXT NOT NULL REFERENCES objectives (id),
    PRIMARY KEY (project_id, objective_id)
);
CREATE TABLE project_values (
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    rank INTEGER,
    why TEXT,
    value REAL,
    cost REAL,
    lead_id TEXT,
    typed_by TEXT,
    typed_at TEXT,
    PRIMARY KEY (workspace_id, project_id)
);
CREATE TABLE insight_states (
    workspace_id TEXT NOT NULL, key TEXT NOT NULL,
    until TEXT,  -- a period for "Hide until next quarter", NULL for "Needs none"
    PRIMARY KEY (workspace_id, key)
);
