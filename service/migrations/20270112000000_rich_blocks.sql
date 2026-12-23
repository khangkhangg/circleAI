-- D250: rich text fields keep the editor's blocks (JSON) next to the markdown copy.
-- The markdown stays the copy that is searched and shown by old clients; a write with
-- markdown only sets the JSON back to NULL, so the two never disagree.
ALTER TABLE decisions ADD COLUMN why_json TEXT;
ALTER TABLE context_versions ADD COLUMN text_json TEXT;
ALTER TABLE check_ins ADD COLUMN note_json TEXT;
