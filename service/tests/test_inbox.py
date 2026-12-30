import json
import os
import shutil
import tempfile
import time
import unittest
from pathlib import Path
from unittest import mock
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from circleai import inbox, notes
from circleai.api import server
from circleai.db import connect
from tests.test_notes import PEOPLE, run


class FakeOrbit(BaseHTTPRequestHandler):
    """Tasks and milestones with versions. A cookie write needs an Origin, as in Orbit."""
    BASE = "/api/v1/workspaces/w1"

    def do_GET(self):
        self.handle_request("GET")

    def do_POST(self):
        self.handle_request("POST")

    def do_PATCH(self):
        self.handle_request("PATCH")

    def do_DELETE(self):
        self.handle_request("DELETE")

    def handle_request(self, method):
        who = PEOPLE.get(self.headers.get("Cookie"))
        length = int(self.headers.get("Content-Length") or 0)
        body = json.loads(self.rfile.read(length)) if length else None
        url = urllib.parse.urlsplit(self.path)
        store = self.server.store
        store["calls"] = store.get("calls", []) + [url.path]
        # Orbit answers 401 when its database is busy, not only when nobody is signed in
        if store.get("busy") and (method != "GET" or not store.get("writes_only")):
            store["busy"] -= 1
            return self.send(store.get("busy_code", 401), store.get("busy_body"))
        if not who:
            return self.send(401)
        if url.path == "/api/v1/auth/me":
            return self.send(200, {"id": who[0], "name": who[0].title()})
        if url.path == "/api/v1/workspaces/w1/members":
            return self.send(200, {"items": [{"user_id": "olga", "role": "admin"}, {"user_id": "daniel", "role": "Member"}]})
        if url.path == "/api/v1/workspaces":
            return self.send(200, [{"id": "w1", "role": who[1]}])
        if method != "GET" and not self.headers.get("Origin"):
            return self.send(403)
        parts = url.path.removeprefix(self.BASE + "/").split("/")
        if parts[:1] == ["tasks"] and parts[2:] == ["comments"]:
            store.setdefault("comments", []).append((parts[1], body["body"]))
            return self.send(201, {})
        if parts == ["projects", "p1", "statuses"]:
            return self.send(200, {"items": [{"id": "s0", "name": "Backlog", "category": "unstarted"}, {"id": "s1", "name": "Todo", "category": "unstarted"}]})
        if parts == ["projects", "p1", "milestones"]:
            return self.send(200, {"items": list(store["milestones"].values())})
        if parts == ["tasks"] and method == "GET":
            return self.send(200, {"items": list(store["tasks"].values()), "next_cursor": None})
        if parts == ["tasks"]:
            task = {"due_at": None, **body, "id": f"t{len(store['tasks']) + 1}", "version": 1}
            store["tasks"][task["id"]] = task
            return self.send(201, task)
        found = store["milestones" if "milestones" in parts else "tasks"].get(parts[-1])
        if not found:
            return self.send(404)
        if method == "GET":
            return self.send(200, found)
        version = body["expected_version"] if body else int(urllib.parse.parse_qs(url.query)["expected_version"][0])
        if version != found["version"]:
            return self.send(409)
        if method == "DELETE":
            del store["tasks"][parts[-1]]
            return self.send(204)
        found |= {key: value for key, value in body.items() if key != "expected_version"}
        found["version"] += 1
        return self.send(200, found)

    def send(self, status, body=None):
        self.send_response(status)
        self.end_headers()
        if body is not None:
            self.wfile.write(json.dumps(body).encode())

    def log_message(self, *args):
        pass


class Inbox(unittest.TestCase):
    """The sample transcript: Linh and Marco have their own item, and 2 items land on someone else."""

    def setUp(self):
        demo = mock.patch.dict(os.environ, {"CIRCLEAI_DEMO_SPEECH": "1"})
        demo.start()
        self.addCleanup(demo.stop)
        orbit = ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit)
        orbit.store = self.orbit = {"tasks": {}, "milestones": {}}
        files = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, files, True)
        self.url_of_orbit = run(self, orbit)
        self.httpd = server(self.url_of_orbit, 0, files=files, inline=True)
        self.url = run(self, self.httpd)

    def call(self, method, path, body=None, who="maya"):
        headers = {"Cookie": f"session={who}", "Origin": "http://app.test"}
        data = body if isinstance(body, bytes) else None if body is None else json.dumps(body).encode()
        if data is not None:
            headers["Content-Type"] = "application/octet-stream" if isinstance(body, bytes) else "application/json"
        request = urllib.request.Request(self.url + "/ai/workspaces/w1" + path, data=data, method=method, headers=headers)
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            with error:
                return error.code, json.load(error)

    def upload(self, **change):
        made = self.call("POST", "/notes", {"title": "Weekly sync", "project_id": "p1", "type": "meeting",
                                            "consent": True, "file_name": "sync.m4a", "size": 3, **change})[1]
        self.call("PUT", f"/recordings/{made['recording_id']}/chunks/0", b"abc")
        self.call("POST", f"/recordings/{made['recording_id']}/done", {"chunks": 1})
        return made["note_id"]

    def name(self, note_id):
        """Speaker 1 is Linh (priya), speaker 2 Marco (daniel), speaker 3 Thu, who has no account."""
        names = {"Speaker 1": {"name": "Linh", "person_id": "priya"}, "Speaker 2": {"name": "Marco", "person_id": "daniel"},
                 "Speaker 3": {"name": "Thu"}}
        self.assertEqual(self.call("POST", f"/notes/{note_id}/names", {"names": names})[0], 200)

    def lists(self, who="maya", tab=""):
        return self.call("GET", f"/inbox{tab}", who=who)[1]

    def proposal(self, start, who="maya", tab="waiting"):
        return next(item for item in self.lists(who)[tab] if item["title"].startswith(start))

    def sql(self, statement, *args):
        db = connect(self.httpd.db_path)
        try:
            return db.execute(statement, args).fetchall()
        finally:
            db.close()

    def titles(self):
        return sorted(task["title"] for task in self.orbit["tasks"].values())

    def test_nothing_is_a_proposal_before_names_and_only_own_items_apply_alone(self):
        note_id = self.upload()
        self.assertEqual(self.lists()["waiting"], [])
        self.assertEqual(self.lists()["unnamed"], [{"note_id": note_id, "title": "Weekly sync", "voices": 3, "drafts": 4, "project_id": "p1"}])
        self.assertEqual(self.orbit["tasks"], {})
        self.name(note_id)
        self.assertEqual(self.titles(), ["Fix the login bug", "Send the revised quote to the client"])
        self.assertEqual([task["assignee_ids"] for task in self.orbit["tasks"].values()], [["priya"], ["daniel"]])
        self.assertEqual(sorted(item["title"] for item in self.lists()["waiting"]),
                         ["Book the meeting room for the demo", "Update the privacy page"])
        applied = self.lists(tab="?tab=applied")["applied"]
        self.assertEqual([(item["state"], item["decided_by"], item["can_undo"]) for item in applied],
                         [("applied", None, True)] * 2)

    def test_people_a_recording_gives_proposals_get_one_notice_each_and_can_clear_it(self):
        note_id = self.upload()
        self.name(note_id)
        waiting = self.lists()["waiting"]
        told = 0
        for person in ("priya", "daniel"):
            notices = self.lists(who=person)["proposal_notices"]
            mine = [item for item in waiting if (item["owner"] or {}).get("person_id") == person]
            self.assertEqual([(n["kind"], n["note_id"], n["title"], n["count"]) for n in notices], [("proposals_waiting", note_id, "Weekly sync", len(mine))] if mine else [])
            told += len(notices)
        self.assertGreater(told, 0)
        # the recorder is told too, even when they ran the naming themselves
        self.assertEqual([n["count"] for n in self.lists()["proposal_notices"]], [len(self.lists()["waiting"])])
        daniel_before = self.lists(who="daniel")["proposal_notices"]
        self.assertEqual(self.call("POST", "/inbox/notices/read", {}, who="priya")[0], 200)
        self.assertEqual(self.lists(who="priya")["proposal_notices"], [])
        self.assertEqual(self.lists(who="daniel")["proposal_notices"], daniel_before)

    def test_admins_hear_of_a_recording_once_with_the_full_count(self):
        note_id = self.upload()
        self.name(note_id)
        told = self.sql("SELECT user_id, count FROM proposal_notices WHERE note_id = ? AND user_id = 'olga'", note_id)
        self.assertEqual(told, [("olga", len(self.lists()["waiting"]))])
        self.assertEqual(self.sql("SELECT COUNT(*) FROM proposal_notices WHERE note_id = ? AND user_id = 'maya'", note_id), [(1,)])

    def test_an_admin_who_records_two_notes_is_told_about_each(self):
        ids = [self.upload() for _ in range(2)]
        for note_id in ids:
            self.name(note_id)
        rows = self.sql("SELECT note_id FROM proposal_notices WHERE user_id = 'maya'")
        self.assertEqual(sorted(r[0] for r in rows), sorted(ids))

    def test_a_feature_lists_the_meetings_behind_its_tasks_to_readers_only(self):
        self.name(self.upload())
        self.orbit["tasks"]["f1"] = {"id": "f1", "project_id": "p1", "version": 1}
        made = ",".join(id for id in self.orbit["tasks"] if id != "f1")
        status, found = self.call("GET", f"/features/f1/requirements?tasks={made}")
        self.assertEqual((status, [m["note"]["title"] for m in found["meetings"]], len(found["meetings"][0]["quotes"])), (200, ["Weekly sync"], 2))
        self.sql("UPDATE notes SET type = 'one_to_one', second_person = 'priya'")
        self.assertEqual(self.call("GET", f"/features/f1/requirements?tasks={made}", who="daniel")[1]["meetings"], [])

    def test_only_the_lead_or_the_owner_corrects_a_drafts_date(self):
        note_id = self.upload()
        draft = self.call("GET", f"/notes/{note_id}")[1]["items"][0]
        self.assertEqual(self.call("POST", f"/proposals/{draft['id']}/date", {"due": "2027-01-05"}, who="daniel")[0], 403)
        self.assertEqual(self.call("POST", f"/proposals/{draft['id']}/date", {"due": "soon"})[0], 400)
        self.assertEqual(self.call("POST", f"/proposals/{draft['id']}/date", {"due": "2027-01-05"})[0], 200)
        self.assertEqual(self.call("GET", f"/notes/{note_id}")[1]["items"][0]["due"], "2027-01-05")

    def test_accepting_from_a_note_with_no_project_needs_a_project_and_keeps_the_note_private(self):
        self.name(self.upload(project_id=None))
        item = self.proposal("Book")
        path = f"/proposals/{item['id']}/accept"
        self.assertEqual(self.call("POST", path, {})[0], 400)
        self.assertEqual(self.call("POST", path, {"project_id": "p1"})[0], 200)
        task = next(task for task in self.orbit["tasks"].values() if task["title"].startswith("Book"))
        self.assertEqual(task["project_id"], "p1")
        self.assertEqual(self.call("GET", f"/notes/{item['note']['id']}", who="daniel")[0], 404)
        self.assertEqual(self.call("POST", f"/proposals/{item['id']}/undo", {})[0], 200)

    def test_the_applied_list_says_when_the_task_is_gone(self):
        self.name(self.upload())
        self.orbit["tasks"].clear()
        rows = self.lists(tab="?tab=applied")["applied"]
        self.assertEqual({(row["task_id"], row["undo_ended"], row["can_undo"]) for row in rows}, {(None, "Task deleted", False)})

    def test_this_is_me_applies_that_speakers_own_item_only(self):
        note_id = self.upload()
        self.call("POST", f"/notes/{note_id}/me", {"label": "Speaker 1"}, "maya")
        self.assertEqual(self.titles(), ["Send the revised quote to the client"])
        self.assertEqual(self.lists()["waiting"], [])

    def duplicates(self):
        tasks = self.orbit["tasks"]
        tasks["f1"] = {"id": "f1", "project_id": "p1", "title": "Update the privacy page!", "version": 1}
        tasks["f2"] = {"id": "f2", "project_id": "p1", "title": "Book the meeting room for the demo", "done": True, "version": 1}
        tasks["f3"] = {"id": "f3", "project_id": "p1", "title": "Fix login bug", "version": 1}
        self.name(self.upload())
        return {item["title"]: item for item in self.lists()["waiting"]}

    def test_a_task_that_repeats_an_open_one_is_marked_a_duplicate(self):
        waiting = self.duplicates()
        self.assertEqual(waiting["Update the privacy page"]["duplicate_of"], "f1")
        self.assertEqual(waiting["Update the privacy page"]["duplicate_title"], "Update the privacy page!")

    def test_a_closed_task_and_a_near_miss_are_not_duplicates(self):
        waiting = self.duplicates()
        self.assertIsNone(waiting["Book the meeting room for the demo"]["duplicate_of"])
        # "Fix login bug" is 3 of 4 words (0.75), under the 0.8 bar, so the new task is made
        self.assertIn("Fix the login bug", self.titles())

    def test_link_adds_the_quote_to_the_open_task_and_makes_no_new_one(self):
        item = self.duplicates()["Update the privacy page"]
        path = f"/proposals/{item['id']}/link"
        self.assertEqual(self.call("POST", path, {}, "daniel")[0], 403)
        self.assertEqual(self.call("POST", path, {}, "maya")[0], 200)
        self.assertEqual(self.titles().count("Update the privacy page"), 0)
        self.assertEqual([task for task, _ in self.orbit["comments"]], ["f1"])
        self.assertEqual(self.sql("SELECT state FROM proposals WHERE id = ?", item["id"]), [("declined",)])
        other = self.proposal("Book")
        self.assertEqual(self.call("POST", f"/proposals/{other['id']}/link", {}, "maya")[0], 400)

    def twin(self, title, tasks, kind="task", project="p1"):
        page = {"items": [{"id": f"t{n}", "title": t, "done": d} for n, (t, d) in enumerate(tasks)], "next_cursor": None}
        reader = mock.Mock(workspace_id="w1")
        return inbox._twin(lambda *args, **kwargs: page, reader, {"kind": kind, "project_id": project, "title": title})

    def test_duplicate_detection_ignores_case_and_punctuation_and_stops_at_0_8(self):
        self.assertIsNotNone(self.twin("UPDATE, the privacy-page!!", [("update the privacy page", False)]))
        self.assertIsNotNone(self.twin("a b c d", [("a b c d e", False)]))  # 4 of 5 words is 0.8
        self.assertIsNone(self.twin("a b c d", [("a b c d e f", False)]))  # 4 of 6 is under it

    def test_a_title_with_no_words_or_a_date_change_is_never_a_duplicate(self):
        self.assertIsNone(self.twin("?!...", [("?!...", False)]))
        self.assertIsNone(self.twin("", [("", False)]))
        self.assertIsNone(self.twin("Move the launch", [("Move the launch", False)], kind="date_change"))

    def test_a_project_with_200_open_tasks_is_checked_in_under_0_1_s(self):
        tasks = [(f"task number {n} for the team", False) for n in range(200)]
        start = time.perf_counter()
        self.assertIsNone(self.twin("Something entirely different here", tasks))
        self.assertLess(time.perf_counter() - start, 0.1)

    def test_link_on_an_accepted_proposal_is_400_and_adds_no_comment(self):
        self.name(self.upload())
        item = self.proposal("Book")
        path = f"/proposals/{item['id']}"
        self.assertEqual(self.call("POST", f"{path}/accept", {}, "maya")[0], 200)
        self.assertEqual(self.call("POST", f"{path}/link", {}, "maya")[0], 400)
        self.assertFalse([c for c in self.orbit.get("calls", []) if c.endswith("/comments")])

    def test_link_rolls_back_when_orbit_is_down(self):
        item = self.duplicates()["Update the privacy page"]
        self.orbit.update(busy=9, busy_code=500, busy_body={"error": "down"}, writes_only=True)
        with mock.patch("circleai.api.time.sleep"):
            status = self.call("POST", f"/proposals/{item['id']}/link", {}, "maya")[0]
        self.assertGreaterEqual(status, 400)
        self.assertEqual(self.sql("SELECT state FROM proposals WHERE id = ?", item["id"]), [("proposed",)])
        self.orbit["busy"] = 0
        self.assertEqual(self.call("POST", f"/proposals/{item['id']}/link", {}, "maya")[0], 200)

    def test_a_quote_nobody_said_is_dropped_and_other_transcripts_get_nothing(self):
        self.httpd.extractor = lambda segments: json.dumps({"tasks": [
            {"title": "Invented", "owner": "Linh", "quote": "we ship tonight", "speaker": "Linh", "time": 2}]})
        self.name(self.upload())
        self.assertEqual(self.sql("SELECT COUNT(*) FROM proposals"), [(0,)])

    def test_accepting_creates_the_task_once_and_only_the_owner_or_lead_may(self):
        self.name(self.upload())
        item = self.proposal("Update the privacy page")
        path = f"/proposals/{item['id']}"
        self.assertEqual(self.call("POST", f"{path}/accept", {}, "daniel")[0], 403)
        self.assertEqual(self.call("POST", f"{path}/accept", {}, "lukas")[0], 404)
        self.assertEqual(self.call("POST", f"{path}/accept", {}, "priya")[0], 200)
        self.assertEqual(self.call("POST", f"{path}/accept", {}, "maya")[0], 409)
        task = next(t for t in self.orbit["tasks"].values() if t["title"] == "Update the privacy page")
        self.assertEqual((task["assignee_ids"], task["due_at"][5:10], task["status_id"]), (["priya"], "12-30", "s1"))

    def test_a_reader_who_is_not_lead_or_owner_gets_403_and_the_owner_cannot_hand_the_task_on(self):
        self.name(self.upload())
        item = self.proposal("Update the privacy page")
        path = f"/proposals/{item['id']}/accept"
        self.assertEqual(self.call("POST", path, {}, "daniel")[0], 403)
        self.assertEqual(self.call("POST", path, {"person_id": "daniel"}, "priya")[0], 403)
        self.assertEqual(self.call("POST", path, {"person_id": "daniel"}, "maya")[0], 200)

    def test_the_lead_may_edit_owner_and_date_when_accepting(self):
        self.name(self.upload())
        item = self.proposal("Book the meeting room")
        edit = {"title": "Book room 2", "due": "2027-01-05", "person_id": "daniel", "owner_name": "Marco"}
        self.assertEqual(self.call("POST", f"/proposals/{item['id']}/accept", edit)[0], 200)
        row = self.proposal("Book room 2", "daniel", "applied")
        self.assertEqual((row["owner"], row["decided_by"]), ({"name": "Marco", "person_id": "daniel"}, "maya"))

    def test_undo_removes_the_task_until_a_person_edits_it(self):
        self.name(self.upload())
        quote = self.proposal("Send the revised quote", tab="applied")
        login = self.proposal("Fix the login bug", tab="applied")
        self.orbit["tasks"][login["task_id"]]["version"] += 1  # a person edited it
        self.assertEqual(self.call("POST", f"/proposals/{login['id']}/undo", {})[0], 409)
        self.assertEqual(self.call("POST", f"/proposals/{quote['id']}/undo", {})[0], 200)
        self.assertEqual(self.titles(), ["Fix the login bug"])
        self.assertEqual(self.proposal("Send the revised", tab="declined")["state"], "undone")
        self.assertEqual(self.call("POST", f"/proposals/{quote['id']}/restore", {})[0], 200)
        self.assertEqual(self.proposal("Send the revised")["state"], "proposed")

    def test_a_sub_task_ends_undo(self):
        self.name(self.upload())
        item = self.proposal("Fix the login bug", tab="applied")
        self.orbit["tasks"]["child"] = {"id": "child", "title": "x", "parent_task_id": item["task_id"], "version": 1}
        self.assertEqual(self.call("POST", f"/proposals/{item['id']}/undo", {})[0], 409)
        self.assertIsNotNone(self.call("GET", f"/tasks/{item['task_id']}/proof")[1]["proposal"]["undo_ended"])

    def test_a_declined_proposal_can_be_restored_for_30_days(self):
        self.name(self.upload())
        item = self.proposal("Update the privacy page")
        path = f"/proposals/{item['id']}"
        self.assertEqual(self.call("POST", f"{path}/decline", {"reason": "Done already"})[0], 200)
        self.assertEqual(self.call("POST", f"{path}/restore", {})[0], 200)
        self.call("POST", f"{path}/decline", {})
        self.sql("UPDATE proposals SET decided_at = '2000-01-01T00:00:00Z' WHERE id = ?", item["id"])
        self.assertEqual(self.lists()["declined"], [])
        self.assertEqual(self.call("POST", f"{path}/restore", {})[0], 409)

    def test_a_date_change_moves_the_milestone_and_only_the_lead_decides_it(self):
        self.orbit["milestones"]["m3"] = {"id": "m3", "name": "M3 Booking", "target_at": "2026-12-18T12:00:00.000Z",
                                          "version": 4, "task_count": 10, "completed_count": 2}
        self.httpd.extractor = lambda segments: json.dumps({"date_changes": [
            {"target": "M3 Booking", "date_words": "December 30", "quote": "update the privacy page before December 30",
             "speaker": "Marco", "time": 34}]})
        self.name(self.upload())
        item = self.proposal("M3")
        self.assertEqual((item["was"], item["due"][5:], item["open_tasks"]), ("2026-12-18", "12-30", 8))
        self.assertEqual(self.call("POST", f"/proposals/{item['id']}/accept", {}, "daniel")[0], 403)
        self.assertEqual(self.call("POST", f"/proposals/{item['id']}/accept", {})[0], 200)
        self.assertEqual(self.orbit["milestones"]["m3"]["target_at"][5:10], "12-30")
        self.assertEqual(self.call("POST", f"/proposals/{item['id']}/undo", {})[0], 200)
        self.assertEqual(self.orbit["milestones"]["m3"]["target_at"], "2026-12-18T12:00:00.000Z")

    def test_a_moved_line_moves_its_task(self):
        note_id = self.upload()
        self.call("PUT", f"/notes/{note_id}/lines/0", {"speaker": "Speaker 2"})
        self.name(note_id)
        self.assertEqual(self.proposal("Send the revised", tab="applied")["owner"]["person_id"], "daniel")

    def test_a_private_1_to_1_hides_its_words_from_the_person_it_lands_on(self):
        self.name(self.upload(type="one_to_one", second_person="daniel"))
        self.assertEqual(self.lists("lukas").get("waiting"), None)  # guests have no inbox here
        seen = self.lists("priya")["applied"]
        self.assertEqual([(i["quote"], i["note"], i["private"]) for i in seen], [(None, None, "From a private 1:1")])
        self.assertEqual(self.call("GET", f"/proposals/{seen[0]['id']}", who="priya")[1]["lines"], [])

    def test_ai_off_in_the_project_makes_no_proposals(self):
        self.lists()  # opens the database
        self.sql("INSERT INTO project_rules (workspace_id, project_id, ai) VALUES ('w1', 'p1', 'off')")
        self.name(self.upload())
        self.assertEqual(self.sql("SELECT COUNT(*) FROM proposals"), [(0,)])

    def test_spoken_dates_count_from_the_day_on_the_uploaders_clock(self):
        self.name(self.upload(met_on="2030-03-04"))
        self.assertEqual(self.proposal("Fix the login bug", tab="applied")["due"], "2030-03-05")

    def test_an_older_recording_gets_its_proposals_and_none_apply_alone(self):
        note_id = self.upload()
        self.sql("DELETE FROM proposals")
        self.sql("UPDATE notes SET drafted = 0, names_confirmed = 1")
        db = connect(self.httpd.db_path)
        try:
            inbox.backfill(db, self.httpd.extractor)
        finally:
            db.close()
        self.assertEqual(len(self.lists()["waiting"]), 4)
        self.assertEqual(self.orbit["tasks"], {})

    def test_the_note_shows_its_drafts_and_summary(self):
        note = self.call("GET", f"/notes/{self.upload()}")[1]
        self.assertEqual([item["state"] for item in note["items"]], ["draft"] * 4)
        self.assertTrue(note["summary"])

    def test_the_audio_is_read_in_ranges_by_readers_only(self):
        note_id = self.upload(type="one_to_one", second_person="daniel")

        def get(who, **headers):
            url = f"{self.url}/ai/workspaces/w1/notes/{note_id}/audio"
            request = urllib.request.Request(url, headers={"Cookie": f"session={who}", **headers})
            try:
                with urllib.request.urlopen(request) as response:
                    return response.status, response.read(), response.headers["Content-Type"]
            except urllib.error.HTTPError as error:
                with error:
                    return error.code, b"", ""

        self.assertEqual(get("maya")[:2], (200, b"abc"))
        self.assertTrue(get("maya")[2].startswith("audio/"))
        self.assertEqual(get("daniel", Range="bytes=1-")[:2], (206, b"bc"))
        self.assertEqual(get("priya")[0], 404)
        self.assertEqual(get("lukas")[0], 404)

    def test_a_comment_stays_on_its_proposal(self):
        self.name(self.upload())
        path = f"/proposals/{self.proposal('Update the privacy page')['id']}"
        self.assertEqual(self.call("POST", path + "/comments", {"body": " "})[0], 400)
        status, made = self.call("POST", path + "/comments", {"body": "Check the date"})
        self.assertEqual((status, made["body"], made["author"]), (200, "Check the date", "Maya"))
        self.assertEqual([c["body"] for c in self.call("GET", path)[1]["comments"]], ["Check the date"])

    def test_a_crash_answers_with_a_message(self):
        real, notes.listing = notes.listing, lambda *args: 1 / 0
        self.addCleanup(setattr, notes, "listing", real)
        status, body = self.call("GET", "/notes")
        self.assertEqual((status, bool(body["error"])), (500, True))

    def test_1_busy_answer_from_the_base_app_is_asked_again(self):
        self.orbit["busy"] = 1
        self.assertEqual(self.call("GET", "/me")[0], 200)

    def test_a_base_app_that_stays_busy_is_waited_for(self):
        # 2 reads run side by side, so 1 of them may get every busy answer: 4 is the most it outlasts
        self.orbit["busy"] = 4
        with mock.patch("circleai.api.time.sleep"):
            self.assertEqual(self.call("GET", "/me")[0], 200)

    def test_a_read_the_base_app_could_not_check_is_asked_again(self):
        self.orbit.update(busy=2, busy_code=503)
        with mock.patch("circleai.api.time.sleep"):
            self.assertEqual(self.call("GET", "/me")[0], 200)

    def test_a_write_that_hit_a_locked_database_is_sent_again_once(self):
        self.orbit["milestones"]["m1"] = {"id": "m1", "name": "Launch", "target_at": "2026-12-01T12:00:00.000Z", "version": 1}
        for busy, outcome in ((1, 200), (2, 502)):  # a second lock is shown, not sent a third time
            self.orbit.update(busy=busy, busy_code=500, busy_body={"error": "database is locked"}, writes_only=True)
            with mock.patch("circleai.api.time.sleep"):
                self.assertEqual(self.call("PUT", "/projects/p1/milestones/m1/date", {"date": "2027-01-05"})[0], outcome)

    def test_a_failed_or_dropped_read_of_the_base_app_is_asked_again(self):
        self.orbit.update(busy=1, busy_code=500)
        real, dropped = urllib.request.urlopen, []

        def drop_once(request, *args, **kwargs):
            if "/api/v1" in getattr(request, "full_url", "") and not dropped:
                dropped.append(1)
                raise ConnectionResetError("reset")
            return real(request, *args, **kwargs)

        with mock.patch("circleai.api.time.sleep"), mock.patch("circleai.api.urllib.request.urlopen", drop_once):
            self.assertEqual(self.call("GET", "/me")[0], 200)

    def test_a_rate_limit_of_the_base_app_is_passed_on(self):
        limit = urllib.error.HTTPError("u", 429, "Too Many Requests", {"Retry-After": "7"}, None)
        real = urllib.request.urlopen

        def limited(request, *args, **kwargs):
            if "/api/v1" in getattr(request, "full_url", ""):
                raise limit
            return real(request, *args, **kwargs)

        with mock.patch("circleai.api.urllib.request.urlopen", limited):
            try:
                real(urllib.request.Request(self.url + "/ai/workspaces/w1/me", headers={"Cookie": "session=maya"}))
                self.fail("answered")
            except urllib.error.HTTPError as error:
                self.assertEqual((error.code, error.headers["Retry-After"]), (429, "7"))
                error.close()

    def test_many_visitors_at_once_are_not_turned_away(self):
        made = server("http://127.0.0.1:1", 0)
        self.addCleanup(made.server_close)
        self.assertGreaterEqual(made.request_queue_size, 128)

    def test_the_database_stays_open_between_requests(self):
        # closing the last connection checkpoints the whole database, which blocks writers on a slow card
        folder = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, folder, True)
        path = Path(folder) / "ai.sqlite"
        self.url = run(self, server(self.url_of_orbit, 0, db_path=str(path), inline=True))
        self.call("GET", "/notes")
        time.sleep(0.5)  # the request connection closes after the answer is sent
        self.assertTrue(path.with_name("ai.sqlite-wal").exists())

    def test_confirming_names_reads_the_statuses_once(self):
        note_id = self.upload()
        self.orbit["calls"] = []
        self.name(note_id)
        self.assertEqual(self.orbit["calls"].count("/api/v1/workspaces/w1/projects/p1/statuses"), 1)

    def test_accepting_copies_the_proposal_comments_to_the_task(self):
        self.name(self.upload())
        path = f"/proposals/{self.proposal('Update the privacy page')['id']}"
        self.call("POST", path + "/comments", {"body": "Check the date"})
        self.assertEqual(self.call("POST", path + "/accept", {})[0], 200)
        [(task_id, body)] = self.orbit["comments"]
        self.assertEqual((task_id.startswith("t"), body), (True, "Maya wrote on the proposal: Check the date"))

    def test_the_work_list_is_told_which_tasks_ai_added(self):
        self.name(self.upload())
        task_id = self.proposal("Fix the login bug", tab="applied")["task_id"]
        self.assertIn(task_id, self.call("GET", "/projects/p1/features")[1]["ai"])

    def test_a_task_proof_names_the_version_that_undo_needs(self):
        self.name(self.upload())
        item = self.proposal("Fix the login bug", tab="applied")
        self.assertEqual(self.call("GET", f"/tasks/{item['task_id']}/proof")[1]["proposal"]["version"], 1)


if __name__ == "__main__":
    unittest.main()
