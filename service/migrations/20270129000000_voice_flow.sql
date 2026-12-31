-- Voice flow: a language chosen at upload, a note shared with the whole workspace, and the step a running job is on.
ALTER TABLE recordings ADD COLUMN language TEXT;
ALTER TABLE notes ADD COLUMN shared TEXT CHECK (shared IS NULL OR shared = 'workspace');
ALTER TABLE jobs ADD COLUMN stage TEXT;
