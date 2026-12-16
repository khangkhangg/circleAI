-- U20: a key result may carry its own due date. Which way is better follows from start and target.
ALTER TABLE key_results ADD COLUMN due TEXT;
