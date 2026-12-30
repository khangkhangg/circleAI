import sys
import threading
import time
import unittest
from collections import Counter
from datetime import date
from unittest import mock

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
        portfolio._ROWS.clear()
        self.db = connect(":memory:")
        objectives.FETCHED.clear()
        objectives.NO_BATCH_UNTIL = 0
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


    def counted(self):
        base = objectives.Base(self.db, HANA, make_orbit(Counter()), "/b", ttl=60)
        hits = Counter()
        for name in ("risk", "outside", "flags", "links", "person", "work", "prefetch"):
            fn = getattr(base, name)
            setattr(base, name, lambda *a, _f=fn, _n=name, **k: (hits.update([_n]), _f(*a, **k))[1])
        return base, hits

    def test_the_second_page_costs_no_extra_base_calls_and_is_a_slice(self):
        old = portfolio.MAX_PROJECTS
        portfolio.MAX_PROJECTS = 4
        self.addCleanup(setattr, portfolio, "MAX_PROJECTS", old)
        base, hits = self.counted()
        first = portfolio.portfolio(base, "2026-Q4", date(2026, 12, 3))
        before = sum(hits.values())
        second = portfolio.portfolio(base, "2026-Q4", date(2026, 12, 3), cursor="4")
        self.assertEqual(sum(hits.values()), before)
        portfolio._ROWS.clear()
        fresh = portfolio.portfolio(self.counted()[0], "2026-Q4", date(2026, 12, 3), cursor="4")
        self.assertEqual(second["projects"], fresh["projects"])
        self.assertEqual((len(first["projects"]), len(second["projects"])), (4, 2))

    def test_a_filtered_second_page_costs_no_extra_base_calls_and_is_a_slice(self):
        old = portfolio.MAX_PROJECTS
        portfolio.MAX_PROJECTS = 4
        self.addCleanup(setattr, portfolio, "MAX_PROJECTS", old)
        base, hits = self.counted()
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "O"})["id"]
        for p in PROJECTS[:5]:
            portfolio.set_serves(base, p["id"], {"objective_ids": [made], "period": "2026-Q4"})
        first = portfolio.portfolio(base, "2026-Q4", date(2026, 12, 3), objective=made)
        before = sum(hits.values())
        second = portfolio.portfolio(base, "2026-Q4", date(2026, 12, 3), objective=made, cursor=first["next_cursor"])
        self.assertEqual(sum(hits.values()), before)
        self.assertEqual((len(first["projects"]), len(second["projects"]), second["next_cursor"]), (4, 1, None))
        self.assertEqual((first["total"], first["total_projects"]), (5, N))

    def test_the_copy_is_kept_per_user(self):
        portfolio.portfolio(self.counted()[0], "2026-Q4", date(2026, 12, 3))
        other = objectives.Base(self.db, Reader("max", "w1", "member"), make_orbit(Counter()), "/b", ttl=60)
        portfolio.portfolio(other, "2026-Q4", date(2026, 12, 3))
        self.assertEqual(len(portfolio._ROWS), 2)

    def test_one_count_with_archived_projects(self):
        base = self.counted()[0]
        for pid in ("p1", "p2"):
            portfolio.set_archived(base, pid, {"archived": True})
        today = date(2026, 12, 3)
        page = portfolio.portfolio(base, "2026-Q4", today)
        only = portfolio.portfolio(base, "2026-Q4", today, only="p3")
        team = portfolio.portfolio(base, "2026-Q4", today, team="none")
        rows = portfolio.project_rows(base, "2026-Q4", today)[0]
        self.assertEqual(len(portfolio.ranked(base, portfolio.stored(base))), N - 2)
        self.assertEqual({page["total_projects"], only["total_projects"], team["total_projects"], page["counts"]["total"], len(rows)}, {N - 2})


    def test_a_cold_load_reads_milestones_8_at_a_time(self):
        n, flight = 417, {"now": 0, "max": 0, "reads": 0}
        lock, here = threading.Lock(), sys.modules[__name__]
        projects = [{"id": f"p{i}", "name": f"P{i}", "created_at": "2026-10-01", "updated_at": "2026-12-01"} for i in range(1, n + 1)]
        statuses = [{"id": f"s{i}", "project_id": f"p{i}", "name": "Open", "category": "unstarted"} for i in range(1, n + 1)]
        inner = make_orbit(Counter())

        def orbit(path, method="GET", body=None):
            if path.endswith("/milestones/query"):
                raise OSError("no route")  # a base app without the many-projects route
            if not path.split("?")[0].endswith("/milestones"):
                return inner(path, method, body)
            with lock:
                flight["now"] += 1
                flight["reads"] += 1
                flight["max"] = max(flight["max"], flight["now"])
            time.sleep(0.05)
            with lock:
                flight["now"] -= 1
            return {"items": [], "next_cursor": None}

        started = time.monotonic()
        with mock.patch.object(here, "PROJECTS", projects), mock.patch.object(here, "STATUSES", statuses):
            base = objectives.Base(self.db, HANA, orbit, "/b", ttl=60)
            portfolio.portfolio(base, "2026-Q4", date(2026, 12, 3))
        self.assertLessEqual(flight["max"], 8)
        self.assertEqual(flight["reads"], n)  # shortcut: the header counts need every project's milestones
        self.assertLess(time.monotonic() - started, 4)

    def test_one_call_brings_the_milestones_of_every_project(self):
        calls = Counter()
        inner = make_orbit(calls)

        def orbit(path, method="GET", body=None):
            if path.endswith("/milestones/query"):
                calls["query"] += 1
                return {"items": [{"id": "m1", "project_id": "p2"}], "next_cursor": None}
            return inner(path, method, body)

        base = objectives.Base(self.db, HANA, orbit, "/b", ttl=60)
        base.prefetch(["p1", "p2", "p3"])
        self.assertEqual(calls["query"], 1)
        self.assertEqual(base.fetch("p2", [])[2], [{"id": "m1", "project_id": "p2"}])
        self.assertEqual(base.fetch("p1", [])[2], [])
        self.assertEqual(sum(n for p, n in calls.items() if p.endswith("/milestones")), 0)
        base.prefetch(["p1", "p2", "p3"])
        self.assertEqual(calls["query"], 1, "a fresh copy is not asked for again")

    def test_a_base_app_without_the_milestones_route_reads_each_project(self):
        def orbit(path, method="GET", body=None):
            if path.endswith("/milestones/query"):
                raise OSError("no route")
            return make_orbit(Counter())(path, method, body)

        base = objectives.Base(self.db, HANA, orbit, "/b", ttl=60)
        base.milestones_of(["p1", "p2"])
        self.assertFalse([k for k in objectives.FETCHED if k[2].endswith("/milestones")])

    def test_a_write_during_the_batch_call_means_the_old_list_is_not_kept(self):
        inner = make_orbit(Counter())

        def orbit(path, method="GET", body=None):
            if path.endswith("/milestones/query"):
                objectives.forget(HANA)
                return {"items": [], "next_cursor": None}
            return inner(path, method, body)
        objectives.Base(self.db, HANA, orbit, "/b", ttl=60).milestones_of(["p1", "p2"])
        self.assertFalse([k for k in objectives.FETCHED if k[2].endswith("/milestones")])

    def test_a_forget_between_two_reads_of_the_cache_does_not_crash(self):
        class Forgets(dict):
            def get(self, k, d=None):
                return self.pop(k, d)
        seen = Forgets({(HANA.workspace_id, HANA.user_id, "/b/projects/p1/milestones"): (time.monotonic(), [])})
        with mock.patch.object(objectives, "FETCHED", seen):
            objectives.Base(self.db, HANA, make_orbit(Counter()), "/b", ttl=60).milestones_of(["p1", "p2"])

    def test_a_base_app_without_the_batch_route_is_asked_once_in_5_minutes(self):
        asked = []

        def orbit(path, method="GET", body=None):
            if path.endswith("/milestones/query"):
                asked.append(1)
                raise OSError("no route")
            return make_orbit(Counter())(path, method, body)
        base = objectives.Base(self.db, HANA, orbit, "/b", ttl=60)
        base.milestones_of(["p1", "p2"])
        base.milestones_of(["p3", "p4"])
        self.assertEqual(len(asked), 1)
        with mock.patch.object(time, "monotonic", return_value=time.monotonic() + 301):
            base.milestones_of(["p3", "p4"])
        self.assertEqual(len(asked), 2)

    def test_a_slow_milestone_read_falls_back_to_the_last_copy(self):
        key = (HANA.workspace_id, HANA.user_id, "/b/projects/p1/milestones")
        objectives.FETCHED[key] = (0, [{"id": "m1"}])
        calls = Counter()

        def orbit(path, method="GET", body=None):
            if path.endswith("/p1/milestones"):
                raise OSError("slow")
            return make_orbit(calls)(path, method, body)

        base = objectives.Base(self.db, HANA, orbit, "/b", ttl=60)
        self.assertEqual(base.fetch("p1", [])[2], [{"id": "m1"}])


if __name__ == "__main__":
    unittest.main()
