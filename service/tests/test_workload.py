import unittest
from datetime import date

from collections import Counter
from urllib.parse import parse_qs, urlsplit

from circleai import objectives, teams, workload
from unittest import mock
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

TODAY = date(2026, 12, 3)  # a Thursday


def task(id, who, due, estimate=None, done=False, blocked=False, label_ids=(), finished=None, started=False):
    return {"id": id, "title": id, "assignee_ids": [who], "due_at": due, "estimate": estimate, "done": done, "is_blocked": blocked, "started": started,
            "label_ids": list(label_ids), "completed_at": finished}


class FakeBase:
    base = "/b"
    members = {"maya": "Maya", "priya": "Priya"}

    def __init__(self, db, reader, tasks):
        self.db, self.reader, self.tasks, self.calls = db, reader, tasks, []
        self.assignees, self.down = {}, False
        self.projects = {"p1": {"id": "p1", "name": "One"}}

    def knows(self, project_id):
        return project_id in self.projects

    def prefetch(self, ids):
        pass

    def work(self, project_id):
        return self.tasks, []

    def read(self, path, *keep):
        return [{"id": "L1", "name": "Feature"}] if path.endswith("/labels") else []

    def person(self, user_id):
        return {"id": user_id, "name": self.members[user_id]}

    def orbit(self, path, method="GET", body=None):
        self.calls.append((method, path, body))
        if method == "PATCH" and self.down:
            raise OSError("orbit down")
        tid = path.rsplit("/", 1)[-1]
        if method == "PATCH" and "assignee_ids" in (body or {}):
            self.assignees[tid] = body["assignee_ids"]
        return {"version": 3, "assignee_ids": self.assignees.get(tid, ["maya"])}


class WorkloadTest(unittest.TestCase):
    def setUp(self):
        workload._TEAM.clear()
        self.db = connect(":memory:")

    def base(self, role="admin", user="maya", tasks=()):
        return FakeBase(self.db, Reader(user, "w1", role), list(tasks))

    def team(self, base, **query):
        return workload.team(self.db, base, base.reader, query, TODAY)

    def test_load_counts_overdue_and_missing_estimate_as_one(self):
        base = self.base(tasks=[task("a", "maya", "2026-12-04", 3), task("b", "maya", "2026-12-01"), task("c", "maya", "2026-12-20", 5)])
        found = self.team(base, period="week")["members"][0]
        self.assertEqual((found["load"], found["capacity"], found["overdue"]), (4, 10, 1))

    def test_undated_open_task_counts_in_the_current_week_only(self):
        base = self.base(tasks=[task("a", "maya", None, started=True), task("b", "maya", None, 3, started=True)])
        self.assertEqual(self.team(base, period="week")["members"][0]["load"], 4)
        self.assertEqual(self.team(base, period="week", **{"from": "2026-12-14"})["members"][0]["load"], 0)

    def test_undated_backlog_or_todo_task_does_not_count(self):
        base = self.base(tasks=[task("a", "maya", None, 3), task("b", "maya", None)])
        self.assertEqual(self.team(base, period="week")["members"][0]["load"], 0)

    def test_uncounted_is_the_open_undated_tasks_not_started(self):
        base = self.base(tasks=[task("a", "maya", None), task("b", "maya", None, 2), task("c", "maya", None, started=True), task("d", "maya", None, done=True), task("e", "maya", "2026-12-04", 3), task("f", "priya", None)])
        found = {m["user"]["id"]: m for m in self.team(base, period="week")["members"]}
        self.assertEqual((found["maya"]["load"], found["maya"]["uncounted"], found["priya"]["uncounted"]), (4, 2, 1))

    def test_capacity_scales_with_period_and_unit(self):
        base = self.base()
        self.assertEqual(self.team(base, period="quarter")["members"][0]["capacity"], 130)
        workload.set_unit(self.db, base.reader, {"unit": "hours"})
        workload.set_capacity(self.db, base, base.reader, "priya", {"amount": 20})
        found = {m["user"]["id"]: m["capacity"] for m in self.team(base, period="month")["members"]}
        self.assertEqual((found["maya"], found["priya"]), (173, 87))

    def test_features_done_use_the_feature_label(self):
        base = self.base(tasks=[task("a", "maya", None, done=True, label_ids=["L1"], finished="2026-12-02"), task("b", "maya", None, done=True, finished="2026-12-02")])
        found = workload.member(self.db, base, base.reader, "maya", {"period": "month"}, TODAY)
        self.assertEqual([f["id"] for f in found["features_done"]], ["a"])
        self.assertEqual(found["features_by_month"]["2026-12"], 1)

    def test_settings_list_who_has_a_stored_capacity(self):
        base = self.base()
        self.assertEqual(workload.settings(self.db, base, base.reader)["set"], [])
        workload.set_capacity(self.db, base, base.reader, "maya", {"amount": 8})
        self.assertEqual(workload.settings(self.db, base, base.reader)["set"], ["maya"])

    def test_a_member_sees_only_themselves(self):
        base = self.base(role="member", user="maya")
        self.assertEqual([m["user"]["id"] for m in self.team(base)["members"]], ["maya"])
        with self.assertRaises(Refused):
            workload.member(self.db, base, base.reader, "priya", {}, TODAY)
        with self.assertRaises(Refused):
            workload.set_unit(self.db, base.reader, {"unit": "hours"})
        guest = self.base(role="guest")
        with self.assertRaises(Refused):
            self.team(guest)

    def test_member_sees_teammates_of_one_project_as_bands_only(self):
        tasks = [task("a", "maya", "2026-12-04", 8), task("b", "priya", "2026-12-04", 12)]
        base = self.base(role="member", user="maya", tasks=tasks)
        by = {m["user"]["id"]: m for m in self.team(base, project_id="p1")["members"]}
        self.assertEqual((by["maya"]["load"], by["maya"]["band"]), (8, "near"))
        self.assertEqual(by["priya"], {"user": {"id": "priya", "name": "Priya"}, "band": "over"})
        self.assertEqual([m["user"]["id"] for m in self.team(base)["members"]], ["maya"])
        with self.assertRaises(Refused) as e:
            self.team(base, project_id="private")
        self.assertEqual(e.exception.status, 404)
        admin = self.base(role="admin", user="maya", tasks=tasks)
        self.assertEqual(self.team(admin, project_id="p1")["members"][1]["load"], 12)

    def test_band_edges(self):
        self.assertEqual([workload._band(n, 10) for n in (7.9, 8, 10, 10.1)], ["free", "near", "near", "over"])
        self.assertEqual((workload._band(0, 0), workload._band(1, 0)), ("free", "over"))

    def test_missing_estimate_is_written_to_orbit(self):
        base = self.base(role="member")
        workload.set_estimate(base, base.reader, "t1", {"estimate": 5})
        self.assertEqual(base.calls[-1], ("PATCH", "/b/tasks/t1", {"expected_version": 3, "estimate": 5}))
        with self.assertRaises(Refused):
            workload.set_estimate(base, base.reader, "t1", {"estimate": -1})

    def test_help_request_is_accepted_and_the_task_moves(self):
        asker = self.base(role="member", user="maya")
        made = workload.ask_help(self.db, asker, asker.reader, {"to_user": "priya", "task_id": "t1", "message": "Stuck"})
        helper = self.base(role="member", user="priya")
        with self.assertRaises(Refused):
            workload.decide(self.db, asker, asker.reader, made["id"], True)
        self.assertEqual(workload.decide(self.db, helper, helper.reader, made["id"], True), {"status": "accepted"})
        self.assertEqual(helper.calls[-1][2]["assignee_ids"], ["priya"])
        with self.assertRaises(Refused):
            workload.decide(self.db, helper, helper.reader, made["id"], False)
        self.assertEqual(len(workload.notices(self.db, asker.reader)["notices"]), 1)
        self.assertEqual(len(workload.help_requests(self.db, helper.reader)["received"]), 1)


    def test_team_filter_and_team_list(self):
        base = self.base()
        made = teams.add(self.db, base.reader, base.members, {"name": "Core", "member_ids": ["priya"]})["id"]
        found = self.team(base, team=made)["members"]
        self.assertEqual([m["user"]["id"] for m in found], ["priya"])
        self.assertEqual(workload.team_list(self.db, base.reader)["teams"],
                         [{"id": made, "name": "Core", "member_count": 1}])
        with self.assertRaises(Refused):
            self.team(base, team="nope")

    def test_objectives_matrix_has_a_cell_per_member(self):
        base = self.base()
        krs = [{"state": "done", "percent": 100}]
        with mock.patch.object(workload, "_objectives", lambda b, uid, *a: [({"id": "o1", "name": "Grow"}, krs)] if uid == "maya" else []):
            found = workload.objectives_matrix(self.db, base, base.reader, {"period": "month"}, TODAY)
        self.assertEqual(found["objectives"], [{"objective_id": "o1", "title": "Grow", "members": [
            {"user_id": "maya", "state": "achieved", "percent": 100}, {"user_id": "priya", "state": "none", "percent": None}]}])

    def test_objectives_matrix_keeps_only_the_chosen_projects_key_results(self):
        base = self.base()
        krs = [{"state": "done", "percent": 100, "project_id": "p1"}, {"state": "behind", "percent": 20, "project_id": "p2"}]
        with mock.patch.object(workload, "_objectives", lambda b, uid, *a: [({"id": "o1", "name": "Grow"}, krs)] if uid == "maya" else []):
            both = workload.objectives_matrix(self.db, base, base.reader, {"period": "month"}, TODAY)
            only = workload.objectives_matrix(self.db, base, base.reader, {"period": "month", "project_id": "p1"}, TODAY)
        self.assertEqual(both["objectives"][0]["members"][0]["percent"], 60)
        self.assertEqual(only["objectives"][0]["members"][0]["percent"], 100)

    def test_null_capacity_goes_back_to_the_default(self):
        base = self.base()
        workload.set_capacity(self.db, base, base.reader, "maya", {"amount": 8})
        workload.set_capacity(self.db, base, base.reader, None, {"capacities": [{"user_id": "maya", "amount": None}]})
        self.assertEqual(workload.settings(self.db, base, base.reader)["set"], [])

    def _busy(self):
        return self.base(tasks=[task("a", "maya", "2026-12-05", 8), task("b", "maya", "2026-12-05", 4),
                                task("c", "maya", "2026-12-04", 1), task("d", "maya", "2026-12-05", 1, blocked=True)])

    def test_rebalance_moves_the_smallest_movable_task_and_caps_receiver_at_90_percent(self):
        base = self._busy()
        found = workload.rebalance(self.db, base, base.reader, {"period": "week"}, TODAY)["suggestions"]
        self.assertEqual([(f["from_user"], f["to_user"], f["task_ids"], f["from_before"], f["from_after"], f["to_after"])
                          for f in found], [("maya", "priya", ["c", "b"], 14, 9, 5)])
        self.assertEqual(found[0]["reason_key"], "over_capacity_move_small")
        self.assertEqual(found[0]["reason_args"]["from_load"], 14)
        self.assertIn("over capacity", found[0]["reason"])

    def test_rebalance_says_why_nothing_moves(self):
        def reason(*tasks):
            base = self.base(tasks=list(tasks))
            return workload.rebalance(self.db, base, base.reader, {"period": "week"}, TODAY)["blocked_reason"]

        self.assertEqual(reason(task("a", "maya", "2026-12-04", 14)), "no_room")
        self.assertEqual(reason(task("a", "maya", "2026-12-05", 14, blocked=True)), "blocked")
        self.assertEqual(reason(task("a", "maya", "2026-12-05", 14), task("b", "priya", "2026-12-05", 8)), "no_room")
        self.assertIsNone(reason(task("a", "maya", "2026-12-05", 8), task("b", "maya", "2026-12-05", 4)))

    def test_rebalance_lists_each_over_capacity_person_without_a_plan(self):
        base = self.base(tasks=[task("a", "maya", "2026-12-05", 14, blocked=True), task("b", "priya", "2026-12-05", 14)])
        found = workload.rebalance(self.db, base, base.reader, {"period": "week"}, TODAY)
        self.assertEqual(found["blocked"], [{"user_id": "maya", "reason": "blocked"}, {"user_id": "priya", "reason": "no_room"}])

    def test_rebalance_lists_nobody_when_every_over_capacity_person_has_a_plan(self):
        base = self._busy()
        self.assertEqual(workload.rebalance(self.db, base, base.reader, {"period": "week"}, TODAY)["blocked"], [])

    def test_empty_post_body_reads_as_empty_object(self):
        from types import SimpleNamespace
        from circleai.api import Handler
        fake = SimpleNamespace(headers={"Content-Type": "application/json", "Content-Length": "0"})
        self.assertEqual(Handler.json_body(fake), {})
        fake.headers["Content-Type"] = "text/plain"
        with self.assertRaises(Refused):
            Handler.json_body(fake)

    def test_rebalance_apply_and_undo(self):
        base = self._busy()
        made = workload.rebalance_apply(self.db, base, base.reader, {"from_user": "maya", "to_user": "priya", "task_ids": ["b"]})
        self.assertEqual((made["moved"], made["failed"]), (["b"], []))
        self.assertEqual(base.calls[-1][2]["assignee_ids"], ["priya"])
        undone = workload.rebalance_undo(self.db, base, base.reader, {"apply_id": made["apply_id"]})
        self.assertEqual((undone["restored"], base.calls[-1][2]["assignee_ids"]), (["b"], ["maya"]))
        with self.assertRaises(Refused):
            workload.rebalance_undo(self.db, base, base.reader, {"apply_id": made["apply_id"]})
        member = self.base(role="member")
        with self.assertRaises(Refused):
            workload.rebalance_apply(self.db, member, member.reader, {"from_user": "maya", "to_user": "priya", "task_ids": ["b"]})

    def test_member_drill_down_filters(self):
        base = self.base(tasks=[task("a", "maya", "2026-12-01", 2), task("b", "maya", "2026-12-20", 1, blocked=True)])
        pick = lambda f: [t["id"] for t in workload.member(self.db, base, base.reader, "maya", {"filter": f}, TODAY)["tasks"]]
        self.assertEqual((pick("overdue"), pick("blocked"), pick("open")), (["a"], ["b"], ["a", "b"]))
        with self.assertRaises(Refused):
            pick("nope")


    def test_member_drill_tasks_carry_version(self):
        a = task("a", "maya", "2026-12-01", 2)
        a["version"] = 7
        base = self.base(tasks=[a])
        got = workload.member(self.db, base, base.reader, "maya", {"filter": "open"}, TODAY)
        self.assertEqual(got["tasks"][0]["version"], 7)

    def _ask(self):
        asker = self.base(role="member", user="maya")
        made = workload.ask_help(self.db, asker, asker.reader, {"to_user": "priya", "task_id": "t1"})
        helper = self.base(role="member", user="priya")
        return asker, helper, made

    def test_undo_skips_a_task_changed_since(self):
        base = self._busy()
        made = workload.rebalance_apply(self.db, base, base.reader, {"from_user": "maya", "to_user": "priya", "task_ids": ["b"]})
        base.assignees["b"] = ["zed"]
        n = len(base.calls)
        undone = workload.rebalance_undo(self.db, base, base.reader, {"apply_id": made["apply_id"]})
        self.assertEqual((undone["restored"], undone["skipped"]), ([], [{"task_id": "b", "reason": "changed_since"}]))
        self.assertEqual(base.assignees["b"], ["zed"])
        self.assertEqual([c for c in base.calls[n:] if c[0] == "PATCH"], [])

    def test_concurrent_undo_loses_with_409(self):
        base = self._busy()
        made = workload.rebalance_apply(self.db, base, base.reader, {"from_user": "maya", "to_user": "priya", "task_ids": ["b"]})
        stale = list(workload.rows(self.db, "SELECT * FROM rebalance_apply WHERE id = ?", made["apply_id"]))
        workload.rebalance_undo(self.db, base, base.reader, {"apply_id": made["apply_id"]})
        n = len(base.calls)
        with mock.patch.object(workload, "rows", return_value=stale):
            with self.assertRaises(Refused) as e:
                workload.rebalance_undo(self.db, base, base.reader, {"apply_id": made["apply_id"]})
        self.assertEqual(e.exception.status, 409)
        self.assertEqual(len(base.calls), n)

    def test_accept_refused_when_asker_no_longer_owns_the_task(self):
        asker, helper, made = self._ask()
        helper.assignees["t1"] = ["zed"]
        with self.assertRaises(Refused) as e:
            workload.decide(self.db, helper, helper.reader, made["id"], True)
        self.assertEqual(e.exception.status, 409)
        self.assertEqual(workload.rows(self.db, "SELECT status FROM help_request")[0]["status"], "stale")
        self.assertEqual([c for c in helper.calls if c[0] == "PATCH"], [])

    def test_accept_keeps_request_open_when_orbit_fails(self):
        asker, helper, made = self._ask()
        helper.down = True
        with self.assertRaises(Refused) as e:
            workload.decide(self.db, helper, helper.reader, made["id"], True)
        self.assertEqual(e.exception.status, 502)
        self.assertEqual(workload.rows(self.db, "SELECT status FROM help_request")[0]["status"], "open")
        helper.down = False
        self.assertEqual(workload.decide(self.db, helper, helper.reader, made["id"], True), {"status": "accepted"})

    def test_second_accept_returns_first_result_without_new_notice(self):
        asker, helper, made = self._ask()
        workload.decide(self.db, helper, helper.reader, made["id"], True)
        again = workload.decide(self.db, helper, helper.reader, made["id"], True)
        self.assertEqual(again, {"status": "accepted"})
        self.assertEqual(len(workload.notices(self.db, asker.reader)["notices"]), 1)
        self.assertEqual(len([c for c in helper.calls if c[0] == "PATCH"]), 1)

    def test_notices_can_be_read_and_listed_unread_only(self):
        asker, helper, made = self._ask()
        workload.decide(self.db, helper, helper.reader, made["id"], False)
        workload.decide(self.db, helper, helper.reader, workload.ask_help(
            self.db, asker, asker.reader, {"to_user": "priya", "task_id": "t1"})["id"], False)
        first = workload.notices(self.db, asker.reader)["notices"]
        self.assertEqual(len(first), 2)
        workload.notice_read(self.db, asker.reader, first[0]["id"])
        self.assertEqual(len(workload.notices(self.db, asker.reader)["notices"]), 1)
        self.assertEqual(len(workload.notices(self.db, asker.reader, {"all": "1"})["notices"]), 2)
        workload.notices_read_all(self.db, asker.reader)
        self.assertEqual(workload.notices(self.db, asker.reader)["notices"], [])
        with self.assertRaises(Refused):
            workload.notice_read(self.db, helper.reader, first[1]["id"])

    def test_matrix_and_member_are_cached_and_objectives_fetched_once(self):
        base = self.base(tasks=[task("a", "maya", "2026-12-04", 3)])
        with mock.patch.object(base, "work", wraps=base.work) as work:
            workload.member(self.db, base, base.reader, "maya", {"period": "week"}, TODAY)
            workload.member(self.db, base, base.reader, "maya", {"period": "week"}, TODAY)
            self.assertEqual(work.call_count, 1)
        with mock.patch.object(workload.objectives, "shown", return_value=[]) as shown:
            workload.objectives_matrix(self.db, base, base.reader, {"period": "month"}, TODAY)
            workload.objectives_matrix(self.db, base, base.reader, {"period": "month"}, TODAY)
            self.assertEqual(shown.call_count, 1)
        workload.set_capacity(self.db, base, base.reader, "maya", {"amount": 8})
        self.assertEqual(len(workload._TEAM), 0)

    def test_ask_help_rejects_a_task_id_that_is_not_an_id(self):
        asker = self.base(role="member", user="maya")
        for bad in ("../x", "a?b", "a/b", 5, "", "x" * 65):
            with self.assertRaises(Refused) as e:
                workload.ask_help(self.db, asker, asker.reader, {"to_user": "priya", "task_id": bad})
            self.assertEqual(e.exception.status, 400)

    def test_cache_is_capped_keyed_by_role_and_validates_from(self):
        base = self.base()
        for i in range(300):
            self.team(base, period="week", **{"from": f"2026-{i % 12 + 1:02d}-{i // 12 + 1:02d}"})
        self.assertLessEqual(len(workload._TEAM), 256)
        self.assertEqual(len(self.team(base, period="week")["members"]), 2)
        demoted = self.base(role="member", user="maya")
        self.assertEqual(len(self.team(demoted, period="week")["members"]), 1)
        for bad in ("abc", "20261203", "2026-13-40"):
            with self.assertRaises(Refused) as e:
                self.team(base, period="week", **{"from": bad})
            self.assertEqual(e.exception.status, 400)

    def test_the_fifty_projects_are_picked_by_open_estimated_tasks_not_by_creation_order(self):
        tasks = [dict(task(f"m{i}", "maya", "2026-12-04", 2), pid="p55") for i in range(3)]
        tasks += [dict(task(f"x{i}", "priya", "2026-12-04", 1), pid=f"p{i}") for i in range(59)]
        base = self.base(tasks=tasks)
        base.projects = {f"p{i}": {"id": f"p{i}", "name": f"Project {i}"} for i in range(60)}
        base.work = lambda pid: ([t for t in tasks if t["pid"] == pid], [])
        found = self.team(base, period="week")
        maya = next(m for m in found["members"] if m["user"]["id"] == "maya")
        self.assertEqual((maya["load"], found["truncated"], found["total_projects"], len(found["left_out"])), (6, True, 59, 9))
        member = workload.member(self.db, base, base.reader, "maya", {"period": "week"}, TODAY)
        self.assertEqual(member["load"], 6)


    def test_member_days_for_week_and_sprint_only(self):
        base = self.base(tasks=[task("a", "maya", "2026-12-04", 3), task("b", "priya", "2026-12-04", 5)])
        member = lambda period: workload.member(self.db, base, base.reader, "maya", {"period": period}, TODAY)["days"]
        self.assertEqual(len(member("week")), 7)
        self.assertEqual({d["date"]: d["points"] for d in member("week")}["2026-12-04"], 3)
        self.assertEqual(len(member("sprint")), 14)
        self.assertEqual(member("month"), [])

    def test_team_is_cached_and_capped(self):
        base = self.base(tasks=[task("a", "maya", "2026-12-04", 3)])
        with mock.patch.object(base, "work", wraps=base.work) as work:
            first = self.team(base, period="week")
            self.assertEqual(self.team(base, period="week"), first)
            self.assertEqual(work.call_count, 1)
            workload.set_capacity(self.db, base, base.reader, "maya", {"amount": 8})
            self.team(base, period="week")
            self.assertEqual(work.call_count, 2)
        base.projects = {f"p{i}": {"id": f"p{i}", "name": "x"} for i in range(60)}
        found = self.team(base, period="month")
        self.assertTrue(found["truncated"])
        self.assertFalse(first["truncated"])

    def test_member_sees_every_project_member_as_a_band_even_without_tasks(self):
        base = self.base(role="member", user="maya", tasks=[task("a", "maya", "2026-12-04", 8)])
        base.projects = {"p1": {"id": "p1", "name": "One"}}
        base.read = lambda path: [{"user_id": "priya"}] if path.endswith("/members") else []
        found = {m["user"]["id"]: m for m in self.team(base, project_id="p1")["members"]}
        self.assertEqual(found["priya"]["band"], "free")
        self.assertNotIn("load", found["priya"])

    def test_overdue_task_without_points_counts_one_but_zero_stays_zero(self):
        base = self.base(tasks=[task("a", "maya", "2026-12-01", None), task("b", "maya", "2026-12-01", 0)])
        self.assertEqual(self.team(base, period="week")["members"][0]["load"], 1)

    def test_a_repeat_with_a_rev_is_read_again_but_one_without_is_cached(self):
        base = self.base(tasks=[task("a", "maya", "2026-12-01", 2)])
        for query, calls in (({"period": "week"}, 1), ({"period": "week", "rev": "7"}, 2)):
            with mock.patch.object(workload, "_tasks", wraps=workload._tasks) as read:
                self.team(base, **query)
                self.team(base, **query)
            self.assertEqual(read.call_count, calls)


class Scope(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def test_more_than_the_cap_of_projects_keeps_the_busiest_and_says_what_was_left_out(self):
        class Many(FakeBase):
            def work(self, project_id):
                return [t for t in self.tasks if t["project_id"] == project_id], []
        tasks = [{**task(f"t{n}-{i}", "maya", None, estimate=3), "project_id": f"p{n}"} for n in range(60) for i in range(3 if n == 0 else 1)]
        base = Many(self.db, Reader("maya", "w1", "admin"), tasks)
        base.projects = {f"p{n}": {"id": f"p{n}", "name": f"P{n}", "updated_at": f"2026-01-{n + 1:02d}"} for n in range(60)}
        ids, _, info = workload._scope(base, ["maya"])
        self.assertEqual((len(ids), "p0" in ids), (workload.MAX_PROJECTS, True))
        self.assertEqual((info["truncated"], info["total_projects"], len(info["left_out"])), (True, 60, 10))


class CountingOrbit:
    """A base app with 30 projects and 400 tasks that counts every HTTP call."""

    def __init__(self, batch=True, due="2026-12-20T10:00:00.000Z"):
        self.calls, self.batch = Counter(), batch
        self.pids = [f"p{n}" for n in range(30)]
        self.tasks = [{"id": f"t{n}", "title": f"T{n}", "project_id": self.pids[n % 30],
                       "assignee_ids": ["maya" if n % 4 else "priya"], "due_at": due, "estimate": 3,
                       "status_id": f"s-{self.pids[n % 30]}", "label_ids": ["l1"] if n % 7 == 0 else [],
                       "parent_task_id": None, "version": 1} for n in range(400)]

    def __call__(self, path, method="GET", body=None):
        url = urlsplit(path)
        self.calls[(method, url.path)] += 1
        q, p = parse_qs(url.query), url.path
        if p.endswith("/projects"):
            items = [{"id": i, "name": i, "updated_at": "2026-12-01"} for i in self.pids]
        elif p.endswith("/members"):
            items = [{"user_id": "maya", "display_name": "Maya", "role": "owner"},
                     {"user_id": "priya", "display_name": "Priya", "role": "member"}]
        elif p.endswith("/statuses"):
            items = [{"id": f"s-{i}", "project_id": i, "name": "Todo", "category": "started"} for i in self.pids]
        elif p.endswith("/labels"):
            items = [{"id": "l1", "name": "Bug"}]
        elif p.endswith("/tasks/query"):
            if not self.batch:
                raise OSError("no route")
            wanted = body["filter"]["children"][0]["value"]
            items = [t for t in self.tasks if t["project_id"] in wanted]
        elif p.endswith("/tasks"):
            items = [t for t in self.tasks if t["project_id"] == q["project_id"][0]]
        else:
            raise OSError(path)
        return {"items": items, "next_cursor": None}


class ColdCalls(unittest.TestCase):
    def setUp(self):
        objectives.FETCHED.clear()
        workload._TEAM.clear()

    def run_it(self, call, **kw):
        orbit = CountingOrbit(**kw)
        base = objectives.Base(connect(":memory:"), Reader("maya", "w1", "admin"), orbit, "/b",
                               ttl=3, milestones=False, keep_members=True)
        answer = call(base)
        print(f"CALLS {call.__name__ if hasattr(call, '__name__') else ''} {sum(orbit.calls.values())}", flush=True)
        return answer, orbit

    def team(self, base):
        return workload.team(base.db, base, base.reader, {}, TODAY)

    def rebalance(self, base):
        return workload.rebalance(base.db, base, base.reader, {}, TODAY)

    def test_cold_team_reads_the_tasks_in_one_call(self):
        answer, orbit = self.run_it(self.team)
        self.assertEqual(orbit.calls[("POST", "/b/tasks/query")], 1)
        self.assertLess(sum(orbit.calls.values()), 10)  # was 63
        self.assertEqual(len(answer["members"]), 2)

    def test_batch_failure_falls_back_to_one_read_per_project(self):
        objectives.FETCHED.clear()
        workload._TEAM.clear()
        fast, _ = self.run_it(self.team)
        objectives.FETCHED.clear()
        workload._TEAM.clear()
        slow, orbit = self.run_it(self.team, batch=False)
        self.assertEqual(fast, slow)
        self.assertEqual(orbit.calls[("GET", "/b/tasks")], 30)

    def test_rebalance_with_nobody_over_capacity_reads_no_task_lists(self):
        answer, orbit = self.run_it(self.rebalance)
        self.assertEqual(answer["suggestions"], [])
        self.assertLess(sum(orbit.calls.values()), 10)  # was 63

    def test_members_are_kept_for_ten_minutes(self):
        self.run_it(self.team)
        workload._TEAM.clear()
        _, orbit = self.run_it(self.team)
        self.assertEqual(orbit.calls[("GET", "/b/members")], 0)
        self.assertEqual(orbit.calls[("POST", "/b/tasks/query")], 0)  # the fresh task copies are reused


if __name__ == "__main__":
    unittest.main()
