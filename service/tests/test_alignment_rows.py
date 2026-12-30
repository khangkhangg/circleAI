"""Project rows in the objectives view: score, due date and lead, only for projects the reader can open."""
import unittest
from datetime import date

from circleai import objectives, portfolio
from circleai.db import connect
from tests.test_portfolio_privacy_edge import ADMIN, MEMBER, OWNER, orbit_of

PERIOD, DAY = "2026-Q4", date(2026, 12, 3)


def orbit_with_work(names):
    plain = orbit_of(names)

    def orbit(path, method="GET", body=None):
        route = path.split("?")[0]
        if route.endswith("/statuses"):
            return {"items": [{"id": "s1", "name": "Done", "category": "completed"}, {"id": "s2", "name": "Todo", "category": "started"}], "next_cursor": None}
        if route.endswith("/milestones") or route.endswith("/milestones/query"):
            return {"items": [{"id": "m1", "project_id": "p1", "name": "Launch", "target_at": "2026-12-20T00:00:00Z", "position": 0}] , "next_cursor": None}
        if route.endswith("/tasks") or route.endswith("/tasks/query"):
            tasks = [{"id": f"t{i}", "title": f"T{i}", "project_id": "p1", "status_id": "s1" if i < 2 else "s2"} for i in range(4)]
            return {"items": tasks, "next_cursor": None}
        return plain(path, method, body)

    return orbit


class Rows(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        objectives.FETCHED.clear()
        self.addCleanup(portfolio._ROWS.clear)
        self.addCleanup(objectives.FETCHED.clear)
        self.db = connect(":memory:")
        self.addCleanup(self.db.close)

    def test_score_due_and_lead_for_visible_projects_only(self):
        names = ["p1", "p2", "private"]
        make = lambda reader: objectives.Base(self.db, reader, orbit_with_work(names), "/b", ttl=60)
        admin = make(OWNER)
        goal = objectives.add(self.db, OWNER, {"period": PERIOD, "name": "Income", "visible": "everyone"})["id"]
        portfolio.keep(admin, "p1", lead_id="zed")
        portfolio.keep(admin, "private", lead_id="zed")
        for p in ("p1", "private"):
            portfolio.set_serves(admin, p, {"period": PERIOD, "objective_ids": [goal]})
        for reader, hidden in ((OWNER, False), (MEMBER, True)):
            base = objectives.Base(self.db, reader, orbit_with_work(names if reader is OWNER else names[:2]), "/b", ttl=60)
            got = objectives.view(base, PERIOD, DAY)["projects"]
            self.assertEqual(("private" in [p["id"] for p in got]), not hidden, reader.role)
            row = next(p for p in got if p["id"] == "p1")
            self.assertEqual((row["score"], row["due"], row["lead"]["id"]), (50, "2026-12-20", "zed"))


if __name__ == "__main__":
    unittest.main()
