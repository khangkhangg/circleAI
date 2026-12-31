import unittest

from circleai import saved_views
from circleai.db import connect
from circleai.notes import Refused
from tests.test_objectives import DANIEL, HANA


class SavedViews(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def test_views_are_kept_per_person(self):
        self.assertEqual(saved_views.listing(self.db, HANA), {"views": []})
        saved_views.replace(self.db, HANA, {"views": [{"name": " Mine at risk ", "query": "filter=at-risk&lead=u1"}]})
        self.assertEqual(saved_views.listing(self.db, HANA)["views"], [{"name": "Mine at risk", "query": "filter=at-risk&lead=u1"}])
        self.assertEqual(saved_views.listing(self.db, DANIEL), {"views": []})

    def test_bad_lists_are_refused(self):
        for views in ("x", [{"name": "", "query": "a=1"}], [{"name": "A", "query": 5}], [{"name": "A", "query": "a"}] * 21):
            with self.assertRaises(Refused):
                saved_views.replace(self.db, HANA, {"views": views})
