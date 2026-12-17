import unittest

from circleai.closeout import finding


def kr(state, percent, **more):
    return {"id": "k", "name": "Hire 10", "unit": "number", "state": state, "percent": percent, "actual": 8, "target": 10, "due": "2026-12-31", **more}


class Closeout(unittest.TestCase):
    def rows(self, *results, **facts):
        objectives = [{"id": "o1", "name": "Grow", "key_results": list(results)}]
        return finding(objectives, **{"done": 8, "total": 10, "late": 2, "moves": 1, **facts})["results"]

    def test_each_key_result_is_met_partly_met_or_missed_with_its_number_and_due_date(self):
        got = self.rows(kr("achieved", 100), kr("at_risk", 60), kr("missed", 10), kr("no_value", None))
        self.assertEqual([r["verdict"] for r in got], ["met", "partly", "missed", "missed"])
        self.assertEqual((got[0]["actual"], got[0]["target"], got[0]["due"]), (8, 10, "2026-12-31"))

    def test_each_result_says_when_it_was_last_checked_in(self):
        got = self.rows(kr("on_track", 50, history=[{"at": "2026-12-10T10:00:00Z", "value": 5}, {"at": "2026-12-01T10:00:00Z", "value": 3}]), kr("on_track", 0))
        self.assertEqual([r["checked_at"] for r in got], ["2026-12-10", None])

    def test_the_why_line_comes_from_tasks_slips_and_date_moves(self):
        why = self.rows(kr("missed", 10))[0]["why"]
        self.assertEqual(why, "8 of 10 tasks done, 2 late, 1 date move")

    def test_it_says_when_the_project_is_still_open(self):
        out = finding([], done=0, total=0, late=0, moves=0, finished=False)
        self.assertFalse(out["final"])


class Nudge(unittest.TestCase):
    def test_a_typed_key_result_with_no_value_for_14_days_needs_a_check_in(self):
        from datetime import date
        from circleai.closeout import needs_check_in
        def typed(at, state="on_track", how="typed"):
            return {"how": how, "state": state, "target": 10, "history": [{"at": at}] if at else []}
        objectives = [{"key_results": [typed("2026-12-01T10:00:00Z"), typed("2026-12-10T10:00:00Z"), typed("2026-12-01T10:00:00Z", "achieved"), typed("2026-12-01T10:00:00Z", how="project"), typed(None)]}]
        self.assertEqual(needs_check_in(objectives, date(2026, 12, 20)), 1)

    def test_a_key_result_with_no_value_is_not_started_until_its_due_day_has_passed(self):
        from circleai.closeout import verdict
        result = kr("no_value", None, due="2026-12-31")
        self.assertEqual(verdict(result, "2026-12-16"), "not_started")
        self.assertEqual(verdict(result, "2027-01-02"), "missed")
        self.assertEqual(verdict(result), "missed")
