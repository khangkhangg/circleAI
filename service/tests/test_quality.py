import json
import unittest
from datetime import date

from circleai import objectives, portfolio, quality
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

HANA, DANIEL, LUKAS = Reader("hana", "w1", "owner"), Reader("daniel", "w1", "member"), Reader("lukas", "w1", "guest")
TODAY = date(2026, 12, 23)
LABELS = [{"id": "lb", "name": "Bug"}, *({"id": f"s{i}", "name": f"Sev{i}"} for i in (1, 2, 3, 4))]
RESULT = {"id": "r", "name": "Result", "config": {"options": [{"id": "p", "name": "Pass"}, {"id": "f", "name": "Fail"},
                                                           {"id": "b", "name": "Blocked"}, {"id": "n", "name": "Not run"}]}}


def case(title, result, build, at):
    return {"title": title, "updated_at": at, "values": {"r": result, "b": build}}


def tasks(*items):
    return [{"id": f"t{i}", "title": t, "status_id": "done" if done else "open", "label_ids": ids, "created_at": made, "updated_at": made}
            for i, (t, ids, made, done) in enumerate(items)]


def world(task_items, cases, tracked=True):
    def orbit(path, method="GET", body=None):
        page = lambda items: {"items": items, "next_cursor": None}
        if "/tasks?" in path:
            return page(task_items)
        if path.endswith("/statuses"):
            return page([{"id": "open", "category": "unstarted"}, {"id": "done", "category": "completed"}])
        if "/milestones" in path:
            return page([])
        if "/members" in path:
            return page([{"user_id": "hana", "display_name": "Hana", "role": "owner"}, {"user_id": "daniel", "display_name": "Daniel", "role": "member"}])
        if "/labels" in path:
            return page(LABELS if tracked and "/projects/" not in path else [])
        if "/fields" in path:
            return page([{"name": "Severity"}] if tracked else [])
        if "/pages" in path:
            return page([{"id": "m1", "kind": "database", "title": "Test matrix"}])
        if "/databases/m1" in path:
            return {"properties": [RESULT, {"id": "b", "name": "Build", "config": {}}], "rows": cases}
        return page([{"id": "p1", "name": "Meridian", "created_at": "2026-10-01"}])
    return orbit


class Quality(unittest.TestCase):
    def setUp(self):
        quality._COUNTS.clear()
        self.db = connect(":memory:")

    def base(self, items, cases, reader=HANA, tracked=True):
        return objectives.Base(self.db, reader, world(items, cases, tracked), "/b")

    def busy(self):
        items = tasks(("Slot", ["lb", "s2"], "2026-12-08", False), ("Form", ["lb", "s2"], "2026-12-20", False),
                      ("Crash", ["lb", "s1"], "2026-12-15", False), ("Old", ["lb", "s3"], "2026-11-01", False),
                      ("Fixed", ["lb", "s4"], "2026-12-20", True), ("Feature", [], "2026-12-01", False))
        cases = [case("A", "p", "118", "2026-12-16"), case("B", "f", "118", "2026-12-16"),
                 case("C", "p", "119", "2026-12-22"), case("D", "b", "119", "2026-12-19"), case("E", "n", "119", "2026-12-22"),
                 case("F", "p", "119", "2026-12-22")]
        return self.base(items, cases)

    def test_counts_by_severity_age_week_and_tests(self):
        found = quality.counts(self.busy(), "p1", TODAY)
        self.assertEqual(found["bugs"]["by_severity"], {"Sev1": 1, "Sev2": 2, "Sev3": 1, "Sev4": 0})
        self.assertEqual((found["bugs"]["open"], found["bugs"]["oldest_days"], found["bugs"]["old"]), (4, 52, 2))
        self.assertEqual((found["bugs"]["opened_week"], found["bugs"]["closed_week"]), (2, 1))
        tests = found["tests"]
        self.assertEqual((tests["build"], tests["pass_rate"], tests["blocked"], tests["not_run"]), ("119", 67, 1, 1))
        self.assertEqual((tests["previous"], tests["trend"]), ({"build": "118", "rate": 50}, [50, 67]))
        self.assertEqual([r["label"] for r in found["attention"]], ["Sev1", "Sev2", "Sev2", "Blocked", "Sev3"])

    def test_untracked_project_has_no_counts(self):
        self.assertEqual(quality.counts(self.base([], [], tracked=False), "p1", TODAY), {"tracking": False})

    def test_verdict_rules(self):
        found = quality.counts(self.busy(), "p1", TODAY)
        self.assertEqual(quality.verdict(found)["state"], "not_ready")
        quality._COUNTS.clear()
        clean = quality.counts(self.base([], [case("A", "p", "1", "2026-12-22")]), "p1", TODAY)
        self.assertEqual(quality.verdict(clean)["state"], "at_risk")  # rollback and support not yet ticked
        done = {"rollback": {"at": "x"}, "support": {"at": "x"}}
        self.assertEqual(quality.verdict(clean, done)["state"], "ready")

    def test_insights_rules(self):
        db = self.db
        rows = portfolio.insights(self.busy(), "2026-Q4", TODAY)["problems"]
        keys = {r["key"] for r in rows}
        later = {r["key"] for r in portfolio.insights(self.busy(), "2026-Q4", TODAY)["improvements"]}
        self.assertIn("quality:sev1:p1", keys)
        self.assertTrue({"quality:old:p1"} <= later)
        self.assertFalse(any(r["key"] == "quality:drop:p1" for r in rows))
        portfolio.hide(db, HANA, {"key": "quality:old:p1", "forever": True})
        self.assertNotIn("quality:old:p1", {r["key"] for r in portfolio.insights(self.busy(), "2026-Q4", TODAY)["improvements"]})

    def test_gate_signing_and_record(self):
        base = lambda reader: self.base(self.busy_items(), self.busy_cases(), reader)
        gate = quality.release(self.db, base(HANA), HANA, "p1", TODAY)
        self.assertEqual([s["name"] for s in gate["signers"]], ["Hana"])
        self.assertEqual(gate["go_label"], "Waiting on Hana")
        with self.assertRaises(Refused):
            quality.sign(self.db, base(DANIEL), DANIEL, "p1", {})  # not a required signer
        with self.assertRaises(Refused):
            quality.sign(self.db, base(HANA), HANA, "p1", {"user_id": "daniel"})  # only for themselves
        with self.assertRaises(Refused):
            quality.record(self.db, base(HANA), HANA, "p1", {"verdict": "go"}, TODAY)
        quality.set_signers(self.db, base(HANA), HANA, "p1", {"user_ids": ["hana", "daniel"]})
        with self.assertRaises(Refused):
            quality.set_signers(self.db, base(DANIEL), DANIEL, "p1", {"user_ids": ["daniel"]})
        quality.sign(self.db, base(HANA), HANA, "p1", {})
        self.assertEqual(quality.release(self.db, base(HANA), HANA, "p1", TODAY)["go_label"], "Waiting on Daniel")
        quality.sign(self.db, base(DANIEL), DANIEL, "p1", {})
        self.assertTrue(quality.release(self.db, base(HANA), HANA, "p1", TODAY)["go_ok"])
        made = quality.record(self.db, base(DANIEL), DANIEL, "p1", {"verdict": "go"}, TODAY)
        self.assertGreater(made["red"], 0)  # red checks warn, they do not block
        after = quality.release(self.db, base(HANA), HANA, "p1", TODAY)
        self.assertEqual(after["go_label"], "Needs 2 go sign-offs")
        self.assertEqual(after["past"][0]["evidence"]["signers"][0]["state"], "go")
        self.assertEqual(after["past"][0]["title"], "Release 119: go")

    def test_no_go_needs_one_no_go_signer(self):
        base = lambda reader: self.base(self.busy_items(), self.busy_cases(), reader)
        with self.assertRaises(Refused):
            quality.record(self.db, base(HANA), HANA, "p1", {"verdict": "no_go"}, TODAY)
        quality.sign(self.db, base(HANA), HANA, "p1", {"vote": "no_go"})
        quality.record(self.db, base(HANA), HANA, "p1", {"verdict": "no_go"}, TODAY)

    def test_guest_sees_nothing(self):
        for call in (lambda: quality.view(self.db, self.base([], [], LUKAS), LUKAS, "p1", TODAY),
                     lambda: quality.release(self.db, self.base([], [], LUKAS), LUKAS, "p1", TODAY),
                     lambda: quality.sign(self.db, self.base([], [], LUKAS), LUKAS, "p1", {}),
                     lambda: quality.tick(self.db, LUKAS, "p1", {"key": "rollback"})):
            with self.assertRaises(Refused):
                call()

    def test_weekly_summary_once_a_week_with_notice(self):
        base = self.busy()
        quality.view(self.db, base, HANA, "p1", TODAY)
        self.assertEqual(quality.weekly(self.db, TODAY), 1)
        self.assertEqual(quality.weekly(self.db, TODAY), 0)
        got = quality.notices(self.db, HANA)
        self.assertEqual(len(got), 1)
        self.assertEqual(len(got[0]["lines"]), 3)
        self.assertEqual(quality.notices(self.db, DANIEL), [])
        quality.read_notices(self.db, HANA)
        self.assertEqual(quality.notices(self.db, HANA), [])

    def test_big_odd_project_does_not_crash(self):
        odd = [("Lỗi đăng nhập", ["lb"], None, False), ("No severity", ["lb"], "2026-12-01", False),
               ("Bad date", ["lb", "s1"], "12/01/2026", False), ("No labels", None, "2026-12-01", False)]
        items = tasks(*odd, *[(f"Task {i}", ["lb", "s2"] if i % 3 == 0 else [], "2026-11-01", i % 2 == 0) for i in range(65)])
        self.assertEqual(len(items), 69)
        base = self.base(items, self.busy_cases())
        for call in (lambda: quality.view(self.db, base, HANA, "p1", TODAY),
                     lambda: quality.release(self.db, base, HANA, "p1", TODAY)):
            self.assertTrue(call()["tracking"])
        first = quality.counts(base, "p1", TODAY)
        self.assertIs(quality.counts(self.base([], []), "p1", TODAY), first)  # reused for 60 s

    def busy_items(self):
        return tasks(("Crash", ["lb", "s1"], "2026-12-22", False))

    def busy_cases(self):
        return [case("C", "p", "119", "2026-12-22"), case("E", "n", "119", "2026-12-22")]


if __name__ == "__main__":
    unittest.main()
