"""Private data audit (30 Dec): ids, counts and titles of things a reader cannot open."""
import io
import json
import unittest
import zipfile
from collections import Counter
from datetime import date

from circleai import inbox, notes, objectives, portfolio, privacy
from circleai.db import connect
from circleai.readers import Reader
from tests.test_portfolio_privacy_edge import ADMIN, DAY, MEMBER, OWNER, orbit_of

PERIOD = "2026-Q4"


class Audit(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        objectives.FETCHED.clear()
        portfolio._WORK.clear()
        self.addCleanup(portfolio._ROWS.clear)
        self.addCleanup(portfolio._WORK.clear)
        self.db = connect(":memory:")
        self.addCleanup(self.db.close)

    def base(self, reader, names):
        return objectives.Base(self.db, reader, orbit_of(names), "/b", ttl=60)

    def test_key_results_do_not_name_a_private_project(self):
        goal = objectives.add(self.db, OWNER, {"period": PERIOD, "name": "Income", "visible": "everyone"})["id"]
        admin = self.base(OWNER, ["p1", "private"])
        objectives.add_key_result(admin, goal, {"name": "Ship", "how": "project", "unit": "number",
                                                "project_id": "private", "target": 1})
        for reader, names, sees in [(OWNER, ["p1", "private"], True), (MEMBER, ["p1"], False)]:
            kr = objectives.view(self.base(reader, names), PERIOD, DAY)["objectives"][0]["key_results"][0]
            self.assertEqual(kr["project_id"], "private" if sees else None, reader.role)
            self.assertNotIn("private", json.dumps(kr) if not sees else "")

    def test_channel_links_hide_a_private_project(self):
        self.db.execute("INSERT INTO channel_projects VALUES ('w1', 'c1', 'p1'), ('w1', 'c2', 'private')")
        self.assertEqual(portfolio.channel_projects(self.base(OWNER, ["p1", "private"])), {"c1": "p1", "c2": "private"})
        self.assertEqual(portfolio.channel_projects(self.base(MEMBER, ["p1"])), {"c1": "p1"})

    def _note(self, title, kind, by, second=None):
        reader = Reader(by, "w1", "member")
        made = notes.create(self.db, reader, {"title": title, "type": kind, "consent": True, "size": 3,
                                              "project_id": "p1", "second_person": second,
                                              "file_name": "a.wav"}, lambda _: True)
        return made["note_id"]

    def test_private_note_count_is_what_the_reader_can_open(self):
        self._note("Daniel and Priya", "one_to_one", "daniel", "priya")
        self._note("Max and Zed", "one_to_one", "max", "zed")
        count = lambda reader: privacy.summary(self.db, reader)["private_notes"]
        self.assertEqual(count(OWNER), 0)
        self.assertEqual(count(ADMIN), 0)
        self.assertEqual(count(Reader("daniel", "w1", "member")), 1)
        self.assertEqual(count(Reader("lee", "w1", "member")), 0)

    def test_a_private_one_to_one_notice_goes_only_to_its_people(self):
        note_id = self._note("Daniel and Priya", "one_to_one", "daniel", "priya")
        members = {"items": [{"user_id": u, "role": r} for u, r in
                             [("hana", "owner"), ("ana", "admin"), ("daniel", "member"), ("priya", "member")]]}
        got = inbox.with_deciders(self.db, OWNER, note_id, lambda path: members, Counter({None: 2, "priya": 1}))
        self.assertEqual(set(got), {"daniel", "priya"})
        meeting = self._note("Weekly", "meeting", "daniel")
        got = inbox.with_deciders(self.db, OWNER, meeting, lambda path: members, Counter({None: 2}))
        self.assertEqual(set(got), {"daniel", "hana", "ana"})

    def test_waiting_count_skips_a_private_note_for_members(self):
        note_id = self._note("Daniel and Priya", "one_to_one", "daniel", "priya")
        self.db.execute("INSERT INTO proposals (id, note_id, kind, title, own, state) VALUES ('x1', ?, 'task', 'a', 0, 'proposed')",
                        (note_id,))
        for reader, want in [(OWNER, 0), (MEMBER, 0), (Reader("daniel", "w1", "member"), 1)]:
            row = portfolio.portfolio(self.base(reader, ["p1"]), PERIOD, DAY)["projects"][0]
            self.assertEqual(row["proposals_waiting"], want, reader.user_id)


if __name__ == "__main__":
    unittest.main()
