-- restore drill status in the database, so any worker process can answer a status poll
CREATE TABLE drill_runs (
  id TEXT PRIMARY KEY,
  state TEXT NOT NULL,
  report TEXT,
  started_at TEXT NOT NULL
);
