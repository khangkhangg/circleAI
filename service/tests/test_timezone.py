"""Server clock is UTC, people live in CIRCLEAI_TZ. 2026-12-30T18:30Z is 2026-12-31 01:30 in Ho Chi Minh."""
import os
import unittest
from datetime import date, datetime, timezone
from unittest import mock
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from circleai import closeout, dates, inbox, intake, objectives, quality, shares
from circleai.db import connect
from circleai.readers import Reader
from tests.test_objectives import orbit

HANA = Reader("hana", "w1", "owner")
NOW = datetime(2026, 12, 30, 18, 30, tzinfo=timezone.utc)
try:
    ZoneInfo("Asia/Ho_Chi_Minh")
    HAVE_TZ = True
except ZoneInfoNotFoundError:
    HAVE_TZ = False


@unittest.skipUnless(HAVE_TZ, "tzdata is not installed")
class Zone(unittest.TestCase):
    def setUp(self):
        for p in (mock.patch.dict(os.environ, {"CIRCLEAI_TZ": "Asia/Ho_Chi_Minh"}),
                  mock.patch.object(dates, "now", lambda: NOW)):
            p.start()
            self.addCleanup(p.stop)
        self.db = connect(":memory:")
        self.base = objectives.Base(self.db, HANA, orbit, "/b")
        made = objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Grow", "visible": "everyone"})["id"]
        self.kr = objectives.add_key_result(self.base, made, {"name": "Invoiced", "unit": "money", "target": 100})["id"]

    def check_in(self, at):
        objectives.check_in(self.db, HANA, self.kr, {"value": 5}, "Hana")
        self.db.execute("UPDATE check_ins SET at = ?", (at,))

    def kr_row(self):
        return objectives.view(self.base, "2026-Q4")["objectives"][0]["key_results"][0]

    def test_helper(self):
        self.assertEqual(dates.today(), date(2026, 12, 31))
        self.assertEqual(dates.local_date("2026-12-30T17:00:00Z"), date(2026, 12, 31))
        self.assertEqual(dates.local_date("2026-12-30T16:59:59Z"), date(2026, 12, 30))

    def test_check_in_made_after_midnight_there_is_0_days_old(self):
        self.assertEqual(quality._age("2026-12-30T17:00:00Z", dates.today()), 0)
        self.assertEqual(closeout.needs_check_in([], dates.today()), 0)

    def test_quiet_days_and_nudge_count_local_days(self):
        self.check_in("2026-12-24T17:00:00Z")  # 25 Dec there: 6 days, no nudge yet
        self.assertEqual(objectives.check_ins_due(self.db, HANA), [])
        self.assertIsNone(self.kr_row()["quiet_days"])
        self.db.execute("UPDATE check_ins SET at = '2026-12-23T17:00:00Z'")  # 24 Dec there: 7 days
        self.assertEqual([d["days"] for d in objectives.check_ins_due(self.db, HANA)], [7])
        self.assertEqual(self.kr_row()["quiet_days"], 7)

    def test_last_day_of_quarter(self):
        self.assertEqual(objectives.view(self.base, "2026-Q4")["days_left"], 0)

    def test_year_from_local_date(self):
        with mock.patch.object(dates, "now", lambda: datetime(2026, 12, 31, 18, 0, tzinfo=timezone.utc)):
            self.assertEqual(dates.today().year, 2027)


    def test_module_stamps_follow_the_one_clock(self):
        self.assertEqual(inbox.now(), "2026-12-30T18:30:00Z")
        self.assertEqual(quality.now(), "2026-12-30T18:30:00Z")
        self.assertEqual(shares._now(), NOW)

    def test_intake_month_starts_at_local_midnight(self):
        # local date is 31 Dec, so the month began 1 Dec 00:00 local = 30 Nov 17:00Z
        self.assertEqual(intake._month(), "2026-11-30T17:00:00Z")


if __name__ == "__main__":
    unittest.main()
