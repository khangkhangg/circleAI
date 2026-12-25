-- workload: the estimate unit of a workspace, the capacity of a person, and asking a colleague for help
CREATE TABLE workload_setting (
  workspace_id TEXT PRIMARY KEY, unit TEXT NOT NULL DEFAULT 'points'
);
CREATE TABLE member_capacity (
  workspace_id TEXT NOT NULL, user_id TEXT NOT NULL, amount REAL NOT NULL,
  PRIMARY KEY (workspace_id, user_id)
);
CREATE TABLE help_request (
  id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL, from_user TEXT NOT NULL, to_user TEXT NOT NULL,
  task_id TEXT, message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL, decided_at TEXT
);
CREATE INDEX help_request_to ON help_request (workspace_id, to_user, status);
-- a small generic notice, since proposal_notices is tied to a recording
CREATE TABLE workload_notice (
  id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL, user_id TEXT NOT NULL, text TEXT NOT NULL,
  created_at TEXT NOT NULL, read_at TEXT
);
