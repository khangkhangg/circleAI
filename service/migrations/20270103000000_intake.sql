-- INTAKE-FORMS.md step 1: forms for signed-in members and invited guests, and the tickets they send.
-- There is no public access value yet: the owner turns anonymous forms on per form in a later step.
CREATE TABLE intake_forms (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  milestone_id TEXT,
  title TEXT NOT NULL,
  intro TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL CHECK (kind IN ('bug', 'change', 'question')),
  access TEXT NOT NULL CHECK (access IN ('guests', 'members')),
  fields_json TEXT NOT NULL DEFAULT '[]',
  post_to TEXT, -- a chat channel id, NULL for off
  show_email INTEGER NOT NULL DEFAULT 0 CHECK (show_email IN (0, 1)),
  limit_hour INTEGER NOT NULL DEFAULT 5,
  closed_at TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX intake_forms_project ON intake_forms (workspace_id, project_id);

CREATE TABLE intake_tickets (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  form_id TEXT NOT NULL REFERENCES intake_forms (id),
  seq INTEGER NOT NULL, -- REQ-41 is seq 41 of the workspace
  submitter TEXT NOT NULL, -- "u:" and a user id, or "s:" and a share id
  submitter_name TEXT NOT NULL,
  submitter_email TEXT, -- only owners and admins read it
  guest INTEGER NOT NULL DEFAULT 0 CHECK (guest IN (0, 1)),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  answers_json TEXT NOT NULL DEFAULT '{}',
  severity TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'accepted', 'rejected', 'duplicate')),
  task_id TEXT,
  duplicate_of TEXT,
  reply TEXT,
  decided_by TEXT,
  decided_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (workspace_id, seq)
);
CREATE INDEX intake_tickets_form ON intake_tickets (form_id, submitter, created_at);
