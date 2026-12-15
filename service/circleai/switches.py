"""The CircleAI features an admin can turn off, kept with the workspace settings."""
from . import settings
from .notes import Refused

KEYS = ("decisions", "context", "task_links", "my_tasks", "english")


def off(db, workspace_id):
    return settings.get(db, workspace_id).get("off", [])


def switch(db, reader, body):
    settings.admin(reader)
    key, on = body.get("feature"), body.get("on")
    if key not in KEYS or not isinstance(on, bool):
        raise Refused(400, "Pick a feature and say on or off")
    kept = [k for k in off(db, reader.workspace_id) if k != key] + ([] if on else [key])
    settings.put(db, reader, {"off": kept}, "settings.workspace")
    return {"off": kept}


def require(db, workspace_id, key):
    if key in off(db, workspace_id):
        raise Refused(403, "An admin of this workspace turned this off.")
