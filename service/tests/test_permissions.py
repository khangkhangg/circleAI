"""Who may change or find what: decisions, scope lines, memory search (D237 reversed, D246)."""
import json
import threading
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from circleai import context, decisions, home, memory, objectives, portfolio
from circleai.api import server
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

MAYA = Reader("maya", "w1", "owner")
DANIEL = Reader("daniel", "w1", "member")
PRIYA = Reader("priya", "w1", "member")
GUS = Reader("gus", "w1", "guest")
OLGA = Reader("olga", "w2", "owner")
OPEN = lambda project_id: project_id == "p1"
SHUT = lambda project_id: False
USERS = {"maya": ("owner", "w1"), "daniel": ("member", "w1"), "gus": ("guest", "w1"), "olga": ("owner", "w2")}


def orbit(path, method="GET", body=None):
    return {"items": [], "next_cursor": None}


def code(call):
    with unittest.TestCase().assertRaises(Refused) as caught:
        call()
    return caught.exception.status, caught.exception.message


class Base(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")
        self.id = decisions.add(self.db, MAYA, "p1", {"title": "Upload moves", "why": "Booking first"}, "Maya", OPEN)["id"]

    def actions(self):
        return [row[0] for row in self.db.execute("SELECT action FROM audit_events ORDER BY id")]

    def titles(self):
        return [row["title"] for row in decisions.visible(self.db, MAYA, "p1", OPEN)]


class DecisionWrites(Base):
    def test_a_guest_is_refused_with_403(self):
        for call in (lambda: decisions.change(self.db, GUS, self.id, {"title": "x"}, OPEN),
                     lambda: decisions.remove(self.db, GUS, self.id, OPEN)):
            self.assertEqual(code(call)[0], 403)
        self.assertEqual(self.titles(), ["Upload moves"])

    def test_a_closed_project_answers_like_a_missing_id(self):
        missing = code(lambda: decisions.change(self.db, MAYA, "nope", {"title": "x"}, OPEN))
        for call in (lambda: decisions.change(self.db, MAYA, self.id, {"title": "x"}, SHUT),
                     lambda: decisions.remove(self.db, MAYA, self.id, SHUT)):
            self.assertEqual(code(call), missing)
        self.assertEqual(missing[0], 404)

    def test_another_workspace_gets_404_and_changes_nothing(self):
        for call in (lambda: decisions.change(self.db, OLGA, self.id, {"title": "x"}, OPEN),
                     lambda: decisions.remove(self.db, OLGA, self.id, OPEN)):
            self.assertEqual(code(call), (404, "Not found"))
        self.assertEqual(self.titles(), ["Upload moves"])

    def test_a_private_decision_cannot_be_changed_by_a_third_member(self):
        self.db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by, second_person) VALUES ('n1', 'w1', 'p1', 'One', 'one_to_one', 'maya', 'daniel')")
        private = decisions.add(self.db, MAYA, "p1", {"title": "Private pay", "note_id": "n1"}, "Maya", OPEN)["id"]
        for call in (lambda: decisions.change(self.db, PRIYA, private, {"title": "x"}, OPEN),
                     lambda: decisions.remove(self.db, PRIYA, private, OPEN)):
            self.assertEqual(code(call), (404, "Not found"))
        self.assertEqual(decisions.change(self.db, DANIEL, private, {"title": "Pay"}, OPEN), {"ok": True})

    def test_every_write_leaves_an_audit_entry(self):
        decisions.change(self.db, MAYA, self.id, {"title": "Upload stays"}, OPEN)
        decisions.remove(self.db, MAYA, self.id, OPEN)
        self.assertEqual(self.actions(), ["decision.add", "decision.change", "decision.remove"])
        self.assertIn("decision.remove", __import__("circleai.privacy", fromlist=["WORDS"]).WORDS)

    def test_a_refused_write_leaves_no_audit_entry(self):
        code(lambda: decisions.remove(self.db, GUS, self.id, OPEN))
        code(lambda: decisions.change(self.db, OLGA, self.id, {"title": "x"}, OPEN))
        self.assertEqual(self.actions(), ["decision.add"])

    def test_a_deleted_decision_stays_deleted(self):
        decisions.remove(self.db, MAYA, self.id, OPEN)
        for who in (MAYA, DANIEL):
            self.assertEqual(code(lambda: decisions.change(self.db, who, self.id, {"title": "back"}, OPEN))[0], 404)
            self.assertEqual(code(lambda: decisions.remove(self.db, who, self.id, OPEN))[0], 404)
        # Undo in the app adds a new decision, so the old id never returns
        again = decisions.add(self.db, DANIEL, "p1", {"title": "Upload moves"}, "Daniel", OPEN)["id"]
        self.assertNotEqual(again, self.id)
        self.assertEqual(code(lambda: decisions.change(self.db, MAYA, self.id, {"title": "x"}, OPEN))[0], 404)

    def test_a_removed_decision_leaves_the_one_it_replaced_standing(self):
        newer = decisions.add(self.db, MAYA, "p1", {"title": "Newer", "replaces": self.id}, "Maya", OPEN)["id"]
        decisions.remove(self.db, MAYA, newer, OPEN)
        self.assertEqual(self.titles(), ["Upload moves"])


class ScopeWrites(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")
        self.line = home.add(self.db, MAYA, "p1", {"title": "Billing", "in_scope": True}, "Maya")

    def lines(self, reader=MAYA, project="p1"):
        return home.view(self.db, reader, project)["scope"]

    def calls(self, reader):
        return (lambda: home.rename(self.db, reader, "p1", self.line, {"title": "x"}, "n"),
                lambda: home.move(self.db, reader, "p1", self.line, {"note": "why"}, "n"),
                lambda: home.delete(self.db, reader, "p1", self.line))

    def test_members_and_guests_cannot_write(self):
        for who in (DANIEL, GUS):
            for call in self.calls(who):
                self.assertEqual(code(call)[0], 403)
        self.assertEqual([line["title"] for line in self.lines()], ["Billing"])

    def test_another_workspace_gets_404_for_a_real_line_id(self):
        missing = code(lambda: home.delete(self.db, MAYA, "p1", "nope"))
        for call in self.calls(OLGA):
            self.assertEqual(code(call), missing)
        self.assertEqual(self.lines(OLGA), [])

    def test_a_line_of_another_project_is_not_reachable_through_this_one(self):
        self.assertEqual(code(lambda: home.delete(self.db, MAYA, "p2", self.line))[0], 404)

    def test_every_write_leaves_an_audit_entry(self):
        home.rename(self.db, MAYA, "p1", self.line, {"title": "Invoices"}, "Maya")
        home.move(self.db, MAYA, "p1", self.line, {"note": "later"}, "Maya")
        home.delete(self.db, MAYA, "p1", self.line)
        actions = [r[0] for r in self.db.execute("SELECT action FROM audit_events ORDER BY id")]
        self.assertEqual(actions, ["scope.add", "scope.rename", "scope.move", "decision.add", "scope.delete"])

    def test_a_deleted_line_stays_deleted(self):
        home.delete(self.db, MAYA, "p1", self.line)
        for call in self.calls(MAYA):
            self.assertEqual(code(call)[0], 404)
        self.assertEqual(self.lines(), [])


class MemorySearch(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")
        section = sorted(context.SECTIONS)[0]
        for project in ("p1", "p2"):
            context.add(self.db, MAYA, project, {"section": section, "text": f"Zebra plan for {project}"}, "Maya", lambda _: True)
        self.db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by, second_person) VALUES ('n1', 'w1', 'p1', 'One', 'one_to_one', 'maya', 'daniel')")
        decisions.add(self.db, MAYA, "p1", {"title": "Zebra pay rise", "note_id": "n1"}, "Maya", OPEN)
        decisions.add(self.db, MAYA, "p1", {"title": "Zebra launch"}, "Maya", OPEN)

    def find(self, reader, project="p1", open_=OPEN):
        return memory.find(self.db, reader, project, "zebra", orbit, "/base", open_)

    def titles(self, found):
        return sorted(hit["title"] for hit in found["hits"])

    def test_a_guest_has_no_search(self):
        self.assertEqual(code(lambda: self.find(GUS))[0], 403)

    def test_a_closed_project_answers_404(self):
        self.assertEqual(code(lambda: self.find(MAYA, "p1", SHUT)), (404, "Not found"))

    def test_another_workspace_finds_nothing(self):
        self.assertEqual(self.titles(self.find(OLGA)), [])

    def test_another_project_is_never_mixed_in(self):
        found = self.find(MAYA)["hits"]
        self.assertTrue(found)
        for hit in found:
            self.assertNotIn("/p2/", hit["link"] + "/")

    def test_a_private_decision_is_not_found_by_a_third_member(self):
        self.assertTrue(any("pay rise" in str(h) for h in self.find(DANIEL)["hits"]))
        self.assertFalse(any("pay rise" in str(h) for h in self.find(PRIYA)["hits"]))


class ContextWrites(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")
        self.id = context.add(self.db, MAYA, "p1", {"section": sorted(context.SECTIONS)[0], "text": "Rule"}, "Maya", OPEN)["id"]

    def calls(self, reader, project_open=OPEN):
        return (lambda: context.change(self.db, reader, self.id, {"text": "x"}, "n", project_open),
                lambda: context.remove(self.db, reader, self.id, project_open))

    def test_guests_and_members_cannot_write(self):
        for who in (GUS, DANIEL):
            for call in self.calls(who):
                self.assertEqual(code(call)[0], 403)

    def test_a_closed_project_and_another_workspace_get_404(self):
        for call in self.calls(MAYA, SHUT) + self.calls(OLGA):
            self.assertEqual(code(call), (404, "Not found"))

    def test_writes_are_audited_and_a_removed_entry_stays_removed(self):
        context.change(self.db, MAYA, self.id, {"text": "Rule 2"}, "Maya", OPEN)
        context.remove(self.db, MAYA, self.id, OPEN)
        for call in self.calls(MAYA):
            self.assertEqual(code(call)[0], 404)
        actions = [r[0] for r in self.db.execute("SELECT action FROM audit_events ORDER BY id")]
        self.assertEqual(actions, ["context.add", "context.change", "context.remove"])


class Planning(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")
        self.objective = objectives.add(self.db, MAYA, {"period": "2026-Q4", "name": "Grow", "visible": "everyone"})["id"]
        self.kr = objectives.add_key_result(self.base(MAYA), self.objective, {"name": "Signups", "unit": "number", "target": 10, "how": "typed", "owner_id": "daniel"})["id"]

    def base(self, reader):
        def fake(path, method="GET", body=None):
            if "/members" in path:
                return {"items": [{"user_id": u, "display_name": u, "role": "member"} for u in ("maya", "daniel", "priya", "gus")], "next_cursor": None}
            return {"items": [], "next_cursor": None}
        return objectives.Base(self.db, reader, fake, "/b")

    def actions(self):
        return [r[0] for r in self.db.execute("SELECT action FROM audit_events ORDER BY id")]

    def test_members_cannot_change_the_plan(self):
        for call in (lambda: objectives.change(self.base(DANIEL), self.objective, {"name": "x"}),
                     lambda: objectives.remove(self.db, DANIEL, self.objective),
                     lambda: objectives.add_key_result(self.base(DANIEL), self.objective, {"name": "x"}),
                     lambda: objectives.change_key_result(self.base(DANIEL), self.kr, {"name": "x"}),
                     lambda: objectives.remove_key_result(self.db, DANIEL, self.kr)):
            self.assertEqual(code(call)[0], 403)

    def test_another_workspace_gets_404_for_every_key_result_write(self):
        missing = code(lambda: objectives.remove_key_result(self.db, OLGA, "nope"))
        for call in (lambda: objectives.check_in(self.db, OLGA, self.kr, {"value": 1}, "Olga"),
                     lambda: objectives.change_key_result(self.base(OLGA), self.kr, {"name": "x"}),
                     lambda: objectives.remove_key_result(self.db, OLGA, self.kr)):
            self.assertEqual(code(call), missing)

    def test_a_hidden_objective_hides_its_key_results_from_members(self):
        self.db.execute("UPDATE objectives SET visible = 'admins' WHERE id = ?", (self.objective,))
        self.assertEqual(code(lambda: objectives.check_in(self.db, DANIEL, self.kr, {"value": 1}, "Daniel")), (404, "Not found"))
        self.assertEqual(code(lambda: objectives.remove_key_result(self.db, DANIEL, self.kr))[0], 404)

    def test_a_check_in_can_only_be_undone_by_its_author_and_only_once(self):
        made = objectives.check_in(self.db, DANIEL, self.kr, {"value": 4}, "Daniel")["id"]
        self.assertEqual(code(lambda: objectives.undo_check_in(self.db, PRIYA, made))[0], 404)
        self.assertEqual(code(lambda: objectives.undo_check_in(self.db, OLGA, made))[0], 404)
        objectives.undo_check_in(self.db, DANIEL, made)
        for who in (DANIEL, MAYA):
            self.assertEqual(code(lambda: objectives.undo_check_in(self.db, who, made))[0], 404)

    def test_a_deleted_key_result_stays_deleted_and_every_write_is_audited(self):
        made = objectives.check_in(self.db, DANIEL, self.kr, {"value": 4}, "Daniel")["id"]
        objectives.undo_check_in(self.db, DANIEL, made)
        objectives.change_key_result(self.base(MAYA), self.kr, {"name": "Sign-ups"})
        objectives.remove_key_result(self.db, MAYA, self.kr)
        for call in (lambda: objectives.check_in(self.db, DANIEL, self.kr, {"value": 1}, "Daniel"),
                     lambda: objectives.change_key_result(self.base(MAYA), self.kr, {"name": "x"}),
                     lambda: objectives.remove_key_result(self.db, MAYA, self.kr)):
            self.assertEqual(code(call)[0], 404)
        self.assertEqual(self.actions(), ["objective.add", "key_result.add", "key_result.check_in", "key_result.undo", "key_result.change", "key_result.delete"])


class Portfolio(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        self.db = connect(":memory:")

    def base(self, reader):
        def fake(path, method="GET", body=None):
            if path.split("?")[0].endswith("/projects"):
                return {"items": [{"id": "p1", "name": "Atlas"}], "next_cursor": None}
            return {"items": [{"user_id": u, "display_name": u, "role": "member"} for u in ("maya", "daniel")], "next_cursor": None}
        return objectives.Base(self.db, reader, fake, "/b")

    def test_guests_see_no_portfolio_and_no_insights(self):
        self.assertEqual(code(lambda: portfolio.portfolio(self.base(GUS), "2026-Q4"))[0], 403)
        self.assertEqual(code(lambda: portfolio.insights(self.base(GUS), "2026-Q4"))[0], 403)

    def test_a_project_the_reader_cannot_see_is_404_for_every_write(self):
        for call in (lambda: portfolio.set_value(self.base(MAYA), "p2", {"value": 1}, "Maya"),
                     lambda: portfolio.set_serves(self.base(MAYA), "p2", {"objective_ids": [], "period": "2026-Q4"}),
                     lambda: portfolio.rank_move(self.base(MAYA), "p2", "up")):
            self.assertEqual(code(call), (404, "Not found"))

    def test_a_member_who_is_not_the_lead_cannot_write_and_the_write_is_audited(self):
        self.assertEqual(code(lambda: portfolio.set_value(self.base(DANIEL), "p1", {"value": 5}, "Daniel"))[0], 403)
        portfolio.set_value(self.base(MAYA), "p1", {"value": 5}, "Maya")
        self.assertEqual([r[0] for r in self.db.execute("SELECT action FROM audit_events")], ["project.value"])


class Fake(BaseHTTPRequestHandler):
    def do_GET(self):
        who = (self.headers.get("Cookie") or "").removeprefix("session=")
        if who not in USERS:
            return self.reply(401, {})
        role, workspace = USERS[who]
        if self.path == "/api/v1/auth/me":
            return self.reply(200, {"id": who, "name": who.title()})
        if self.path == "/api/v1/workspaces":
            return self.reply(200, [{"id": workspace, "role": role}])
        if "/projects/p2/" in self.path:
            return self.reply(404, {})
        self.reply(200, {"items": [], "next_cursor": None})

    def reply(self, status, body):
        self.send_response(status)
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def log_message(self, *args):
        pass


class Routes(unittest.TestCase):
    def setUp(self):
        portfolio._ROWS.clear()
        fake = ThreadingHTTPServer(("127.0.0.1", 0), Fake)
        self.httpd = server(f"http://127.0.0.1:{fake.server_port}", 0)
        for httpd in (fake, self.httpd):
            threading.Thread(target=httpd.serve_forever, daemon=True).start()
            self.addCleanup(httpd.server_close)
            self.addCleanup(httpd.shutdown)
        self.url = f"http://127.0.0.1:{self.httpd.server_port}/ai/workspaces/w1"
        self.decision = decisions.add(self.httpd.memory, MAYA, "p1", {"title": "Keep"}, "Maya", OPEN)["id"]
        self.line = home.add(self.httpd.memory, MAYA, "p1", {"title": "Billing", "in_scope": True}, "Maya")
        self.shut = decisions.add(self.httpd.memory, MAYA, "p2", {"title": "Hidden"}, "Maya", lambda _: True)["id"]

    def call(self, method, path, who, body=None):
        request = urllib.request.Request(self.url + path, method=method, headers={"Cookie": f"session={who}", "Content-Type": "application/json"},
                                         data=json.dumps(body).encode() if body is not None else None)
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            with error:
                return error.code, json.load(error)

    def writes(self, project="p1"):
        decision = self.decision if project == "p1" else self.shut
        return [("PUT", f"/decisions/{decision}", {"title": "x"}),
                ("DELETE", f"/decisions/{decision}", None),
                ("PUT", f"/projects/{project}/scope/{self.line}", {"title": "x"}),
                ("POST", f"/projects/{project}/scope/{self.line}/move", {"note": "why"}),
                ("DELETE", f"/projects/{project}/scope/{self.line}", None)]

    def test_signed_out_callers_learn_nothing(self):
        for method, path, body in self.writes():
            self.assertEqual(self.call(method, path, "nobody", body)[0], 401)

    def test_a_closed_project_is_404_and_the_body_names_nothing(self):
        for method, path, body in self.writes("p2"):
            status, answer = self.call(method, path, "maya", body)
            self.assertEqual((status, answer), (404, {"error": "Not found"}), path)

    def test_another_workspace_is_refused_before_any_item_is_read(self):
        for method, path, body in self.writes():
            status, answer = self.call(method, path, "olga", body)
            self.assertEqual(status, 403, path)
            self.assertNotIn("Keep", json.dumps(answer))

    def test_guests_and_members_cannot_write_scope_and_guests_cannot_write_decisions(self):
        for method, path, body in self.writes():
            self.assertEqual(self.call(method, path, "gus", body)[0], 403, path)
        for method, path, body in self.writes():
            if "scope" in path:
                self.assertEqual(self.call(method, path, "daniel", body)[0], 403, path)

    def test_a_guest_link_reaches_nothing_but_its_own_page(self):
        base = self.url.replace("/workspaces/w1", "/guest/")
        for method, path, body in self.writes():
            request = urllib.request.Request(base + "tok" + path, method=method, data=b"{}" if body else None)
            with self.assertRaises(urllib.error.HTTPError) as caught:
                urllib.request.urlopen(request)
            self.assertEqual(caught.exception.code, 404)
            caught.exception.close()
        self.assertEqual(decisions.visible(self.httpd.memory, MAYA, "p1", OPEN)[0]["title"], "Keep")


if __name__ == "__main__":
    unittest.main()
