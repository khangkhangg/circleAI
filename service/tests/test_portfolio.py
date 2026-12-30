import unittest
from datetime import date

from circleai import objectives, portfolio, work
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

HANA, DANIEL = Reader("hana", "w1", "owner"), Reader("daniel", "w1", "member")
DEC3 = date(2026, 12, 3)
PROJECTS = [{"id": "p1", "name": "Meridian", "created_at": "2026-10-01"}, {"id": "p2", "name": "Lumen", "created_at": "2026-10-02"}]


def orbit(path, method="GET", body=None):
    if "/tasks?" in path:
        blocked = "project_id=p1" in path
        items = [{"id": "t1", "status_id": "stuck" if blocked else "open", "milestone_id": "m", "updated_at": "2026-12-01"}]
    elif path.endswith("/statuses"):
        items = [{"id": "open", "category": "unstarted"}, {"id": "stuck", "name": "Blocked", "category": "started"}]
    elif path.endswith("/milestones"):
        items = [{"id": "m", "name": "M1", "target_at": "2027-02-12" if "/p1/" in path else "2026-12-11"}]
    elif "/members" in path:
        items = [{"user_id": "hana", "display_name": "Hana", "role": "owner"}, {"user_id": "daniel", "display_name": "Daniel", "role": "member"}]
    else:
        items = PROJECTS
    return {"items": items, "next_cursor": None}


class Portfolio(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")

    def base(self, reader=HANA):
        return objectives.Base(self.db, reader, orbit, "/b")

    def rows(self, reader=HANA):
        portfolio._ROWS.clear()  # a request that follows a write starts without the copy
        return portfolio.portfolio(self.base(reader), "2026-Q4", DEC3)["projects"]

    def test_a_features_task_counts_in_its_milestone_and_a_link_does_not_block(self):
        work.mark(self.db, "w1", "f", "p1", "hana")

        def features_orbit(path, *rest):
            if "/tasks?" in path:
                task = {"status_id": "open", "milestone_id": None, "blocked": True, "parent_task_id": "f"}
                return {"items": [{**task, "id": "f", "milestone_id": "m", "parent_task_id": None}, {**task, "id": "c"}], "next_cursor": None}
            return orbit(path)

        tasks, _ = objectives.Base(self.db, HANA, features_orbit, "/b").work("p1")
        self.assertEqual([(t["id"], t["milestone_id"], t["is_blocked"]) for t in tasks], [("c", "m", False)])

    def test_a_blocked_task_puts_only_the_current_milestone_at_risk(self):
        def two(path, *rest):
            if "/milestones" in path:
                return {"items": [{"id": "m", "name": "M3", "position": 1}, {"id": "n", "name": "M4", "position": 2}], "next_cursor": None}
            if "/tasks?" in path:
                task = {"status_id": "open", "due_at": None}
                return {"items": [{**task, "id": "a", "milestone_id": "m"}, {**task, "id": "b", "milestone_id": "n", "status_id": "stuck"}], "next_cursor": None}
            return orbit(path)

        base = objectives.Base(self.db, HANA, two, "/b")
        self.assertIsNone(base.risk("p1", DEC3, "n"))

    def test_rows_beyond_the_page_are_read_once_a_minute(self):
        seen = []
        portfolio._WORK.clear()
        old = portfolio.MAX_PROJECTS, portfolio.WORK_SECONDS
        portfolio.MAX_PROJECTS, portfolio.WORK_SECONDS = 1, 0
        try:
            for _ in range(2):
                seen.append(0)
                counting = lambda path, *a, **k: seen.__setitem__(-1, seen[-1] + ("/tasks?" in path)) or orbit(path, *a, **k)
                portfolio.portfolio(objectives.Base(self.db, HANA, counting, "/b"), "2026-Q4", DEC3)
        finally:
            portfolio.MAX_PROJECTS, portfolio.WORK_SECONDS = old
            portfolio._WORK.clear()
        self.assertEqual(seen, [2, 0])  # the header counts both projects once, the one row is read again

    def test_a_projects_bar_starts_at_its_first_task_start(self):
        def early(path, *rest):
            found = orbit(path, *rest)
            if "/tasks?" in path:
                found["items"][0]["due_start_at"] = "2026-09-07T12:00:00Z"
            return found

        rows = portfolio.portfolio(objectives.Base(self.db, HANA, early, "/b"), "2026-Q4", DEC3)["projects"]
        self.assertEqual(rows[0]["start"], "2026-09-07")

    def test_a_row_names_its_late_and_blocked_tasks_late_first(self):
        def mine(path, *rest):
            if "/milestones" in path:
                return {"items": [{"id": "m", "name": "M1", "position": 1}], "next_cursor": None}
            if "/tasks?" in path:
                task = {"status_id": "open", "due_at": None, "title": "T"}
                return {"items": [{**task, "id": "a", "milestone_id": "m", "status_id": "stuck", "title": "Wait", "description": "Blocked: Insurer API access."},
                                  {**task, "id": "b", "milestone_id": "m", "due_at": "2026-12-01", "title": "Late"}], "next_cursor": None}
            return orbit(path)
        base = objectives.Base(self.db, HANA, mine, "/b")
        self.assertEqual([(f["title"], f["kind"], f["days"]) for f in base.flags("p1", DEC3)], [("Late", "late", 2), ("Wait", "blocked", None)])
        self.assertEqual(base.flags("p1", DEC3)[1]["waits_on"], "Insurer API access")

    def test_a_row_lists_the_lead_then_the_task_owners(self):
        def owned(path, *rest):
            if "/milestones" in path:
                return {"items": [], "next_cursor": None}
            if "/tasks?" in path:
                task = {"status_id": "open", "milestone_id": None, "due_at": None, "title": "T"}
                return {"items": [{**task, "id": "a", "assignee_ids": ["daniel"]}, {**task, "id": "b", "assignee_ids": ["daniel", "hana"]}], "next_cursor": None}
            return orbit(path)
        base = objectives.Base(self.db, HANA, owned, "/b")
        names = lambda: [p["name"] for p in next(r for r in portfolio.portfolio(base, "2026-Q4", DEC3)["projects"] if r["id"] == "p1")["people"]]
        self.assertEqual(names(), ["Daniel", "Hana"])
        portfolio.set_value(base, "p1", {"lead_id": "hana"}, "Hana")
        self.assertEqual(names(), ["Hana", "Daniel"])

    def test_a_row_names_its_last_meeting_and_the_quote_of_a_proposed_date(self):
        self.db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by, created_at) VALUES ('n1', 'w1', 'p1', 'Sprint review', 'meeting', 'hana', '2026-12-01T10:00:00Z')")
        self.db.execute("INSERT INTO proposals (id, note_id, kind, title, due, state, own) VALUES ('q1', 'n1', 'date_change', 'M', '2026-12-22', 'proposed', 0)")
        self.db.execute("UPDATE proposals SET was = '2026-12-18' WHERE id = 'q1'")
        self.db.execute("INSERT INTO transcript_lines (note_id, seq, speaker, start_s, end_s, text) VALUES ('n1', 1, 'S1', 0, 5, 'Tuesday is safer.')")
        self.db.execute("INSERT INTO voices (note_id, label, name, confirmed_by) VALUES ('n1', 'S1', 'Priya Nair', 'hana')")
        self.db.execute("INSERT INTO proofs (proposal_id, seq, quote) VALUES ('q1', 1, 'Tuesday is safer.')")
        first, second = self.rows()
        self.assertEqual(first["meeting"], {"id": "n1", "title": "Sprint review", "at": "2026-12-01"})
        self.assertEqual(first["proposal"], {"id": "q1", "quote": "Tuesday is safer.", "milestone": "M", "was": "2026-12-18", "due": "2026-12-22", "speaker": "Priya Nair", "meeting": "Sprint review", "at": "2026-12-01"})
        self.assertEqual((second["meeting"], second["proposal"]), (None, None))

    def test_flags_carry_the_due_date_and_owner_and_the_total_is_kept(self):
        def late(path, *rest):
            if "/milestones" in path:
                return {"items": [{"id": "m", "name": "M1", "position": 1}], "next_cursor": None}
            if "/tasks?" in path:
                task = {"status_id": "open", "milestone_id": "m", "due_at": "2026-12-01T00:00:00Z", "assignee_ids": ["daniel"]}
                return {"items": [{**task, "id": f"t{i}", "title": f"T{i}"} for i in range(5)], "next_cursor": None}
            return orbit(path)
        row = portfolio.portfolio(objectives.Base(self.db, HANA, late, "/b"), "2026-Q4", DEC3)["projects"][0]
        self.assertEqual((len(row["flags"]), row["flags_total"], row["flags_late"]), (3, 5, 5))
        self.assertEqual((row["flags"][0]["due"], row["flags"][0]["owner"]), ("2026-12-01", "Daniel"))

    def test_a_row_lists_the_key_results_of_each_objective_it_serves(self):
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Income", "visible": "everyone"})["id"]
        kr = objectives.add_key_result(self.base(), made, {"name": "Invoiced", "unit": "money", "target": 100})["id"]
        portfolio.set_serves(self.base(), "p1", {"period": "2026-Q4", "objective_ids": [made]})
        serves = next(r for r in self.rows() if r["id"] == "p1")["serves"][0]
        self.assertEqual(serves["name"], "Income")
        self.assertEqual([(k["id"], k["name"]) for k in serves["key_results"]], [(kr, "Invoiced")])
        self.assertEqual(set(serves["key_results"][0]) >= {"actual", "due"}, True)
        self.assertIn("state", serves["key_results"][0])

    def test_rank_moves_1_place_and_money_reaches_admins_and_the_lead(self):
        self.assertEqual([r["name"] for r in self.rows()], ["Meridian", "Lumen"])
        portfolio.rank_move(self.base(), "p2", "up")
        self.assertEqual([(r["name"], r["rank"]) for r in self.rows()], [("Lumen", 1), ("Meridian", 2)])
        portfolio.set_value(self.base(), "p1", {"value": 240000, "cost": 150000}, "Hana")
        self.assertEqual(self.rows()[1]["roi"], 60)
        self.assertEqual((self.rows(DANIEL)[1]["value"], self.rows(DANIEL)[1]["roi"]), (None, None))
        with self.assertRaises(Refused):
            portfolio.set_value(self.base(DANIEL), "p1", {"value": 1}, "Daniel")
        portfolio.set_value(self.base(), "p1", {"lead_id": "daniel"}, "Hana")
        self.assertEqual(self.rows(DANIEL)[1]["value"], 240000)

    def test_insights_name_the_problem_and_hide_what_the_reader_may_not_see(self):
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Income", "visible": "admins"})["id"]
        kr = objectives.add_key_result(self.base(), made, {"name": "Invoiced", "unit": "money", "target": 100})["id"]
        objectives.check_in(self.db, HANA, kr, {"value": 1}, "Hana")
        found = portfolio.insights(self.base(), "2026-Q4", DEC3)
        self.assertEqual([r["title"] for r in found["problems"]], ["Meridian is at risk", "Invoiced is behind"])
        self.assertEqual([r["title"] for r in found["due"]], ["Lumen is due in 8 days"])
        seen = portfolio.insights(self.base(DANIEL), "2026-Q4", DEC3)
        self.assertEqual([r["title"] for r in seen["problems"]], ["Meridian is at risk"])
        self.assertNotIn("Income", str(seen))
        portfolio.hide(self.db, HANA, {"key": "setup:p1", "forever": True})
        self.assertNotIn("setup:p1", str(portfolio.insights(self.base(), "2026-Q4", DEC3)))
        with self.assertRaises(Refused):
            portfolio.hide(self.db, HANA, {"key": "risk:p1"})

    def test_late_work_outside_the_current_milestone_is_counted_and_named(self):
        def spread(path, *rest):
            if "/milestones" in path:
                return {"items": [{"id": "m", "name": "M3", "position": 1}, {"id": "n", "name": "M4", "position": 2}], "next_cursor": None}
            if "/tasks?" in path:
                task = {"status_id": "open", "title": "T", "due_at": None}
                return {"items": [{**task, "id": "a", "milestone_id": "m"}, {**task, "id": "b", "milestone_id": "n", "due_at": "2026-12-01T00:00:00Z"}, {**task, "id": "c", "milestone_id": None, "due_at": "2026-12-01T00:00:00Z"}], "next_cursor": None}
            return orbit(path)
        base = objectives.Base(self.db, HANA, spread, "/b")
        row = portfolio.portfolio(base, "2026-Q4", DEC3)["projects"][0]
        self.assertEqual((row["other_late"], row["state"]), (2, "at_risk"))
        self.assertEqual(row["reason"], "2 tasks overdue outside the current milestone")

    def test_link_blockers_are_counted_and_late_ones_apart_without_touching_state(self):
        def linked(path, *rest):
            if path.endswith("/relations"):
                return [{"type": "blocks", "direction": "incoming", "task": {"id": "x"}}, {"type": "related", "direction": "outgoing", "task": {"id": "y"}}]
            if "/tasks?" in path:
                task = {"status_id": "open", "title": "T", "milestone_id": "m", "due_at": None}
                return {"items": [{**task, "id": "a", "blocked": True, "due_at": "2026-12-01T00:00:00Z"}, {**task, "id": "b", "blocked": True}, {**task, "id": "c"}], "next_cursor": None}
            return orbit(path)
        base = objectives.Base(self.db, HANA, linked, "/b")
        row = portfolio.portfolio(base, "2026-Q4", DEC3)["projects"][0]
        self.assertEqual((row["link_blocked"], row["late_links"]), (2, 1))

    def test_a_feed_at_risk_and_other_waiting_proposals_are_counted(self):
        def two(path, *rest):
            if "/milestones" in path:
                return {"items": [{"id": "m", "name": "M3", "position": 1}], "next_cursor": None}
            if "/tasks?" in path:
                return {"items": [{"id": "a", "status_id": "stuck", "milestone_id": "m", "title": "T", "due_at": "2026-12-01T00:00:00Z"}], "next_cursor": None}
            return orbit(path)
        base = objectives.Base(self.db, HANA, two, "/b")
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Income", "visible": "everyone"})["id"]
        objectives.add_key_result(base, made, {"name": "Shipped", "unit": "number", "how": "milestone", "project_id": "p1", "milestone_id": "m", "target": None})
        self.db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by, created_at) VALUES ('n1', 'w1', 'p1', 'Sprint review', 'meeting', 'hana', '2026-12-01T10:00:00Z')")
        for qid, kind, state in (("q1", "task", "proposed"), ("q2", "task", "proposed"), ("q3", "task", "accepted"), ("q4", "date_change", "proposed")):
            self.db.execute("INSERT INTO proposals (id, note_id, kind, title, due, state, own) VALUES (?, 'n1', ?, 'M', '2026-12-22', ?, 0)", (qid, kind, state))
        row = portfolio.portfolio(base, "2026-Q4", DEC3)["projects"][0]
        self.assertEqual((row["feeds_at_risk"], row["proposals_waiting"]), (1, 2))

    def test_a_served_objective_carries_its_own_state(self):
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Income", "visible": "everyone"})["id"]
        portfolio.set_serves(self.base(), "p1", {"period": "2026-Q4", "objective_ids": [made]})
        self.assertEqual(next(r for r in self.rows() if r["id"] == "p1")["serves"][0]["state"], "on_track")
        objectives.add_key_result(self.base(), made, {"name": "Late", "unit": "number", "how": "milestone", "project_id": "p1", "milestone_id": "m", "target": None})
        self.assertEqual(next(r for r in self.rows() if r["id"] == "p1")["serves"][0]["state"], "at_risk")


    def test_one_project_does_not_measure_objectives_it_does_not_serve(self):
        mine = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Mine", "visible": "everyone"})["id"]
        other = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Other", "visible": "everyone"})["id"]
        portfolio.set_serves(self.base(), "p1", {"period": "2026-Q4", "objective_ids": [mine]})
        portfolio.set_serves(self.base(), "p2", {"period": "2026-Q4", "objective_ids": [other]})
        for objective, project in ((mine, "p1"), (other, "p2")):
            objectives.add_key_result(self.base(), objective, {"name": "Late", "unit": "number", "how": "milestone", "project_id": project, "milestone_id": "m", "target": None})
        seen = []
        counting = lambda path, *a, **k: seen.append(path) or orbit(path, *a, **k)
        found = portfolio.portfolio(objectives.Base(self.db, HANA, counting, "/b"), "2026-Q4", DEC3, only="p1")
        self.assertFalse([path for path in seen if "/p2/" in path or "project_id=p2" in path])
        self.assertEqual(sorted(o["name"] for o in found["objectives"]), ["Mine", "Other"])
        self.assertIn("percent", found["projects"][0]["serves"][0]["key_results"][0])

    def test_one_project_read_keeps_its_place_in_the_order(self):
        found = portfolio.portfolio(self.base(), "2026-Q4", DEC3, only="p2")
        self.assertEqual(found["projects"][0]["rank"], 2)
        self.assertEqual(found["total_projects"], len(self.rows()))

    def test_complete_asks_about_open_work_and_reopen_undoes_it(self):
        with self.assertRaises(Refused) as e:
            portfolio.set_completed(self.base(), "p1", {"completed": True, "period": "2026-Q4"})
        self.assertEqual(e.exception.status, 409)
        portfolio.set_completed(self.base(), "p1", {"completed": True, "anyway": True})
        row = [r for r in self.rows() if r["id"] == "p1"][0]
        self.assertEqual((row["completed"], row["state"]), (True, "done"))
        portfolio.set_completed(self.base(), "p1", {"completed": False})
        self.assertFalse([r for r in self.rows() if r["id"] == "p1"][0]["completed"])

    def test_archive_hides_a_project_and_only_its_lead_or_an_admin_can_undo_it(self):
        portfolio.set_archived(self.base(), "p1", {"archived": True})
        self.assertEqual([r["id"] for r in self.rows()], ["p2"])
        found = portfolio.portfolio(self.base(), "2026-Q4", DEC3, archived=True)["projects"]
        self.assertEqual([(r["id"], r["archived"]) for r in found], [("p1", True)])
        with self.assertRaises(Refused):
            portfolio.set_archived(self.base(DANIEL), "p1", {"archived": False})
        portfolio.set_archived(self.base(), "p1", {"archived": False})
        self.assertEqual([r["id"] for r in self.rows()], ["p1", "p2"])

    def test_counts_cover_every_project_not_only_the_rows_that_load(self):
        def many(path, *rest):
            if "/tasks?" in path or "/milestones" in path:
                return {"items": [], "next_cursor": None}
            if "/members" in path:
                return {"items": [{"user_id": "hana", "display_name": "Hana", "role": "owner"}], "next_cursor": None}
            return {"items": [{"id": f"p{i}", "name": f"P{i}", "created_at": "2026-10-01"} for i in range(260)], "next_cursor": None}
        data = portfolio.portfolio(objectives.Base(self.db, HANA, many, "/b"), "2026-Q4", DEC3)
        self.assertEqual((len(data["projects"]), data["total_projects"]), (portfolio.MAX_PROJECTS, 260))
        self.assertEqual(data["counts"], {"total": 260, "on_track": 260, "at_risk": 0, "done": 0})

    def test_a_pass_rate_drop_with_no_build_reads_without_a_build_number(self):
        from unittest import mock
        found = {"tracking": True, "bugs": {"open": 0, "old": 0, "oldest_days": None, "by_severity": {}}, "attention": [],
                 "tests": {"found": True, "pass_rate": 50, "build": None, "blocked": 0, "blocked_list": [], "previous": {"rate": 90, "build": None}}}
        with mock.patch.object(portfolio.quality, "counts", return_value=found):
            rows = portfolio.insights(self.base(HANA), "2026-Q4", DEC3)["problems"]
        self.assertEqual(next(r["detail"] for r in rows if r["key"] == "quality:drop:p1"), "From 90% to 50%.")

    def test_the_team_filter_covers_every_project_and_ranks_stay_global(self):
        from circleai import teams
        made = teams.add(self.db, HANA, {"hana": "Hana"}, {"name": "Growth"})["id"]
        portfolio.set_team(self.base(), "p2", {"team_id": made})
        everyone = portfolio.portfolio(self.base(), "2026-Q4", DEC3)
        mine = portfolio.portfolio(self.base(), "2026-Q4", DEC3, team=made)
        self.assertEqual([r["id"] for r in mine["projects"]], ["p2"])
        self.assertEqual((mine["total_projects"], mine["counts"]["total"]), (2, 1))  # the count ignores the team filter
        self.assertEqual(mine["projects"][0]["rank"], next(r["rank"] for r in everyone["projects"] if r["id"] == "p2"))

    def test_a_project_joins_a_team_and_a_channel_links_to_a_project(self):
        from circleai import teams
        made = teams.add(self.db, HANA, {"hana": "Hana"}, {"name": "Product"})["id"]
        portfolio.set_team(self.base(), "p1", {"team_id": made})
        self.assertEqual({r["id"]: r["team_id"] for r in self.rows()}, {"p1": made, "p2": None})
        with self.assertRaises(Refused):
            portfolio.set_team(self.base(), "p1", {"team_id": "nope"})
        portfolio.set_channel_project(self.base(), "c1", {"project_id": "p2"})
        self.assertEqual(portfolio.channel_projects(self.db, HANA), {"c1": "p2"})
        with self.assertRaises(Refused):
            portfolio.set_channel_project(self.base(), "c1", {"project_id": "zz"})
        portfolio.set_channel_project(self.base(), "c1", {})
        self.assertEqual(portfolio.channel_projects(self.db, HANA), {})
        teams.remove(self.db, HANA, made)
        self.assertEqual({r["team_id"] for r in self.rows()}, {None})


def five(path, method="GET", body=None):
    if "/tasks?" in path or "/milestones" in path:
        return {"items": [], "next_cursor": None}
    if "/members" in path:
        return {"items": [{"user_id": u, "display_name": u.title(), "role": "owner"} for u in ("hana", "daniel", "ivy")], "next_cursor": None}
    if path.endswith("/statuses"):
        return {"items": [], "next_cursor": None}
    return {"items": [{"id": f"p{i}", "name": f"P{i}", "created_at": f"2026-10-0{i}"} for i in range(1, 6)], "next_cursor": None}


class HeaderFilters(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")
        self.o1 = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Income"})["id"]
        self.o2 = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Growth"})["id"]
        objectives.change(self.base(), self.o2, {"owner_id": "ivy"})
        portfolio.set_serves(self.base(), "p1", {"objective_ids": [self.o1], "period": "2026-Q4"})
        portfolio.set_serves(self.base(), "p2", {"objective_ids": [self.o2], "period": "2026-Q4"})
        portfolio.set_serves(self.base(), "p3", {"objective_ids": [self.o1, self.o2], "period": "2026-Q4"})
        portfolio.set_value(self.base(), "p4", {"lead_id": "daniel"}, "Hana")
        portfolio.set_value(self.base(), "p5", {"lead_id": "daniel"}, "Hana")

    def base(self, reader=HANA):
        return objectives.Base(self.db, reader, five, "/b")

    def ids(self, reader=HANA, **kw):
        return [r["id"] for r in portfolio.portfolio(self.base(reader), "2026-Q4", DEC3, **kw)["projects"]]

    def test_lead_matches_the_lead_or_the_owner_of_a_served_objective(self):
        self.assertEqual(sorted(self.ids(lead="daniel")), ["p4", "p5"])
        self.assertEqual(sorted(self.ids(lead="hana")), ["p1", "p3"])
        self.assertEqual(sorted(self.ids(lead="ivy")), ["p2", "p3"])
        self.assertEqual(sorted(self.ids(lead="ivy,daniel")), ["p2", "p3", "p4", "p5"])

    def test_objective_is_multi_and_ands_with_lead_and_team(self):
        self.assertEqual(sorted(self.ids(objective=self.o2)), ["p2", "p3"])
        self.assertEqual(sorted(self.ids(objective=f"{self.o1},{self.o2}")), ["p1", "p2", "p3"])
        self.assertEqual(self.ids(objective=self.o2, lead="hana"), ["p3"])
        from circleai import teams
        made = teams.add(self.db, HANA, {"hana": "Hana"}, {"name": "Growth"})["id"]
        portfolio.set_team(self.base(), "p2", {"team_id": made})
        self.assertEqual(self.ids(objective=self.o2, team=made), ["p2"])
        self.assertEqual(self.ids(lead="daniel", team=made), [])

    def test_total_is_after_filters_and_total_projects_is_not(self):
        data = portfolio.portfolio(self.base(), "2026-Q4", DEC3, objective=self.o1)
        self.assertEqual((data["total"], data["counts"]["total"], data["total_projects"]), (2, 2, 5))

    def test_leads_list(self):
        data = portfolio.portfolio(self.base(), "2026-Q4", DEC3)
        self.assertEqual(data["leads"], [
            {"id": "daniel", "name": "Daniel", "avatar_url": None, "projects": 2, "objectives": 0},
            {"id": "hana", "name": "Hana", "avatar_url": None, "projects": 0, "objectives": 1},
            {"id": "ivy", "name": "Ivy", "avatar_url": None, "projects": 0, "objectives": 1}])

    def test_leads_count_only_what_the_viewer_may_see(self):
        secret = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Secret", "visible": "admins"})["id"]
        objectives.change(self.base(), secret, {"owner_id": "daniel"})
        mine = portfolio.portfolio(self.base(Reader("daniel", "w1", "member")), "2026-Q4", DEC3)["leads"]
        self.assertEqual(next(p for p in mine if p["id"] == "daniel")["objectives"], 0)
        portfolio._ROWS.clear()
        boss = portfolio.portfolio(self.base(), "2026-Q4", DEC3)["leads"]
        self.assertEqual(next(p for p in boss if p["id"] == "daniel")["objectives"], 1)

    def test_objectives_list_carries_the_project_count(self):
        found = {o["id"]: o["projects"] for o in objectives.view(self.base(), "2026-Q4")["objectives"]}
        self.assertEqual(found, {self.o1: 2, self.o2: 2})

    def ranks(self):
        return {r["id"]: r["rank"] for r in portfolio.portfolio(self.base(), "2026-Q4", DEC3)["projects"]}

    def test_move_to_top(self):
        portfolio.rank_move(self.base(), "p5", "top")
        self.assertEqual(self.ranks(), {"p5": 1, "p1": 2, "p2": 3, "p3": 4, "p4": 5})
        portfolio._ROWS.clear()
        portfolio.rank_move(self.base(), "p5", "top")
        self.assertEqual(self.ranks()["p5"], 1)

    def test_move_to_top_from_rank_1_changes_nothing_and_bad_input_is_refused(self):
        before = self.ranks()
        portfolio.rank_move(self.base(), "p1", "top")
        portfolio._ROWS.clear()
        self.assertEqual(self.ranks(), before)
        with self.assertRaises(Refused) as e:
            portfolio.rank_move(self.base(), "p1", "sideways")
        self.assertEqual(e.exception.status, 400)
        with self.assertRaises(Refused):
            portfolio.rank_move(self.base(DANIEL), "p3", "top")
        portfolio.set_archived(self.base(), "p3", {"archived": True})
        with self.assertRaises(Refused) as e:
            portfolio.rank_move(self.base(), "p3", "top")
        self.assertEqual(e.exception.status, 404)
