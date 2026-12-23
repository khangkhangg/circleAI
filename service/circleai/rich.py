"""The editor's blocks kept next to a markdown field, so colours, tables and mentions survive a reload (D250)."""
import json

from .notes import Refused

LIMIT = 200_000


def blocks(body, key):
    """The block JSON to store, or None. The markdown stays the copy that is searched and read by old clients."""
    value = body.get(key)
    if isinstance(value, str) and value.strip():
        try:
            value = json.loads(value)
        except ValueError:
            raise Refused(400, "That text could not be saved") from None
    if not isinstance(value, list) or not value:
        return None
    text = json.dumps(value, separators=(",", ":"), ensure_ascii=False)
    if len(text) > LIMIT:
        raise Refused(400, "That text is too long")
    return text


def load(text):
    return json.loads(text) if text else None
