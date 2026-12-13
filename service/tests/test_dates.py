import unittest
from datetime import date

from circleai.dates import resolve

MONDAY = date(2026, 12, 14)


class ResolveTest(unittest.TestCase):
    def check(self, cases, meeting=MONDAY):
        for phrase, expected in cases.items():
            with self.subTest(phrase):
                self.assertEqual(resolve(phrase, meeting), expected and date.fromisoformat(expected))

    def test_relative_days(self):
        self.check({"today": "2026-12-14", "Tomorrow": "2026-12-15", "in 3 days": "2026-12-17",
                    "in two weeks": "2026-12-28", "in a week": "2026-12-21"})

    def test_weekdays(self):
        self.check({"Friday": "2026-12-18", "by Friday": "2026-12-18", "this Friday": "2026-12-18",
                    "next Friday": "2026-12-25", "Monday": "2026-12-21"})

    def test_passed_day_of_this_week_is_unresolved(self):
        self.check({"this Monday": None, "end of the week": None}, date(2026, 12, 19))

    def test_end_of_week_and_month(self):
        self.check({"end of the week": "2026-12-18", "by the end of month": "2026-12-31"})

    def test_calendar_dates(self):
        self.check({"December 18": "2026-12-18", "on 18th of December": "2026-12-18",
                    "Jan 5": "2027-01-05", "2026-12-30": "2026-12-30"})

    def test_never_guesses(self):
        self.check({"soon": None, "next week": None, "February 30": None, "2026-13-01": None, "": None})
