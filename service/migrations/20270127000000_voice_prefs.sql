-- voice to text: what one person chose for themselves; the workspace defaults live in settings
CREATE TABLE voice_prefs (
  workspace_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (workspace_id, user_id)
);
