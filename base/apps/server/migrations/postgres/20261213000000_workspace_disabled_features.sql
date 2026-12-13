-- The Orbit features the workspace has turned off, a JSON array of keys. Empty: all on.
ALTER TABLE workspaces ADD COLUMN disabled_features TEXT NOT NULL DEFAULT '[]';
