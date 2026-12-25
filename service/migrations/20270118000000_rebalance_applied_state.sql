-- assignees each task had right after apply, so undo only restores tasks nobody changed since
ALTER TABLE rebalance_apply ADD COLUMN applied_state TEXT;
