-- calendar feed: only the SHA-256 of the link's token is kept, so the link cannot be read back
CREATE TABLE calendar_tokens (
  user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  events TEXT NOT NULL DEFAULT '[]',
  refreshed_at TEXT,
  PRIMARY KEY (workspace_id, user_id)
);
