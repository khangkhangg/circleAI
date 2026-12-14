-- when a job began and how long it took, in seconds: the minutes left come from these
ALTER TABLE jobs ADD COLUMN started_at REAL;
ALTER TABLE jobs ADD COLUMN took REAL;
