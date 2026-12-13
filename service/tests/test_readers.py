import unittest

from circleai.readers import Item, Reader, can_read


def item(kind, people=(), shared=(), workspace="w1"):
    return Item(workspace, kind, frozenset(people), frozenset(shared))


class CanRead(unittest.TestCase):
    def test_other_workspace_is_refused(self):
        self.assertFalse(can_read(Reader("u1", "w1", "owner"), item("task", workspace="w2")))

    def test_guest_gets_own_and_shared_items_only(self):
        guest = Reader("g", "w1", "guest")
        self.assertFalse(can_read(guest, item("task")))
        self.assertTrue(can_read(guest, item("task", people=["g"])))
        self.assertTrue(can_read(guest, item("task", shared=["g"])))
        for kind in ("transcript", "audio", "note"):
            self.assertFalse(can_read(guest, item(kind, people=["g"], shared=["g"])), kind)

    def test_one_to_one_outsider_is_refused(self):
        note = item("one_to_one", people=["a", "b"], shared=["owner"])
        self.assertTrue(can_read(Reader("a", "w1", "member"), note))
        self.assertFalse(can_read(Reader("owner", "w1", "owner"), note))

    def test_voice_memo_is_for_its_author_until_shared(self):
        member = Reader("m", "w1", "member")
        self.assertFalse(can_read(member, item("voice_memo", people=["a"])))
        self.assertTrue(can_read(member, item("voice_memo", people=["a"], shared=["m"])))

    def test_unknown_role_is_refused(self):
        self.assertFalse(can_read(Reader("u", "w1", "robot"), item("task")))


if __name__ == "__main__":
    unittest.main()
