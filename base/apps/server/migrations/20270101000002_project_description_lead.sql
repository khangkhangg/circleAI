-- A project has an optional description and a lead (a workspace member).
ALTER TABLE projects ADD COLUMN description TEXT NOT NULL DEFAULT '';
ALTER TABLE projects ADD COLUMN lead_id TEXT REFERENCES users(id) ON DELETE SET NULL;
