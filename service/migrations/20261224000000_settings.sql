-- one JSON document per workspace; API keys in it are never sent back by the service
CREATE TABLE settings (
    workspace_id TEXT PRIMARY KEY,
    data TEXT NOT NULL
);

ALTER TABLE notes ADD COLUMN heard_by TEXT; -- the speech provider; NULL means the built-in sample transcript
ALTER TABLE recordings ADD COLUMN audio_deleted_at TEXT;

-- one notice email per person, note and kind
CREATE TABLE mail_sent (
    note_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    PRIMARY KEY (note_id, user_id, kind)
);
