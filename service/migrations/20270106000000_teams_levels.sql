-- Teams, and where an objective sits: a company, team or personal objective, with an optional parent one level up.
CREATE TABLE teams (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  name TEXT NOT NULL,
  deleted_at TEXT
);
CREATE TABLE team_members (
  team_id TEXT NOT NULL REFERENCES teams (id),
  user_id TEXT NOT NULL,
  PRIMARY KEY (team_id, user_id)
);
ALTER TABLE objectives ADD COLUMN level TEXT NOT NULL DEFAULT 'company' CHECK (level IN ('company', 'team', 'person'));
ALTER TABLE objectives ADD COLUMN team_id TEXT REFERENCES teams (id);
ALTER TABLE objectives ADD COLUMN parent_id TEXT REFERENCES objectives (id);
