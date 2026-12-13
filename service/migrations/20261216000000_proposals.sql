CREATE TABLE proposals (
    id TEXT PRIMARY KEY,
    note_id TEXT NOT NULL REFERENCES notes (id),
    kind TEXT NOT NULL CHECK (kind IN ('task', 'date_change')),
    title TEXT NOT NULL,
    owner TEXT,
    owner_id TEXT, -- set only when a person picked the owner by hand
    own INTEGER NOT NULL CHECK (own IN (0, 1)), -- the owner is whoever said the line
    due TEXT,
    words TEXT, -- the date as it was said
    open_tasks INTEGER, -- open tasks in the milestone a date change moves, counted by code
    was TEXT, -- the date a date change moves from
    state TEXT NOT NULL DEFAULT 'draft'
        CHECK (state IN ('draft', 'proposed', 'applied', 'accepted', 'declined', 'undone')),
    decided_by TEXT, -- NULL when the AI applied it alone
    decided_at TEXT,
    reason TEXT,
    sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX proposals_note ON proposals (note_id, state);

-- the speaker is read from the line, so moving a line moves its task
CREATE TABLE proofs (
    proposal_id TEXT PRIMARY KEY REFERENCES proposals (id) ON DELETE CASCADE,
    seq INTEGER NOT NULL,
    quote TEXT NOT NULL
);

CREATE TABLE changes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    proposal_id TEXT NOT NULL REFERENCES proposals (id),
    target TEXT NOT NULL CHECK (target IN ('created', 'task', 'milestone')),
    orbit_id TEXT NOT NULL,
    old_value TEXT,
    new_value TEXT,
    version INTEGER NOT NULL, -- Orbit's version after the change; a later one means a person edited it
    undone_at TEXT
);
CREATE INDEX changes_orbit ON changes (orbit_id);
