import json
import unittest
from datetime import date

from circleai import objectives, portfolio, quality
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

HANA, DANIEL, LUKAS = Reader("hana", "w1", "owner"), Reader("daniel", "w1", "member"), Reader("lukas", "w1", "guest")
TODAY = date(2026, 12, 23)
LABELS = [{"id": "lb", "name": "Bug"}, {"id": "lq", "name": "Requirement"}, *({"id": f"s{i}", "name": f"Sev{i}"} for i in (1, 2, 3, 4))]
RESULT = {"id": "r", "name": "Result", "config": {"options": [{"id": "p", "name": "Pass"}, {"id": "f", "name": "Fail"},
                                                           {"id": "b", "name": "Blocked"}, {"id": "n", "name": "Not run"}]}}


FEATURE = {"id": "fe", "name": "Feature", "type": "select", "config": {"options": [{"id": "fa", "name": "Login"}]}}


def case(title, result, build, at, feature=None):
    return {"title": title, "updated_at": at, "values": {"r": result, "b": build, "fe": feature}}


def risk(title, likelihood, impact, status, score=None):
    return {"title": title, "updated_at": "2026-12-01", "values": {"l": likelihood, "i": impact, "s": status, "n": score}}


def risk_table(*rows):
    options = lambda *names: {"options": [{"id": n.lower(), "name": n} for n in names]}
    return {"properties": [{"id": "l", "name": "Likelihood", "config": options("Low", "Medium", "High")},
                           {"id": "i", "name": "Impact", "config": options("Low", "Medium", "High")},
                           {"id": "n", "name": "Score", "config": {}},
                           {"id": "s", "name": "Status", "config": options("Open", "Closed")}], "rows": list(rows)}


def tasks(*items):
    return [{"id": f"t{i}", "title": t, "status_id": "done" if done else "open", "label_ids": ids, "created_at": made, "updated_at": made, "assignee_ids": list(who)}
            for i, (t, ids, made, done, *who) in enumerate(items)]


def world(task_items, cases, tracked=True, tested=(), risks=None, sev=None, typed=None):
    def orbit(path, method="GET", body=None):
        page = lambda items: {"items": items, "next_cursor": None}
        if path.endswith("/relations"):
            return page([{"type": "tests", "direction": "incoming"}] if path.split("/")[-2] in tested else [])
        if "/databases/rk" in path:
            return risks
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
        if "/tasks/" in path and "/fields" in path:
            task = path.split("/tasks/")[1].split("/")[0]
            return page(([{"field_id": "sv", "value": sev[task]}] if sev and task in sev else []) + ([{"field_id": "ty", "value": typed[task]}] if typed and task in typed else []))
        if "/fields" in path:
            return page([{"id": "sv", "name": "Severity", "options": [{"id": f"o{i}", "name": f"Sev{i}"} for i in (1, 2, 3, 4)]}] if tracked else []) if not typed else page(([{"id": "sv", "name": "Severity", "options": [{"id": f"o{i}", "name": f"Sev{i}"} for i in (1, 2, 3, 4)]}] if tracked else []) + [{"id": "ty", "name": "Type", "options": [{"id": "tb", "name": "Bug"}, {"id": "tk", "name": "Task"}]}])
        if "/teamspaces" in path:
            return page([{"id": "ts", "project_id": "p1"}, {"id": "other", "project_id": "p2"}])
        if "/pages" in path:
            return page([{"id": "m1", "kind": "database", "title": "Test matrix", "teamspace_id": "ts"},
                         {"id": "m2", "kind": "database", "title": "Test matrix", "teamspace_id": "other"}]
                        + ([{"id": "rk", "kind": "database", "title": "Risk register", "teamspace_id": "ts"}] if risks else []))
        if "/databases/m2" in path:  # another project's matrix: one failing case that must not count
            return {"properties": [RESULT, FEATURE, {"id": "b", "name": "Build", "config": {}}], "rows": [case("Z", "f", "999", "2026-12-22")]}
        if "/databases/m1" in path:
            return {"properties": [RESULT, FEATURE, {"id": "b", "name": "Build", "config": {}}], "rows": cases}
        return page([{"id": "p1", "name": "Meridian", "created_at": "2026-10-01"}])
    return orbit


class Quality(unittest.TestCase):
    def setUp(self):
        quality._COUNTS.clear()
        self.db = connect(":memory:")

    def base(self, items, cases, reader=HANA, tracked=True, sev=None, typed=None):
        return objectives.Base(self.db, reader, world(items, cases, tracked, sev=sev, typed=typed), "/b")

    def busy(self, sev=None, typed=None):
        items = tasks(("Slot", ["lb", "s2"], "2026-12-08", False), ("Form", ["lb", "s2"], "2026-12-20", False),
                      ("Crash", ["lb", "s1"], "2026-12-15", False), ("Old", ["lb", "s3"], "2026-11-01", False),
                      ("Fixed", ["lb", "s4"], "2026-12-20", True), ("Feature", [], "2026-12-01", False))
        cases = [case("A", "p", "118", "2026-12-16"), case("B", "f", "118", "2026-12-16"),
                 case("C", "p", "119", "2026-12-22"), case("D", "b", "119", "2026-12-19"), case("E", "n", "119", "2026-12-22"),
                 case("F", "p", "119", "2026-12-22")]
        return self.base(items, cases, sev=sev, typed=typed)

    def test_counts_by_severity_age_week_and_tests(self):
        found = quality.counts(self.busy(), "p1", TODAY)
        self.assertEqual(found["bugs"]["by_severity"], {"Sev1": 1, "Sev2": 2, "Sev3": 1, "Sev4": 0})
        self.assertEqual((found["bugs"]["open"], found["bugs"]["oldest_days"], found["bugs"]["old"]), (4, 52, 2))
        self.assertEqual((found["bugs"]["opened_week"], found["bugs"]["closed_week"]), (2, 1))
        tests = found["tests"]
        self.assertEqual((tests["build"], tests["pass_rate"], tests["blocked"], tests["not_run"]), ("119", 67, 1, 1))
        self.assertEqual((tests["previous"], tests["trend"]), ({"build": "118", "rate": 50}, [50, 67]))
        self.assertEqual([r["label"] for r in found["attention"]], ["Sev1", "Sev2", "Sev2", "Blocked", "Sev3"])

    def test_type_bug_counts_as_an_open_bug(self):
        # t6 has no Bug label but Type Bug, t5 is Type Bug and done: only t6 is added
        found = quality.counts(self.busy(typed={"t5": "tb", "t6": "tb"}), "p1", TODAY)
        self.assertEqual(found["bugs"]["open"], 5)

    def test_severity_is_read_only_for_open_bugs(self):
        base = self.busy(sev={"t1": "o1"})
        inner, seen = base.orbit, []
        base.orbit = lambda path, *a, **k: seen.append(path) or inner(path, *a, **k)
        quality.counts(base, "p1", TODAY)
        reads = [p for p in seen if p.startswith("/b/tasks/") and "/fields" in p]
        self.assertEqual(len(reads), 4)  # t1 to t4 are open bugs, t5 is a closed one
        self.assertFalse([p for p in reads if "/t5/" in p])

    def test_matrix_of_another_project_is_not_counted(self):
        found = quality.counts(self.busy(), "p1", TODAY)
        self.assertEqual((found["tests"]["build"], found["tests"]["matrix_id"]), ("119", "m1"))

    def test_odd_matrix_cells_never_fail_the_counts(self):
        cases = [case("A", ["p"], "119", "2026-12-16"), case("B", {"id": "f"}, ["x"], "2026-12-16"),
                 case("C", None, "119", "2026-12-22", feature=["fa"]), case("D", [], "119", "2026-12-22")]
        found = quality.counts(self.base([], cases), "p1", TODAY)
        self.assertEqual((found["tests"]["cases"], found["tests"]["passed"], found["tests"]["failed"]), (3, 1, 0))

    def test_table_reads_list_dict_none_and_nested_cells(self):
        props = [{"id": "r", "name": "Result", "config": {"options": [{"id": "o1", "name": "Pass"}]}}]
        row = lambda raw: {"title": "t", "values": {"r": raw}}
        rows = [row(["o1", "o2"]), row({"id": "o1"}), row(None), row([["x"]]), row([]), row({"value": []})]
        _, got = quality._table({"properties": props, "rows": rows})
        self.assertEqual([r["cells"]["result"] for r in got], ["Pass", "Pass", None, None, None, None])

    def test_typed_build_fills_an_empty_matrix_build(self):
        db = self.db
        quality.set_build(db, HANA, "p1", {"build": " 7.2 "})
        found = quality._with_build(db, "p1", {"tests": {"build": ""}})
        self.assertEqual((found["tests"]["build"], found["saved_build"]), ("7.2", "7.2"))
        with self.assertRaises(Refused):
            quality.set_build(db, LUKAS, "p1", {"build": "9"})

    def test_severity_field_wins_over_label(self):
        # Form has label Sev2 but field Sev3
        found = quality.counts(self.busy(sev={"t1": "o3"}), "p1", TODAY)
        self.assertEqual(found["bugs"]["by_severity"], {"Sev1": 1, "Sev2": 1, "Sev3": 2, "Sev4": 0})

    def test_forget_drops_the_cache_and_a_bug_without_severity_counts(self):
        items = tasks(("Bare", ["lb"], "2026-12-20", False))
        self.assertEqual(quality.counts(self.base(items, ()), "p1", TODAY)["bugs"]["open"], 1)
        items.append(tasks(("Late", ["lb", "s1"], "2026-12-21", False))[0])
        self.assertEqual(quality.counts(self.base(items, ()), "p1", TODAY)["bugs"]["open"], 1)
        quality.forget(self.base(items, ()), "p1")
        self.assertEqual(quality.counts(self.base(items, ()), "p1", TODAY)["bugs"]["open"], 2)

    def test_requirement_coverage(self):
        items = tasks(("Sign in", ["lq"], "2026-12-01", False), ("Export", ["lq"], "2026-12-02", False),
                      ("Reports", ["lq"], "2026-12-03", False), ("Plain", [], "2026-12-03", False))
        cases = [case("Login works", "p", "119", "2026-12-22", feature="fa")]
        base = lambda **kw: objectives.Base(self.db, HANA, world(items, cases, **kw), "/b")
        found = quality.counts(base(tested=("t1",)), "p1", TODAY)
        # Sign in has no link and Feature "Login" is not its title, Export has a Tests relation, Reports has none
        self.assertEqual(found["requirements"], {"total": 3, "covered": 1, "uncovered": 2})
        self.assertEqual([r["title"] for r in found["attention"] if r["kind"] == "requirement"], ["Sign in", "Reports"])
        row = next(c for c in quality.checklist(found, {}) if c["key"] == "requirements")
        self.assertEqual((row["state"], row["value"]), ("fail", "1 of 3 covered"))
        quality._COUNTS.clear()
        rows = portfolio.insights(self.base(items, cases), "2026-Q4", TODAY)["problems"]
        self.assertIn("quality:req:p1", {r["key"] for r in rows})

    def test_burnup_counts_scope_and_done_per_week(self):
        items = tasks(("A", [], "2026-10-01", True), ("B", [], "2026-12-20", False))
        items[0]["updated_at"] = "2026-12-10"
        points = quality.burnup(self.base(items, []).work("p1")[0], TODAY)
        self.assertEqual(len(points), 7)
        self.assertEqual((points[0]["scope"], points[0]["done"]), (1, 0))
        self.assertEqual((points[-1]["scope"], points[-1]["done"]), (2, 1))

    def test_requirement_on_either_label_copy_counts(self):
        items = tasks(("Sign in", ["lq"], "2026-12-01", False), ("Export", ["lq2"], "2026-12-02", False))
        base = self.base(items, [])
        self.assertEqual(quality._label_ids(base, "p1", "requirement"), {"lq"})
        total, missing = quality.requirements(base, items, {"lq", "lq2"}, [])
        self.assertEqual((total, len(missing)), (2, 2))

    def test_no_requirements_is_not_tracked(self):
        found = quality.counts(self.busy(), "p1", TODAY)
        self.assertEqual(found["requirements"]["total"], 0)
        row = next(c for c in quality.checklist(found, {}) if c["key"] == "requirements")
        self.assertEqual(row["state"], "na")

    def test_risk_register_gate(self):
        base = lambda risks: objectives.Base(self.db, HANA, world(self.busy_items(), self.busy_cases(), risks=risks), "/b")
        row = lambda found: next(c for c in quality.checklist(found, {}) if c["key"] == "risks")
        self.assertEqual(row(quality.counts(base(None), "p1", TODAY))["state"], "na")
        quality._COUNTS.clear()
        table = risk_table(risk("Vendor", "high", "high", "open"), risk("Typo", "low", "high", "open"),
                           risk("Old", "high", "high", "closed"), risk("Scored", "low", "low", "open", score="7"))
        found = quality.counts(base(table), "p1", TODAY)
        self.assertEqual(found["risks"], {"found": True, "rows": 4, "open_high": 2, "risk_id": "rk"})
        self.assertEqual(row(found)["state"], "fail")
        quality._COUNTS.clear()
        self.assertEqual(row(quality.counts(base(risk_table(risk("Typo", "low", "high", "open"))), "p1", TODAY))["state"], "pass")
        quality._COUNTS.clear()
        empty = row(quality.counts(base(risk_table()), "p1", TODAY))
        self.assertEqual((empty["state"], empty["value"]), ("na", "No risks listed yet"))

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

    def test_verdict_total_leaves_out_untracked_rows(self):
        found = quality.counts(self.busy(), "p1", TODAY)
        items = quality.checklist(found, {})
        verdict = quality.verdict(found)
        self.assertIn("na", [c["state"] for c in items])
        self.assertEqual(verdict["total"], len([c for c in items if c["state"] != "na"]))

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

    def test_drop_detail_without_build_number(self):
        from unittest import mock
        found = {"tracking": True, "bugs": {"open": 0, "old": 0, "oldest_days": None, "by_severity": {}}, "attention": [],
                 "tests": {"found": True, "pass_rate": 50, "build": None, "blocked": 0, "blocked_list": [],
                           "previous": {"rate": 90, "build": None}}}
        with mock.patch.object(quality, "counts", return_value=found):
            rows = portfolio.insights(self.busy(), "2026-Q4", TODAY)["problems"]
        detail = next(r["detail"] for r in rows if r["key"] == "quality:drop:p1")
        self.assertEqual(detail, "From 90% to 50%.")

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
        go = {"verdict": "go"}
        with self.assertRaises(Refused):  # red checks block go for a non-owner
            quality.record(self.db, base(DANIEL), DANIEL, "p1", go, TODAY)
        with self.assertRaises(Refused):  # force needs owner or admin
            quality.record(self.db, base(DANIEL), DANIEL, "p1", {**go, "force": True}, TODAY)
        made = quality.record(self.db, base(HANA), HANA, "p1", {**go, "force": True}, TODAY)
        self.assertGreater(made["red"], 0)
        after = quality.release(self.db, base(HANA), HANA, "p1", TODAY)
        self.assertEqual(after["go_label"], "Waiting on Hana and Daniel")
        self.assertEqual(after["past"][0]["evidence"]["signers"][0]["state"], "go")
        self.assertEqual(after["past"][0]["title"], "Release 119: go")

    def test_record_go_asks_when_a_check_is_waiting(self):
        base = lambda reader: self.base([], [], reader)
        quality.sign(self.db, base(HANA), HANA, "p1", {"vote": "go"})
        gate = quality.release(self.db, base(HANA), HANA, "p1", TODAY)
        self.assertEqual(gate["red"], 0)
        self.assertTrue(gate["not_green"])
        with self.assertRaises(Refused) as caught:
            quality.record(self.db, base(HANA), HANA, "p1", {"verdict": "go"}, TODAY)
        self.assertEqual(caught.exception.status, 409)
        self.assertIn(gate["not_green"][0], caught.exception.message)
        made = quality.record(self.db, base(HANA), HANA, "p1", {"verdict": "go", "force": True}, TODAY)
        ev = quality.release(self.db, base(HANA), HANA, "p1", TODAY)["past"][0]["evidence"]
        self.assertTrue(ev["forced"])
        self.assertEqual(ev["not_green"], gate["not_green"])
        self.assertTrue(made["id"])

    def test_no_go_needs_one_no_go_signer(self):
        base = lambda reader: self.base(self.busy_items(), self.busy_cases(), reader)
        with self.assertRaises(Refused):
            quality.record(self.db, base(HANA), HANA, "p1", {"verdict": "no_go"}, TODAY)
        quality.sign(self.db, base(HANA), HANA, "p1", {"vote": "no_go"})
        quality.record(self.db, base(HANA), HANA, "p1", {"verdict": "no_go"}, TODAY)

    def test_pass_rate_detail_without_build(self):
        found = quality.counts(self.base([], [case("A", "p", "", "2026-12-22")]), "p1", TODAY)
        row = next(c for c in quality.checklist(found, {}) if c["key"] == "rate")
        self.assertEqual(row["detail"], "1 of 1 cases pass.")

    def test_every_check_row_has_a_detail_line(self):
        found = quality.counts(self.base(self.busy_items(), [case("A", "p", "", "2026-12-22")]), "p1", TODAY)
        rows = {c["key"]: c for c in quality.checklist(found, {}) if c["state"] != "na"}
        for key in ("serious", "blocked", "regression", "rollback", "support"):
            self.assertTrue(rows[key]["detail"], key)

    def test_gate_header_and_blockers(self):
        items = tasks(("Crash", ["lb", "s1"], "2026-12-22", False, "daniel"), ("Slot", ["lb", "s2"], "2026-12-20", False))
        gate = quality.release(self.db, self.base(items, [case("D", "b", "119", "2026-12-19")]), HANA, "p1", TODAY)
        self.assertEqual((gate["project"], gate["launch"]), ("Meridian", None))
        self.assertTrue(gate["checked_at"])
        rows = {r["title"]: r for r in gate["blockers"]}
        self.assertEqual((rows["Crash"]["owner"]["name"], rows["Crash"]["days"]), ("Daniel", 1))
        self.assertIsNone(rows["Slot"]["owner"])
        self.assertIn("D", rows)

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
