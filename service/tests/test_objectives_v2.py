import unittest
from datetime import date, timedelta

from circleai import dates, objectives
from circleai.db import connect
from circleai.notes import Refused
from tests.test_objectives import DANIEL, DEC3, GUEST, HANA, orbit


class ObjectivesV2(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def base(self, reader=HANA):
        return objectives.Base(self.db, reader, orbit, "/b")

    def make(self, name="Grow client income", visible="everyone", period="2026-Q4", **kr):
        made = objectives.add(self.db, HANA, {"period": period, "name": name, "visible": visible})["id"]
        kr = {"name": "Invoiced in Q4", "unit": "money", "target": 180000, **kr}
        return made, objectives.add_key_result(self.base(), made, kr)["id"]

    def view(self, reader=HANA, today=DEC3, period="2026-Q4"):
        return objectives.view(self.base(reader), period, today)

    def test_move_to_top_and_unknown_direction(self):
        a, _ = self.make(name="A")
        b, _ = self.make(name="B")
        c, _ = self.make(name="C")
        objectives.move(self.db, HANA, c, "top")
        self.assertEqual([o["id"] for o in self.view()["objectives"]], [c, a, b])
        with self.assertRaises(Refused):
            objectives.move(self.db, HANA, a, "sideways")

    def test_header_numbers_rank_and_key_result_texts(self):
        _, kr = self.make()
        objectives.check_in(self.db, HANA, kr, {"value": 122400, "note": "sent"}, "Hana Kimura")
        out = self.view()
        found = out["objectives"][0]
        self.assertEqual((out["scope"], out["period_label"], found["rank"]), ("quarter", "Q4 2026", 1))
        self.assertEqual(out["summary"]["key_results"], 1)
        self.assertEqual(out["summary"]["mine"], 1)
        self.assertEqual(out["viewer"], {"id": "hana", "role": "owner", "admin": True})
        r = found["key_results"][0]
        self.assertEqual((r["text"]["actual"], r["text"]["target"], r["text"]["start"]), ("$122,400", "$180,000", "$0"))
        self.assertEqual((r["pace"], r["admins_only"], r["counted"]), (round(out["gone"]), True, False))
        self.assertTrue(r["last_check_in"])
        self.assertEqual(r["state"], "at_risk")
        self.assertEqual(out["summary"]["at_risk"], [{"id": kr, "name": "Invoiced in Q4", "objective_id": found["id"]}])

    def test_presets_say_what_to_pick_first(self):
        presets = {p["name"]: p for p in self.view()["presets"]}
        self.assertEqual(presets["deliver"]["title"], "Deliver on time")
        self.assertEqual([k["needs"] for k in presets["deliver"]["key_results"]], ["milestone", "project"])
        self.assertEqual([k["needs"] for k in presets["income"]["key_results"]], [None, None])

    def test_year_view_lists_quarters_and_sum_parts(self):
        self.make(name="Q1 income", period="2027-Q1", target=170000)
        made = objectives.add(self.db, HANA, {"period": "2027", "name": "A steadier income", "visible": "everyone"})["id"]
        objectives.add_key_result(self.base(), made, {"name": "Invoiced in 2027", "unit": "money", "how": "sum", "target": 800000})
        out = self.view(period="2027")
        self.assertEqual((out["scope"], out["period_label"], out["starts_in"]), ("year", "2027", 29))
        total = [o for o in out["objectives"] if o["name"] == "A steadier income"][0]["key_results"][0]
        self.assertEqual(total["state"], "not_started")
        self.assertEqual([(p["period"], p["target_text"]) for p in total["parts"]], [("2027-Q1", "$170,000")])
        self.assertIsNone(out["close_preview"])

    def test_close_preview_and_closed_summary(self):
        _, won = self.make(name="Won", unit="number", target=2)
        _, lost = self.make(name="Lost", unit="number", target=2)
        objectives.check_in(self.db, HANA, won, {"value": 2}, "Hana Kimura")
        after = date(2027, 1, 5)
        preview = self.view(today=after)["close_preview"]
        self.assertEqual((preview["achieved"], preview["missed"], preview["open"], preview["reopen_days"]), (1, 1, 0, 14))
        self.assertEqual({r["objective"]: r["outcome"] for r in preview["key_results"]}["Won"], "achieved")
        self.assertIsNone(self.view(DANIEL, after)["close_preview"])
        self.assertIsNone(self.view(today=DEC3)["close_preview"])
        objectives.close(self.base(), "2026-Q4", {}, "Hana Kimura", after)
        out = self.view(today=after)
        closed = out["closed"]
        self.assertEqual((closed["achieved"], closed["missed"], closed["by_name"]), (1, 1, "Hana Kimura"))
        self.assertEqual(closed["reopen_until"], (dates.local_date(closed["at"]) + timedelta(14)).isoformat())
        self.assertIsNone(out["close_preview"])

    def test_a_member_is_told_how_many_money_results_are_hidden(self):
        self.make(name="Only money")
        self.make(name="Mixed", unit="number", target=3)
        counts = lambda out: {o["name"]: (len(o["key_results"]), o["hidden_results"]) for o in out["objectives"]}
        self.assertEqual(counts(self.view()), {"Only money": (1, 0), "Mixed": (1, 0)})
        self.assertEqual(counts(self.view(DANIEL)), {"Only money": (0, 1), "Mixed": (1, 0)})
        with self.assertRaises(Refused) as caught:
            self.view(GUEST)
        self.assertEqual(caught.exception.status, 403)

    def test_an_objective_with_no_key_results_still_shows(self):
        objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Empty", "visible": "everyone"})
        self.assertEqual([o["name"] for o in self.view(DANIEL)["objectives"]], ["Empty"])

    def test_projects_carry_the_ai_off_flag(self):
        made, _ = self.make()
        objectives.change(self.base(), made, {"project_ids": ["p1"]})
        self.assertFalse(self.view()["projects"][0]["ai_off"])
        self.db.execute("INSERT INTO project_rules (workspace_id, project_id, ai) VALUES ('w1', 'p1', 'off')")
        self.assertTrue(self.view()["projects"][0]["ai_off"])

    def test_add_links_only_projects_the_reader_can_open(self):
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "New", "project_ids": ["p1", "nope"]}, lambda: self.base())["id"]
        self.assertEqual(self.view()["objectives"][0]["project_ids"], ["p1"])
        self.assertEqual(self.view()["objectives"][0]["id"], made)
        other = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Plain"})["id"]
        self.assertEqual([o for o in self.view()["objectives"] if o["id"] == other][0]["project_ids"], [])

    def test_check_in_answers_with_what_the_saved_toast_needs(self):
        _, kr = self.make(unit="number", target=2)
        first = objectives.check_in(self.db, HANA, kr, {"value": 0}, "Hana Kimura")
        saved = objectives.check_in(self.db, HANA, kr, {"value": 1}, "Hana Kimura")
        self.assertIsNone(first["previous"])
        self.assertEqual((saved["previous"], saved["value"], saved["target"], saved["text"]), (0, 1, 2, "1"))
        self.assertEqual(objectives.history(self.db, HANA, kr)["history"][0]["text"], "1")

    def test_sum_parts_leave_out_a_private_project(self):
        _, q1 = self.make(name="Q1 income", period="2027-Q1", target=170000)
        self.db.execute("UPDATE key_results SET project_id = 'hidden' WHERE id = ?", (q1,))  # a project the reader cannot open
        made = objectives.add(self.db, HANA, {"period": "2027", "name": "Year", "visible": "everyone"})["id"]
        objectives.add_key_result(self.base(), made, {"name": "Invoiced", "unit": "money", "how": "sum", "target": 1})
        total = [o for o in self.view(period="2027")["objectives"] if o["name"] == "Year"][0]["key_results"][0]
        self.assertEqual(total["parts"], [])


if __name__ == "__main__":
    unittest.main()
