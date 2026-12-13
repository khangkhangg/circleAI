CREATE TABLE audit_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT,
    at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit_events
BEGIN SELECT RAISE(ABORT, 'audit rows cannot change'); END;
CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit_events
BEGIN SELECT RAISE(ABORT, 'audit rows cannot be removed'); END;
-- INSERT OR REPLACE removes the old row without firing the delete trigger
CREATE TRIGGER audit_no_replace BEFORE INSERT ON audit_events
WHEN EXISTS (SELECT 1 FROM audit_events WHERE id = NEW.id)
BEGIN SELECT RAISE(ABORT, 'audit rows cannot change'); END;

CREATE TABLE project_rules (
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    access TEXT NOT NULL DEFAULT 'workspace' CHECK (access IN ('workspace', 'invited')),
    guests INTEGER NOT NULL DEFAULT 0 CHECK (guests IN (0, 1)),
    ai TEXT NOT NULL DEFAULT 'workspace' CHECK (ai IN ('workspace', 'off')),
    audio_delete_days INTEGER CHECK (audio_delete_days IN (7, 30, 90)), -- NULL is never
    PRIMARY KEY (workspace_id, project_id)
);
