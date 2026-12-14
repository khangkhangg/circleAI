-- a line of a feature's "Requirements" list that has a task, or one that somebody declined (no task)
CREATE TABLE requirement_links (
    workspace_id TEXT NOT NULL,
    feature_id TEXT NOT NULL,
    task_id TEXT, -- NULL when the proposed task for the line was declined
    line TEXT NOT NULL,
    by_user TEXT NOT NULL,
    UNIQUE (workspace_id, feature_id, task_id, line)
);
CREATE UNIQUE INDEX requirement_of_task ON requirement_links (workspace_id, task_id) WHERE task_id IS NOT NULL;
