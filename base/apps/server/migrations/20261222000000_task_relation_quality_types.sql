-- Task relations also store 'tests' (the source task tests the target) and 'causes' (the source task caused the
-- target, usually a bug). SQLite cannot alter a CHECK constraint, so the table is rebuilt as in
-- 20261217000000_task_commented_notice. Nothing else references task_relations; its indexes and triggers are
-- recreated after the rows are copied back, exactly as 0021 made them.
PRAGMA defer_foreign_keys = ON;

CREATE TABLE task_relations_backup AS SELECT * FROM task_relations;
DROP TABLE task_relations;

CREATE TABLE task_relations (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    related_task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('blocks', 'related', 'duplicate', 'tests', 'causes')),
    previous_status_id TEXT REFERENCES task_statuses(id) ON DELETE SET NULL,
    created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    created_at INTEGER NOT NULL,
    CHECK (task_id <> related_task_id),
    CHECK (type = 'duplicate' OR previous_status_id IS NULL),
    CHECK (type <> 'related' OR task_id < related_task_id)
);

INSERT INTO task_relations (id, workspace_id, task_id, related_task_id, type, previous_status_id, created_by, created_at)
SELECT id, workspace_id, task_id, related_task_id, type, previous_status_id, created_by, created_at
FROM task_relations_backup;
DROP TABLE task_relations_backup;

-- One relation per unordered pair, whatever its type (this also rejects blocks 2-cycles).
CREATE UNIQUE INDEX task_relations_pair
    ON task_relations (min(task_id, related_task_id), max(task_id, related_task_id));
-- A task duplicates at most one other task.
CREATE UNIQUE INDEX task_relations_one_duplicate
    ON task_relations (task_id) WHERE type = 'duplicate';
CREATE INDEX task_relations_task ON task_relations (task_id, type);
CREATE INDEX task_relations_related ON task_relations (related_task_id, type);

CREATE TRIGGER task_relations_validate_scope_insert
BEFORE INSERT ON task_relations
WHEN NOT EXISTS (
    SELECT 1 FROM tasks WHERE tasks.id = NEW.task_id AND tasks.workspace_id = NEW.workspace_id
) OR NOT EXISTS (
    SELECT 1 FROM tasks WHERE tasks.id = NEW.related_task_id AND tasks.workspace_id = NEW.workspace_id
)
BEGIN
    SELECT RAISE(ABORT, 'task relation tasks must belong to the workspace');
END;

CREATE TRIGGER task_relations_validate_scope_update
BEFORE UPDATE OF workspace_id, task_id, related_task_id ON task_relations
WHEN NOT EXISTS (
    SELECT 1 FROM tasks WHERE tasks.id = NEW.task_id AND tasks.workspace_id = NEW.workspace_id
) OR NOT EXISTS (
    SELECT 1 FROM tasks WHERE tasks.id = NEW.related_task_id AND tasks.workspace_id = NEW.workspace_id
)
BEGIN
    SELECT RAISE(ABORT, 'task relation tasks must belong to the workspace');
END;

-- Duplicates never chain: the target is not itself a duplicate, and nothing points at the duplicate.
CREATE TRIGGER task_relations_duplicate_chain_insert
BEFORE INSERT ON task_relations
WHEN NEW.type = 'duplicate' AND (
    EXISTS (SELECT 1 FROM task_relations
            WHERE task_relations.task_id = NEW.related_task_id AND task_relations.type = 'duplicate')
    OR EXISTS (SELECT 1 FROM task_relations
               WHERE task_relations.related_task_id = NEW.task_id AND task_relations.type = 'duplicate')
)
BEGIN
    SELECT RAISE(ABORT, 'duplicate relations cannot chain');
END;

CREATE TRIGGER task_relations_duplicate_chain_update
BEFORE UPDATE OF task_id, related_task_id, type ON task_relations
WHEN NEW.type = 'duplicate' AND (
    EXISTS (SELECT 1 FROM task_relations
            WHERE task_relations.id <> NEW.id
              AND task_relations.task_id = NEW.related_task_id AND task_relations.type = 'duplicate')
    OR EXISTS (SELECT 1 FROM task_relations
               WHERE task_relations.id <> NEW.id
                 AND task_relations.related_task_id = NEW.task_id AND task_relations.type = 'duplicate')
)
BEGIN
    SELECT RAISE(ABORT, 'duplicate relations cannot chain');
END;
