"""The one reader rule (SPEC.md sections 3 and 4). Every read in the service passes can_read."""

from dataclasses import dataclass

STAFF = ("owner", "admin", "member")
NEVER_FOR_GUESTS = ("transcript", "audio", "note")


@dataclass(frozen=True)
class Reader:
    user_id: str
    workspace_id: str
    role: str


@dataclass(frozen=True)
class Item:
    workspace_id: str
    kind: str
    people: frozenset = frozenset()  # who said or owns it, or the people of a 1:1 or memo
    shared_with: frozenset = frozenset()


def can_read(reader: Reader, item: Item) -> bool:
    if reader.workspace_id != item.workspace_id or reader.role not in (*STAFF, "guest"):
        return False
    if item.kind in ("planning", "admin_planning"):  # D173, D174: no guest, and owners and admins only for the hidden
        return reader.role in (("owner", "admin") if item.kind == "admin_planning" else STAFF)
    listed = reader.user_id in item.people
    shared = reader.user_id in item.shared_with
    if item.kind == "one_to_one":
        return listed
    if item.kind == "voice_memo":
        return listed or shared
    if reader.role == "guest":
        return item.kind not in NEVER_FOR_GUESTS and (listed or shared)
    return True
