-- U11: what a guest with no account may send by their link, and what a lead may add to a link
ALTER TABLE shares ADD COLUMN proposal_ids TEXT NOT NULL DEFAULT '[]';
ALTER TABLE shares ADD COLUMN feature_ids TEXT NOT NULL DEFAULT '[]';
CREATE TABLE guest_replies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    share_id TEXT NOT NULL,
    item TEXT NOT NULL, -- a base task id, or a proposal id
    kind TEXT NOT NULL CHECK (kind IN ('comment', 'accept', 'decline')),
    text TEXT NOT NULL,
    at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE UNIQUE INDEX guest_answer ON guest_replies (share_id, item) WHERE kind != 'comment';
