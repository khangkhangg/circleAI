import unittest

from circleai import objectives, teams
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

HANA, DANIEL, LUKAS = Reader("hana", "w1", "owner"), Reader("daniel", "w1", "member"), Reader("lukas", "w1", "guest")
MEMBERS = {"hana": "Hana", "daniel": "Daniel"}


class Teams(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def test_only_admins_write_and_a_guest_sees_only_their_own_teams(self):
        with self.assertRaises(Refused):
            teams.add(self.db, DANIEL, MEMBERS, {"name": "Product"})
        with self.assertRaises(Refused):
            teams.add(self.db, HANA, MEMBERS, {"name": "Product", "member_ids": ["stranger"]})
        made = teams.add(self.db, HANA, MEMBERS, {"name": "Product", "member_ids": ["daniel"]})["id"]
        teams.add(self.db, HANA, {**MEMBERS, "lukas": "Lukas"}, {"name": "Clinic", "member_ids": ["lukas"]})
        self.assertEqual([t["name"] for t in teams.listing(self.db, DANIEL)], ["Clinic", "Product"])
        self.assertEqual([t["name"] for t in teams.listing(self.db, LUKAS)], ["Clinic"])
        teams.change(self.db, HANA, MEMBERS, made, {"name": "Product team", "member_ids": ["hana", "daniel"]})
        self.assertEqual(teams.find(self.db, HANA, made)["member_ids"], ["daniel", "hana"])
        with self.assertRaises(Refused):
            teams.find(self.db, LUKAS, made)

    def test_a_team_with_objectives_cannot_be_deleted(self):
        made = teams.add(self.db, HANA, MEMBERS, {"name": "Product"})["id"]
        objectives.add(self.db, HANA, {"period": "2026-Q4", "name": "Ship", "level": "team", "team_id": made})
        with self.assertRaises(Refused):
            teams.remove(self.db, HANA, made)


if __name__ == "__main__":
    unittest.main()
