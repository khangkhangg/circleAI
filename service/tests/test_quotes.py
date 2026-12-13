import unicodedata
import unittest

from circleai import quotes, transcript

SEGMENTS = transcript.load([
    {"speaker": "Ana", "start": 0, "end": 10, "text": "I will send the invoice on Friday."},
    {"speaker": "Binh", "start": 10.5, "end": 20, "text": "Mình sẽ gửi báo giá."},
])


class FindSegmentTest(unittest.TestCase):
    def find(self, quote, speaker="Ana", time=3):
        return quotes.find_segment(quote, speaker, time, SEGMENTS)

    def test_finds_quote_ignoring_case_spacing_and_punctuation(self):
        self.assertEqual(self.find("i will  send the INVOICE"), SEGMENTS[0])

    def test_refuses_words_that_were_not_said(self):
        self.assertIsNone(self.find("I will send the contract"))

    def test_refuses_wrong_speaker(self):
        self.assertIsNone(self.find("send the invoice", speaker="Binh"))

    def test_refuses_wrong_time(self):
        self.assertIsNone(self.find("send the invoice", time=15))

    def test_refuses_part_of_a_word(self):
        self.assertIsNone(self.find("send the inv"))

    def test_refuses_empty_quote(self):
        self.assertIsNone(self.find(" ... "))

    def test_matches_decomposed_vietnamese(self):
        quote = unicodedata.normalize("NFD", "gửi báo giá")
        self.assertEqual(self.find(quote, "Binh", 12), SEGMENTS[1])
