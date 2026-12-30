-- A project may belong to one team, and a chat channel may link to one project.
ALTER TABLE project_values ADD COLUMN team_id TEXT;
CREATE TABLE channel_projects (
  workspace_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  PRIMARY KEY (workspace_id, channel_id)
);
