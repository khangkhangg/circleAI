-- U07: a recording made in the browser grows while it runs, so its size is known only at the end
ALTER TABLE recordings ADD COLUMN live INTEGER NOT NULL DEFAULT 0 CHECK (live IN (0, 1));
ALTER TABLE recordings ADD COLUMN by_name TEXT;
ALTER TABLE recordings ADD COLUMN heard_at TEXT; -- when the last piece arrived
ALTER TABLE recordings ADD COLUMN stopped INTEGER NOT NULL DEFAULT 0 CHECK (stopped IN (0, 1));
CREATE TABLE recording_people (
    recording_id TEXT NOT NULL REFERENCES recordings (id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    PRIMARY KEY (recording_id, user_id)
);
