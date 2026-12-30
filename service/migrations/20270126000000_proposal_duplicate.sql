-- D-UNK12: a task proposal that repeats an open task names it
ALTER TABLE proposals ADD COLUMN duplicate_of TEXT;
ALTER TABLE proposals ADD COLUMN duplicate_key TEXT;
ALTER TABLE proposals ADD COLUMN duplicate_title TEXT;
