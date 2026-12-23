-- QA-PLAN 4 and 5: required signers, sign-offs, manual gate checks, recorded releases,
-- the daily quality snapshot, the weekly summary and its Inbox notice.
CREATE TABLE quality_signers (
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  PRIMARY KEY (project_id, user_id)
);

-- one row per signing; a recorded release closes the open ones (release_id), an undo marks undone
CREATE TABLE quality_signoffs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  vote TEXT NOT NULL CHECK (vote IN ('go', 'no_go')),
  at TEXT NOT NULL,
  undone INTEGER NOT NULL DEFAULT 0,
  release_id TEXT
);

CREATE TABLE quality_checks (
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  key TEXT NOT NULL,
  done INTEGER NOT NULL,
  by_id TEXT NOT NULL,
  at TEXT NOT NULL,
  PRIMARY KEY (project_id, key)
);

-- the evidence kept with a Go or no-go decision: counts, checks and sign-offs as they stood
CREATE TABLE quality_releases (
  decision_id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  verdict TEXT NOT NULL CHECK (verdict IN ('go', 'no_go')),
  build TEXT,
  evidence TEXT NOT NULL,
  by_id TEXT NOT NULL,
  at TEXT NOT NULL
);

CREATE TABLE quality_snapshots (
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  day TEXT NOT NULL,
  body TEXT NOT NULL,
  PRIMARY KEY (project_id, day)
);

CREATE TABLE quality_summaries (
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  week TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (project_id, week)
);

CREATE TABLE quality_notices (
  user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  week TEXT NOT NULL,
  title TEXT NOT NULL,
  lines TEXT NOT NULL,
  created_at TEXT NOT NULL,
  read_at TEXT,
  PRIMARY KEY (user_id, project_id, week)
);
