-- U11: the token itself is never stored; snapshot is the copy the public page serves
CREATE TABLE shares (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    guest_name TEXT NOT NULL,
    email TEXT,
    task_ids TEXT NOT NULL DEFAULT '[]',
    decision_ids TEXT NOT NULL DEFAULT '[]',
    snapshot TEXT NOT NULL DEFAULT '{}',
    by_name TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    revoked_at TEXT
);
