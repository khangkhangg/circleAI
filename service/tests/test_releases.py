import unittest
from circleai import objectives, quality, releases
from circleai.db import connect
from circleai.notes import Refused
from tests.test_quality import DANIEL, HANA, LUKAS, TODAY, case, tasks, world

MILESTONES = [{"id": "m1", "name": "Beta", "target_at": "2027-02-01"}, {"id": "m2", "name": "GA", "target_at": "2027-03-01"}]


class Releases(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        quality._COUNTS.clear()
        items = tasks(("Crash", ["lb", "s1"], "2026-12-22", False), ("Slot", ["lb", "s1"], "2026-12-20", False),
                      ("Typo", ["lb", "s4"], "2026-12-20", False))
        for t, m in zip(items, ["m1", "m2", "m2"]):
            t["milestone_id"] = m
        self.items = items

    def base(self, reader=HANA):
        inner = world(self.items, [case("A", "p", "1", "2026-12-22")])
        orbit = lambda path, method="GET", body=None: (
            {"items": MILESTONES, "next_cursor": None} if "/milestones" in path else inner(path, method, body))
        return objectives.Base(self.db, reader, orbit, "/b")

    def make(self, name="v1.4", **body):
        return releases.create(self.db, HANA, "p1", {"name": name, **body})["id"]

    def test_create_patch_delete_and_roles(self):
        rid = self.make(launch_date="2027-03-01")
        releases.patch(self.db, HANA, "p1", rid, {"status": "shipped", "name": "v1.5"})
        got = releases.listing(self.db, self.base(), "p1")["releases"][0]
        self.assertEqual((got["name"], got["status"], got["launch_date"]), ("v1.5", "shipped", "2027-03-01"))
        for bad in ({"name": ""}, {"name": "x", "status": "nope"}, {"name": "x", "launch_date": "soon"}):
            with self.assertRaises(Refused):
                releases.create(self.db, HANA, "p1", bad)
        with self.assertRaises(Refused):
            releases.create(self.db, DANIEL, "p1", {"name": "x"})
        releases.delete(self.db, HANA, "p1", rid)
        self.assertEqual(releases.listing(self.db, self.base(), "p1")["releases"], [])

    def test_listing_counts_tasks_per_milestone(self):
        got = releases.listing(self.db, self.base(), "p1")
        self.assertEqual((got["task_counts"], got["task_total"]), ({"m1": 1, "m2": 2}, len(self.items)))

    def test_scope_limits_the_gate_and_warns_about_outside_sev1(self):
        whole = quality.release(self.db, self.base(), HANA, "p1", TODAY)
        self.assertEqual(whole["bugs"]["open"], 3)
        rid = self.make()
        releases.put_scope(self.db, self.base(), HANA, "p1", rid, {"milestone_ids": ["m1"]})
        gate = quality.release(self.db, self.base(), HANA, "p1", TODAY, rid)
        self.assertEqual(gate["bugs"]["open"], 1)
        self.assertEqual(gate["outside"], ["Slot"])
        self.assertEqual(gate["release"]["name"], "v1.4")
        self.assertEqual(quality.view(self.db, self.base(), HANA, "p1", TODAY)["bugs"]["open"], 3)

    def test_one_milestone_one_release(self):
        a, b = self.make("a"), self.make("b")
        releases.put_scope(self.db, self.base(), HANA, "p1", a, {"milestone_ids": ["m1"]})
        with self.assertRaises(Refused):
            releases.put_scope(self.db, self.base(), HANA, "p1", b, {"milestone_ids": ["m1"]})
        with self.assertRaises(Refused):
            releases.put_scope(self.db, self.base(), HANA, "p1", b, {"milestone_ids": ["nope"]})

    def test_label_adds_tasks_to_scope(self):
        rid = self.make()
        releases.put_scope(self.db, self.base(), HANA, "p1", rid, {"milestone_ids": [], "label": "Sev4"})
        self.assertEqual(quality.release(self.db, self.base(), HANA, "p1", TODAY, rid)["bugs"]["open"], 1)

    def test_scope_change_clears_signoffs_after_confirm_and_logs_it(self):
        rid = self.make()
        base = self.base()
        releases.put_scope(self.db, base, HANA, "p1", rid, {"milestone_ids": ["m1"]})
        quality.sign(self.db, base, HANA, "p1", {})
        with self.assertRaises(Refused):
            releases.put_scope(self.db, base, HANA, "p1", rid, {"milestone_ids": ["m1", "m2"]})
        releases.put_scope(self.db, base, HANA, "p1", rid, {"milestone_ids": ["m1", "m2"], "confirm": True})
        self.assertEqual(quality.release(self.db, base, HANA, "p1", TODAY, rid)["signers"][0]["state"], "pending")
        log = releases.listing(self.db, base, "p1")["history"]
        self.assertEqual(log[0]["cleared"], ["Hana"])
        releases.put_scope(self.db, base, HANA, "p1", rid, {"milestone_ids": ["m1", "m2"]})  # same scope: nothing to clear

    def test_default_release_is_the_next_planned_one(self):
        self.assertIsNone(releases.default(self.db, "p1"))
        late = self.make("late", launch_date="2027-05-01")
        soon = self.make("soon", launch_date="2027-02-01")
        releases.patch(self.db, HANA, "p1", self.make("done"), {"status": "shipped"})
        self.assertEqual(releases.default(self.db, "p1")["id"], soon)
        self.assertNotEqual(late, soon)

    def test_guest_sees_nothing(self):
        with self.assertRaises(Refused):
            releases.listing(self.db, self.base(LUKAS), "p1")

    def test_record_keeps_the_release_in_the_evidence(self):
        rid = self.make()
        base = self.base()
        releases.put_scope(self.db, base, HANA, "p1", rid, {"milestone_ids": ["m1"]})
        quality.sign(self.db, base, HANA, "p1", {"vote": "no_go"})
        quality.record(self.db, base, HANA, "p1", {"verdict": "no_go", "release": rid}, TODAY)
        past = quality.release(self.db, base, HANA, "p1", TODAY, rid)["past"][0]
        self.assertEqual(past["evidence"]["release"]["name"], "v1.4")

    def test_nudge_tells_the_blocker_owner_once_a_day(self):
        self.items[0]["assignee_ids"] = ["daniel"]
        body = {"kind": "bug", "title": "Crash"}
        releases.nudge(self.db, self.base(), HANA, "p1", body, TODAY)
        releases.nudge(self.db, self.base(), HANA, "p1", body, TODAY)
        got = quality.notices(self.db, DANIEL)
        self.assertEqual(len(got), 1)
        self.assertIn("Crash", got[0]["title"])
        self.assertEqual(quality.notices(self.db, HANA), [])

    def test_nudge_needs_an_owner_and_a_real_blocker(self):
        for bad in ({"kind": "bug", "title": "Crash"}, {"kind": "bug", "title": "Nope"}):
            with self.assertRaises(Refused):
                releases.nudge(self.db, self.base(), HANA, "p1", bad, TODAY)
        with self.assertRaises(Refused):
            releases.nudge(self.db, self.base(LUKAS), LUKAS, "p1", {"kind": "bug", "title": "Crash"}, TODAY)


if __name__ == "__main__":
    unittest.main()
