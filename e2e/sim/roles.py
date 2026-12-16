"""Role matrix from the service's own read rule (no server, no email). Run from the repo root: python e2e/sim/roles.py"""
import sys
sys.path.insert(0, "service")
from circleai.readers import Reader, Item, can_read

roles = ["owner", "admin", "member", "guest"]
kinds = ["transcript", "audio", "note", "planning", "admin_planning", "one_to_one", "voice_memo"]
print("| Item | " + " | ".join(roles) + " | other workspace |")
print("| --- |" + " --- |" * (len(roles) + 1))
for kind in kinds:
    for shared in (False, True):
        item = Item("w1", kind, frozenset({"sim-x"}), frozenset({"u"}) if shared else frozenset())
        cells = ["yes" if can_read(Reader("u", "w1", r), item) else "no" for r in roles]
        other = "yes" if can_read(Reader("u", "w2", "owner"), item) else "no"
        print(f"| {kind}{' (shared with them)' if shared else ''} | " + " | ".join(cells) + f" | {other} |")
