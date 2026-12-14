import unittest

from circleai import requirements
from circleai.db import connect


class Requirements(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def test_a_task_follows_one_line_and_a_line_is_declined_once(self):
        requirements.link(self.db, "w1", "f1", "t1", "Show free slots", "maya")
        requirements.link(self.db, "w1", "f1", "t1", "Show a loading state", "maya")
        requirements.decline(self.db, "w1", "f1", "Offer a waiting list", "maya")
        requirements.decline(self.db, "w1", "f1", "Offer a waiting list", "maya")
        self.assertEqual(requirements.links(self.db, "w1", "f1"),
                         ([{"task_id": "t1", "line": "Show a loading state"}], ["Offer a waiting list"]))
        self.assertEqual(requirements.links(self.db, "w2", "f1"), ([], []))
