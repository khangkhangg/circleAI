-- the project a person picked at accept, for a note that has none. The note itself stays where it was
ALTER TABLE proposals ADD COLUMN task_project_id TEXT;
