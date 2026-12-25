import unittest

from circleai.db import connect

READS = {
    "SELECT * FROM changes WHERE proposal_id = ? AND undone_at IS NULL ORDER BY id DESC": "changes_proposal",
    "SELECT * FROM recordings WHERE note_id = ?": "recordings_note",
    "SELECT * FROM workload_notice WHERE workspace_id = ? AND user_id = ? ORDER BY created_at DESC LIMIT 50": "workload_notice_user",
    "SELECT * FROM quality_signoffs WHERE project_id = ? AND undone = 0 AND release_id IS NULL": "quality_signoffs_project",
    "SELECT * FROM quality_releases WHERE project_id = ? ORDER BY at DESC LIMIT 20": "quality_releases_project",
}


class ScaleIndexes(unittest.TestCase):
    def test_the_big_reads_use_an_index(self):
        db = connect(":memory:")
        for sql, name in READS.items():
            plan = " ".join(r[3] for r in db.execute("EXPLAIN QUERY PLAN " + sql, (1,) * sql.count("?")))
            self.assertIn(name, plan, sql)


if __name__ == "__main__":
    unittest.main()
