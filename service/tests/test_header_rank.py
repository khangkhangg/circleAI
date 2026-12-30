import unittest
from datetime import date

from circleai import objectives, portfolio
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

HANA = Reader("hana", "w1", "owner")
KIM = Reader("kim", "w1", "admin")
DANIEL = Reader("daniel", "w1", "member")
DEC3 = date(2026, 12, 3)
Q4 = "2026-Q4"
NAMES = {"hana": "Hana", "kim": "Kim", "daniel": "Daniel"}
PROJECTS = [{"id": f"p{i}", "name": f"P{i}", "created_at": f"2026-10-0{i}"} for i in range(1, 5)]
HIDDEN_FROM_DANIEL = {"p4"}


def orbit(reader):
    def call(path, *rest):
        if "/members" in path:
            items = [{"user_id": u, "display_name": n, "role": "member"} for u, n in NAMES.items()]
        elif "/projects" in path:
            items = [p for p in PROJECTS if not (reader.user_id == "daniel" and p["id"] in HIDDEN_FROM_DANIEL)]
        else:
            items = []
        return {"items": items, "next_cursor": None}
    return call


class HeaderRank(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")

    def base(self, reader=HANA):
        return objectives.Base(self.db, reader, orbit(reader), "/b")

    def rows(self, reader=HANA, **filters):
        portfolio._ROWS.clear()
        return portfolio.portfolio(self.base(reader), Q4, DEC3, **filters)["projects"]

    def order(self):
        return [r["id"] for r in sorted(self.rows(), key=lambda r: r["rank"])]

    def test_top_from_the_middle_keeps_the_others_in_order(self):
        self.assertEqual(self.order(), ["p1", "p2", "p3", "p4"])
        portfolio.rank_move(self.base(), "p3", "top")
        self.assertEqual(self.order(), ["p3", "p1", "p2", "p4"])
        self.assertEqual(sorted(r["rank"] for r in self.rows()), [1, 2, 3, 4])

    def test_top_twice_changes_nothing(self):
        portfolio.rank_move(self.base(), "p3", "top")
        first = {r["id"]: r["rank"] for r in self.rows()}
        portfolio.rank_move(self.base(), "p3", "top")
        self.assertEqual({r["id"]: r["rank"] for r in self.rows()}, first)

    def test_a_member_cannot_move_to_top(self):
        with self.assertRaises(Refused) as caught:
            portfolio.rank_move(self.base(DANIEL), "p2", "top")
        self.assertEqual(caught.exception.status, 403)
        self.assertEqual(self.order(), ["p1", "p2", "p3", "p4"])

    def test_an_archived_project_is_not_found(self):
        portfolio.set_archived(self.base(), "p2", {"archived": True})
        with self.assertRaises(Refused) as caught:
            portfolio.rank_move(self.base(), "p2", "top")
        self.assertEqual(caught.exception.status, 404)

    def test_an_unknown_direction_is_a_400(self):
        with self.assertRaises(Refused) as caught:
            portfolio.rank_move(self.base(), "p2", "sideways")
        self.assertEqual(caught.exception.status, 400)

    def test_lead_who_owns_an_objective_but_leads_nothing_gets_its_projects(self):
        made = objectives.add(self.db, KIM, {"period": Q4, "name": "Grow"})["id"]
        portfolio.set_serves(self.base(), "p2", {"period": Q4, "objective_ids": [made]})
        rows = self.rows(lead="kim")
        self.assertEqual([r["id"] for r in rows], ["p2"])

    def test_an_unknown_objective_id_gives_an_empty_list(self):
        self.assertEqual(self.rows(objective="nope,nada"), [])

    def test_no_objective_filter_keeps_projects_that_serve_none(self):
        made = objectives.add(self.db, KIM, {"period": Q4, "name": "Grow"})["id"]
        portfolio.set_serves(self.base(), "p2", {"period": Q4, "objective_ids": [made]})
        ids = lambda **f: {r["id"] for r in self.rows(**f)}
        self.assertEqual(ids(objective="none"), {"p1", "p3", "p4"})
        self.assertEqual(ids(objective=f"none,{made}"), {"p1", "p2", "p3", "p4"})

    def test_no_objective_has_one_count_for_the_menu_the_filter_and_a_lead_filter(self):
        made = objectives.add(self.db, KIM, {"period": Q4, "name": "Grow"})["id"]
        portfolio.set_serves(self.base(), "p2", {"period": Q4, "objective_ids": [made]})
        got = portfolio.portfolio(self.base(), Q4, DEC3, objective="none")
        self.assertEqual((got["no_objective"], got["counts"]["total"]), (3, 3))
        portfolio._ROWS.clear()
        self.assertEqual(portfolio.portfolio(self.base(), Q4, DEC3, lead="kim")["no_objective"], 3)

    def test_leads_do_not_count_projects_the_viewer_cannot_see(self):
        portfolio.set_value(self.base(), "p4", {"lead_id": "kim"}, "Kim")
        portfolio.set_value(self.base(), "p1", {"lead_id": "kim"}, "Kim")
        count = lambda reader: next(p for p in portfolio.portfolio(self.base(reader), Q4, DEC3)["leads"]
                                    if p["id"] == "kim")["projects"]
        portfolio._ROWS.clear()
        self.assertEqual(count(HANA), 2)
        portfolio._ROWS.clear()
        self.assertEqual(count(DANIEL), 1)


if __name__ == "__main__":
    unittest.main()
