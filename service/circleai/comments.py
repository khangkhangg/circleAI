"""Comments on objectives and projects. A person reads them only where they can open the item."""
from .notes import Refused, rows
from .objectives import sees


def _check(base, kind, item_id):
    reader = base.reader
    if reader.role != "guest":
        if kind == "project" and item_id in base.projects:
            return
        if kind == "objective":
            found = rows(base.db, "SELECT * FROM objectives WHERE id = ? AND workspace_id = ? AND deleted_at IS NULL", item_id, reader.workspace_id)
            if found and sees(reader, found[0]):
                return
    raise Refused(404, "Not found")


def listing(base, kind, item_id):
    _check(base, kind, item_id)
    return rows(base.db, "SELECT id, author, body, created_at FROM planning_comments "
                         "WHERE workspace_id = ? AND kind = ? AND item_id = ? ORDER BY id",
                base.reader.workspace_id, kind, item_id)


def add(base, kind, item_id, body, name):
    _check(base, kind, item_id)
    if not isinstance(body, str) or not body.strip():
        raise Refused(400, "Write a comment first")
    base.db.execute("INSERT INTO planning_comments (workspace_id, kind, item_id, author_id, author, body) "
                    "VALUES (?, ?, ?, ?, ?, ?)",
                    (base.reader.workspace_id, kind, item_id, base.reader.user_id, name, body.strip()[:2000]))
