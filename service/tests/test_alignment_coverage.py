"""Alignment numbers on the objectives view, and Move to top."""
import unittest
from datetime import date

from circleai import objectives, portfolio, teams
from circleai.db import connect
from circleai.notes import Refused
from tests.test_portfolio_privacy_edge import ADMIN, MEMBER, OWNER, orbit_of

PERIOD, DAY = "2026-Q4", date(2026, 12, 3)


class Coverage(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        objectives.FETCHED.clear()
        self.addCleanup(portfolio._ROWS.clear)
        self.db = connect(":memory:")
        self.addCleanup(self.db.close)

    def base(self, reader, names):
        return objectives.Base(self.db, reader, orbit_of(names), "/b", ttl=60)

    def add(self, base, **body):
        return objectives.add(self.db, OWNER, {"period": PERIOD, "visible": "everyone", **body})["id"]

    def test_counts_follow_what_the_reader_can_open(self):
        names = ["p1", "p2", "p3", "p4", "private"]
        admin = self.base(OWNER, names)
        team = teams.add(self.db, OWNER, {"hana": "Hana"}, {"name": "Product", "member_ids": ["hana"]})["id"]
        company = self.add(admin, name="Company", level="company")
        t1 = self.add(admin, name="T1", level="team", team_id=team, parent_id=company)
        self.add(admin, name="T2", level="team", team_id=team)
        objectives.add_key_result(admin, objectives.view(admin, PERIOD, DAY)["objectives"][0]["id"], {"name": "Ship", "unit": "number", "target": 1})
        portfolio.keep(admin, "private", lead_id="zed")
        portfolio.set_archived(admin, "p4", {"archived": True})
        portfolio.set_serves(admin, "p1", {"period": PERIOD, "objective_ids": [t1]})
        for reader, want in [(OWNER, 4), (MEMBER, 3)]:
            base = self.base(reader, names if reader is OWNER else names[:4])
            got = portfolio.coverage(base, objectives.view(base, PERIOD, DAY))
            self.assertEqual((got["projects_total"], got["projects_serving"]), (want, 1), reader.role)
            self.assertEqual((got["team_total"], got["team_with_parent"], got["with_key_result"]), (2, 1, 1))
            loose = got["not_aligned"]
            self.assertEqual(loose["objectives"], 1)
            self.assertEqual(loose["projects_count"], want - 1)
            self.assertNotIn("p4", [p["id"] for p in loose["projects"]])
            self.assertEqual("private" in [p["id"] for p in loose["projects"]], reader is OWNER)


    def test_total_is_the_full_count_when_the_name_list_is_cut(self):
        base = self.base(OWNER, [f"q{i:03d}" for i in range(205)])
        loose = portfolio.coverage(base, objectives.view(base, PERIOD, DAY))["not_aligned"]
        self.assertEqual((loose["projects_count"], len(loose["projects"])), (205, 200))


class MoveTop(unittest.TestCase):
    def test_top_goes_first_and_unknown_direction_is_refused(self):
        db = connect(":memory:")
        self.addCleanup(db.close)
        ids = [objectives.add(db, OWNER, {"period": PERIOD, "name": n, "visible": "everyone"})["id"] for n in "abc"]
        objectives.move(db, OWNER, ids[2], "top")
        order = [o["name"] for o in objectives.objectives_of(db, OWNER, PERIOD)]
        self.assertEqual(order, ["c", "a", "b"])
        with self.assertRaises(Refused):
            objectives.move(db, OWNER, ids[0], "left")


if __name__ == "__main__":
    unittest.main()
