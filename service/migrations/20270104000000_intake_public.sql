-- INTAKE-FORMS.md step 2: the public link (off for every form until the owner turns it on), the status page and replies.
ALTER TABLE intake_forms ADD COLUMN public INTEGER NOT NULL DEFAULT 0 CHECK (public IN (0, 1));
ALTER TABLE intake_forms ADD COLUMN slug TEXT; -- the long random part of the public link
CREATE UNIQUE INDEX intake_forms_slug ON intake_forms (slug) WHERE slug IS NOT NULL;

ALTER TABLE intake_tickets ADD COLUMN public INTEGER NOT NULL DEFAULT 0 CHECK (public IN (0, 1));
ALTER TABLE intake_tickets ADD COLUMN verified_at TEXT; -- a public ticket is held until the email is confirmed
ALTER TABLE intake_tickets ADD COLUMN token_hash TEXT; -- the status link in the email, never stored itself
ALTER TABLE intake_tickets ADD COLUMN ip_hash TEXT; -- for the limits only, dropped after 30 days
CREATE UNIQUE INDEX intake_tickets_token ON intake_tickets (token_hash) WHERE token_hash IS NOT NULL;

CREATE TABLE intake_replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id TEXT NOT NULL REFERENCES intake_tickets (id),
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  from_submitter INTEGER NOT NULL DEFAULT 0 CHECK (from_submitter IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX intake_replies_ticket ON intake_replies (ticket_id);

-- the captcha: its signing key, and the answers already used
CREATE TABLE intake_secrets (name TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE intake_solved (challenge TEXT PRIMARY KEY, at INTEGER NOT NULL);
