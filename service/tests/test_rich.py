import unittest

from circleai import context, decisions, rich
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

MAYA = Reader("maya", "w1", "owner")
BLOCKS = [{"type": "paragraph", "content": [{"type": "text", "text": "red", "styles": {"textColor": "red"}}]}]
OPEN = lambda project_id: True


class RichBlocks(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def decision(self):
        row = dict(decisions.visible(self.db, MAYA, "p1", OPEN)[0])
        return {**row, "why_json": rich.load(row["why_json"])}

    def test_a_decision_keeps_its_blocks_until_markdown_is_saved_alone(self):
        made = decisions.add(self.db, MAYA, "p1", {"title": "Ship", "why": "red", "why_json": BLOCKS}, "Maya", OPEN)["id"]
        self.assertEqual(self.decision()["why_json"], BLOCKS)
        decisions.change(self.db, MAYA, made, {"title": "Ship"}, OPEN)
        self.assertEqual(self.decision()["why_json"], BLOCKS)
        decisions.change(self.db, MAYA, made, {"why": "plain"}, OPEN)
        self.assertIsNone(self.decision()["why_json"])
        self.assertEqual(self.decision()["why"], "plain")

    def test_blocks_must_be_a_list_and_not_huge(self):
        with self.assertRaises(Refused):
            decisions.add(self.db, MAYA, "p1", {"title": "A", "why_json": "{not json"}, "Maya", OPEN)
        with self.assertRaises(Refused):
            decisions.add(self.db, MAYA, "p1", {"title": "B", "why_json": [{"t": "x" * 300000}]}, "Maya", OPEN)

    def test_a_context_version_returns_its_blocks_and_a_form_string_works(self):
        made = context.add(self.db, MAYA, "p1", {"text": "red", "section": "brief", "text_json": BLOCKS}, "Maya", OPEN)["id"]
        context.change(self.db, MAYA, made, {"text": "plain"}, "Maya", OPEN)
        context.change(self.db, MAYA, made, {"text": "red", "text_json": '[{"type":"paragraph"}]'}, "Maya", OPEN)
        versions = context.view(self.db, MAYA, "p1", OPEN)["entries"][0]["versions"]
        self.assertEqual([v["text_json"] for v in versions], [[{"type": "paragraph"}], None, BLOCKS])


if __name__ == "__main__":
    unittest.main()
