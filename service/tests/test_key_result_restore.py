import unittest

from circleai import objectives
from tests.test_permissions import DANIEL, GUS, MAYA, OLGA, Planning, code


class Restore(Planning):
    def test_a_delete_only_hides_the_key_result_and_restore_brings_back_its_check_ins(self):
        objectives.check_in(self.db, DANIEL, self.kr, {"value": 4}, "Daniel")
        objectives.remove_key_result(self.db, MAYA, self.kr)
        self.assertEqual(objectives.view(self.base(MAYA), "2026-Q4")["objectives"][0]["key_results"], [])
        self.assertEqual(code(lambda: objectives.change_key_result(self.base(MAYA), self.kr, {"name": "x"}))[0], 404)
        objectives.restore_key_result(self.db, MAYA, self.kr)
        back = objectives.view(self.base(MAYA), "2026-Q4")["objectives"][0]["key_results"]
        self.assertEqual([item["id"] for item in back], [self.kr])
        self.assertEqual(back[0]["actual"], 4)
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM check_ins WHERE key_result_id = ?", (self.kr,)).fetchone()[0], 1)

    def test_restore_needs_the_same_right_as_delete_and_a_deleted_key_result(self):
        self.assertEqual(code(lambda: objectives.restore_key_result(self.db, MAYA, self.kr))[0], 404)
        objectives.remove_key_result(self.db, MAYA, self.kr)
        self.assertEqual(code(lambda: objectives.restore_key_result(self.db, DANIEL, self.kr))[0], 403)
        self.assertEqual(code(lambda: objectives.restore_key_result(self.db, OLGA, self.kr))[0], 404)
        self.assertEqual(code(lambda: objectives.restore_key_result(self.db, GUS, self.kr))[0], 404)
        objectives.restore_key_result(self.db, MAYA, self.kr)
        self.assertEqual(self.actions()[-2:], ["key_result.delete", "key_result.restore"])


if __name__ == "__main__":
    unittest.main()
