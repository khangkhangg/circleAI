-- A deleted key result is hidden, not removed, so Undo can bring it back with its check-ins.
ALTER TABLE key_results ADD COLUMN deleted_at TEXT;
