-- saved Objectives views: the named filter sets one person keeps for themselves
CREATE TABLE saved_views (
  workspace_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (workspace_id, user_id)
);
