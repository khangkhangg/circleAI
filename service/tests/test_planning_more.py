import unittest

from circleai import comments, objectives, portfolio
from circleai.db import connect
from circleai.notes import Refused
from tests.test_portfolio import DANIEL, DEC3, HANA, orbit


class PlanningMore(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")
        self.first = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "A"})["id"]
        self.second = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "B", "visible": "admins"})["id"]

    def base(self, reader=HANA):
        return objectives.Base(self.db, reader, orbit, "/b")

    def names(self, period="2026-Q4"):
        return [o["name"] for o in objectives.view(self.base(), period, DEC3)["objectives"]]

    def test_move_and_copy_with_empty_values(self):
        kr = objectives.add_key_result(self.base(), self.first, {"name": "Hired", "target": 2})["id"]
        objectives.check_in(self.db, HANA, kr, {"value": 1}, "Hana")
        objectives.move(self.db, HANA, self.second, "up")
        self.assertEqual(self.names(), ["B", "A"])
        objectives.copy(self.db, HANA, self.first)
        made = objectives.view(self.base(), "2027-Q1", DEC3)["objectives"][0]
        self.assertEqual((made["name"], made["key_results"][0]["target"], made["key_results"][0]["history"]), ("A", 2, []))
        with self.assertRaises(Refused):
            objectives.move(self.db, DANIEL, self.first, "up")

    def test_comments_reach_only_those_who_see_the_item(self):
        comments.add(self.base(), "objective", self.second, "secret", "Hana")
        comments.add(self.base(), "project", "p1", "hello", "Hana")
        self.assertEqual([c["body"] for c in comments.listing(self.base(), "objective", self.second)], ["secret"])
        self.assertEqual([c["body"] for c in comments.listing(self.base(DANIEL), "project", "p1")], ["hello"])
        for kind, item in (("objective", self.second), ("project", "hidden")):
            with self.assertRaises(Refused):
                comments.listing(self.base(DANIEL), kind, item)
        objectives.remove(self.db, HANA, self.second)
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM planning_comments WHERE item_id = ?", (self.second,)).fetchone()[0], 1)  # kept so Undo restores them

    def test_only_the_author_edits_or_deletes_a_comment(self):
        comments.add(self.base(), "project", "p1", "hello", "Hana")
        cid = comments.listing(self.base(), "project", "p1")[0]["id"]
        with self.assertRaises(Refused):
            comments.change(self.base(DANIEL), "project", "p1", cid, "mine now")
        comments.change(self.base(), "project", "p1", cid, " fixed ")
        self.assertEqual(comments.listing(self.base(), "project", "p1")[0]["body"], "fixed")
        comments.change(self.base(), "project", "p1", cid)
        self.assertEqual(comments.listing(self.base(), "project", "p1"), [])

    def test_a_result_with_no_target_offers_admins_to_set_it(self):
        made = objectives.add_key_result(self.base(), self.first, {"name": "Hired", "owner_id": "daniel", "target": 5})["id"]
        self.db.execute("UPDATE key_results SET target = NULL WHERE id = ?", (made,))  # older data may lack a target
        def found(reader):
            rows = portfolio.insights(self.base(reader), "2026-Q4", DEC3)["improvements"]
            return [(r["action"], r["waiting_for"]) for r in rows if r["key"].startswith("target:")]
        self.assertEqual((found(HANA), found(DANIEL)), ([("target", None)], [(None, None)]))

    def test_rows_have_milestone_states_and_keep_why_from_members(self):
        portfolio.set_value(self.base(), "p1", {"why": "First client"}, "Hana")
        row = portfolio.portfolio(self.base(), "2026-Q4", DEC3)["projects"][0]
        self.assertEqual((row["start"], row["why"]), ("2026-10-01", "First client"))
        self.assertEqual(row["milestones"][0], {"name": "M1", "due": "2027-02-12", "done": 0, "total": 1,
                                                "state": "At risk", "proposed": None})
        self.assertIsNone(portfolio.portfolio(self.base(DANIEL), "2026-Q4", DEC3)["projects"][0]["why"])
