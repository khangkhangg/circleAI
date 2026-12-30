import time
import unittest
from datetime import date
from unittest import mock

from circleai import objectives, portfolio
from circleai.db import connect
from circleai.readers import Reader

DAY = date(2026, 12, 3)
OWNER, ADMIN, MEMBER, GUEST = (Reader(u, "w1", r) for u, r in [("hana", "owner"), ("ana", "admin"), ("max", "member"), ("gus", "guest")])


def orbit_of(names):
    def orbit(path, method="GET", body=None):
        path = path.split("?")[0]
        if path.endswith("/members"):
            return {"items": [{"user_id": u, "display_name": u, "role": "owner" if u == "hana" else "member"} for u in ("hana", "ana", "max", "zed")], "next_cursor": None}
        items = [{"id": n, "name": n, "created_at": "2026-10-01"} for n in names] if path.endswith("/projects") else []
        return {"items": items, "next_cursor": None}
    return orbit


class Edge(unittest.TestCase):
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

    def serves_detail(self, base):
        return portfolio.insights(base, "2026-Q4", DAY)["summary"]

    def test_a_private_project_reaches_only_the_people_who_can_open_it(self):
        admin = self.base(OWNER, ["p1", "private"])
        goal = objectives.add(self.db, OWNER, {"period": "2026-Q4", "name": "Income", "visible": "everyone"})["id"]
        portfolio.keep(admin, "private", lead_id="zed")
        portfolio.set_serves(admin, "private", {"period": "2026-Q4", "objective_ids": [goal]})
        for reader, names, sees in [(OWNER, ["p1", "private"], True), (ADMIN, ["p1", "private"], True), (MEMBER, ["p1"], False)]:
            base = self.base(reader, names)
            got = portfolio.portfolio(base, "2026-Q4", DAY)
            detail = self.serves_detail(base)
            self.assertEqual(("private" in [p["id"] for p in got["projects"]], got["total_projects"]), (sees, 1 + sees), reader.role)
            self.assertEqual(got["objectives"][0]["project_ids"], ["private"] if sees else [], reader.role)
            self.assertEqual("zed" in [p["id"] for p in got["leads"]], sees, reader.role)
            self.assertEqual(f"of {1 + sees} project", detail[detail.index(" of ") + 1:][:len(f"of {1 + sees} project")], reader.role)
            for kind in ("lead", "objective"):
                filtered = portfolio.portfolio(base, "2026-Q4", DAY, **{kind: "zed" if kind == "lead" else goal})["projects"]
                self.assertEqual(["private"] if sees else [], [p["id"] for p in filtered], reader.role)
        for call in (portfolio.portfolio, portfolio.insights):
            with self.assertRaises(portfolio.Refused) as e:
                call(self.base(GUEST, ["p1"]), "2026-Q4", DAY)
            self.assertEqual(e.exception.args[0], 403)

    def test_unknown_filters_give_an_empty_list_and_many_ids_stay_fast(self):
        base = self.base(OWNER, [f"p{i}" for i in range(417)])
        for kw in ({"lead": "nobody"}, {"objective": "nothing"}):
            self.assertEqual(portfolio.portfolio(base, "2026-Q4", DAY, **kw)["projects"], [])
        started = time.monotonic()
        for kw in ({"lead": ",".join(f"u{i}" for i in range(200))}, {"objective": ",".join(f"o{i}" for i in range(200))}):
            self.assertEqual(portfolio.portfolio(base, "2026-Q4", DAY, **kw)["projects"], [])
        self.assertLess(time.monotonic() - started, 5)

    def test_a_cursor_past_the_end_is_empty_and_a_bad_one_means_the_first_page(self):
        base = self.base(OWNER, [f"p{i}" for i in range(60)])
        first = portfolio.portfolio(base, "2026-Q4", DAY)
        self.assertEqual((len(first["projects"]), first["next_cursor"]), (50, "50"))
        for cursor in ("60", "9999"):
            got = portfolio.portfolio(base, "2026-Q4", DAY, cursor=cursor)
            self.assertEqual((got["projects"], got["next_cursor"]), ([], None))
        for cursor in ("-5", "abc", "1.5"):  # shortcut: api.py passes the text through, so no 400
            got = portfolio.portfolio(base, "2026-Q4", DAY, cursor=cursor)
            self.assertEqual([p["id"] for p in got["projects"]], [p["id"] for p in first["projects"]])

    def test_only_an_admin_moves_a_rank_and_a_bad_direction_is_a_400(self):
        names = ["p1", "p2", "p3"]
        for reader in (MEMBER, GUEST):
            with self.assertRaises(portfolio.Refused) as e:
                portfolio.rank_move(self.base(reader, names), "p3", "top")
            self.assertEqual(e.exception.args[0], 403)
        base = self.base(OWNER, names)
        for project, direction, code in (("p3", "sideways", 400), ("nope", "top", 404)):
            with self.assertRaises(portfolio.Refused) as e:
                portfolio.rank_move(base, project, direction)
            self.assertEqual(e.exception.args[0], code)
        portfolio.rank_move(base, "p3", "top")
        got = portfolio.portfolio(base, "2026-Q4", DAY)["projects"]
        self.assertEqual([(p["id"], p["rank"]) for p in got][0], ("p3", 1))
        self.assertEqual([p["id"] for p in got], ["p3", "p1", "p2"])

    def test_archived_projects_never_count(self):
        base = self.base(OWNER, ["p1", "p2", "p3"])
        goal = objectives.add(self.db, OWNER, {"period": "2026-Q4", "name": "Income", "visible": "everyone"})["id"]
        portfolio.set_serves(base, "p1", {"period": "2026-Q4", "objective_ids": [goal]})
        portfolio.set_archived(base, "p2", {"archived": True})
        got = portfolio.portfolio(base, "2026-Q4", DAY)
        self.assertEqual((got["total_projects"], got["counts"]["total"], len(got["projects"])), (2, 2, 2))
        self.assertIn("of 2 projects", self.serves_detail(base))

    def test_the_row_copy_goes_on_a_write_and_on_expiry_with_the_same_order(self):
        base = self.base(OWNER, ["p1", "p2", "p3"])
        clock = [time.monotonic()]
        with mock.patch("circleai.portfolio.time.monotonic", lambda: clock[0]), \
                mock.patch.object(portfolio, "_project_rows", wraps=portfolio._project_rows) as built:
            order = [p["id"] for p in portfolio.portfolio(base, "2026-Q4", DAY)["projects"]]
            clock[0] += 29
            portfolio.portfolio(base, "2026-Q4", DAY)
            self.assertEqual(built.call_count, 1)
            clock[0] += 2
            self.assertEqual([p["id"] for p in portfolio.portfolio(base, "2026-Q4", DAY)["projects"]], order)
            self.assertEqual(built.call_count, 2)
            self.assertTrue(portfolio._ROWS)
            portfolio.keep(base, "p1", lead_id="max")
            self.assertFalse(portfolio._ROWS)
            self.assertEqual([p["id"] for p in portfolio.portfolio(base, "2026-Q4", DAY)["projects"]], order)


if __name__ == "__main__":
    unittest.main()
