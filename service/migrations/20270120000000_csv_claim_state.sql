-- 'pending' rows are claimed but not yet a task; older than 10 minutes they are free again
ALTER TABLE csv_import_rows ADD COLUMN state TEXT NOT NULL DEFAULT 'done';
ALTER TABLE csv_import_rows ADD COLUMN claimed_at TEXT;
