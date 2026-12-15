import csv
import io
import unittest
from unittest import mock

from circleai import ask


class SourcesCsv(unittest.TestCase):
    def test_lists_sources_and_defuses_formulas(self):
        shown = {"sources": [{"n": 1, "kind": "note", "title": "=HYPERLINK(1)", "link": "/n/1", "at": "2026-12-01"}]}
        with mock.patch.object(ask, "view", return_value=shown):
            name, data = ask.sources_csv(None, None, "q1", None, None, None)
        rows = list(csv.reader(io.StringIO(data.decode("utf-8-sig"))))
        self.assertEqual(name, "sources.csv")
        self.assertEqual(rows[1], ["1", "note", "'=HYPERLINK(1)", "/n/1", "2026-12-01"])
