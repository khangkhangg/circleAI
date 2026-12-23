-- the build number an owner types on the Release page when the Test matrix has no Build column
CREATE TABLE quality_build (
  project_id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  build TEXT NOT NULL,
  at TEXT NOT NULL
);
