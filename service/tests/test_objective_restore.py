import sqlite3
import tempfile
import unittest
from pathlib import Path

from circleai import objectives
from circleai.db import MIGRATIONS, connect
from tests.test_permissions import DANIEL, GUS, MAYA, OLGA, Planning, code

NEW = ["20261231000000_key_result_deleted.sql", "20261231100000_objective_deleted.sql"]


class Restore(Planning):
    def test_delete_hides_the_objective_and_restore_brings_back_everything(self):
        objectives.check_in(self.db, DANIEL, self.kr, {"value": 4}, "Daniel")
        objectives.remove(self.db, MAYA, self.objective)
        self.assertEqual(objectives.view(self.base(MAYA), "2026-Q4")["objectives"], [])
        self.assertEqual(code(lambda: objectives.change(self.base(MAYA), self.objective, {"name": "x"}))[0], 404)
        objectives.restore(self.db, MAYA, self.objective)
        back = objectives.view(self.base(MAYA), "2026-Q4")["objectives"]
        self.assertEqual([o["id"] for o in back], [self.objective])
        self.assertEqual(back[0]["key_results"][0]["actual"], 4)

    def test_restore_needs_the_same_right_as_delete_and_a_deleted_objective(self):
        self.assertEqual(code(lambda: objectives.restore(self.db, MAYA, self.objective))[0], 404)
        objectives.remove(self.db, MAYA, self.objective)
        self.assertEqual(code(lambda: objectives.restore(self.db, DANIEL, self.objective))[0], 403)
        self.assertEqual(code(lambda: objectives.restore(self.db, OLGA, self.objective))[0], 404)
        self.assertEqual(code(lambda: objectives.restore(self.db, GUS, self.objective))[0], 403)
        objectives.restore(self.db, MAYA, self.objective)
        self.assertEqual(self.actions()[-2:], ["objective.delete", "objective.restore"])


class Migrations(unittest.TestCase):
    def test_new_columns_apply_to_a_database_with_rows(self):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
            path = Path(folder) / "old.db"
            old = sqlite3.connect(path, isolation_level=None)
            old.execute("CREATE TABLE schema_migrations (name TEXT PRIMARY KEY)")
            for file in sorted(MIGRATIONS.glob("*.sql")):
                if file.name not in NEW:
                    old.executescript(f"BEGIN; {file.read_text(encoding='utf-8')}; INSERT INTO schema_migrations VALUES ('{file.name}'); COMMIT;")
            old.execute("INSERT INTO objectives (id, workspace_id, period, name, visible, owner_id, position) VALUES ('o1', 'w', '2026-Q4', 'Grow', 'everyone', 'u', 1)")
            old.execute("INSERT INTO key_results (id, objective_id, position, name, owner_id) VALUES ('k1', 'o1', 1, 'Sales', 'u')")
            old.close()
            db = connect(path)
            for table, id in (("objectives", "o1"), ("key_results", "k1")):
                self.assertEqual(db.execute(f"SELECT deleted_at FROM {table} WHERE id = ?", (id,)).fetchone()[0], None)
                db.execute(f"UPDATE {table} SET deleted_at = 'now' WHERE id = ?", (id,))
            self.assertEqual(db.execute("SELECT COUNT(*) FROM objectives WHERE deleted_at IS NULL").fetchone()[0], 0)
            self.assertEqual(db.execute("SELECT COUNT(*) FROM schema_migrations").fetchone()[0], len(list(MIGRATIONS.glob("*.sql"))))
            db.close()
            connect(path).close()


if __name__ == "__main__":
    unittest.main()
