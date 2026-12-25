-- one row per applied rebalance, so an owner can undo it
CREATE TABLE rebalance_apply (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  actor TEXT NOT NULL,
  moves TEXT NOT NULL,
  created_at TEXT NOT NULL,
  undone_at TEXT
);
