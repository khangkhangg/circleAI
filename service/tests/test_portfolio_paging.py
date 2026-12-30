import unittest
from collections import Counter
from datetime import date

from circleai import objectives, portfolio
from circleai.db import connect
from circleai.readers import Reader

HANA = Reader("hana", "w1", "owner")
N = 6
PROJECTS = [{"id": f"p{i}", "name": f"P{i}", "created_at": f"2026-10-0{i}", "updated_at": f"2026-12-0{i}"} for i in range(1, N + 1)]
STATUSES = [{"id": f"s{i}", "project_id": f"p{i}", "name": "Open", "category": "unstarted"} for i in range(1, N + 1)]


def make_orbit(calls, with_route=True):
    def orbit(path, method="GET", body=None):
        calls[path.split("?")[0]] += 1
        path = path.split("?")[0]
        if path.endswith("/b/statuses"):
            if not with_route:
                raise OSError("no such route")
            return {"items": STATUSES, "next_cursor": None}
        if path.endswith("/statuses"):
            pid = path.split("/")[-2]
            return {"items": [s for s in STATUSES if s["project_id"] == pid], "next_cursor": None}
        if "/members" in path:
            return {"items": [{"user_id": "hana", "display_name": "Hana", "role": "owner"}], "next_cursor": None}
        if path.endswith("/projects"):
            return {"items": PROJECTS, "next_cursor": None}
        return {"items": [], "next_cursor": None}
    return orbit


class Paging(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        objectives.FETCHED.clear()
        portfolio._WORK.clear()
        self.addCleanup(portfolio._WORK.clear)

    def run_portfolio(self, calls, **kwargs):
        base = objectives.Base(self.db, HANA, make_orbit(calls), "/b", ttl=60)
        return portfolio.portfolio(base, "2026-Q4", date(2026, 12, 3), **kwargs)

    def per_project(self, calls):
        return sum(n for p, n in calls.items() if "/projects/" in p and p.endswith("/statuses"))

    def test_statuses_come_in_one_read_for_all_projects(self):
        calls = Counter()
        self.assertEqual(len(self.run_portfolio(calls)["projects"]), N)
        self.assertEqual((calls["/b/statuses"], self.per_project(calls)), (1, 0))

    def test_a_base_app_without_the_route_is_read_per_project(self):
        calls = Counter()
        base = objectives.Base(self.db, HANA, make_orbit(calls, with_route=False), "/b", ttl=60)
        portfolio.portfolio(base, "2026-Q4", date(2026, 12, 3))
        self.assertEqual(self.per_project(calls), N)

    def test_a_cursor_gives_the_next_page_and_the_header_counts_all(self):
        old = portfolio.MAX_PROJECTS
        portfolio.MAX_PROJECTS = 4
        self.addCleanup(setattr, portfolio, "MAX_PROJECTS", old)
        first = self.run_portfolio(Counter())
        second = self.run_portfolio(Counter(), cursor="4")
        self.assertEqual((len(first["projects"]), first["next_cursor"]), (4, "4"))
        self.assertEqual((len(second["projects"]), second["next_cursor"]), (2, None))
        self.assertFalse({p["id"] for p in first["projects"]} & {p["id"] for p in second["projects"]})
        self.assertEqual((first["counts"]["total"], second["counts"]["total"]), (N, N))


if __name__ == "__main__":
    unittest.main()
