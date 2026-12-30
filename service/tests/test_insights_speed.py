import unittest
from collections import Counter
from unittest import mock

from circleai import objectives, portfolio
from circleai.db import connect
from tests.test_portfolio_order import HANA, TODAY, orbit_for

N = 417


class InsightsSpeed(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        portfolio._WORK.clear()
        self.addCleanup(portfolio._WORK.clear)
        self.addCleanup(portfolio._ROWS.clear)
        objectives.FETCHED.clear()
        self.addCleanup(objectives.FETCHED.clear)
        self.db = connect(":memory:")
        self.reads = []
        inner = orbit_for(N, Counter())

        def orbit(path, method="GET", body=None):
            if "/milestones" in path and "query" not in path:
                self.reads.append(path)
            return inner(path, method, body)

        self.orbit = orbit
        self.base = objectives.Base(self.db, HANA, orbit, "/b", ttl=60)
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "O"})["id"]
        for i in range(1, N + 1):
            portfolio.set_serves(self.base, f"p{i}", {"objective_ids": [made], "period": "2026-Q4"})

    def test_cold_call_is_bounded_and_counts_everything(self):
        out = portfolio.insights(self.base, "2026-Q4", TODAY)
        self.assertLessEqual(len(self.reads), portfolio.INSIGHTS_MILESTONE_READS)
        self.assertTrue(out["partial"])
        self.assertEqual(out["skipped"], N - len(self.reads))
        self.assertIn(f"{N} of {N} projects serve an objective", out["summary"])

    def test_next_call_finishes_and_projects_page_is_not_poisoned(self):
        portfolio.insights(self.base, "2026-Q4", TODAY)
        base = objectives.Base(self.db, HANA, self.orbit, "/b", ttl=60)
        out = portfolio.insights(base, "2026-Q4", TODAY)
        self.assertEqual(out["skipped"], N - 2 * portfolio.INSIGHTS_MILESTONE_READS)
        before = len(self.reads)
        base = objectives.Base(self.db, HANA, self.orbit, "/b", ttl=60)
        portfolio.portfolio(base, "2026-Q4", TODAY, cursor="0")
        self.assertGreater(len(self.reads), before)

    def test_skipped_projects_are_not_called_undated(self):
        out = portfolio.insights(self.base, "2026-Q4", TODAY)
        undated = [r for r in out["improvements"] if r["key"].startswith("setup:") and "no due date" in r["title"]]
        self.assertEqual(len(undated), N - out["skipped"])


if __name__ == "__main__":
    unittest.main()
