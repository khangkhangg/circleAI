-- SQLite
-- Release notes (public changelog): a note per release, its lines, and the note each person saw last.
-- Postgres: the same change as apps/server/migrations/postgres/20270101000000_release_notes.sql
CREATE TABLE release_notes (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  release_id TEXT,
  slug TEXT NOT NULL CHECK (length(slug) BETWEEN 1 AND 60),
  version TEXT NOT NULL CHECK (length(version) BETWEEN 1 AND 40),
  title_en TEXT NOT NULL CHECK (length(title_en) <= 160),
  title_vi TEXT NOT NULL DEFAULT '' CHECK (length(title_vi) <= 160),
  summary_en TEXT NOT NULL DEFAULT '' CHECK (length(summary_en) <= 600),
  summary_vi TEXT NOT NULL DEFAULT '' CHECK (length(summary_vi) <= 600),
  image_url TEXT CHECK (image_url IS NULL OR length(image_url) <= 2048),
  image_alt_en TEXT NOT NULL DEFAULT '' CHECK (length(image_alt_en) <= 240),
  image_alt_vi TEXT NOT NULL DEFAULT '' CHECK (length(image_alt_vi) <= 240),
  status TEXT NOT NULL CHECK (status IN ('draft', 'in_review', 'published', 'archived')),
  published_at INTEGER,
  published_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  public_updated_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE UNIQUE INDEX release_notes_slug ON release_notes (slug);
CREATE INDEX release_notes_project ON release_notes (project_id, created_at);
CREATE INDEX release_notes_public ON release_notes (workspace_id, status, published_at);

CREATE TABLE release_note_items (
  id TEXT PRIMARY KEY,
  note_id TEXT NOT NULL REFERENCES release_notes(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('new', 'improved', 'fixed', 'security')),
  text_en TEXT NOT NULL CHECK (length(text_en) BETWEEN 1 AND 400),
  text_vi TEXT NOT NULL DEFAULT '' CHECK (length(text_vi) <= 400),
  ai_drafted INTEGER NOT NULL DEFAULT 0 CHECK (ai_drafted IN (0, 1))
);

CREATE INDEX release_note_items_note ON release_note_items (note_id, position);

CREATE TABLE release_note_seen (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  note_id TEXT NOT NULL,
  seen_at INTEGER NOT NULL
);
