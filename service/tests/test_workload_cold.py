import json
import time
import unittest
from unittest import mock
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from types import SimpleNamespace

from circleai import workload

CASES = json.loads((Path(__file__).parent / "fixtures" / "points.json").read_text())


class PointsFixtureTest(unittest.TestCase):
    def test_counted_follows_the_shared_cases(self):
        w = CASES["window"]
        for case in CASES["cases"]:
            tasks = [{"due": t["due"], "estimate": t["estimate"], "started": t["category"] == "started",
                      "points": t["estimate"] if t["estimate"] is not None else workload.MISSING_ESTIMATE} for t in case["tasks"]]
            counted = workload._counted(tasks, w["start"], w["end"], w["today"])
            self.assertEqual(sum(t["points"] for t in counted), case["points"], case["name"])


class ColdBase:
    """Every upstream call costs DELAY seconds, like the base app on the Pi."""
    base = "/b"
    DELAY = 0.02

    def __init__(self, n):
        self.calls = {"work": 0, "labels": 0}
        self.projects = {f"p{i}": {"id": f"p{i}", "name": f"P{i}", "updated_at": f"2026-12-{i % 28 + 1:02d}"} for i in range(n)}
        self.members = {"maya": "Maya"}
        self.db = None
        self.cache = {}
        self.reader = SimpleNamespace(workspace_id="w1")

    def prefetch(self, ids):
        with ThreadPoolExecutor(4) as pool:
            list(pool.map(self.work, ids))

    def work(self, pid):
        if pid in self.cache:
            return self.cache[pid]
        self.calls["work"] += 1
        time.sleep(self.DELAY)
        self.cache[pid] = ([{"id": f"{pid}-t", "assignee_ids": ["maya"], "due_at": "2026-12-14", "estimate": 1, "done": False,
                 "is_blocked": False, "started": False, "label_ids": []}], [])
        return self.cache[pid]

    def read(self, path):
        self.calls["labels"] += path.endswith("/labels")
        time.sleep(self.DELAY)
        return []


class ColdLoadTest(unittest.TestCase):
    def test_tasks_without_labels_read_no_labels(self):
        base = ColdBase(30)
        with mock.patch.object(workload, "marked_features", return_value=set()):
            start = time.perf_counter()
            found = workload._tasks(base, list(base.projects))
            took = time.perf_counter() - start
        print(f"\ncold _tasks 30 projects: {took:.2f}s, labels reads {base.calls['labels']}")
        self.assertEqual(len(found), 30)
        self.assertEqual(base.calls["labels"], 0)

    def test_labels_are_still_read_for_tasks_that_have_one(self):
        base = ColdBase(8)
        base.read = lambda path, *a, **k: [{"id": "L1", "name": "Feature"}]
        base.work = lambda pid: ([{"id": f"{pid}-t", "label_ids": ["L1"], "estimate": 2}], [])
        with mock.patch.object(workload, "marked_features", return_value=set()):
            found = workload._tasks(base, list(base.projects))
        self.assertEqual([t["project_id"] for t in found], list(base.projects))
        self.assertTrue(all(t["feature"] for t in found))


class SlowReadRaceTest(unittest.TestCase):
    """A strip fetch that starts before the PATCH lands must not answer the fetch after it."""

    def test_read_started_before_a_forget_is_not_shared_after_it(self):
        import threading
        from datetime import date
        from circleai import objectives
        from circleai.db import connect
        from circleai.readers import Reader

        points, entered, release, calls = [1], threading.Event(), threading.Event(), []

        def orbit(path, *args, **kwargs):
            path = path.split("&limit=")[0].split("?limit=")[0]
            if path == "/b/members":
                return {"items": [{"user_id": "maya", "display_name": "Maya", "role": "member"}]}
            if path == "/b/projects":
                return {"items": [{"id": "p1", "name": "One"}]}
            if path.startswith("/b/tasks"):
                calls.append(path)
                seen = points[0]
                if len(calls) == 1:
                    entered.set()
                    release.wait(10)
                return {"items": [{"id": "a", "assignee_ids": ["maya"], "due_at": "2026-12-04", "estimate": seen}]}
            return {"items": []}

        db, reader, today = connect(":memory:"), Reader("maya", "w1", "admin"), date(2026, 12, 3)
        out = {}

        def strip(name, query):
            base = objectives.Base(db, reader, orbit, "/b", ttl=3)
            out[name] = workload.team(db, base, reader, query, today)["members"][0]["load"]

        with mock.patch.object(workload, "marked_features", return_value=set()):
            objectives.FETCHED.clear()
            before = threading.Thread(target=strip, args=("before", {"period": "week", "rev": "r1"}))
            before.start()
            entered.wait(10)
            points[0] = 8  # the PATCH landed, then the web asks again with the same rev
            objectives.forget(reader)
            after = threading.Thread(target=strip, args=("after", {"period": "week", "rev": "r1"}))
            after.start()
            time.sleep(0.2)
            release.set()
            before.join(10)
            after.join(10)
            strip("later", {"period": "week"})
        self.assertEqual((out["after"], out["later"]), (8, 8))
