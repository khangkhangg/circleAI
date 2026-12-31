import threading
import time
import unittest
from unittest import mock
from datetime import date, datetime, timezone

from circleai import dates, objectives, teams
from circleai.db import connect
from circleai.notes import Refused
from circleai.work import mark
from circleai.readers import Reader

HANA, DANIEL = Reader("hana", "w1", "owner"), Reader("daniel", "w1", "member")
GUEST = Reader("lukas", "w1", "guest")
DEC3 = date(2026, 12, 3)  # 64 of 92 days of Q4


def task(n, status="open", **more):
    return {"id": f"t{n}", "title": f"Task {n}", "status_id": status, "milestone_id": "m3", "updated_at": "2026-12-01", **more}


def orbit(path, method="GET", body=None):
    path = path.split("?")[0] if "tasks?" not in path else "tasks"
    pages = {
        "/b/projects": [{"id": "p1", "name": "Meridian patient portal"}],
        "/b/members": [{"user_id": "hana", "display_name": "Hana Kimura", "role": "owner"},
                       {"user_id": "daniel", "display_name": "Daniel Reyes", "role": "member"}],
        "/b/projects/p1/statuses": [{"id": "open", "category": "unstarted"}, {"id": "done", "category": "completed"}, {"id": "stuck", "name": "Blocked", "category": "started"}],
        "/b/labels": [{"id": "lb", "name": "Bug"}],
        "/b/projects/p1/labels": [],
        "/b/projects/p1/milestones": [{"id": "m3", "name": "M3 Booking flow", "target_at": "2026-12-18"}],
        "tasks": [task(1, "done", label_ids=["lb"]), task(2, "done"), task(3, due_at="2026-12-01", label_ids=["lb"]), task(4, status_id="stuck"),
                  task(5, "done", parent_task_id="t1")],
    }
    pages["/b/statuses"] = [{**x, "project_id": "p1"} for x in pages["/b/projects/p1/statuses"]]
    return {"items": pages[path], "next_cursor": None}


class Objectives(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def base(self, reader=HANA):
        return objectives.Base(self.db, reader, orbit, "/b")

    def make(self, objective="Grow client income", visible="everyone", **kr):
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": objective, "visible": visible})["id"]
        kr = {"name": "Invoiced in Q4", "unit": "money", "target": 180000, **kr}
        return made, objectives.add_key_result(self.base(), made, kr)["id"]

    def view(self, reader=HANA, today=DEC3):
        return objectives.view(self.base(reader), "2026-Q4", today)

    def test_add_key_result_takes_the_panel_payload_name_and_text_target(self):
        # the web sends only {name, target} with the target as typed text
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Grow", "visible": "everyone"})["id"]
        objectives.add_key_result(self.base(), made, {"name": "Rooms sold", "target": "10"})
        found = self.view()["objectives"][0]["key_results"][0]
        self.assertEqual((found["name"], found["target"]), ("Rooms sold", 10))
        with self.assertRaises(Refused):
            objectives.add_key_result(self.base(), made, {"name": "No target", "target": ""})

    def test_a_key_result_keeps_a_due_date_and_says_which_way_is_better(self):
        _, kr = self.make(name="Budget overrun", unit="percent", start=20, target=5, due="2026-12-20")
        found = self.view()["objectives"][0]["key_results"][0]
        self.assertEqual((found["due"], found["direction"]), ("2026-12-20", "down"))
        objectives.check_in(self.db, HANA, kr, {"value": 12.5}, "Hana Kimura")
        self.assertEqual(self.view()["objectives"][0]["key_results"][0]["percent"], 50)
        with self.assertRaises(Refused):
            objectives.change_key_result(self.base(), kr, {"due": "soon"})

    def test_a_check_in_note_keeps_its_blocks(self):
        _, kr = self.make()
        blocks = [{"type": "paragraph", "content": [{"type": "text", "text": "hi", "styles": {"bold": True}}]}]
        objectives.check_in(self.db, HANA, kr, {"value": 5, "note": "hi", "note_json": blocks}, "Hana Kimura")
        objectives.check_in(self.db, HANA, kr, {"value": 6, "note": "plain"}, "Hana Kimura")
        history = objectives.history(self.db, HANA, kr)["history"]
        self.assertEqual([item["note_json"] for item in history], [None, blocks])

    def test_a_typed_value_under_the_expected_one_is_at_risk_and_can_be_undone(self):
        _, kr = self.make()
        self.assertEqual(self.view()["objectives"][0]["key_results"][0]["state"], "no_value")
        made = objectives.check_in(self.db, HANA, kr, {"value": 122400}, "Hana Kimura")["id"]
        found = self.view()["objectives"][0]["key_results"][0]
        self.assertEqual((found["state"], found["percent"]), ("at_risk", 68))
        self.assertEqual(found["reason"], "$122,400 of $180,000. $125,217 was expected by today.")
        self.assertEqual(self.view(today=date(2026, 10, 13))["objectives"][0]["key_results"][0]["state"], "on_track")
        with self.assertRaises(Refused):
            objectives.check_in(self.db, DANIEL, kr, {"value": 1}, "Daniel Reyes")
        objectives.undo_check_in(self.db, HANA, made)
        self.assertEqual(self.view()["objectives"][0]["key_results"][0]["actual"], None)

    def test_a_key_result_with_no_value_is_left_out_of_the_score(self):
        _, kr = self.make()
        self.assertIsNone(self.view()["objectives"][0]["score"])
        objectives.check_in(self.db, HANA, kr, {"value": 61224}, "Hana Kimura")
        self.assertGreater(self.view()["objectives"][0]["score"], 0)

    def test_a_new_typed_key_result_needs_a_target(self):
        with self.assertRaises(Refused):
            self.make(unit="number", target=None)

    def test_a_typed_value_with_no_target_is_not_on_track(self):
        _, kr = self.make(unit="number", target=1)
        self.db.execute("UPDATE key_results SET target = NULL WHERE id = ?", (kr,))  # old data
        objectives.check_in(self.db, HANA, kr, {"value": 5}, "Hana Kimura")
        found = self.view()["objectives"][0]
        self.assertEqual((found["key_results"][0]["state"], found["on_track"]), ("no_target", 0))

    def test_a_hidden_objective_and_a_money_result_reach_owners_and_admins_only(self):
        self.make(visible="admins", unit="number")
        _, money = self.make("Deliver on the promised dates")
        self.assertEqual(len(self.view()["objectives"]), 2)
        [seen] = self.view(DANIEL)["objectives"]
        self.assertEqual((seen["name"], seen["key_results"]), ("Deliver on the promised dates", []))
        with self.assertRaises(Refused):
            objectives.check_in(self.db, DANIEL, money, {"value": 1}, "Daniel Reyes")
        with self.assertRaises(Refused):
            self.view(GUEST)
        with self.assertRaises(Refused):
            objectives.add(self.db, DANIEL, {"period": "2026-Q4", "name": "x"})

    def test_a_counted_result_counts_sub_tasks_and_takes_its_source_state(self):
        self.make("Deliver", name="M3 tasks done", unit="number", how="milestone", project_id="p1", milestone_id="m3", target=None)
        found = self.view()["objectives"][0]["key_results"][0]
        self.assertEqual((found["actual"], found["target"], found["state"]), (3, 5, "at_risk"))
        self.assertEqual(found["reason"], "1 task overdue and 1 blocked in M3 Booking flow")

    def test_a_value_typed_in_the_close_dialog_is_still_there_after_reopen(self):
        _, kr = self.make()
        objectives.check_in(self.db, HANA, kr, {"value": 176400}, "Hana Kimura")
        objectives.close(self.base(), "2026-Q4", {"values": {kr: "181000"}}, "Hana Kimura", date(2027, 1, 4))
        objectives.reopen(self.db, HANA, "2026-Q4", DEC3)  # the close is stamped with the real clock
        [found] = self.view(today=date(2027, 1, 5))["objectives"][0]["key_results"]
        self.assertEqual((found["actual"], len(found["history"])), (181000, 2))

    def test_closing_leaves_a_result_with_no_target_open(self):
        _, kr = self.make(unit="number", target=1)
        self.db.execute("UPDATE key_results SET target = NULL WHERE id = ?", (kr,))  # old data
        objectives.check_in(self.db, HANA, kr, {"value": 5}, "Hana Kimura")
        objectives.close(self.base(), "2026-Q4", {}, "Hana Kimura", date(2027, 1, 4))
        found = self.view(today=date(2027, 1, 4))["objectives"][0]["key_results"][0]
        self.assertEqual(found["state"], "no_target")

    def test_closing_keeps_achieved_and_missed_and_reopens_for_14_days(self):
        # the close is stamped by the service clock, so pin it
        clock = mock.patch.object(dates, "now", lambda: datetime(2027, 1, 4, 12, tzinfo=timezone.utc))
        clock.start()
        self.addCleanup(clock.stop)
        _, kr = self.make()
        objectives.check_in(self.db, HANA, kr, {"value": 176400}, "Hana Kimura")
        with self.assertRaises(Refused):
            objectives.close(self.base(), "2026-Q4", {}, "Hana Kimura", DEC3)
        objectives.close(self.base(), "2026-Q4", {}, "Hana Kimura", date(2027, 1, 4))
        found = self.view(today=date(2027, 1, 4))
        self.assertEqual((found["objectives"][0]["key_results"][0]["state"], found["can_edit"]), ("missed", False))
        with self.assertRaises(Refused):
            objectives.reopen(self.db, HANA, "2026-Q4", date(2027, 3, 1))

    def test_a_member_links_work_to_a_key_result_and_the_view_counts_it(self):
        _, kr = self.make(unit="number", target=10)
        link = lambda kind, ref, to=kr, who=DANIEL: objectives.move_link(
            self.base(who), who, {"kind": kind, "ref_id": ref, "project_id": "p1", "key_result_id": to})
        link("milestone", "m3")
        link("project", "p1")
        link("project", "p1", None)
        mark(self.db, "w1", "t1", "p1", "hana")
        link("feature", "t1")
        found = self.view(DANIEL)["objectives"][0]["key_results"][0]["moves"]
        self.assertEqual([(m["kind"], m["name"], m["done"], m["total"]) for m in found], [("feature", "Task 1", 1, 1), ("milestone", "M3 Booking flow", 2, 4)])
        wide = objectives.view(self.base(DANIEL), "2026-Q4", DEC3, with_tasks=True)["objectives"][0]["key_results"][0]["moves"]
        self.assertEqual(sorted(t["done"] for t in wide[1]["tasks"]), [False, False, True, True])
        self.assertEqual(wide[1]["tasks"][0]["assignee_ids"], [])
        with self.assertRaises(Refused):
            link("milestone", "nope")
        with self.assertRaises(Refused):
            link("milestone", "m3", who=GUEST)
        objectives.close(self.base(), "2026-Q4", {}, "Hana Kimura", date(2027, 1, 4))
        with self.assertRaises(Refused):
            link("project", "p1")

    def test_a_check_in_keeps_the_owners_confidence_and_flags_a_gap_with_the_rule(self):
        _, kr = self.make(unit="number", target=10)
        with self.assertRaises(Refused):
            objectives.check_in(self.db, HANA, kr, {"value": 1, "confidence": "great"}, "Hana Kimura")
        objectives.check_in(self.db, HANA, kr, {"value": 9, "confidence": "off_track"}, "Hana Kimura")
        found = self.view()["objectives"][0]["key_results"][0]
        self.assertEqual((found["confidence"], found["history"][0]["confidence"], found["state"], found["gap"]), ("off_track", "off_track", "on_track", True))

    def test_a_typed_key_result_with_no_check_in_for_a_week_is_quiet_and_nudges_its_owner(self):
        _, kr = self.make(unit="number", target=10)
        self.db.execute("UPDATE key_results SET created_at = '2026-10-01T09:00:00Z' WHERE id = ?", (kr,))
        self.assertEqual(self.view()["objectives"][0]["key_results"][0]["quiet_days"], 63)
        self.assertEqual([d["days"] for d in objectives.check_ins_due(self.db, HANA, DEC3)], [63])
        self.assertEqual(objectives.check_ins_due(self.db, DANIEL, DEC3), [])
        self.db.execute("INSERT INTO check_ins (key_result_id, value, by_id, by_name, at) VALUES (?, 1, 'hana', 'Hana', '2026-11-30T09:00:00Z')", (kr,))
        self.assertIsNone(self.view()["objectives"][0]["key_results"][0]["quiet_days"])
        self.assertEqual(objectives.check_ins_due(self.db, HANA, DEC3), [])

    def test_levels_parents_and_the_rolled_up_score(self):
        company, _ = self.make(objective="Make booking easy", unit="number", target=10)
        self.assertEqual([(o["level"], o["parent_id"]) for o in self.view()["objectives"]], [("company", None)])
        team = teams.add(self.db, HANA, {"hana": "Hana", "daniel": "Daniel"}, {"name": "Product", "member_ids": ["hana"]})["id"]
        add = lambda body: objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "child", **body})["id"]
        child = add({"level": "team", "team_id": team, "parent_id": company})
        person = add({"level": "person", "parent_id": child})
        for where, value in ((child, 9), (person, 3)):
            kr = objectives.add_key_result(self.base(), where, {"name": "k", "unit": "number", "target": 10})["id"]
            objectives.check_in(self.db, HANA, kr, {"value": value}, "Hana Kimura")
        found = {o["id"]: o for o in self.view()["objectives"]}
        self.assertEqual((found[person]["score"], found[child]["score"], found[company]["score"]), (30, 30, 30))
        self.assertEqual((found[company]["state"], found[child]["people"]), ("at_risk", 1))
        for bad in ({"level": "team"}, {"level": "team", "team_id": team, "parent_id": child}, {"level": "company", "parent_id": child}, {"level": "person", "parent_id": "nope"}):
            if bad.get("level") == "company":
                self.assertIsNone(objectives.placement(self.db, HANA, {**bad, "period": "2026-Q4"})[2])
            else:
                with self.assertRaises(Refused):
                    add(bad)
        with self.assertRaises(Refused):
            objectives.change(self.base(), company, {"level": "person"})
        self.assertIsNone(objectives.view(self.base(), "2026-Q4", DEC3)["objectives"][0]["parent_id"])

    def test_a_year_lists_its_quarters_and_a_month_lists_its_quarter(self):
        self.make(objective="Q4 goal")
        objectives.add(self.db, HANA, {"period": "2026-Q1", "name": "Q1 goal", "visible": "everyone"})
        objectives.add(self.db, HANA, {"period": "2027-Q1", "name": "Next year", "visible": "everyone"})
        names = lambda period: sorted(o["name"] for o in objectives.view(self.base(), period, DEC3)["objectives"])
        self.assertEqual(names("2026"), ["Q1 goal", "Q4 goal"])
        self.assertEqual(names("2026-12"), ["Q4 goal"])
        self.assertEqual(names("2026-02"), ["Q1 goal"])
        self.assertEqual(objectives.view(self.base(), "2026-12", DEC3)["within"], "2026-Q4")
        self.assertIsNone(objectives.view(self.base(), "2026-Q4", DEC3)["within"])
        self.assertEqual({o["period"] for o in objectives.view(self.base(), "2026", DEC3)["objectives"]}, {"2026-Q1", "2026-Q4"})


    def test_an_objective_cannot_be_its_own_parent(self):
        company = self.make(objective="Top")[0]
        with self.assertRaises(objectives.Refused) as caught:
            objectives.change(self.base(), company, {"parent_id": company})
        self.assertEqual(caught.exception.message, "An objective cannot be its own parent")


    def seed(self, objectives_count=60, results=150):
        for n in range(objectives_count):
            made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": f"Goal {n}", "visible": "everyone", "level": "company" if n < 10 else "team" if n < 40 else "person", **({"team_id": self.team} if 10 <= n < 40 else {}), **({"parent_id": f"{n % 10}"} if False else {})})["id"]
            for k in range(results // objectives_count + (1 if n < results % objectives_count else 0)):
                kr = objectives.add_key_result(self.base(), made, {"name": f"R{n}.{k}", "unit": "number", "target": 10, "owner_id": "daniel", **({"how": "milestone", "project_id": "p1", "milestone_id": "m3"} if k == 1 else {})})["id"]
                if k != 1:
                    objectives.check_in(self.db, DANIEL, kr, {"value": 5, "note": "x", "confidence": "on_track"}, "Daniel Reyes")
                if k == 2:
                    objectives.move_link(self.base(), HANA, {"kind": "milestone", "project_id": "p1", "ref_id": "m3", "key_result_id": kr})

    def test_the_page_runs_a_few_queries_however_many_objectives_there_are(self):
        self.team = teams.add(self.db, HANA, {"hana": "Hana", "daniel": "Daniel"}, {"name": "Product", "member_ids": ["hana"]})["id"]
        self.seed()
        seen = []
        self.db.set_trace_callback(seen.append)
        asked = []
        found = objectives.view(objectives.Base(self.db, HANA, lambda path, *a, **k: asked.append(path) or orbit(path, *a, **k), "/b"), "2026-Q4", DEC3)
        self.db.set_trace_callback(None)
        self.assertEqual((len(found["objectives"]), sum(len(o["key_results"]) for o in found["objectives"])), (60, 150))
        selects = [s for s in seen if s.lstrip().upper().startswith("SELECT")]
        print("QUERIES", len(seen), len(selects), "ORBIT", len(asked))
        self.assertLessEqual(len(seen), 15, "the page runs a query per key result or per objective")
        self.assertLessEqual(len(asked), 8, "the page asks the base app once per project, not per key result")


    def test_an_owner_or_admin_checks_in_for_any_typed_result_and_a_member_only_for_their_own(self):
        _, kr = self.make(owner_id="daniel", unit="number", target=10)
        eve = Reader("eve", "w1", "member")
        objectives.check_in(self.db, HANA, kr, {"value": 3}, "Hana Kimura")
        with self.assertRaises(Refused):
            objectives.check_in(self.db, eve, kr, {"value": 4}, "Eve")
        with self.assertRaises(Refused):
            objectives.check_in(self.db, GUEST, kr, {"value": 4}, "Lukas")
        self.assertEqual([k["can_type"] for k in self.view(HANA)["objectives"][0]["key_results"]], [True])
        self.assertEqual([k["can_type"] for k in self.view(DANIEL)["objectives"][0]["key_results"]], [True])

    def test_a_check_in_can_carry_a_date_inside_the_period_and_not_in_the_future(self):
        _, kr = self.make()
        objectives.check_in(self.db, HANA, kr, {"value": 3, "date": "2026-11-30"}, "Hana Kimura", DEC3)
        self.assertEqual(self.view()["objectives"][0]["key_results"][0]["history"][0]["at"][:10], "2026-11-30")
        for bad in ("2026-12-04", "2026-09-30", "soon"):
            with self.assertRaises(Refused, msg=bad):
                objectives.check_in(self.db, HANA, kr, {"value": 4, "date": bad}, "Hana Kimura", DEC3)

    def test_quiet_days_count_from_the_day_a_key_result_was_made_when_it_has_no_check_in(self):
        _, kr = self.make()
        quiet = lambda today: self.view(today=today)["objectives"][0]["key_results"][0]["quiet_days"]
        self.assertIsNone(quiet(date.today()), "made today, so not quiet")
        self.db.execute("UPDATE key_results SET created_at = ? WHERE id = ?", ("2026-12-01T09:00:00Z", kr))
        self.assertEqual(quiet(date(2026, 12, 10)), 9)
        self.assertEqual(objectives.check_ins_due(self.db, HANA, date(2026, 12, 10)), [{"id": kr, "name": "Invoiced in Q4", "days": 9}])

    def test_a_key_result_can_be_tagged_committed_or_stretch(self):
        _, kr = self.make(tag="stretch")
        self.assertEqual(self.view()["objectives"][0]["key_results"][0]["tag"], "stretch")
        objectives.change_key_result(self.base(), kr, {"tag": None})
        self.assertIsNone(self.view()["objectives"][0]["key_results"][0]["tag"])
        with self.assertRaises(Refused):
            objectives.change_key_result(self.base(), kr, {"tag": "wish"})

    def test_a_reason_on_a_parent_stops_a_child_at_risk_from_flagging_it(self):
        company, _ = self.make(objective="Parent", unit="number", target=10)
        child = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Child", "visible": "everyone", "level": "person", "parent_id": company})["id"]
        kr = objectives.add_key_result(self.base(), child, {"name": "Late", "unit": "number", "target": 10, "owner_id": "hana"})["id"]
        objectives.check_in(self.db, HANA, kr, {"value": 1}, "Hana Kimura")
        late = date(2026, 12, 20)
        states = lambda: {o["name"]: o["state"] for o in objectives.view(self.base(), "2026-Q4", late)["objectives"]}
        self.assertEqual(states()["Parent"], "at_risk")
        objectives.change(self.base(), company, {"risk_reason": "Child is a stretch, we are fine"})
        self.assertEqual(states(), {"Parent": "on_track", "Child": "at_risk"})
        self.assertEqual(self.view(today=late)["objectives"][0]["risk_reason"], "Child is a stretch, we are fine")

    def test_my_year_scores_my_objectives_by_quarter(self):
        _, kr = self.make(unit="number", target=10)
        objectives.check_in(self.db, HANA, kr, {"value": 5}, "Hana Kimura")
        mine = objectives.my_year(self.base(), "2026", DEC3)
        self.assertEqual([q["period"] for q in mine["quarters"]], ["2026-Q1", "2026-Q2", "2026-Q3", "2026-Q4"])
        self.assertEqual([q["score"] for q in mine["quarters"]], [None, None, None, 50])
        self.assertEqual(objectives.my_year(self.base(DANIEL), "2026", DEC3)["quarters"][3]["score"], None)
        with self.assertRaises(Refused):
            objectives.my_year(self.base(GUEST), "2026", DEC3)


class BugsTest(Objectives):
    def test_bugs_counts_open_tasks_with_the_bug_label(self):
        kr = {"how": "bugs", "project_id": "p1", "target": 0, "unit": "number"}
        self.assertEqual(objectives.measure(self.base(), HANA, kr, DEC3)[0], 1)


class PeriodTest(unittest.TestCase):
    def test_a_month_is_a_period(self):
        from datetime import date
        self.assertEqual(objectives.period_range("2026-12"), (date(2026, 12, 1), date(2026, 12, 31)))
        self.assertEqual(objectives.period_range("2026-02"), (date(2026, 2, 1), date(2026, 2, 28)))
        self.assertEqual(objectives.period_range("2026-Q4")[0], date(2026, 10, 1))
        for bad in ("2026-13", "2026-Q0", "2026-Q5", "2026-Q"):
            with self.assertRaises(objectives.Refused, msg=bad):
                objectives.period_range(bad)
        self.assertEqual(objectives.period_range("2026")[1].month, 12)


class PageCost(unittest.TestCase):
    """The page pays for each call to the base app, so these count calls, not seconds."""

    PROJECTS = [f"p{n}" for n in range(1, 7)]

    def setUp(self):
        self.db = connect(":memory:")
        self.calls = []
        self.milestones = [{"id": "m3", "name": "M3", "target_at": "2026-12-18"}]
        self.later = []
        self.krs = []
        for n, project in enumerate(self.PROJECTS):
            made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": f"Goal {project}", "visible": "everyone"})["id"]
            kr = objectives.add_key_result(self.base(), made, {"name": f"R {project}", "unit": "number", "target": 10, "owner_id": "daniel", "how": "milestone", "project_id": project, "milestone_id": "m3"})["id"]
            objectives.move_link(self.base(), HANA, {"kind": "project", "project_id": project, "ref_id": project, "key_result_id": kr})
        self.krs.append(kr)
        self.calls.clear()

    def orbit(self, path, method="GET", body=None):
        self.calls.append(path)
        if method == "POST":  # no batch route here, so each project is read on its own
            raise OSError("no route")
        base_path = path.split("?")[0]
        query = dict(part.split("=") for part in path.split("?")[1].split("&")) if "?" in path else {}
        if base_path == "/b/projects":
            return {"items": [{"id": p, "name": p} for p in self.PROJECTS + self.later], "next_cursor": None}
        if base_path == "/b/members":
            return {"items": [{"user_id": "hana", "display_name": "Hana", "role": "owner"}, {"user_id": "daniel", "display_name": "Daniel", "role": "member"}], "next_cursor": None}
        if base_path == "/b/statuses":
            return {"items": [{"id": f"{p}-open", "project_id": p, "category": "unstarted"} for p in self.PROJECTS], "next_cursor": None}
        if base_path.endswith("/statuses"):
            return {"items": [{"id": "open", "category": "unstarted"}, {"id": "done", "category": "completed"}], "next_cursor": None}
        if base_path.endswith("/milestones"):
            return {"items": self.milestones, "next_cursor": None}
        start = int(query.get("cursor", "0"))
        found = [task(n, "done" if n % 2 else "open", assignee_ids=["hana"]) for n in range(start, min(start + 100, 350))]
        return {"items": found, "next_cursor": str(start + 100) if start + 100 < 350 else None}

    def base(self, reader=HANA, ttl=0):
        return objectives.Base(self.db, reader, self.orbit, "/b", ttl=ttl)

    def asked(self, kind):
        return [c for c in self.calls if kind in c]

    def test_each_project_is_read_once_with_its_pages_and_the_payload_stays_small(self):
        objectives.FETCHED.clear()
        found = objectives.view(self.base(ttl=60), "2026-Q4", DEC3)
        self.assertEqual(len(self.asked("/tasks?")), 4 * len(self.PROJECTS))
        self.assertEqual(len(self.asked("/statuses")), 1)
        moves = [m for o in found["objectives"] for kr in o["key_results"] for m in kr["moves"]]
        self.assertTrue(moves and all("tasks" not in m for m in moves), "the list page does not need the task list of each link")
        with_tasks = objectives.view(self.base(), "2026-Q4", DEC3, with_tasks=True)
        self.assertTrue(all(len(m["tasks"]) == 50 for o in with_tasks["objectives"] for kr in o["key_results"] for m in kr["moves"]))

    def test_a_short_cache_serves_the_same_person_and_never_another(self):
        objectives.view(self.base(ttl=60), "2026-Q4", DEC3)
        first = len(self.calls)
        objectives.view(self.base(ttl=60), "2026-Q4", DEC3)
        self.assertEqual(len(self.calls), first, "the second page read nothing new")
        objectives.view(self.base(DANIEL, ttl=60), "2026-Q4", DEC3)
        self.assertGreater(len(self.calls), first, "another person never reads the first person's copy")
        before = len(self.calls)
        objectives.view(self.base(ttl=0), "2026-Q4", DEC3)
        self.assertGreater(len(self.calls), before, "no cache when the time to live is 0")

    def mine_in_copy(self):
        return [k for k in objectives.FETCHED if k[:2] == ("w1", "hana")]

    def test_a_milestone_made_after_the_copy_was_taken_can_be_linked_at_once(self):
        objectives.FETCHED.clear()
        objectives.view(self.base(ttl=60), "2026-Q4", DEC3)
        self.assertTrue(self.mine_in_copy())
        self.milestones.append({"id": "m9", "name": "M9", "target_at": "2026-12-19"})
        made = objectives.move_link(self.base(ttl=60), HANA, {"kind": "milestone", "project_id": "p1", "ref_id": "m9", "key_result_id": self.krs[0]})
        self.assertEqual(made, {"id": "m9"})
        with self.assertRaises(Refused):
            objectives.move_link(self.base(ttl=60), HANA, {"kind": "milestone", "project_id": "p1", "ref_id": "nope", "key_result_id": self.krs[0]})

    def test_a_project_made_after_the_copy_was_taken_can_be_linked_at_once(self):
        objectives.FETCHED.clear()
        objectives.view(self.base(ttl=60), "2026-Q4", DEC3)
        self.later.append("p9")
        made = objectives.move_link(self.base(ttl=60), HANA, {"kind": "project", "project_id": "p9", "ref_id": "p9", "key_result_id": self.krs[0]})
        self.assertEqual(made, {"id": "p9"})

    def test_a_write_through_our_routes_drops_the_persons_copy(self):
        objectives.FETCHED.clear()
        objectives.view(self.base(ttl=60), "2026-Q4", DEC3)
        objective = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "New", "visible": "everyone"})["id"]
        objectives.view(self.base(ttl=60), "2026-Q4", DEC3)
        self.assertTrue(self.mine_in_copy())
        objectives.add_key_result(self.base(ttl=60), objective, {"name": "K", "unit": "number", "target": 5})
        self.assertFalse(self.mine_in_copy(), "create key result")
        objectives.view(self.base(ttl=60), "2026-Q4", DEC3)
        objectives.move_link(self.base(ttl=60), HANA, {"kind": "project", "project_id": "p1", "ref_id": "p1", "key_result_id": self.krs[0]})
        self.assertFalse(self.mine_in_copy(), "link")
        objectives.view(self.base(ttl=60), "2026-Q4", DEC3)
        objectives.remove(self.db, HANA, objective)
        self.assertFalse(self.mine_in_copy(), "delete")

    def test_pages_asking_at_the_same_moment_share_one_read_of_the_base_app(self):
        # the Objectives page asks for objectives, insights and portfolio together: a cold start must not read each list three times
        objectives.FETCHED.clear()
        real, calls = self.orbit, self.calls
        def slow(path, method="GET", body=None):
            time.sleep(0.05)
            return real(path, method, body)
        self.orbit = slow
        threads = [threading.Thread(target=lambda: self.base(ttl=60).read("/b/projects")) for _ in range(3)]
        [one.start() for one in threads]
        [one.join() for one in threads]
        together = len(calls)
        objectives.FETCHED.clear()
        calls.clear()
        self.base(ttl=60).read("/b/projects")
        self.assertEqual(together, len(calls), "three at once read what one reads")

    def test_the_history_in_the_page_is_short(self):
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Long", "visible": "everyone"})["id"]
        kr = objectives.add_key_result(self.base(), made, {"name": "N", "unit": "number", "target": 10, "owner_id": "daniel"})["id"]
        for n in range(30):
            objectives.check_in(self.db, DANIEL, kr, {"value": n, "note": "x"}, "Daniel Reyes")
        found = [k for o in objectives.view(self.base(), "2026-Q4", DEC3)["objectives"] for k in o["key_results"] if k["id"] == kr][0]
        self.assertEqual((len(found["history"]), found["history_count"], found["actual"]), (2, 30, 29))
        self.assertEqual(len(objectives.history(self.db, DANIEL, kr)["history"]), 30)
        with self.assertRaises(Refused):
            objectives.history(self.db, GUEST, kr)



class BatchTasks(unittest.TestCase):
    """tasks_of reads many projects in one query; a bad answer means each project is read on its own."""

    def setUp(self):
        objectives.FETCHED.clear()
        self.addCleanup(objectives.FETCHED.clear)
        self.bodies, self.answers = [], []

    def orbit(self, path, method="GET", body=None):
        if "tasks/query" not in path:
            return {"items": [], "next_cursor": None}  # the projects and members the Base reads when made
        self.bodies.append(body)
        answer = self.answers.pop(0)
        if isinstance(answer, Exception):
            raise answer
        return answer

    def tasks_of(self, ids, ttl=0):
        base = objectives.Base(connect(":memory:"), HANA, self.orbit, "/b", ttl=ttl)
        return base.tasks_of(ids)

    def test_a_cursor_that_repeats_stops_the_loop(self):
        self.answers = [{"items": [task(1, project_id="p1")], "next_cursor": "c1"},
                        {"items": [task(2, project_id="p1")], "next_cursor": "c1"}]
        found = self.tasks_of(["p1", "p2"])
        self.assertEqual(len(self.bodies), 2)
        self.assertEqual(({p: [t["id"] for t in ts] for p, ts in found.items()}), {"p1": ["t1", "t2"], "p2": []})

    def test_items_of_other_projects_are_ignored(self):
        self.answers = [{"items": [task(1, project_id="p1"), task(2, project_id="p9")], "next_cursor": None}]
        self.assertEqual(set(self.tasks_of(["p1", "p2"])), {"p1", "p2"})

    def test_a_query_that_raises_gives_nothing_so_each_project_is_read_alone(self):
        for error in (OSError("no route"), Refused(404, "no route"), KeyError("items")):
            self.answers = [error]
            self.assertEqual(self.tasks_of(["p1", "p2"]), {})

    def test_every_project_empty_gives_nothing_and_one_with_no_tasks_is_not_read_again(self):
        self.answers = [{"items": [], "next_cursor": None}]
        self.assertEqual(self.tasks_of(["p1", "p2"], ttl=60), {})
        self.answers = [{"items": [task(1, project_id="p1")], "next_cursor": None}]
        self.assertEqual(self.tasks_of(["p1", "p2"], ttl=60)["p2"], [])
        self.assertEqual(self.tasks_of(["p1", "p2"], ttl=60), {})  # both are fresh now: no third read
        self.assertEqual(len(self.bodies), 2)


class FollowUp(unittest.TestCase):
    objective = {"period": "2026-Q4"}
    kr = {"how": "typed", "target": 100, "created_at": "2026-10-01"}

    def up(self, history=(), state="on_track", closed=False, today=DEC3, kr=None):
        return objectives.follow_up(self.objective, kr or self.kr, list(history), state, closed, today)

    def test_a_quiet_open_typed_key_result_reports_its_quiet_days(self):
        self.assertEqual(self.up()["quiet_days"], 63)

    def test_a_recent_check_in_clears_the_quiet_days(self):
        self.assertIsNone(self.up([{"at": "2026-12-01", "confidence": "on_track"}])["quiet_days"])

    def test_a_closed_key_result_or_a_closed_period_is_never_quiet(self):
        self.assertIsNone(self.up(closed=True)["quiet_days"])
        self.assertIsNone(self.up(today=date(2027, 1, 5))["quiet_days"])

    def test_the_owner_saying_at_risk_against_an_on_track_rule_is_a_gap(self):
        self.assertTrue(self.up([{"at": "2026-12-01", "confidence": "at_risk"}])["gap"])
