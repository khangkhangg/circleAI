ALTER TABLE notes ADD COLUMN met_on TEXT;  -- the meeting day on the uploader's clock
ALTER TABLE notes ADD COLUMN drafted INTEGER NOT NULL DEFAULT 0 CHECK (drafted IN (0, 1));
ALTER TABLE notes ADD COLUMN summary TEXT;
UPDATE notes SET drafted = 1 WHERE id IN (SELECT note_id FROM proposals);
CREATE TABLE proposal_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    proposal_id TEXT NOT NULL REFERENCES proposals (id) ON DELETE CASCADE,
    author_id TEXT NOT NULL,
    author TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX proposal_comments_proposal ON proposal_comments (proposal_id);
