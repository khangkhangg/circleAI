-- a release is a named record with a launch date and a status; its scope is a set of milestones plus an optional label
CREATE TABLE release (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  launch_date TEXT,
  status TEXT NOT NULL DEFAULT 'planned',
  label TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX release_project ON release (project_id);
-- one milestone belongs to at most one release
CREATE TABLE release_milestone (
  release_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  milestone_id TEXT NOT NULL,
  PRIMARY KEY (project_id, milestone_id)
);
-- every scope change, with the people whose sign-offs it cleared
CREATE TABLE release_scope_log (
  release_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  at TEXT NOT NULL,
  scope TEXT NOT NULL,
  cleared TEXT NOT NULL
);
