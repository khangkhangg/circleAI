"""Saved Objectives views: a short list of named filter sets, one list per person."""
import json

from .notes import Refused

MAX_VIEWS = 20


def listing(db, reader):
    row = db.execute("SELECT data FROM saved_views WHERE workspace_id = ? AND user_id = ?",
                     (reader.workspace_id, reader.user_id)).fetchone()
    return {"views": json.loads(row[0]) if row else []}


def replace(db, reader, body):
    """PUT the whole list. `query` is the page's own query string, so the web decides what a view holds."""
    views = body.get("views")
    if not isinstance(views, list) or len(views) > MAX_VIEWS:
        raise Refused(400, f"Keep at most {MAX_VIEWS} saved views")
    clean = []
    for view in views:
        name = str(view.get("name", "")).strip()[:60] if isinstance(view, dict) else ""
        query = view.get("query") if isinstance(view, dict) else None
        if not name or not isinstance(query, str) or len(query) > 500:
            raise Refused(400, "Give each saved view a name and its filters")
        clean.append({"name": name, "query": query})
    db.execute("INSERT INTO saved_views (workspace_id, user_id, data) VALUES (?, ?, ?) "
               "ON CONFLICT (workspace_id, user_id) DO UPDATE SET data = excluded.data",
               (reader.workspace_id, reader.user_id, json.dumps(clean)))
    return {"views": clean}
