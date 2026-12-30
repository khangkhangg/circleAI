"""Year, quarter and week edges around 2026-12-31 / 2027-01-01 / 2027-01-04 (first Monday)."""
import json
import tempfile
import unittest
from datetime import date, datetime, timezone
from pathlib import Path

from circleai import backup, closeout, dates, objectives, quality, workload

EVE, NEWYEAR, MONDAY = date(2026, 12, 31), date(2027, 1, 1), date(2027, 1, 4)


class Periods(unittest.TestCase):
    def test_ranges_roll_over(self):
        r = objectives.period_range
        self.assertEqual(r("2026-Q4"), (date(2026, 10, 1), EVE))
        self.assertEqual(r("2027-Q1"), (NEWYEAR, date(2027, 3, 31)))
        self.assertEqual(r("2026-12"), (date(2026, 12, 1), EVE))
        self.assertEqual(r("2027-01"), (NEWYEAR, date(2027, 1, 31)))

    def test_leap_year(self):
        self.assertEqual(objectives.period_range("2028-02")[1], date(2028, 2, 29))
        self.assertEqual(objectives.period_range("2028-Q1")[1], date(2028, 3, 31))
        s, e = objectives.period_range("2028")
        self.assertEqual((e - s).days + 1, 366)

    def test_days_left_and_starts_in(self):
        for today, passed in ((EVE, 92), (NEWYEAR, 92), (MONDAY, 92)):
            self.assertEqual(objectives.gone("2026-Q4", today), (passed, 92))
        self.assertEqual(objectives.gone("2027-Q1", EVE), (0, 90))
        self.assertEqual(objectives.gone("2027-Q1", NEWYEAR), (1, 90))
        self.assertEqual(objectives.gone("2027-Q1", MONDAY), (4, 90))
        self.assertEqual(objectives.gone("2026", EVE), (365, 365))
        self.assertEqual(objectives.gone("2026", NEWYEAR), (365, 365))

    def test_quarter_of_and_next_period(self):
        self.assertEqual(objectives.quarter_of("2026-12"), "2026-Q4")
        self.assertEqual(objectives.quarter_of("2027-01"), "2027-Q1")
        self.assertEqual(objectives.next_period("2026-Q4"), "2027-Q1")
        self.assertEqual(objectives.next_period("2027-Q1"), "2027-Q2")
        self.assertEqual(objectives.next_period("2026"), "2027")

    def test_next_period_of_a_month(self):
        self.assertEqual(objectives.next_period("2026-12"), "2027-01")
        self.assertEqual(objectives.next_period("2027-01"), "2027-02")


class Words(unittest.TestCase):
    def test_weekday_phrases(self):
        r = dates.resolve
        self.assertEqual(r("friday", EVE), NEWYEAR)
        self.assertEqual(r("this friday", NEWYEAR), NEWYEAR)
        self.assertEqual(r("next monday", EVE), MONDAY)
        self.assertEqual(r("next friday", EVE), date(2027, 1, 8))
        self.assertEqual(r("tomorrow", EVE), NEWYEAR)
        self.assertEqual(r("end of the week", EVE), NEWYEAR)
        self.assertEqual(r("end of the month", NEWYEAR), date(2027, 1, 31))
        self.assertEqual(r("end of the month", EVE), EVE)

    def test_week_and_sprint_spans(self):
        for today in (EVE, NEWYEAR):
            self.assertEqual(workload.span("week", today)[:2], (date(2026, 12, 28), date(2027, 1, 3)))
            self.assertEqual(workload.span("sprint", today)[:2], (date(2026, 12, 21), date(2027, 1, 3)))
        self.assertEqual(workload.span("week", MONDAY)[:2], (MONDAY, date(2027, 1, 10)))
        self.assertEqual(workload.span("sprint", MONDAY)[:2], (MONDAY, date(2027, 1, 17)))
        self.assertEqual(workload.span("quarter", NEWYEAR)[:2], (NEWYEAR, date(2027, 3, 31)))
        self.assertEqual(workload.span("year", EVE)[:2], (date(2026, 1, 1), EVE))

    def test_iso_week_label(self):
        self.assertEqual(quality._week(EVE), "2026-W53")
        self.assertEqual(quality._week(NEWYEAR), "2026-W53")
        self.assertEqual(quality._week(MONDAY), "2027-W01")


class Rhythm(unittest.TestCase):
    def objectives(self, at):
        kr = {"how": "typed", "target": 10, "state": "on_track", "history": [{"at": at}]}
        return [{"key_results": [kr]}]

    def test_two_week_check_in_across_new_year(self):
        o = self.objectives("2026-12-20T10:00:00Z")
        self.assertEqual(closeout.needs_check_in(o, date(2027, 1, 3)), 0)
        self.assertEqual(closeout.needs_check_in(o, date(2027, 1, 4)), 1)

    def test_seven_day_window(self):
        o = self.objectives("2026-12-28T10:00:00Z")
        self.assertEqual(closeout.needs_check_in(o, date(2027, 1, 4), days=7), 0)
        self.assertEqual(closeout.needs_check_in(o, date(2027, 1, 5), days=7), 1)


class Backups(unittest.TestCase):
    def test_prune_weeks_use_the_iso_year(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            stamps = ["2026-12-27", "2026-12-28", "2026-12-31", "2027-01-01", "2027-01-04"]
            for day in stamps:
                data = folder / f"circleai-{day}.sqlite"
                data.write_bytes(b"x")
                (folder / f"circleai-{day}.json").write_text(json.dumps(
                    {"file": data.name, "size": 1, "integrity": "ok", "created_at": f"{day}T03:00:00Z"}))
            backup.prune(folder, keep_daily=0, keep_weekly=3)
            left = sorted(p.name for p in folder.glob("circleai-*.json"))
            # 2027-W01, 2026-W53 (newest of Dec 28 to Jan 3) and 2026-W52 stay
            self.assertEqual(left, ["circleai-2026-12-27.json", "circleai-2027-01-01.json", "circleai-2027-01-04.json"])


if __name__ == "__main__":
    unittest.main()
