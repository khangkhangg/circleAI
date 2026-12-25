-- Found by tests/test_scale_large.py: each of these reads was a full table scan.
CREATE INDEX IF NOT EXISTS changes_proposal ON changes (proposal_id, undone_at);
CREATE INDEX IF NOT EXISTS recordings_note ON recordings (note_id);
CREATE INDEX IF NOT EXISTS workload_notice_user ON workload_notice (workspace_id, user_id, created_at);
CREATE INDEX IF NOT EXISTS quality_signoffs_project ON quality_signoffs (project_id, undone, release_id);
CREATE INDEX IF NOT EXISTS quality_releases_project ON quality_releases (project_id, at);
