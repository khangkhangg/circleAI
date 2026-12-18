-- The one key result a project, milestone or feature is meant to move. One link per item.
CREATE TABLE moves_links (
  workspace_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  ref_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  key_result_id TEXT NOT NULL REFERENCES key_results (id),
  PRIMARY KEY (workspace_id, kind, ref_id)
);
