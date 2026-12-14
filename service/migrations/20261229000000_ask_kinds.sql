ALTER TABLE questions ADD COLUMN kind TEXT NOT NULL DEFAULT 'answer' CHECK (kind IN ('answer', 'research', 'suggest', 'draft'));
ALTER TABLE questions ADD COLUMN headings TEXT NOT NULL DEFAULT '[]'; -- the headings of a draft's template
ALTER TABLE questions ADD COLUMN target TEXT; -- the feature a PRD draft is for
ALTER TABLE questions ADD COLUMN sent_by TEXT; -- the name of the person who sent this copy (D167)
ALTER TABLE answers ADD COLUMN stopped INTEGER NOT NULL DEFAULT 0 CHECK (stopped IN (0, 1));
