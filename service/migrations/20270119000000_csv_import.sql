-- one row per imported CSV row, so the same file run twice creates nothing new
CREATE TABLE csv_import_rows (
  project_id TEXT NOT NULL,
  row_hash TEXT NOT NULL,
  import_id TEXT NOT NULL,
  task_id TEXT,
  created_at TEXT NOT NULL,
  PRIMARY KEY (project_id, row_hash)
);

CREATE TABLE csv_imports (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  result TEXT NOT NULL,
  created_at TEXT NOT NULL
);
