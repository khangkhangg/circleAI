CREATE TABLE notes (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    project_id TEXT,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('meeting', 'one_to_one', 'voice_memo')),
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    second_person TEXT,
    names_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (names_confirmed IN (0, 1)),
    held INTEGER NOT NULL DEFAULT 0 CHECK (held IN (0, 1))
);
CREATE INDEX notes_workspace ON notes (workspace_id, project_id, created_at);
CREATE TABLE recordings (
    id TEXT PRIMARY KEY,
    note_id TEXT NOT NULL REFERENCES notes (id),
    file_name TEXT NOT NULL,
    size INTEGER NOT NULL CHECK (size > 0)
);
CREATE TABLE recording_chunks (
    recording_id TEXT NOT NULL REFERENCES recordings (id),
    seq INTEGER NOT NULL CHECK (seq >= 0),
    size INTEGER NOT NULL,
    PRIMARY KEY (recording_id, seq)
);
CREATE TABLE jobs (
    note_id TEXT PRIMARY KEY REFERENCES notes (id),
    state TEXT NOT NULL CHECK (state IN ('queued', 'running', 'done', 'failed')),
    error TEXT
);
CREATE TABLE transcript_lines (
    note_id TEXT NOT NULL REFERENCES notes (id),
    seq INTEGER NOT NULL,
    speaker TEXT NOT NULL,
    start_s REAL NOT NULL,
    end_s REAL NOT NULL,
    text TEXT NOT NULL,
    PRIMARY KEY (note_id, seq)
);
-- Names only. No voiceprint or other sound data about a person is stored (ruling 8).
CREATE TABLE voices (
    note_id TEXT NOT NULL REFERENCES notes (id),
    label TEXT NOT NULL,
    name TEXT NOT NULL,
    person_id TEXT,
    confirmed_by TEXT NOT NULL,
    PRIMARY KEY (note_id, label)
);
CREATE TABLE series_names (
    workspace_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    series TEXT NOT NULL,
    name TEXT NOT NULL,
    PRIMARY KEY (workspace_id, project_id, series, name)
);
