-- One 24-hour reminder per person and recording, so the job never repeats itself.
CREATE TABLE note_reminders (
  user_id TEXT NOT NULL,
  note_id TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  PRIMARY KEY (user_id, note_id)
);
