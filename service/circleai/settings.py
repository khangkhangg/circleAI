"""Workspace settings an admin chooses: one JSON document per workspace."""
import base64
import json
import re
import shutil

from . import notes, retention
from .work import audit

DEFAULTS = {"logo": None, "licence": "", "max_upload_mb": 1024, "audio_days": None, "delete_clips": False,
            "export_by": "admins"}
MAGIC = {"png": b"\x89PNG", "jpeg": b"\xff\xd8\xff", "webp": b"RIFF"}
MAX_LOGO = 256 * 1024


def get(db, workspace_id):
    row = db.execute("SELECT data FROM settings WHERE workspace_id = ?", (workspace_id,)).fetchone()
    return DEFAULTS | json.loads(row[0] if row else "{}")


def put(db, reader, changes, action):
    """Merge in one statement; a null value removes what was stored."""
    db.execute("INSERT INTO settings (workspace_id, data) VALUES (?, json_patch('{}', ?)) "
               "ON CONFLICT (workspace_id) DO UPDATE SET data = json_patch(data, ?)",
               (reader.workspace_id, json.dumps(changes), json.dumps(changes)))
    audit(db, reader.workspace_id, reader.user_id, action, None)


def admin(reader):
    if reader.role not in ("owner", "admin"):
        raise notes.Refused(403, "Only the owner and admins can change settings.")


def view(db, reader):
    stored = get(db, reader.workspace_id)
    seen = {key: stored[key] for key in ("logo", "licence")}
    if reader.role in ("owner", "admin"):
        seen = {key: stored[key] for key in DEFAULTS}
        seen |= {"ffmpeg": bool(shutil.which("ffmpeg")), "audio_kept": retention.kept(db, reader.workspace_id)}
    return seen


def _logo(value):
    found = re.fullmatch(r"data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)", str(value))
    if not found or len(value) > MAX_LOGO * 4 // 3:
        return False
    try:
        return base64.b64decode(found[2], validate=True).startswith(MAGIC[found[1]])
    except ValueError:
        return False


RULES = {
    "logo": (lambda v: v is None or _logo(v), "Use a PNG, JPEG or WebP image up to 256 KB."),
    "licence": (lambda v: isinstance(v, str) and len(v) <= 5000, "Use at most 5,000 characters."),
    "max_upload_mb": (lambda v: type(v) is int and 1 <= v <= 4096, "Use a size from 1 to 4096 MB."),
    "audio_days": (lambda v: v in (None, 7, 30, 90), "Use 7, 30 or 90 days, or never."),
    "delete_clips": (lambda v: isinstance(v, bool), "Say yes or no."),
    "export_by": (lambda v: v in ("nobody", "owner", "admins"), "Choose who can export."),
}


def change(db, reader, body):
    admin(reader)
    changes = {key: body[key] for key in RULES if key in body}
    if not changes:
        raise notes.Refused(400, "Nothing to change")
    for key, value in changes.items():
        fits, message = RULES[key]
        if not fits(value):
            raise notes.Refused(400, message)
    if "export_by" in changes and reader.role != "owner":
        raise notes.Refused(403, "Only the owner decides who can export.")
    put(db, reader, changes, "settings.workspace")
    return view(db, reader)
