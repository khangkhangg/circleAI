-- One notice per person a recording's proposals landed on: how many wait for them and from which recording.
CREATE TABLE proposal_notices (
    user_id TEXT NOT NULL,
    note_id TEXT NOT NULL,
    workspace_id TEXT NOT NULL,
    title TEXT NOT NULL,
    count INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    read_at TEXT,
    PRIMARY KEY (user_id, note_id)
);
