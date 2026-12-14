-- U16: task comments as last read, so that a memory read does not ask the base app once per task again
CREATE TABLE comment_reads (
    workspace_id TEXT NOT NULL,
    task_id TEXT NOT NULL,
    read_at REAL NOT NULL,
    texts TEXT NOT NULL,
    PRIMARY KEY (workspace_id, task_id)
);
