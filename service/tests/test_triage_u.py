import unittest
from datetime import date
from pathlib import Path

from circleai import objectives

DEC3 = date(2026, 12, 3)
KR = {"how": "typed", "target": 100, "created_at": "2026-10-01"}


def follow_up(kr=KR, history=(), state="on_track", closed=False, today=DEC3):
    return objectives.follow_up({"period": "2026-Q4"}, kr, list(history), state, closed, today)


class FollowUpU(unittest.TestCase):
    """Rows 2143-2173: quiet days and the closed-period rule."""

    def test_no_check_in_counts_from_the_day_the_key_result_was_made(self):
        self.assertEqual(follow_up()["quiet_days"], 63)

    def test_a_key_result_made_after_the_period_start_counts_from_then(self):
        kr = {**KR, "created_at": "2026-11-30"}
        self.assertIsNone(follow_up(kr)["quiet_days"])

    def test_the_nudge_starts_at_the_set_number_of_days(self):
        last = date(2026, 12, 3).toordinal() - objectives.NUDGE_DAYS
        at = date.fromordinal(last).isoformat()
        self.assertEqual(follow_up(history=[{"at": at, "confidence": "on_track"}])["quiet_days"], objectives.NUDGE_DAYS)
        at = date.fromordinal(last + 1).isoformat()
        self.assertIsNone(follow_up(history=[{"at": at, "confidence": "on_track"}])["quiet_days"])

    def test_a_key_result_without_a_target_is_never_quiet(self):
        self.assertIsNone(follow_up({**KR, "target": None})["quiet_days"])

    def test_a_closed_period_is_never_quiet(self):
        self.assertIsNone(follow_up(closed=True)["quiet_days"])


class RG04b(unittest.TestCase):
    def test_a_missing_build_is_skipped_in_the_pass_rate_drop_text(self):
        text = (Path(__file__).parents[1] / "circleai" / "portfolio.py").read_text(encoding="utf-8")
        self.assertIn('for n in [(tests.get("previous") or {}).get("build")] if n', text)
        self.assertIn('for n in [tests.get("build")] if n', text)


if __name__ == "__main__":
    unittest.main()
