-- INTAKE-FORMS.md: file fields. Files wait here without a ticket until the sender sends the form; the hourly job drops the ones left over.
CREATE TABLE intake_files (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  form_id TEXT NOT NULL REFERENCES intake_forms (id),
  ticket_id TEXT REFERENCES intake_tickets (id),
  owner TEXT NOT NULL, -- who uploaded it, in the same form as the ticket's submitter
  name TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX intake_files_ticket ON intake_files (ticket_id);
CREATE INDEX intake_files_form ON intake_files (form_id, owner, created_at);
