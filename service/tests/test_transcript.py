import unittest

from circleai import transcript

GOOD = {"speaker": "Ana", "start": 0, "end": 4.5, "text": "Hello"}


class LoadTest(unittest.TestCase):
    def test_reads_speaker_time_and_text(self):
        [seg] = transcript.load([GOOD])
        self.assertEqual((seg.speaker, seg.start, seg.end, seg.text), ("Ana", 0, 4.5, "Hello"))

    def test_refuses_bad_segments(self):
        for change in ({"speaker": ""}, {"text": " "}, {"start": -1}, {"end": -2}, {"start": "0"}, {"end": float("nan")}):
            with self.subTest(change), self.assertRaises(ValueError):
                transcript.load([GOOD | change])

    def test_refuses_missing_field(self):
        with self.assertRaises(ValueError):
            transcript.load([{"speaker": "Ana"}])
