import unittest

from circleai import notes
from circleai.db import connect
from circleai.readers import Reader

MAYA, DANIEL, PRIYA = Reader("maya", "w1", "member"), Reader("daniel", "w1", "member"), Reader("priya", "w1", "member")
BODY = {"title": "Weekly sync", "type": "meeting", "project_id": "p1", "consent": True, "live": True, "people": ["daniel"]}


class Record(unittest.TestCase):
    def setUp(self):
        import tempfile
        self.db, self.files = connect(":memory:"), tempfile.mkdtemp()

    def start(self, **more):
        made = notes.create(self.db, MAYA, {**BODY, **more}, lambda _: True, "Maya Okafor")
        return made["recording_id"]

    def piece(self, recording_id, seq, data=b"abc"):
        notes.add_chunk(self.db, self.files, notes.recording(self.db, MAYA, recording_id), seq, data)

    def test_pieces_are_stored_while_the_length_is_unknown_and_done_queues_them(self):
        recording = self.start()
        self.piece(recording, 0)
        self.piece(recording, 1)
        self.assertTrue(notes.queue(self.db, notes.recording(self.db, MAYA, recording), 2))

    def test_a_meeting_does_not_start_without_consent_but_a_voice_memo_does(self):
        with self.assertRaises(notes.Refused):
            self.start(consent=False)
        self.assertTrue(self.start(type="voice_memo", consent=False, people=[]))

    def test_a_closed_tab_leaves_the_recording_to_resume(self):
        recording = self.start()
        self.piece(recording, 0)
        self.piece(recording, 1)
        [found] = notes.unfinished(self.db, MAYA)
        self.assertEqual((found["recording_id"], found["pieces"], found["title"]), (recording, 2, "Weekly sync"))
        self.assertEqual(notes.unfinished(self.db, DANIEL), [])
        notes.queue(self.db, notes.recording(self.db, MAYA, recording), 2)
        self.assertEqual(notes.unfinished(self.db, MAYA), [])

    def test_the_people_in_the_meeting_get_a_notice_while_it_runs(self):
        recording = self.start()
        self.assertEqual([n["by_name"] for n in notes.notices(self.db, DANIEL)], ["Maya Okafor"])
        self.assertEqual(notes.notices(self.db, PRIYA), [])
        self.assertEqual(notes.notices(self.db, MAYA), [])
        self.piece(recording, 0)
        notes.queue(self.db, notes.recording(self.db, MAYA, recording), 1)
        self.assertEqual(notes.notices(self.db, DANIEL), [])
