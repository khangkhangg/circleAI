import unittest
from collections import Counter

from circleai import objectives, portfolio
from circleai.db import connect
from tests.test_portfolio_order import HANA, TODAY, orbit_for

N = 100


class Clock:
    now = 1000.0

    def __call__(self):
        return self.now


class ReadBudgetTest(unittest.TestCase):
    def test_bucket_refills_with_the_clock_and_never_goes_below_zero(self):
        clock = Clock()
        budget = objectives.ReadBudget(rate=300, window=60.0, clock=clock)
        self.assertEqual(budget.available(), 300)
        budget.spend(400)
        self.assertEqual(budget.available(), 0)
        clock.now += 30
        self.assertEqual(budget.available(), 150)
        clock.now += 600
        self.assertEqual(budget.available(), 300)


class PrefetchBudget(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        portfolio._WORK.clear()
        objectives.FETCHED.clear()
        for cache in (portfolio._ROWS, portfolio._WORK, objectives.FETCHED):
            self.addCleanup(cache.clear)
        self.clock = Clock()
        old = objectives.BASE_READS
        objectives.BASE_READS = objectives.ReadBudget(rate=60, window=60.0, clock=self.clock)
        self.addCleanup(setattr, objectives, "BASE_READS", old)
        self.db = connect(":memory:")
        self.reads = []
        inner = orbit_for(N, Counter())

        def orbit(path, method="GET", body=None):
            self.reads.append(path)
            return inner(path, method, body)

        self.orbit = orbit

    def base(self):
        return objectives.Base(self.db, HANA, self.orbit, "/b", ttl=60)

    def test_an_empty_budget_prefetches_what_it_can_and_marks_the_rest_unread(self):
        base = self.base()
        ids = [f"p{i}" for i in range(1, N + 1)]
        base.prefetch(ids, cap=N)
        # 60 tokens, 2 reads a project: 30 projects read their milestones, the rest wait for a later call
        self.assertGreaterEqual(len(base.unread), N - 60 // objectives.READS_PER_PROJECT)
        self.assertLess(len(base.unread), N)
        self.clock.now += 60
        again = self.base()
        again.prefetch(ids, cap=N)
        self.assertLess(len(again.unread), len(base.unread))

    def test_without_a_cap_the_skipped_projects_are_read_when_asked_not_shown_without_dates(self):
        base = self.base()
        base.prefetch([f"p{i}" for i in range(1, N + 1)])
        late = next(iter(base.unread))
        self.assertNotIn(late, base.raw)
        asked = f"/projects/{late}/milestones"
        self.assertFalse(any(path.endswith(asked) for path in self.reads))
        base.work(late)
        self.assertTrue(any(path.endswith(asked) for path in self.reads))


if __name__ == "__main__":
    unittest.main()
