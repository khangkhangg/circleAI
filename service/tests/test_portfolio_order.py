import time
import unittest
from collections import Counter
from datetime import date
from unittest import mock

from circleai import objectives, portfolio
from circleai.db import connect
from circleai.readers import Reader

HANA = Reader("hana", "w1", "owner")
TODAY = date(2026, 12, 3)


def orbit_for(n, calls):
    # created_at runs against the id so the id order, the date order and the update order all differ
    projects = [{"id": f"p{i}", "name": f"P{i}", "created_at": f"2026-10-{(i * 7) % 28 + 1:02d}",
                 "updated_at": f"2026-12-{(i * 11) % 28 + 1:02d}"} for i in range(1, n + 1)]
    statuses = [{"id": f"s{i}", "project_id": f"p{i}", "name": "Open", "category": "unstarted"} for i in range(1, n + 1)]

    def orbit(path, method="GET", body=None):
        route = path.split("?")[0]
        if route.endswith("/milestones/query"):
            raise OSError("no such route")  # the base app has no all-milestones route
        calls[route if "/projects/" not in route else "/projects/{id}" + route[route.rfind("/"):]] += 1
        if route.endswith("/b/statuses"):
            return {"items": statuses, "next_cursor": None}
        if route.endswith("/tasks/query"):
            ids = body["filter"]["children"][0]["value"]
            return {"items": [{"id": f"t{i}", "project_id": i, "title": "T", "status_id": "s" + i[1:]} for i in ids], "next_cursor": None}
        if route.endswith("/members"):
            return {"items": [{"user_id": "hana", "display_name": "Hana", "role": "owner"}], "next_cursor": None}
        if route.endswith("/projects"):
            return {"items": projects, "next_cursor": None}
        return {"items": [], "next_cursor": None}
    return orbit


class Order(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        portfolio._WORK.clear()
        self.db = connect(":memory:")
        objectives.FETCHED.clear()
        self.addCleanup(portfolio._WORK.clear)
        self.addCleanup(portfolio._ROWS.clear)

    def base(self, n, calls=None):
        return objectives.Base(self.db, HANA, orbit_for(n, calls if calls is not None else Counter()), "/b", ttl=60)

    def pages(self, base, expire_after=None):
        ranks, cursor, seen = [], "0", 0
        while cursor is not None:
            page = portfolio.portfolio(base, "2026-Q4", TODAY, cursor=cursor)
            ranks += [p["rank"] for p in page["projects"]]
            cursor = page["next_cursor"]
            seen += 1
            if seen == expire_after:  # the 30 s copy runs out between two pages
                portfolio._ROWS.clear()
        return ranks

    def test_pages_are_in_rank_order(self):
        ranks = self.pages(self.base(120))
        self.assertEqual(ranks, list(range(1, 121)))

    def test_order_holds_when_the_copy_expires_between_pages(self):
        base = self.base(120)
        with mock.patch.object(portfolio.time, "monotonic", side_effect=lambda: next(clock)):
            clock = iter(range(0, 10**6, 40))  # every read is 40 s after the last
            ranks = self.pages(base, expire_after=1)
        self.assertEqual(ranks, list(range(1, 121)))
        self.assertEqual(len(set(ranks)), 120)

    def test_insights_count_every_project(self):
        base = self.base(120)
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "O"})["id"]
        for i in range(1, 91):
            portfolio.set_serves(base, f"p{i}", {"objective_ids": [made], "period": "2026-Q4"})
        text = str(portfolio.insights(base, "2026-Q4", TODAY))
        self.assertIn("90 of 120 projects serve an objective", text)
        self.assertEqual(text.count("serve an objective"), 1)  # a page summary, not one copy per card

    def test_a_cold_build_of_417_projects_stays_in_few_base_calls(self):
        objectives.FETCHED.clear()
        calls = Counter()
        portfolio.portfolio(self.base(417, calls), "2026-Q4", TODAY)
        # shortcut: the base app has no route for all milestones, so one read per project stays (cached 600 s)
        self.assertEqual(calls.pop("/projects/{id}/milestones"), 417)
        self.assertLessEqual(sum(calls.values()), 8, dict(calls))


if __name__ == "__main__":
    unittest.main()
