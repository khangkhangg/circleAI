import contextlib
import io
import json
import unittest
from datetime import date
from pathlib import Path

import score_s2
from circleai import transcript

SEGMENTS = transcript.load([
    {"speaker": "Ana", "start": 0, "end": 10, "text": "I will send the invoice Friday and book the room tomorrow."},
])
MONDAY = date(2026, 12, 14)


def label(quote, owner="Ana", due=None):
    return {"owner": owner, "due": due, "quote": quote, "speaker": "Ana", "time": 1}


def task(quote, owner="Ana", date_words=None):
    return {"title": "t", "owner": owner, "date_words": date_words, "quote": quote, "speaker": "Ana", "time": 1}


class ScoreTest(unittest.TestCase):
    def score(self, labels, tasks):
        return score_s2.score(SEGMENTS, MONDAY, labels, json.dumps({"tasks": tasks}))

    def test_counts_nothing_wrong_for_a_shorter_quote(self):
        result = self.score([label("I will send the invoice Friday", due="2026-12-18")],
                            [task("send the invoice Friday", date_words="Friday")])
        self.assertEqual(result, {"missed": 0, "invented": 0, "wrong_owner": 0, "wrong_date": 0, "rejected": 0})

    def test_counts_each_kind_of_error(self):
        result = self.score(
            [label("send the invoice Friday", due="2026-12-18"), label("book the room tomorrow", due="2026-12-15")],
            [task("send the invoice Friday", owner="Binh"), task("I will"), task("call the client")])
        self.assertEqual(result, {"missed": 1, "invented": 1, "wrong_owner": 1, "wrong_date": 1, "rejected": 1})

    def test_unreadable_output_misses_everything(self):
        result = score_s2.score(SEGMENTS, MONDAY, [label("book the room")], "Sure! Here are the tasks")
        self.assertEqual((result["missed"], result["invalid_output"]), (1, 1))

    def test_script_scores_the_sample(self):
        sample = Path(__file__).parent.parent / "sample"
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            score_s2.main([str(sample / n) for n in ("meeting.json", "labels.json", "model_output.json")])
        self.assertIn("missed=1 invented=1 wrong_owner=1 wrong_date=1 rejected=1", out.getvalue())
