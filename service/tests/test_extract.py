import json
import unittest
from datetime import date

from circleai import extract, models, transcript

SEGMENTS = transcript.load([
    {"speaker": "Ana", "start": 0, "end": 10, "text": "I will send the invoice on Friday."},
    {"speaker": "Binh", "start": 10, "end": 20, "text": "Move the launch to December 30."},
])
MONDAY = date(2026, 12, 14)
TASK = {"title": "Send invoice", "owner": "Ana", "date_words": "on Friday",
        "quote": "I will send the invoice on Friday", "speaker": "Ana", "time": 2}
CHANGE = {"target": "Launch", "date_words": "December 30",
          "quote": "Move the launch to December 30", "speaker": "Binh", "time": 12}


def run(tasks=(), date_changes=()):
    reply = json.dumps({"tasks": list(tasks), "date_changes": list(date_changes)})
    return extract.propose(SEGMENTS, MONDAY, reply)


class ProposeTest(unittest.TestCase):
    def test_good_items_become_proposals_with_resolved_dates(self):
        proposals, rejected = run([TASK], [CHANGE])
        self.assertEqual([(p.kind, p.due, p.state) for p in proposals],
                         [("task", date(2026, 12, 18), "proposed"), ("date_change", date(2026, 12, 30), "proposed")])
        self.assertEqual(rejected, [])

    def test_rejects_invented_quote_for_tasks_and_date_changes(self):
        proposals, rejected = run([TASK | {"quote": "I will call them"}], [CHANGE | {"speaker": "Ana"}])
        self.assertEqual(proposals, [])
        self.assertEqual([reason for _, reason in rejected], ["quote not in transcript"] * 2)

    def test_date_that_is_not_in_the_quote_is_not_used(self):
        proposals, rejected = run([TASK | {"date_words": "tomorrow"}], [CHANGE | {"date_words": "tomorrow"}])
        self.assertEqual([(p.kind, p.due) for p in proposals], [("task", None)])
        self.assertEqual([reason for _, reason in rejected], ["no resolvable date in quote"])

    def test_rejects_malformed_items(self):
        proposals, rejected = run([{"title": "x"}, "text", TASK | {"time": "2"}, TASK | {"owner": 5}])
        self.assertEqual(proposals, [])
        self.assertEqual(len(rejected), 4)

    def test_refuses_reply_that_is_not_the_expected_json(self):
        for reply in ("Here are the tasks", "[]", '{"tasks": {}}'):
            with self.subTest(reply), self.assertRaises(ValueError):
                extract.propose(SEGMENTS, MONDAY, reply)


class ProcessTest(unittest.TestCase):
    def test_runs_audio_through_the_fake_models(self):
        transcriber = models.FakeTranscriber(SEGMENTS)
        model = models.FakeLanguageModel(json.dumps({"tasks": [TASK]}))
        proposals, _ = extract.process("meeting.mp4", MONDAY, transcriber, model)
        self.assertEqual([p.title for p in proposals], ["Send invoice"])
        self.assertEqual(model.seen, SEGMENTS)
