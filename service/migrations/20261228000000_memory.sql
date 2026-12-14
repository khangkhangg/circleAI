-- U16: the text memory has read, and its meaning as numbers. It is as sensitive as the text itself (D155).
CREATE TABLE memory_passages (
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    source_id TEXT NOT NULL, -- a note, task, page, decision, scope line, milestone or proposal
    seq INTEGER NOT NULL,
    version TEXT NOT NULL,
    text TEXT NOT NULL,
    model TEXT,
    embedding TEXT,
    PRIMARY KEY (workspace_id, source_id, seq)
);
-- D152: deleting a recording deletes its passages
CREATE TRIGGER memory_lines_deleted AFTER DELETE ON transcript_lines BEGIN
    DELETE FROM memory_passages WHERE source_id = old.note_id;
END;

-- U17: no quote is copied here, only the keys of the passages (D160)
CREATE TABLE questions (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    asker TEXT NOT NULL,
    text TEXT NOT NULL,
    at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE TABLE answers (
    question_id TEXT PRIMARY KEY REFERENCES questions (id) ON DELETE CASCADE,
    state TEXT NOT NULL CHECK (state IN ('writing', 'done', 'weak', 'nothing', 'failed')),
    sources TEXT NOT NULL,   -- JSON keys of the passages the model read, in their numbered order
    sentences TEXT NOT NULL DEFAULT '[]', -- JSON [{text, sources: [number]}]
    removed INTEGER NOT NULL DEFAULT 0,   -- sentences whose source number was not real
    seconds REAL,
    remote INTEGER NOT NULL DEFAULT 0 CHECK (remote IN (0, 1))
);
