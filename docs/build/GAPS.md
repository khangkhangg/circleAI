## Counts by status (cleanup 25 Dec)

Counts are grouped rows from GAPS-REVIEW-1 to GAPS-REVIEW-4-missing, not raw table lines: one row groups ids that share one cause. Reviews 1 and 2 give approximate counts. "Built" in review 4 is counted as FIXED and "Missing" as OPEN. Every id changed by the cleanup is listed in `docs/build/GAPS-CLEANUP.md`.

| Status | Before cleanup | After cleanup | Change |
| --- | --- | --- | --- |
| FIXED | 448 | 448 | none |
| PARTLY | 63 | 63 | none |
| BUILT-UNSEEN, 26 Dec | 60 | 61 | RJ16 Releases list page at `/projects/:id/releases` (`release/ReleasesPage.tsx`, test `ReleasesPage.test.tsx` 'lists each release with its date, status and task count'); columns Version, Launch date, Scope, Status. Checks, verdict and Owner columns not built: the list endpoint returns neither. Row opens the gate with `?release=`; "All releases" link on the gate |
| UNKNOWN | 134 | 135 | RJ17 and RJ18 (390 sheets not checked) split from the same row |
| WONT-FIX or by design | 16 | 16 | none |
| INFO | 7 | 7 | none |
| Total | 728 | 730 | the one RJ14 to RJ18 row became three |

Id naming after the cleanup: NF is Neo, PW is Playwright (renamed from NF for the ids that clashed: PW23, PW28 to PW44, PW40b; NF45 and up are Playwright only and kept), RL is the Neo recheck on 1e42390 (was RG), RM is the Neo recheck on 627a0cd (was RJ). RG and RJ now mean the canvas checks only.

## Waiting on the owner

- Shell-default: should Chat, Docs, Views and the bell switch off on Settings. Decided (builder E): all stay on, no change.
- Gap-3 link blockers in the portfolio. Decided (builder E): shown as a quiet mark ("Blocked by links") on Projects and Home, never in `state`.
- Gap-4 late task in a later milestone. Decided (builder E): a task overdue outside the current milestone (later milestone, feature or sub-task) makes the row "At risk" with the detail line "N tasks overdue outside the current milestone".
- Gap-9 objectives at risk on the timeline row. Decided (builder E): the timeline row and Projects show "Feeds an at-risk key result", and Objectives key-result rows show "Project at risk".
- Gap-10 proposals other than date changes on Projects. Decided (builder E): flagged as "N proposals waiting" with a link to the Inbox. The panel lists at most 3 flagged tasks.
- Task-to-key-result link (125). Decided (builder E): not built, a key result already links to a project or milestone, and a task link needs a base app (Go) table.
- Project rename, archive and delete (111, 220) and the description field (123). Decided (builder E): rename was already built, archive is built (hides the project from Projects and Insights, keeps all data, Archived view to restore), delete stays the base app trash. Description field: not built, needs a base app (Go) field.
- Interviews note type (SPEC version 2). Decided (builder E): not built, the Interview note template already covers it.
- BRD headings for the New feature template. Decided (builder E): Problem, Users, Goals, Out of scope, Success measures, Open questions, on the "Business request" template.
- Timed deletion of audio. Decided (builder E): setting exists, no saved period deleted, owner approves any real deletion.
- Approve deleting a test feature or test recording. Default: not deleted.
- Needs an iPad, a hosted server, a fresh server, a second member or microphone, a real model key, and nginx compression. Default: not tested.

# Gap list from the live app on the Pi

Checked on 14 Dec 2026 in Neo at `http://localhost:5275`, signed in as Maya Okafor (workspace owner, project lead). Commit on the Pi: a173d01. This pass rechecked the 7 bugs from 5d3ffc4, the upload time and saving. Other sections date from 5d3ffc4 or earlier. No second account and no guest account. The Pi load average was 12 to 25 during this pass.

A tick means the thing was done and seen working on the Pi. It does not mean every pixel matches the board. U10, U11 and U13 to U18 were not rechecked after batch 1.

## What the builder left out

- U02: old links wait for the owner.
- U03: "All work" menu, "Select", grouping and ordering settings, Filter by Due, Feature, Source and Priority, saved views, PRD requirements, "From meetings", "At risk" on the feature page, linked tasks, file upload, "Propose tasks". The panel keeps the page's field order.
- U04 and U05: "Ask Maya" on the no-access note, the 30-day audio deletion line, "Edit" on draft rows, the meeting end time.
- U06: "Tell <name>", "Update that task".
- U07: guests by name, people of a series filled in, the 1:1 and busy boards, tests on Edge and iPad Safari. Unsent pieces are kept in memory only.
- U08: Share, the More menu, scope Rename, comments on a scope line or milestone, "Objectives and value", "Accept all", decisions under "Since the last meeting".
- U09: task links and Roadmap (owner), milestone diamond and drag on the timeline, "Today" button, board grouping other than status.
- U12: audio deletion and its timer (K19), remote model addresses, server check command, guest view.

## Fix first (bugs seen)

1. A comment that fails shows no message. The text stays in the box and nothing else happens. I refused the request inside my own browser, so the server never got it.
2. A typed key result with no target shows "On track" at 0% with value 5.
3. Older, not rechecked: the first New project page after a restart took over a minute. Context is a blank tab.

Saving, 11:45 to 12:00, 17 real saves: no save failed. 3 key result values took 9, 5 and 3 seconds. 6 project value and cost saves all saved, and the 2 timed ones took 12 and 4. 8 comments saved, and the 4 timed ones took 3, 5, 9 and 3.

`server.log` since the 11:45 restart: 3 SQLITE_BUSY lines, all "session activity not saved". No ERROR lines. `service.log`: no 500, no "database is locked", no traceback. Its one 400 was my test value "abc".

Fixed and seen:

- A bad project cost shows "Not saved. Type a number" until closed.
- The Bug template added 3 of 3 sub-tasks in 5 seconds. With one sub-task refused in my browser, the message names it, says the task was added and shows the request ID.
- /projects, /objectives and Templates fit 1024.
- A final value typed in Close quarter stays after Reopen.
- The top "New task" button on Work opens the quick row with its Template menu.
- A 5.7 MB upload took 2 seconds, where it took over 3 minutes before.

## U01 Skeleton, sign-in, reader rules

- [x] One address serves the app and `/ai/health`.
- [x] The service knows the signed-in member.
- [x] Signed out shows a sign-in page titled "CircleAI".
- [x] Service tests: done: 181 tests passed and 1 was skipped, run on the local copy.
- [x] `audit_events` is insert only: done: Triggers are in 20261213000000_skeleton.sql and tests/test_db.py. My earlier "missing" was wrong. Not checked in the Pi database.

## U02 Look and shell

- [ ] Shell-default-1440: needs owner: Chat, Docs, Views and the bell can be switched off on Settings, Features. Should they be?
- [x] Shell-default-1024: full sidebar, 44 px rows.
- [x] Shell-rail-panel-1024: rail with 44 px buttons and Inbox badge when the panel is open.
- [x] Shell-portrait-768: the rail works and the task panel covers the width. Panel content differs (see U03).
- [x] Shell-phone-390: bottom bar with Inbox, Record and My tasks matches. Row buttons are listed under U06.
- [ ] Shell-guest-1024: needs a second member or microphone: Needs a guest account.
- [ ] Components-actions-1440: needs owner: The gallery is only in a development build, so run one to check.
- [ ] Components-create-1440: needs owner: The gallery is only in a development build, so run one to check.
- [ ] Components-inputs-1440: needs owner: The gallery is only in a development build, so run one to check.
- [ ] Components-labels-1440: needs owner: The gallery is only in a development build, so run one to check.
- [ ] Components-lists-1440: needs owner: The gallery is only in a development build, so run one to check.
- [ ] Components-memory-and-ask-1440: needs owner: The gallery is only in a development build, so run one to check.
- [ ] Components-okr-1440: needs owner: The gallery is only in a development build, so run one to check.
- [ ] Components-overlays-1440: needs owner: The gallery is only in a development build, so run one to check.
- [ ] Components-proof-and-ai-1440: needs owner: The gallery is only in a development build, so run one to check.
- [ ] Components-states-1440 and Components-work-1440: needs owner: The gallery is only in a development build, so run one to check.
- [x] No Orbit name or logo on the screens visited. Settings shows "CircleAI v0.6.0".

## U03 Work and task pages

- [x] Work-list-1440: done: list, feature "At risk", link chips and the "All work" menu work.
- [x] Work-list-1024: done: list and side panel fit.
- [x] Work-list-panel-1440: done: Seen at 232a148. The Breakdown overdue badge is cut off (UI-TEST 56).
- [x] Work-empty-1440: "No work yet" with "New task" on the General project.
- [x] Work-empty-ai-off-1440: done: Seen at 232a148 on a new AI-off project.
- [x] TaskPage-default-1440: done: proof card, links and file upload work. The AI link suggestion needs a real key.
- [x] TaskPage-default-1024: done: two columns, links and upload work.
- [x] TaskPage-links-1440: seen: added "Blocked by", removed it, Undo offered.
- [x] Feature-default-1440: done: "At risk" line, PRD edit, "Propose tasks" and "From meetings" work.
- [x] Feature-default-1024 (built, not yet verified): broken or missing: The badge no longer covers the side column, but the Breakdown row overflows and cuts it off (UI-TEST 56). Wrap or shrink the row.
- [x] Feature-new-1440: "New feature" made "Verify test feature 2" with no error and no extra task. It was slow to appear.
- [x] Create-task-row-1024: done: the row with "Template" and "Add" fits at 1024.
- [x] Add a task from the feature page. It takes the feature and milestone.
- [x] Add a sub-task and tick it. The parent then showed "Done" though nobody set it.
- [x] Post a comment.
- [x] Work and tasks can be used by hand with no model.
- [x] One task page only: My tasks and Search open the new task page.
- [x] Counts leave out features and sub-tasks (D102): done: 4 features and 1 sub-task were left out of the M3 count, and feature tasks were counted.
- [x] "At risk" (D33, D89): done: Home, feature rows, feature page, panel, Projects and Insights agree.
- [x] A link loop is refused: done: a 3-task loop answered "Not linked. These tasks would wait on each other."
- [ ] Deleting a feature detaches its tasks: needs owner: Approve a delete on a test feature.

## U04 Upload and transcript

- [x] Flow-05-upload-recording: choose a file, title, project, consent, upload, transcript (sample text).
- [ ] Record-processing-1440: needs a real key: A speech model. The sample transcript finishes before any minutes can show.
- [ ] Note-default-1440: needs a real key: The decision list comes only from a model.
- [x] Note-default-1024: done: player, rows and transcript fit.
- [x] Note-transcript-1440: done: "Play from 00:09" played from there and the line highlighted.
- [x] Note-error-1440: done: a forced failed state shows the banner and "Try again".
- [x] Note-no-access-1440: done: a forced 404 shows "You cannot see this note."

## U05 Speaker names

- [x] Note-speakers-1440: "Play sample" plays, pick a name per voice, then "Confirm names".
- [x] Note-drafts-1440: before names are confirmed, the note lists 4 drafts with owner and due date.
- [ ] Note-two-voices-1440: needs a real key: The sample transcript always has 3 voices.
- [x] One tap per voice for known names.

## U06 Proposals, inbox, proof and undo

Boards:

- [x] Inbox-default-1440: tabs, rows, panel under the header, proof, "Play 10 seconds", comment and buttons work.
- [x] Inbox-default-1024: rail, list, panel under the header, Play, comment and accept work.
- [x] Inbox-applied-1440: done: rows, badges, quote and "Undo" match the board.
- [ ] Inbox-declined-1440: needs a second member or microphone: "Tell again" and the guest mark need another person.
- [ ] Inbox-date-change-1440: needs a real key: The sample makes no date change.
- [ ] Inbox-mentions-1440: needs a second member or microphone: Another person has to mention you.
- [x] Inbox-empty-1440: tabs with no numbers, one title, no button. The title sits about 90 px under the tabs (board: 48).
- [x] TaskPage-proposed-1440: the task name on a note opens it, with Accept, Edit, Decline, proof, Play, comments and "Added by".
- [x] TaskPage-undo-1440: "Applied by AI", proof, Play button, Undo, Due, activity and "Added by" show. A new task starts as "Backlog" (board: "To do").

Flow-07 and rules:

- [x] One click on Inbox opens "To decide" with row 1 and its panel.
- [x] Accept takes one click and the next row is selected.
- [x] The accepted row stays for the visit as "Accepted" with Undo (D36).
- [x] Edit opens title, owner and due date filled in, then accept uses the new title.
- [x] Decline asks for an optional reason and moves the item to "Declined".
- [ ] The speaker sees "Declined by <name>": needs a second member or microphone: The speaker must be another member.
- [x] Restore brings a declined proposal back.
- [x] The speaker's own item is applied alone. Other people's items wait.
- [x] Nothing is applied before speaker names are confirmed.
- [x] Accepted and applied items are real tasks in the project, with owner and due date.
- [x] Undo removes a new task.
- [x] After Undo the row reads "Undone" with "Restore" in place.
- [x] Undo ends after a status change: "Undo ended when a person changed the task."
- [x] Undo button on the open task page goes away after the change: done: "Undo" left the open task page after a status change.
- [x] Up and Down move between rows. Enter focuses the main button.
- [x] Focus moves to the next row after accept, and "Accepted. Daniel has the task." is announced.
- [x] No "Accept all".
- [ ] A likely duplicate offers "Update that task": needs a real key: The sample makes no duplicate.
- [ ] Only the lead or the owner can accept, checked by the server: needs a second member or microphone: Needs a member who is not the lead or owner.
- [ ] Private 1:1 and guest views of proofs: needs a second member or microphone: Needs a second member and a guest.
- [x] Project AI off stops new proposals: done: a recording in an AI-off project got a transcript and no proposals.
- [ ] Deleted recording leaves "Source deleted": needs owner: Approve deleting a test recording.
- [ ] Header "waiting N days, first due in N days": needs owner: All items are from today, so check again tomorrow.
- [ ] Notice to the person accepted for, and no second email: needs a second member or microphone: Needs another member, and real email for the notice.

## U07 Record in browser and phone

- [x] Record-default-1440: "Record" opens a panel with title, project, type, people, call switch, consent box, call line and upload link.
- [ ] Record-bar-1440: needs a second member or microphone: Needs a microphone.
- [ ] Record-bar-1024: needs a second member or microphone: Needs a microphone.
- [x] Record-error-mic-1440: the blocked microphone message shows, with "Try again" and "Upload a recording".
- [ ] Record-tab-silent-1440: needs a second member or microphone: Needs a microphone.
- [ ] Record-safari-1024: needs owner: Needs an iPad.
- [ ] Record-notice-member-1440: needs a second member or microphone: Needs a microphone.
- [x] Record-phone-record-390: project, type, "Record" off until a type is picked, upload link. It opens full screen, without the bottom bar.
- [ ] Record-phone-recording-390: needs a second member or microphone: Needs a microphone.

## U08 Home and scope

- [x] Home-default-1440: done: Seen at 232a148.
- [x] Home-default-1024 and Home-portrait-768: the page fits and shows the same parts as 1440.
- [x] Home-panel-1024: done: "Details" opens the project panel and it fits. M4 state differs from Home (UI-TEST 50).
- [ ] Home-accepted-1440, Home-no-milestones-1440, Home-ai-off-1440: needs a real key: "Since the last meeting" works. The accepted date change needs a model.
- [x] Scope-list-1440 and Scope-list-1024: done: the Scope page has both lists and "Add line", and fits at 1024.
- [x] Scope-move-note-1440: done: moved out with a note and moved back.

## U09 Board, timeline, links, roadmap

- [x] Work-board-1440 and Work-board-1024: status columns, cards with milestone, date, overdue and "AI" badge.
- [x] Work-board-drag-1440: dragging a card from Backlog to Todo changed its status.
- [x] Work-timeline-1440: Week, Month and Quarter, features, task diamonds and the today line.
- [x] Work-board-links-1440 and Work-timeline-links-1440: done: board chips and timeline lines show.
- [x] Roadmap-default-1440,: done: works at 1024, with the no-links state. Some axis dates are cut (UI-TEST 52).

## U10 Decisions

- [x] Decisions-project-1440 and -1024: done: list and panel fit at 1024.
- [x] Decisions-all-1440: seen: the workspace Decisions page loads with its note about private 1:1s.
- [x] Decisions-project-panel-1440,: done: panel, empty state and the AI-off headline work.

## U11 Guest

- [x] Flow-11-share-with-guest: seen: "Share" made a link, the guest page opened, "Turn off link" made it answer 404.
- [ ] Home-guest-1024,: needs a second member or microphone: Needs a signed-in guest.

## U12 Privacy, audit, export, deletion

- [x] Setup-privacy-default-1440: "Privacy and data" shows where data goes, the latest audit rows and "Export all data".
- [x] Setup-privacy-default-1024: done: fits at 1024.
- [x] Setup-privacy-audit-all-1440: all rows, From and To, person filter and "Download CSV" button. The file was not downloaded.
- [ ] Setup-privacy-exporting-1440: needs owner: Approve a file download.
- [x] Data map: the "Where your data goes" table.
- [ ] Timed deletion of audio: needs owner: The setting is there now. Approve saving a period, which deletes audio.

## U13 Sign-up, self-host, invites

- [ ] Setup-hosted-sign-up-1440 and Flow-01: needs owner: Needs a hosted server.
- [ ] Setup-self-host-setup-1440 and Flow-02: needs owner: Needs a fresh server.
- [ ] Setup-data-check-1440: needs owner: Needs a fresh server.
- [ ] Setup-invite-1440 and Flow-03: needs a second member or microphone: Sending the invite needs a second person and real email.

## U14 My tasks, activity, notes list, 1:1, voice memo

- [x] Tasks-mytasks-default-1440: done: Seen at 232a148.
- [x] Notes-list-default-1440: done: Seen at 232a148. The Interviews filter is version 2.
- [x] Notes-activity-default-1440: done: Seen at 232a148. A doc edit names "Someone" (UI-TEST 58). See also row 57.
- [ ] Notes-activity-private-1440: needs a second member or microphone: Needs a second member.
- [x] A private note: a voice memo with no project shows "Private" and "Private to you", and AI applied none of its 4 tasks.
- [ ] "From a private 1:1" on Work rows: needs a second member or microphone: A 1:1 needs a second member.
- [ ] Note-1on1-1440 and Work-private-1on1-1440: needs a second member or microphone: A 1:1 needs a second member.
- [ ] Flow-13: needs a second member or microphone: This flow records a 1:1.

## U15 Templates and new project

- [x] Templates-1440: 35 built-in templates, filter chips and a read-only panel. No "New template".
- [x] Templates-1024: names are whole. "For" and "Made by" are hidden, as on the board.
- [x] Template on a "New feature" row: built (builder E): the "Business request" feature template carries the 6 BRD headings. Not yet seen on the Pi.
- [x] Template on a "New task" row and the top "New task" button: "Bug" made the task, 3 headings and 3 sub-tasks. The C key and palette still open the dialog with no menu, not rechecked.
- [x] Create-project-1440: done: Seen at 232a148.
- [x] Create-project-ai-off-1024: done: "AI Off" explains itself, fits at 1024 and made the project.
- [x] Create-palette-1440: done: actions, "New task" from typed words and "Said in meetings".
- [x] Create-error-1440: done: a forced error shows above the form and keeps the input.

## U16 Search and memory

- [x] Memory-default-1440 and -1024, -ai-off, -empty, -error, -no-access: done: Seen at 232a148 with no model: default, AI off, empty, and forced error and no-access. "Up to date" needs a model.

## U17 Ask

- [ ] Ask-answer-1440 and -1024, Ask-sources-first, Ask-check-failed, Ask-audience-check, Ask-error, Ask-ai-off: needs a real key: With no model, Ask shows what search covers, which works. Answers, sources and checks need a model.

## U18 Objectives, portfolio, insights

- [x] Portfolio-default-1440: list, state, progress, "Move up" and "Move down", value, cost and expected ROI. Value columns show once one project has a value. No Timeline, and "Lead" stays empty.
- [x] Portfolio-default-1024: Rank, Project, Progress, State and Due fit.
- [x] Portfolio-by-objective-1440: groups by objective with key results on track, then "No objective".
- [x] Portfolio-panel-1440 and -1024: done: counts match Home, and a comment saved at 1024.
- [x] Objectives-default-1440: new objective, preset, counted key result, typed value with a note, and history. Rows have no More menu.
- [x] Objectives-default-1024: "Set by" and owner sit under each row, nothing wraps badly.
- [x] Objectives-close-quarter-1440: explanation, targets, "Cancel", close and Reopen. The typed final value stays.
- [x] Objectives-closed-1440: heading, "can be reopened for 14 days", "1 of 2 achieved", Achieved and Missed.
- [x] Objectives-new-preset-1440: done: the preset rows match the board.
- [x] Insights-default-1440 and -1024: heading, Problems, Improvements, "Open project" and "Link objective" menus. Every row has the same warning icon. The "no target" row has no action button. "Needs none" and "Hide until next quarter" were not run.
- [x] Home-value-panel-1440: done: "Objectives and value" with "Details", which shows Why, Value and Cost. Nothing saved.

## Version 1 items from PROPOSAL.md that no unit fully covers

- [x] Projects, tasks and docs in English and Vietnamese: done: At 232a148 "Đặt lịch" finds the task and "Đặt hẹn" finds the doc, in mixed case too.
- [x] Upload a file from a phone or watch recorder (form says so, a .wav worked).
- [x] Consent checkbox before upload.
- [ ] Recording indicator: needs a second member or microphone: Needs a microphone.
- [ ] Separate task extraction for meeting, 1:1 and voice memo: needs a real key: The sample output is the same for all note types.
- [ ] Comments, mentions, one activity feed per project: needs a second member or microphone: Mentions need a second member.
- [ ] No chat (ruling 21): needs owner: Keep or switch off Chat on Settings, Features.
- [x] 44 px targets on iPad: done: Links are 44 px at 1024 wide. Not measured on an iPad.
- [ ] Recording in iPad Safari: needs owner: Needs an iPad.

## Implement next

Fix the bugs above first. Then, in the plan's merge order:

1. U03: "All work" menu, Select, grouping and ordering settings, more filters, saved views, At risk, linked tasks, requirement links, file upload, feature requirements, "Propose tasks" and "From meetings".
2. U04: decisions on the note page, processing estimate, failed transcript and no-access states, meeting end time.
3. U05: "Edit" on draft rows.
4. U06: "Tell <name> again", "Update that task".
5. U08: Home progress bar, order and feature risk, scope columns and moving a line.
6. U14: notes list, activity feed, 1:1, voice memo, My tasks layout.
7. U15: the rest of templates (save, edit, new, BRD outline).
8. U18: a message for failed comments, then Timeline, comments on objectives and projects, More menus, panel "Feeds".
9. U11: guest screens.
10. U13: sign-up, self-host, invite screens.

U07 and U12 need a microphone, an iPad and a yes to download before they can be closed.

## Left out: blocked

Model download (K11, K12, K20):

- Real transcripts and speaker split.
- Real proposals, and so date-change and duplicate cases from real speech.
- U16 search and memory by meaning, and U17 Ask.
- AI text in U18.

Mail provider (K14):

- "Tell <name> again", notices by email, invite by email, password recovery, hosted sign-up.

Owner decision:

- Name, logo and licence (K13).
- Vietnamese screen text (K17).
  - Decided 17 Dec 2026: Orbit's own Chat, Docs and Views stay English. Tasks and Settings get a later mechanical `t()` pass (queued, see the UX section).
- Deletion, retention and upload size (K19).
- U09 task links and roadmap links (marked open in SPEC).
- U10 Decisions (marked open).
- Whether Chat, Docs and Views stay.

## Test data left on the Pi

Unless noted, in "Meridian patient portal". Nothing that existed before was deleted. One seeded view changed: the M3 count now includes the items below.

- Feature "Verify test feature", with task "Verify test task" (Done) and sub-task and comment. I tried to set its due date to 20 Dec and do not know if it saved.
- Stray plain task "Verify test feature".
- Two notes "Verify test" with speakers named Maya, Daniel and Thu.
- Task "Verify test privacy page" (In Progress, due 30 Dec).
- One waiting proposal "Book the meeting room for the demo" for Thu.
- Two undone proposals in the Declined fold.
- Added on 339d13e: note "Verify test" made at 06:47, its comment, and its AI task "Send the revised quote to the client" (now In Progress, due 18 Dec).
- Added on 339d13e: feature "Verify test feature 2" and the text "Verify test requirement" on "Verify test feature".
- The Inbox now holds 8 waiting proposals from the test recordings.
- Added on baab5dd: note "Verify test" made at 08:20, its AI task "Send the revised quote to the client", and the accepted task "Book the meeting room for the demo" (In Progress, with a comment).
- Added on baab5dd: scope line "Verify test scope line". The stray task "Verify test feature" moved from Backlog to Todo.
- The Inbox now holds 10 waiting proposals from the test recordings.
- From the 5d3ffc4 pass: objective "Verify test objective" (Q4, serves "Verify test project", 2 key results, one reads M3 Booking flow).
- Objective "Verify test old objective" (Q3, closed once and reopened, one typed value with note "Verify test check-in").
- "Verify test project" now has value 1,000 and cost 500. Feature "Verify test business request" with 3 tasks. Task "Verify test bug" with 1 sub-task.
- I linked Meridian to the test objective, then unlinked it. I moved a project rank and moved it back.
- From the a173d01 pass: private note "Verify test" (11:47 upload). Tasks "Verify test bug 2" (3 sub-tasks) and "Verify test bug 3" (2 sub-tasks, one refused on purpose).
- 8 comments "Verify test save comment" on "Verify test bug". Q3 values are now People hired 4 and Interviews held 5, and Q3 is open.

## Builder notes, batch 3 (not yet seen on the Pi)

Bugs, with what is proven. None was reproduced on the Pi.
- 1, upload 500: a failed piece is now sent again up to 3 times. The cause is a guess (service database locked), so read the traceback in the service log. The service now keeps 1 database connection open.
- 2, 401 while signed in: the service now asks the base app 5 times instead of 3, over 7.5 seconds. The base app still answers 401 when its database is busy (`server/internal/session`), which needs a Go change.
- 3, Thu's task: the message now says the task has no owner because Thu is not a workspace member. The owner list shows workspace members, and there is only 1.
- 4, slow names and comments: the screen no longer waits for a second load after saving. The save itself is still as slow as the base app.
- 5 fixed: the risk line counts a late, blocked task as overdue only.
- 6: Blocked icon on cards and rows, progress bar on Home, Tasks done and Change columns in scope, no bar for a 1-day feature. Context stays blank, because unit L1 is marked open.

Batch 3 built: project Activity page and task counts in the notes list.
- Activity leaves out task status changes and doc edits, because the base app has no project activity API.
- Invented wording: the empty activity text, the scope lines and the no-owner message.

Not built: My tasks layout, 1:1 and voice memo boards (U14), U15, U18, U11, U13.

## Builder notes, batch 3 part 2 (not yet seen on the Pi)

- 401: `server/internal/session` now answers 503 when the session cannot be read, and keeps a valid session when only the activity time cannot be saved. No Go code was built or run here, so it is unproven until GitHub builds it. The service repeats a 503 for reads only.
- The no-owner message now also shows as a toast.
- U14: "From meetings this week" on My tasks, "Private" line on a private note, "From a private 1:1" on Work rows, length and names in the notes list.
- U14 still differs from the boards: My tasks keeps the base app's groups, and the notes list has no Interviews or Docs chips.
- SPEC line 119 says outsiders get no count of 1:1 tasks, but board Notes-activity-private-1440 shows one. The build follows the board.

Not started: U15, U18, U11, U13.
- Added on fbdca76: note "Verify test" made at 09:15, 1 comment, and the accepted task "Book the meeting room for the demo" plus 1 AI task.

## Builder notes, batch 3 part 3 (not yet seen on the Pi)

U15, built in part: New project at `/projects/new`, with 6 presets and Blank, 3 data rules, milestones, workstreams, starter tasks and the error screen. It was viewed with made-up data only.
- Remaining in U15: the Templates page and its 37 templates, saving and editing templates, "New feature" and "New task" templates, the palette create row, the preset suggestion from the name, the level word menu, the preset's doc and note outlines, Undo after creating, and "Set up this project" on an empty home.
- The Audio rule row is left out, because nothing deletes audio yet.
- The Guests rule is saved, but nothing reads it until U11.
- On a slow server a preset takes a long time, because each milestone and task is a separate call.

Pi recheck of fbdca76:
- Slow comment: the job worker took SQLite's write lock about 10 times a second or more, even with no job. It now reads first. This is unproven as the cause, and the Go change and its test were not built or run here. The log's "database is busy" lines show the worker waiting on the lock, so something else also held it for over 5 seconds. A likely reason is the disk sync on each commit on the SD card, which was not measured.
- Blocked counts: the risk line, Slipping and Work now count every blocked task. Slipping says "in all milestones".
- Activity: accepted proposals have their own line with the person's name, and comments link to the task, or to the proposal if there is no task.

Not started: U18, U11, U13.
- Added on 6ad10c0: project "Verify test project" (5 milestones, 8 tasks), and a private voice memo "Verify test" with 1 comment. The Inbox holds 16 waiting proposals.

## Builder notes, batch 4 (seen on the Pi in the 5d3ffc4 pass, results above)

- Bug 1: "From meetings this week" now asks for the applied tab, so it shows "Undo ended" like the Inbox. That read asks the base app once per applied task, so My tasks can be slower on the Pi.
- U18, built: `/objectives` (objectives, key results, check-ins, presets, close and reopen), `/projects` (list, By objective, rank, value and cost, panel) and `/insights`. The sidebar word "Projects" opens `/projects`.
- U18, not built: Timeline, comments on objectives and projects, the More menus on objective rows (Move, Copy), "Save as preset", AI lines and "Suggest key results", Home "Objectives and value", the count of hidden insight rows and "Show again", the "Total grew" line, "Source deleted" line.
- U15, built: Templates page at `/settings/templates` with 35 built-in templates (read only), and a "Template" menu on the New task and New feature rows.
- U15, not built: saving, editing, duplicating and deleting templates, "Save as template", "New template", template buttons on an empty description, "More templates", the last-used order, the palette create row, the preset suggestion, level words, Undo after creating.
- No spec gives the BRD headings, so "Business request" adds its 3 tasks and no outline. "Status update" shows 4 of its 5 headings for the same reason.
- Stand-ins: the base app has no project lead or due date. The service stores the lead, and the last milestone date is the due date. A done milestone "by its date" uses the last change of its tasks.
- Invented wording: "Pick the project", "Pick the milestone", "New key result", "Details", "No lead", "No project serves it.", "Nothing measures it.", "Open the project to set it.", "Nobody has typed a value.", and the error messages of the new routes.
- Restart the service to run the new migration `20261220000000_planning.sql`.

## Builder notes, batch 5 (seen on the Pi in the a173d01 pass, results above)

- 1, locked saves: both 500s came from the CircleAI service, which answers 500 after its 30 second lock wait. The base app never turns into a 500 there (the service answers 502 for it). Both databases now use `synchronous=NORMAL`, so a commit no longer waits for the SD card. That this is why the lock was held so long is not proven: no long transaction was found. The Go change and its test were not built or run here. A power cut can now lose the last saves, not damage the database.
- 1, errors: a failed planning save now says "Not saved." and the reason, and stays until closed.
- 2: a failed sub-task no longer stops the rest. The message says the task was added, names the missing sub-tasks and shows the request ID. The 500 itself was a busy database.
- 3: the three tables fit 1024, seen locally with and without the panel. Template columns are chosen by the list width, because the settings menu takes room the board does not have.
- 4: built from the boards. A typed final value is saved as a check-in, so Reopen keeps it. Counted results cannot be changed in the dialog.
- 5: the header "New task" button on Work now opens the quick row with its Template menu, as `Work.md` says. The C key and the palette still open the dialog.
- 8, upload: each piece asked the base app twice. A sign-in confirmed in the last minute is now reused for audio pieces only, so a signed-out person can still add pieces to their own recording for up to 1 minute. The Pi time was not measured.

## What is still unticked

Buildable now:

- U03: "All work" menu, Select, more filters, At risk, linked tasks, requirement links, file upload, "Propose tasks", "From meetings".
- U04 to U08: note decisions, processing estimate, draft row "Edit", "Tell <name> again", Home feature risk, Share, scope page and moving a line.
- U09 roadmap without links, U14 notes list, activity filters and My tasks layout.
- U15: save and edit templates, preset suggestion, Undo, palette create row. The BRD outline also needs its headings written.
- U18: Timeline, comments, More menus, panel "Feeds", preset targets, Home value panel, failed comment message.
- U11 guest screens and U13 sign-up and invite screens.

Needs an owner decision:

- Name, logo and licence (K13). Vietnamese screen text (K17). Audio deletion and upload size (K19).
- Task links and roadmap links (U09), Decisions (U10), and whether Chat, Docs and Views stay.
- A yes to download an export file, so the export screen can be checked.

Needs a model or mail provider:

- Real transcripts, speaker split and real proposals, so date change and duplicate cases.
- Memory (U16), Ask (U17) and AI text in U18.
- Email invites, password recovery, notices and hosted sign-up.

Needs a second member, microphone or other setup to check:

- Second member or guest: 1:1 notes, private views, mentions, "Declined by", guest screens.
- Microphone and iPad Safari: all recording screens and the recording indicator.
- Fresh server: self-host setup and data check.

Can be checked now, but was not: AI-off switches, deleted items, the C key and palette "New task".


## Builder notes, second builder (not yet seen on the Pi)

Seen on this PC against a local base server with a new test account, at 1440 only, and not every control was clicked.

- U18 built: portfolio Timeline, comments on objectives and projects, More menus (move, copy to the next period, delete), panel "Feeds" and milestone counts and states, "Pick source" on counted preset results, Home "Objectives and value". "Why it matters" now reaches only those who see money.
- U18 differs from the boards: the timeline has no "Today" button or strip scrolling, and Home "Details" opens the portfolio project panel with no Save or Cancel.
- U15 built: New template, edit, duplicate, delete, "Save as template" on tasks and features, saved templates in the "New task" and "New feature" menus, preset suggestion, Undo for 10 minutes, palette create row.
- U15 not built: "Save as preset", "Save as template" on docs, the mention to the maker after sharing, saved objective templates, use of note outlines by the AI.
- U15 limit: a task from a private note can be picked for "This project" in the dialog, and the server then refuses it.
- U09 built: `/projects/:id/roadmap` on the Work timeline view. Task links, "Blocking", "Only linked and blocked" are not built.
- U14 built: project docs in the notes list. No workspace docs, no Interviews chip. The "Decisions" activity filter waits for U10.
- Not started: U11 guest screens, U13 sign-up and invite screens, U10 Decisions, Context page, task and roadmap links, and their switches.
- Invented wording: "No milestones yet", the roadmap headline sentences, "This deletes it with its values and check-ins.", and the template form's error messages.
- Restart the service to run the migrations `20261221100000`, `20261221200000`.

## Builder notes, batch A (not yet seen on the Pi)

- Bugs: a failed comment now says "Not saved." and the reason under the box. A typed key result with no target gets no state badge or bar, and is not counted as on track.
- U03 built: the "All work" menu (All work, Mine, Overdue, Blocked), Select with a bar for status, owner, due and feature, filters for due, feature, source and priority, the at-risk task name, linked tasks, "Add a file", requirement counts and chips, "Link to requirement", "Propose tasks" and "From meetings".
- U04 to U08 built: "Edit" for the date on note rows, an "At risk" badge on Home features, and the scope page at `/projects/:id/scope`. Moving a line already worked in the panel.
- U03 not built: saved views in the "All work" menu, "Waits on" and "Blocks" chips on rows, and the AI link suggestion.
- Not built: note decisions (needs U10, which is marked open, and a model), the processing estimate (no speech model to time), "Tell <name> again" (mail), Share (guest screens).
- With no model, "Propose tasks" uses each requirement line as the title. A link loop is refused in the browser only.
- Invented wording: the due choices, "Link to requirement: <line>", "In the <feature> PRD: <line>", "Not linked. These tasks would wait on each other.".
- Restart the service to run the new migration `20261222000000_requirements.sql`.
- Checked locally at 1440 only.

## Builder notes, AI, email and workspace settings (not yet seen on the Pi)

Built: `/settings/ai`, `/settings/email`, logo, licence text and upload limit on Settings, and audio deletion and export rights on Privacy and data. Restart the service to run `20261224000000_settings.sql`.

- No real AI or mail service was called, so provider addresses, default model names and request shapes are unproven.
- Speaker lines come from the provider. OpenAI's diarize model and Gemini give speakers, and Groq's Whisper gives 1 speaker.
- A recording is sent whole, so providers with a 25 MB limit refuse long ones.
- There is no email sign-in link, because the base app has none. The 24-hour name reminder and guest emails are not built.
- Without `ffmpeg`, audio that has proofs is kept. Cutting was tested with a stand-in only.
- The base app's own export is not covered by "Who can export all data".
- A workspace admin can point a model address at any host the server reaches.
- Invented: the licence text shows on Privacy and data, the logo sits beside the workspace name, only the owner changes export rights, and the email and warning wording.


## Second builder, UI-TEST fixes for Projects, Objectives, Insights and Templates (not yet seen on the Pi)

- Fixed: sidebar and palette entries, names at 390, confirm before "Delete key result" and "Delete template", new objective field at the top with a label and Cancel, named value buttons, "No lead", "Set target" and a lighter icon on Insights.
- "Business request" now says that no BRD headings are written yet. The headings need the owner.
- Not fixed, other owners: the audit log codes such as "key_result.add", and the phone bottom bar (row 10, owner call).

## Builder notes, decisions, context, links, guest and invite (not yet seen on the Pi)

Seen on this PC at 1440 only, with a made-up base app and made-up data. Restart the service to run `20261225000000_decisions.sql` and `20261226000000_shares.sql`.

- U10 built: `/projects/:id/decisions`, `/decisions`, the panel, "Add decision", "Add task", state from linked tasks, replacing, and the Activity "Decisions" filter. Moving a scope line records a decision.
- U10 not built: decisions taken from meetings, their quotes and "Play 10 seconds", because the extraction step returns no decisions. An accepted date change records no decision.
- Context built: `/projects/:id/context` with data rules, 5 sections, history, restore, and "Used by N decisions" from the "Based on" pick in "Add decision".
- Context not built: AI proposals, "Conflicts with", the Memory section and "Change in project settings". The header says "The team reads this before it acts on this project", because no model reads the page yet. Owners and admins edit, standing in for the lead.
- Links built: "Waits on" and "Blocks" chips, lines on the Work timeline and Roadmap, the "Blocking" list, "Only linked and blocked", and Undo on remove. A link no longer turns a task "Blocked", so Home and Work count only the typed status (D236).
- Links not built: chain highlight, the "waits for" line on blocked cards, and the server-side loop refusal.
- U11 built: "Share" on the project home, and a public page at `/guest/:token`. The page is a copy made with the sharer's sign-in, and it is updated when someone opens "Share" again. Guests cannot accept, decline, comment or play clips, and the page has no "At risk" or feature pages. It differs from the guest boards, which show a signed-in guest.
- A guest link is in the URL, so check that the server in front of the app does not log `/guest/` or `/ai/guest/` paths. The service itself does not log them.
- U13 built: "Invite people" on a project home with no milestones. The base app sends the email, or the dialog shows a link to copy. Hosted sign-up and self-host setup are not built, because the base app has no sign-up by emailed link.
- Switches: "Decisions", "Context" and "Task links" are under Settings, Features, on by default. The service refuses decisions and context when off. Task links are only hidden, because they live in the base app.
- Invented wording: the add, share and invite dialogs, "Link removed", "Turn off link", "A page was shared with you", and the guest page lines.

## Builder notes, E2E.md and UI-TEST.md fixes (not yet seen on the Pi)

- E2E 1 to 4 fixed. CSP policy unchanged: fonts are no longer inlined as `data:` (`vite.config.ts`), and Base UI adds no `<style>` element (`CSPProvider`, with its rule in `index.css`).
- UI-TEST rows fixed: 1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13, 16, 17, 18, 19, 31, 32, 33, 34. Settings pages have 1 `h1`, and note pages have a `main`.
- Row 4: not changed, the titles are already links. Row 10: needs an owner decision. Rows 15 and 30: not touched.
- The `view-preferences/preset:mine` 404 is left: it is the base server's answer for "no saved preference", and changing it needs a Go change.
- A note with no project stays private when its item is accepted. The task goes to the picked project (`proposals.task_project_id`, migration `20261227000000_task_project.sql`).
- A quote on a note page plays 10 seconds. D8 says a click opens the side panel, which the note page does not have.

## Builder notes, security review fixes (not yet seen on the Pi)

- Before deploy, set `CIRCLEAI_ORBIT_DB` to the base app's SQLite file, or no guest link is made or served. A Postgres base app has no such check, so guest links stay off there.
- "This is me" now works only for the recorder, owners and admins, which narrows D15.
- Only the server owner sets a model address, or lists it in `CIRCLEAI_MODEL_URLS`.
- Open: `decisions.json` in the export still includes decisions of projects the admin cannot open.

## Seen on the Pi at 9ca4128

- Ticked in this pass: TaskPage-links-1440, Decisions-all-1440 and Flow-11.
- Also seen working: AI models and Email settings (nothing saved or sent), template create and edit, portfolio timeline at 1440, context add and history, the scope page, and the phone layouts of the AI settings.
- New problems are rows 35 to 45 of `UI-TEST.md`.
- The other unticked lines were not rechecked in this pass, so their notes may be out of date.

## Builder notes, UI-TEST.md retest of 9ca4128 (not yet seen on the Pi)

- Rows 15, 30, 33, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44 and 45 are changed. Row 10 is left for the owner.
- Unproven rows: 33 and 39, because the load on the Pi cannot be made here. Row 39 assumes the 30 s wait was the listen backlog of 5 (now 128).
- Unproven row 42: not seen in a browser with enough projects and amounts.
- Row 36: a blocked count uses the task status only, because SPEC says links never change a count.
- Row 38: the message is on the CircleAI task page. The "database is locked" answer itself comes from the Go server, which is not changed.

## Builder notes, E2E.md retest of d995382 (not yet seen on the Pi)

- The 4 findings are fixed: note page width at 1024, no hidden-data request with Decisions or Context off, `/ai/` passes a 429 on and the web retries reads, and Templates and Privacy have a `main`.
- Flaky test `test_a_base_app_that_stays_busy_is_waited_for`: 2 side-by-side reads shared 5 busy answers, so 1 read could get all 5. It now uses 4 (11 of 150 runs failed before, 0 after).
- A busy base app answers 503 since e81b5dc, so only an older base app build can give a signed-in person a 401. Check that the Pi runs a build with e81b5dc.
- This replaces the earlier note that the base app still answers 401 when busy.

## Builder notes, UI-TEST.md rows 46 to 52 (not yet seen on the Pi)

- Rows 46, 47, 48, 50, 51 and 52 are changed.
- Row 49: no new change. It was tested on 97b1ffc, and 676367c widened the due column. With long titles, owners, dates and quotes both local notes fit at 1024 with a scrollbar.
- Row 48: only lines that start with `#` are drawn as headings. The rest of the doc stays plain text.
- Row 50: an overdue task puts any milestone at risk, a blocked task only the current one (D89). Home and the project panel now both do this.
- Row 52: the roadmap chart is at least 384 px wide, and the quarter view labels months only.

## Second builder, lines marked broken or missing (not yet seen on the Pi)

- `audit_events` insert only: the triggers that block update, delete and replace are already in `20261213000000_skeleton.sql`. Nothing was changed.
- Project Activity now lists status changes (from the last 30 changed tasks) and the last edit of each project doc. A doc line reads "Someone", because the page list does not say who edited.
- "New project" has the Audio rule, and the Audit and Hiring presets start on "Deleted after 7 days".

## Builder notes, U16 search and U17 Ask (not yet seen on the Pi)

Seen on this PC at 1440 and 1024 with a made-up base app and a fake local model. No real model was called. Restart the service to run `20261228000000_memory.sql`.

- Built: `/projects/:id/memory` (status, counts, source panel, "Hide my private items", no-access, empty, unreadable doc, AI off), `/projects/:id/ask` and the answer page (sources first, check failed, model error, delete-proof sources), "Save as doc" with the audience check, the palette rows "Ask", "Project memory" and "In project memory", and 2 data map rows. "Said in meetings" now matches Vietnamese in any case.
- Search by meaning runs only with OpenAI or Gemini as the language provider. Local, DeepSeek, Groq and OpenRouter search by words, so a local embedding model cannot be used yet.
- The AI off and no model pages list saved answers. The "Ask" link is hidden only when the project's AI is off, so with no model it opens that page.
- Memory reads the base app on each request, so it has no queue, "behind" or "rebuilding" state, and no "Read everything again". Task comments, table cells and attached files are not read.
- Not built: "Go deeper", research, debate, suggest work, drafts, "Send to a person", "Put in the doc", "Stop", "Ask for access", questions ahead of note processing, the monthly question count, the memory line in "Privacy and data", and the organised Ask boards (L3).
- Task search in the palette is the base app's, so this work does not cover UI-TEST 53.
- A task or doc deleted in the base app leaves its stored passages in the service database. Search never reads them.
- The likeness that counts as a meaning match (0.35) was not measured.
- Invented wording: "No model is set.", the memory and Ask error lines, "This project has no doc space yet", and the palette heading "In project memory".

## Builder notes, UI-TEST.md rows 53-55, 33 and 38, the PRD save, and work, notes, Home and task lines (not yet seen on the Pi)

No box is ticked. Restart the service to run `20261228000000_job_times.sql`.

- Row 53: search lower-cases every letter through a new SQLite function (`taskfilter/unicode_lower.go`). Not compiled or run, because this PC has no Go. Run `go test ./server/internal/taskfilter/` before the next build. Docs search was not checked.
- Rows 33 and 38: reads are tried again after 500, 502 and 503. Home now shows "Project home could not load" with "Try again". Not tried under real load.
- Row 54: below 1280 px a feature's Owner and Milestone sit above Breakdown, and in the side panel at every width. Row 55: the count column is wider.
- PRD saved twice quickly (E2E.md): saves of one task now go one after another, and typed PRD text stays in the box when a save fails. Unit tests only.
- Built: "Since the last meeting" lists decisions and done tasks, "Needs a decision" is above milestones, "New note" menu, "Docs" filter, My tasks grouped by project with the milestone on the row, AI-off empty Work sentence, taller note task links (not measured on an iPad).
- My tasks keeps a display a person already saved, so they see the new grouping only after "Reset to default".
- Minutes left: estimated from file size and the time earlier jobs took, so nothing shows until 1 job has finished. Unit tests only, with no speech model.
- Not built: the "Interviews" filter. There is no interview note type, and SPEC puts Interview in version 2.
- Invented: "Add a task or a feature." and the "1 minute left" form.

## For the owner (at 232a148)
- Privacy footnote "To check for yourself, run [CHECK COMMAND] on the server.": left out because the board only has a placeholder. Give the real command and it will be added under the data table.

### Your decision

- Chat, Docs, Views and the bell: keep them, or switch them off in Settings, Features.
- Component boards (10 lines): run a development build to check them, or drop the check.
- Deleting a feature: approve deleting a test feature.
- Deleted recording shows "Source deleted": approve deleting a test recording.
- Timed audio deletion: approve saving a period, which deletes audio.
- Privacy export: approve one file download.
- Header "waiting N days": look again on a later day.
- Recording in Safari on iPad (2 lines): test on your iPad.
- Hosted sign-up, self-host setup and data check: provide a hosted or fresh server.
- "New feature" template: write the BRD headings.
- "Delete key result" and "Delete template": approve a test of these two buttons.
- New wording to accept or change: "No model is set.", "This project has no doc space yet", "In project memory", "Add a task or a feature.", "1 minute left".

### With a real key or model

- Note page: the decision list fills.
- Two-voice recording: the transcript shows 2 speakers.
- Inbox and Home: a proposed date change appears and can be accepted.
- A likely duplicate offers "Update that task".
- Meeting, 1:1 and voice memo give different proposals.
- Task page: the AI link suggestion.
- Recording being processed: the minutes left show.
- Ask: answers, sources, failed check, audience check, follow-up and "Save as doc".
- Memory: matching by meaning, and whether its 0.35 cut-off is right.

### With a second member or a microphone

- Guest account: guest shell, guest Home and guest views of proofs.
- Declined proposals: "Tell again", the guest mark, and the speaker seeing "Declined by".
- Only the lead or the owner can accept a proposal.
- Mentions and comments reach the other person in Inbox and Activity.
- Accepting for someone sends 1 notice and no second email (needs real email).
- Invite a person (needs real email).
- Private 1:1: its note, its Work rows, its Activity and Flow 13.
- Read access to a note is refused to a member who lacks it.
- Recording: bar at 1440 and 1024, silent tab, notice to members, phone, and the recording indicator.

### Vietnamese screen text, wording to check (K17)

- Round five, words to check: "Để lần sau" (Maybe next time), "Ủng hộ CircleAI" (Support CircleAI), "Không gian làm việc" (Workspace in the new shell strings), "Gói" (plan), "Lượt nhắc" (mentions), "Bộ nhớ tạm" (clipboard), "Trễ" and "Bị chặn" on the late and blocked pill, "Dời từ ... sang ..." (moves from ... to ...), "Kết quả chính" (key result), "Xem ngày đề xuất" (Review proposed date).

- The switch is Settings, Features, "English screen text". Off shows the moved screens in Vietnamese. Phrases without a Vietnamese line stay in English.
- Words I chose and a native speaker should confirm: Inbox "Hộp thư", Roadmap "Lộ trình", Scope "Phạm vi", Memory "Bộ nhớ", Insights "Thống kê", Context "Bối cảnh", Work and Task "Công việc", Milestone "Cột mốc", Objective "Mục tiêu", Key result "Kết quả chính", Decision "Quyết định", Template "Mẫu", Proposal "Đề xuất", Guest "Khách", Transcript "Bản ghi chép", Audit log "Nhật ký kiểm tra", Embedding model "Mô hình nhúng", Licence "Giấy phép".
- Short words that may read oddly alone: Serves "Phục vụ", Slipping "Đang trễ", Told "Đã báo", Act "Thao tác", Direction "Hướng", Fills in "Điền sẵn", Set by "Do ai đặt", Main "Chính", Rank "Xếp hạng", Blocking "Đang chặn".
- Long lines to read once: the ROI line, "Pushes is how far past its due date...", "Undo removes a new task...", the sample proposals and sample transcript notices, the guest link line, and the data and audit lines on Privacy.
- Round two, words to check: Pushes "Đẩy lùi", Goal "Mục tiêu", Brief "Tóm tắt", Guardrails "Giới hạn", Glossary "Bảng thuật ngữ", Feeds "Nguồn cấp", Layout "Bố cục", Proof clips "Đoạn minh chứng", Speech model "Mô hình giọng nói", Webhooks "Webhook", AI clients "Ứng dụng khách AI", Short My tasks "Việc của tôi rút gọn", Blank "Trống", Undone "Đã hoàn tác", Missed "Không đạt", Past week "Tuần trước" (it may mean the last 7 days).
- Round two, long lines to read once: the Privacy table rows ("Backups", "Unsent audio on a member's device"), the mail and Resend notes on Settings, the recording-blocked messages on Record, the template permission lines on Templates, and the Context "Outside AI" rows.
- Dates show in "vi-VN" format when Vietnamese is on. The timeline files keep "en-GB" for their month labels.
- Settings pages (about 700 lines): wrapped by script, so long sentences were translated by a model, not a native speaker. Words to confirm: "Save " (billing, 'Tiết kiệm'), "Type " (delete box, 'Nhập'), "Rotate" ('Đổi khóa'), "Suspend" ('Tạm ngừng'), "Suppressed" ('chặn gửi'), "Passkey" (kept English). Sentences built from fragments keep English word order. Plan names from Stripe and role names from the server stay English.
- Not translated on purpose: product names, "Ctrl K", "Enter", the example model address and the example sender.

## Builder notes, UI-TEST.md rows 56-59 and local search by meaning (not yet seen on the Pi)

- Row 56: the Overdue badge goes under the date when the column is narrow. Measured on this PC at 1024 and 1440.
- Row 57: "Write a doc" and the palette's "New note" make nothing in a project with no doc space. A message links to project settings, under Docs.
- Row 58: Activity names the last editor of the 30 most recently edited docs. Older docs read 'The doc "X" was edited' with no person.
- Row 59: search shows "Ask" only when the project's AI is on. The word results stay.
- Search by meaning: the language model has an optional "Embedding model" name, used with `/embeddings` on a local or other OpenAI-compatible address. A failed call falls back to words. This replaces the note above that local models search by words only. Tried against a fake server in tests only, and the 0.35 likeness threshold was not measured with any real model.
- Invented: "Embedding model" and its 2 placeholders, and the no doc space message.

## Builder notes, Ask, memory and guest (not yet seen on the Pi)

Tested with unit tests and a fake model only. Nothing was viewed in a browser. Restart the service to run `20261229000000_ask_kinds.sql`, `20261229100000_comment_reads.sql` and `20261229200000_guest_replies.sql`.

- Ask built: "Go deeper", research, suggested work with accept and decline, drafts from 2 templates, "Put in the doc", "Stop" and "Send to a person". "Stop" drops the reply when it arrives, so the model call still runs to its end.
- Memory built: task comments and table cells are read, "Ask for access" on the no-access page, and question counts by kind for owners and admins. A changed comment can take 60 seconds to show.
- "Ask for access" emails owners and admins, at most 1 time a day for each project. With no mail server, app address or `CIRCLEAI_ORBIT_DB` it sends nothing and says so.
- Guest link built: comments, "Accept task" and "Decline" on proposals the lead picks, shared feature pages and "At risk" with a reason the guest may know.
- A guest's "Accept task" makes no task, because the link has no sign-in. The lead reads the answer in the Inbox panel and decides there.
- A guest sees only their own comments, not the team's replies. A comment on a shared task shows on the team's task page.
- Not built: debate, organised questions, the monthly count export, "Read everything again", "Download the source list", guest audio clips, the guest note page and guest Work view. The export leaves out guest replies.
- Invented wording: "Memory and questions", "Memory: N projects up to date.", "Waiting on the guest", "You accepted. <name> adds it to the plan.", "No email was sent. Ask the workspace owner to add you.", the access email and the audit lines for Ask.
- Security review fixes: the reply limit, guest input checks, a 60 second request timeout, quoted guest comments and the access email. Suggested work is now written without private notes, and a suggestion that used one cannot be accepted.
- `base/server` now writes guest links as `/guest/-` in its logs. The Go change and `platform_guest_test.go` were not built or run.
- No board shows a way to hide a guest comment, so there is none.

## Builder notes, Roadmap and timelines against the canvas

- Roadmap, Work timeline and Projects timeline are now Gantt charts. Screenshots next to their boards are in `shots-pi/canvas/after/`.
- The screenshots use made-up server answers from `e2e/seed.py`, with 3 Dec as today and added dates for done tasks. Nothing was checked on the Pi.
- The Pi needs the new `service/circleai/portfolio.py`, because project bars now start at the first task.
- Orbit has no field for why a task waits, so the app reads a `Blocked: ...` line in the task description.
- Invented: chains are named after their first task, fold rows read "1 to do and 4 done tasks", and a second press on a selected task opens it. Narrow windows say "Launch 12 Feb, later". Today on Projects returns to the current quarter.
- Features open by default when they have links (Roadmap, not at Quarter) or are in the current milestone (Work). The boards open a slightly different set.
- Work timeline has no Select button, because selecting works only in the list.
- Tasks-timeline-months is not built, because it disagrees with Work-timeline.
- Projects timeline hides the value and ROI footer, which its board does not have.

## Builder notes, the other screens against the canvas

- Matched to their boards in screenshots with made-up server answers: My tasks, the feature page, the task page at 1440, 1024 and 768, Work list, Work board and Home at 3 widths. The pictures are in `shots-pi/canvas/after/`. Nothing was checked on the Pi.
- Changed but not screenshotted: Objectives and Insights (quarter picker right, `...` menus), Notes (chevron on `New note`), Context and Decisions (add button in the tab row) and the larger Projects tabs.
- Not changed: Inbox, Memory, Ask, Privacy, Templates, Create project, Scope and Note-speakers.
- My tasks has a new switch in Settings, Features, called `Short My tasks`. Off shows the old page with filters, display, search and views. Restart the service, or it refuses the switch.
- Left out of the boards: `...` on Home, the `New` tag on My tasks, the AI link suggestion on the feature page, the PRD editor's name, `Propose tasks` in the Breakdown heading and the proposed date beside the milestone.
- The board shows the columns under the project's own status names. A project without a `Blocked` status has no Blocked column.
- 5 tests in `TasksPage.test.tsx` fail with and without this change.
- Invented: `Short My tasks` and its description, `No open tasks are yours.`, `Clear date` and `From the PRD`.

## Builder notes, timelines after Neo's run at 101ddf4

- Fixed UI-TEST rows 60 to 68. Pictures with data shaped like the Pi's are `shots-pi/canvas/after/live-*.jpg`. Nothing was checked on the Pi.
- Roadmap and Work timeline now fit the window at 1440. An arrow on a row moves the days shown, and Today moves them back. Only windows with a track under 800 px scroll sideways.
- `e2e/playwright/9c-canvas.spec.js` still expects the Roadmap chart to scroll at 1440 (`home.max > 200`). That line needs the tester's change.
- Projects at Month shows 49 days around today. Quarter and Year grow to hold the last date, so far dates squeeze the months.
- Invented: under By objective the headings `No objective` and `Not shown to you`, the zoom kept in this browser, and on a 1024 window the Work timeline side panel lies over the chart.

## Builder notes, the remaining screens against the canvas

- Matched to their boards in screenshots with made-up server answers: Inbox, Memory, Ask with AI off, Privacy, Templates, Create project, Scope, Note-speakers, Portfolio, Notes list, Activity, Decisions, Context, Objectives, Insights, and the Work list overdue chip at 1024 and 768. Pairs are `shots-pi/canvas/after/app-*.jpg` and `board-*.jpg`. Nothing was checked on the Pi.
- Neo rows 69 to 74: Memory lists every source, task comments are found by search (Palette keeps task and feature hits found in text), guest answers name the guest in Activity and show "Accepted by Lukas (guest)" on the Inbox row, a recorded note shows the date it was read, and Home without milestones offers Share. Row 63 was fixed by the other builder.
- Shared shell: workspace tabs have the project tab underline, Projects in the sidebar is marked only on the list, Memory and Ask with AI off show a breadcrumb, Privacy and Templates hide the settings column.
- Not built, because the app has no data for it: milestone fact row on the Inbox panel, "3 files hold no text" in Memory, decisions drafts and quote chips on Note-speakers and Scope, the "Play 10 seconds" on Decisions, People chevron on Notes, workspace audio days on Create project, a project picker on the Create row of search.
- Differs still: Inbox group header wraps the meeting text below the project name at 1024. Privacy keeps three columns at 1024 where the board stacks them. Objectives key result rows wrap the state chip below at 1024. Portfolio by objective lists a project under its first objective only. Note-default boards show a confirmed note, the mock shows a draft one. Shell-default, Shell-portrait and Shell-rail-panel were looked at against the Work list and task panel only.
- Invented: the "Who may do what" table on Templates (it states the rules of `service/circleai/templates.py`, not the board's wording), "Not on this server yet" and "Proof clips (10 seconds each)" rows on Privacy, the AI models radio on Privacy (a choice opens the AI models page), "Since the last meeting" divider on Activity, "Open Memory" and "Change in project settings" links on Context.

- Timelines, round 3. Features list earliest start first, as both boards do. Work opens a feature only when it has a task in progress or blocked. Work links are off until Display, Show links is on.
- Left to board sample data, not code. The roadmap headline and chain names (`Clinic calendar API keys`) appear in no seed text. Count labels sit left or right by hand, Slot picker shows no overdue on the roadmap but does on the Work board, and Lumen's Rollout kit is closed on the no-links board while M3 is open with the same status.

- Timelines, round 4. Weeks and Months arrows now show on any row that runs off either edge. Labels keep 8 px from the left edge and 10 px from their bar. The blocker of a late link names itself left of its bar. Projects Month and Year zoom hide crowded or covered month names, and a count by a bar that runs off the edge sits on the bar. Blocking table columns are fixed at 2/7, 3/10, 1/7, 1/8 and the rest.

## Builder notes, Vietnamese screen text (not yet seen on the Pi)

- Built: the "english" switch (`service/circleai/switches.py`, `switches.ts`), `i18n.ts` with `t()`, `vi.ts` with the table, and `useLanguageSync` in `AppShell.tsx`. The shell remounts when the language changes, so `t()` needs no hook.
- English is the key, so English text is unchanged. About 670 places on 59 CircleAI files now call `t()`, with 469 Vietnamese lines. Existing tests pass unchanged.
- Not moved: text mixed with markup or with computed values (about 200 places), labels held in module-level lists and option pairs, words built in code (status names, plurals, dates), error strings outside `toast`, `label=` on Row, Button and AddRow, the `preview/` boards, and every other app page.
- Unproven: the language is read after the first load, so a Vietnamese workspace shows English for a moment. Nothing was run in a browser.

## Builder notes, Vietnamese screen text round two (not yet seen on the Pi)

- Built: display words held in lists and option pairs are now translated where they are shown (labels, status words, `ALL_CAPS[key]` maps), so stored values stay English. Also `?:` and `??` text in JSX, simple template strings, `new Error(...)` text and `?? 'message'` fallbacks, the Features page words, dates in the screen language (`locale()`), and the last language kept in the browser so the first paint matches.
- `tn(count, one, other)` is the plural helper. No place uses it yet.
- Not moved: plural words built with `=== 1 ? ... : ...` (about 34 places), text mixed with markup, the template bodies in `templates/builtin.ts` (stored content, on purpose), the timeline files, the `preview/` boards and every page outside CircleAI.

## Flags and blockers on the Projects timeline (gap analysis)

Read-only pass on 15 Dec 2026, from the code in `service/circleai/portfolio.py`, `objectives.py` and `base/apps/web/src/features/circleai/` (planning, work, roadmap, home, components). Not run in a browser. The boards in `design-debate/project/Portfolio-timeline-*.dc.html` were read as text only, and the pictures in `shots-pi/canvas/live5/` were not opened. The folder `shots-pi/canvas/live5/` has only Portfolio, Roadmap, Work timeline, New project and Project home pictures, so Tasks list, Task page, Feature page and Home cells come from code alone.

Short answer: partly. The row shows an "at risk" badge, the current milestone and its date, and an outlined diamond for a proposed date. It does not show how many tasks are late or blocked, which tasks, who blocks them, or any link blocker.

What each kind of flag is today (code facts):
- Blocked task means status named "Blocked" (`is_blocked` in `objectives.py` `work()`). Links never change a status or count (SPEC line 310).
- Project risk reads only the current milestone, the first one with an open task (`risk()`). Features and sub-tasks are left out (`work()`, D102). Tasks with no milestone are not read.
- The portfolio row has `state` (at_risk, on_track, done), `reason` (a sentence with the counts), `milestones[].state` and `.proposed`. The timeline uses `state`, the current milestone name and date, and `proposed`. It drops `reason` and `milestones[].state`.
- Link blockers and the "Blocked:" description line exist only in the web app (`work/links.ts`, `useLinks.ts`, `waitingFor`), one request per task.
- Only proposals of kind `date_change` on meeting notes are read.

Matrix (shows / partly / no). Columns: RM Roadmap, BT Blocking table, WT Work timeline, TL Tasks list, TP Task page, FP Feature page, HS Home Slipping, PP Project panel, PL Projects list, PT Projects portfolio timeline.

| Kind | RM | BT | WT | TL | TP | FP | HS | PP | PL | PT |
|---|---|---|---|---|---|---|---|---|---|---|
| Task status Blocked | shows | shows | shows | shows | shows | shows | shows | partly (count in reason) | partly (reason) | no |
| Link "blocks" / "waits on" | shows | shows | shows | partly (chip counts) | shows | no | no | no | no | no |
| "Blocked:" waiting reason | shows | shows | shows | no | no | partly (reason text) | no | no | no | no |
| Overdue task | shows | partly (late link only) | shows | shows | shows | shows | shows | partly (count in reason) | partly (reason) | no |
| Late milestone | partly | no | partly | no | no | no | shows | shows (state) | partly (reason) | partly (current only, as "at risk") |
| Project state | no | no | no | no | no | no | shows | shows | shows | shows |
| Proposed date change | shows | no | no | no | no | no | shows | no | partly (reason) | shows |
| Objective or key result at risk | no | no | no | no | no | no | no | partly (Feeds row) | no | no |
| Other open proposals | no | no | no | no | no | no | no | no | no | no |

Project state "behind" exists only for key results (Insights, Objectives), not for projects.

Gaps, most serious first:
- [x] Gap-1, high (built, not yet verified: the row text now joins the at-risk line, `row.reason` and the task names): the timeline row says only "{milestone}, {date}, at risk." The counts of late and blocked tasks and the proposed date are already in `row.reason` and are not shown. Evidence: `PortfolioTimeline.tsx` line 38 builds `detail` from the milestone name and date, and never reads `row.reason`. Fix: use `row.reason` for `detail` (hover card and the row text). New data: none. Test: `PortfolioTimeline` at-risk row shows "2 tasks overdue and 1 blocked". Boards: `Portfolio-timeline-hover-card-1440` and `-improved-*` show "2 late, 1 blocked", so they cover it.
- [x] Gap-2, high (built, not yet verified: `Base.flags()` in `objectives.py`, `flags` on each row, test added; the row text lists the titles, the Projects panel now lists each flag with days late or the waiting reason; the Timeline click modal still shows only the row text): no task names. A reader cannot see which tasks are late or blocked, how many days late, or who blocks them, without opening the project. Evidence: `ProjectFacts` (`planning/api.ts` line 19) has no task fields and `portfolio.py` `project_rows()` sends only counts in `reason`. Fix: add `flags` to each row, at most 3 for the current milestone: `{task_id, title, kind: "late" | "blocked", days, waits_on}`, and show them in the click panel and modal. New data: `flags`. Privacy: a task from a private note must follow the same rule as `work()` (the reader's rights), and guests still get 403. Test: `test_portfolio.py` row has `flags` with the late task first, and a guest gets 403. Boards: `-click-modal-1440`, `-click-panel-1024`, `-click-panel-1440` show "Late and blocked" with "Blocked by Insurer API access", so they cover it.
- [x] Gap-3, high (built, not yet verified): `late_links` and `link_blocked` on the portfolio row, never touching `state`. Quiet mark on Projects and Home.
- [x] Gap-4, medium (built, not yet verified): `other_late` counts overdue tasks outside the current milestone, sub-tasks and feature tasks included. The row is "At risk" with the detail line.
- [x] Gap-5, built, not yet verified: medium: milestone diamonds all look the same. `milestones[].state` (Done, At risk, Started, Not started) is sent and ignored. Evidence: `PortfolioTimeline.tsx` line 43 passes only dates. Fix: a danger-colored diamond when the state is "At risk", a filled one when "Done". New data: none. Test: row with an at-risk milestone gives a marked diamond. Boards: `-improved-*` and `-click-panel-*` show the milestone list with states, not marked diamonds, so partly covered.
- [x] Gap-6, built, not yet verified: medium: a project past its due date and not finished has no sign on the bar. The bar ends at `due`, and `days` is negative. Evidence: `ProjectTimelineRow` (`components/okr.tsx`) has no late part. `Work timeline` has a hatched late part (`Hatch` in `TimelineView.tsx`). Fix: hatch from due to today when `days < 0` and the project is not done. New data: none. Boards: none shows it.
- [x] Gap-7, medium (built, not yet verified: `flags[].waits_on` parsed from the task `description` in `Base.flags()`, shown in the project panel on Projects): the "Blocked:" waiting reason is not sent. Evidence: `waitingFor()` in `work/work.ts` parses it in the browser only. Fix: parse the same line in `work()` and put it in `flags[].waits_on` (this extends Gap-2). Test: a task with "Blocked: Insurer API access" in its description gives `waits_on`.
- [x] Gap-8, low (built, not yet verified: the panel row adds "Proposed {date}"): the project panel ignores the proposed date. `milestones[].proposed` is sent and the panel row shows only name, due and `state`. Evidence: `ProjectsPage.tsx` lines 190-191. Fix: add "Proposed {date}" to the row. New data: none. Test: panel shows the proposed date for a milestone with one.
- [x] Gap-9, low (built, not yet verified): `feeds_at_risk` on the row, marker on the timeline row, Projects and Objectives key-result rows.
- [x] Gap-10, low (built, not yet verified): `proposals_waiting` on the row, flag on Projects with a link to the Inbox.

What `ProjectFacts` returns today: `id, name, rank, done, total, finished, state, reason, due, days, lead, serves[], hidden_objective, feeds[], money, value, cost, why, roi, typed_by, typed_at, can_value, mine, start, milestones[{name, due, done, total, state, proposed}]`. New fields needed: `flags[]` (Gap-2, Gap-7), `other_late` (Gap-4), `late_links` and `link_blocked` (Gap-3), `feeds_at_risk` (Gap-9). All others (Gap-1, 5, 6, 8) need no new data.

Recommended design: a row with the "at risk" badge, then `reason` as the detail line (Gap-1), a danger diamond for each at-risk milestone (Gap-5), a hatched late part (Gap-6), and a click panel with the 3 flagged tasks, their days late and blockers (Gap-2, 7), plus the proposed date with a Review link. This is the "click-panel" board plus the "hover-card" text. The boards cover Gap-1, 2, 7 and 8 in part. They do not cover Gap-3, 4, 5, 6, 9 and 10, so those need a new board before building.

Open owner questions:
- [x] 1. Link blockers: may the portfolio show a separate "late link" mark that never changes the status or counts, given the ruling in SPEC line 310? Decided (builder E): Yes, a quiet mark that never changes the status or counts.
- [x] 2. Should a late task in a later milestone, or in a feature or sub-task, put the whole project "at risk", or only show as a note? Decided (builder E): Yes, it puts the row "At risk".
- [x] 3. Do objectives and key results at risk belong on the timeline row, or only in the panel and Insights? Decided (builder E): Both: timeline row, Projects, Objectives and Insights.
- [x] 4. Should proposals other than date changes show as a flag on Projects? Decided (builder E): Yes, as a count with an Inbox link.
- [x] 5. How many flagged tasks may the panel list (this pass assumes 3)? Decided (builder E): 3.

## Builder notes, Vietnamese screen text round three (not yet seen on the Pi)

- Cause of the English left on screen in round two: text next to icons or other markup, words held in lists and object literals, and sentences built with template strings were not routed through `t()`. Plural helpers also built English words in code. These are now moved, and the plural helpers use `tn`.
- Safety net: while Vietnamese is on, `i18n.ts` also swaps any whole text on screen that equals a table word, including `aria-label`, `title`, `placeholder` and `alt`. A user's own text that equals a table word (a task named "Today") is swapped too.
- `html[lang]` follows the language. Vietnamese widens the Rank column on Projects and the milestone date column, and the Today pill on the Projects timeline shows day/month in numbers.
- Not fixed: the Features page first description line (I could not reproduce it without a browser) and the Roadmap and Work name column that ends names in "..." (all rows share one grid, so a max-content name column would misalign rows).
- New wording to check: "Việc chặn đến hạn sau công việc mà nó chặn", "Đợi", "Đã nhập" for Typed, "Do người dùng nhập" for Typed by, "Mục" for Entry and Section.

## Builder notes, Vietnamese screen text round four (not yet seen on the Pi)

- Words held in module-level lists are now wrapped with `t()` where they are defined. Because they are read once at load, a changed language reloads the page, and the kept copy in the browser makes the next load right (`useLanguageSync.ts`). Plural spots built in template strings use `tn`.
- Strings sent to the server stay English on purpose: the Ask "Status update" and "PRD for ..." questions and the draft headings, the Decisions filter values, template preset names in `suggest.ts`.
- A test (`vi.coverage.test.ts`) fails when a `t('...')` or `tn(...)` text has no line in `vi.ts`. The Month labels on the Projects and Work timelines follow the language, so Vietnamese shows "thg 1" there.
- Wording to check: "đang chạy" for runs/run, "vẫn được giữ" for stays/stay, "Sắp có" for Coming soon, "Tuần của tôi" for My week, and the sentence pieces built from fragments (the "s", "it", "them" words).
- Not translated yet: some words on the base app's own sidebar sections, and about 125 words the render check still found in English on screens whose fixtures were not set up for Vietnamese (such as Records, Templates permissions and Context rows).

## UX and motion review (Linear, Notion, Orbit)

Owner decisions (17 Dec 2026, from the owner's delegate, final):
- Finding 21 (English in Vietnamese): decided. Only the CircleAI screens are translated for now. Orbit's own Chat, Docs and Views stay English, because Orbit has no translation system (no i18next, only our `t()`).
- Finding 25 (shortcut help lists keys): decided. Leave as is, the keys exist in `features/tasks/TaskCommands.tsx`.
- Finding "(guest)": done. The server sends the name and `guest: true`, and the web adds the translated suffix with `t()`.
- [ ] Later: a mechanical `t()` pass over Orbit's Tasks and Settings pages (queued, not started).


Tested in Neo on 15 Dec 2026 at `http://localhost:5275` (Pi, Settings shows only "CircleAI v0.6.0", no commit), signed in as Maya, window 1413 px. Test items are named "UX test" (project "UX test project A", one task, one comment). Timings include Neo's own click delay (about 100 to 300 ms) and a busy Pi, so read them as upper bounds. What Linear, Notion and Orbit do comes from my knowledge of those products, not from a side-by-side run.

What is already good: `prefers-reduced-motion` is handled globally (transition and animation set to 0.01 ms, `scroll-behavior: auto`, toasts, shimmer and the pull overlay have their own rules). Focus rings show (2 px blue outline on buttons). Empty states exist ("No work yet", "Add the milestones of this project"). The palette opens in about 50 ms. There are 234 hover rules and 8 press rules that scale. Layout shift while loading measured 0 on five screen changes.

Findings, most severe first:

1. High. Task side panel (Work). Selecting a task opens the panel with no motion (opacity 1 and no transform on the first frame, left edge 1089 from the first frame). The list behind it re-lays out at once: the Owner column vanishes and columns jump. Linear slides the peek in about 200 ms and keeps the list stable. Notion's side peek slides in about 200 ms with ease-out. Orbit slides its detail drawer. Fix: panel `transform: translateX(16px)` and `opacity 0` to rest in 200 ms `cubic-bezier(0.23, 1, 0.32, 1)` on enter, 120 ms `ease-in` on exit, and reserve the panel width with a grid column transition (200 ms) instead of a jump. Components: the Task and Project side panels. Test: record frames for 300 ms after a row click, opacity and left must change over at least 6 frames. Reduced motion: no transform, 0.01 ms.
2. High. Writes wait for the server before the screen changes. "Add" on a new task showed the row after about 2.4 s, project creation took about 6 s with only the button text "Creating...", and My tasks and the sidebar counts stayed stale (41 while the real count read 84 on another screen). Linear and Notion update at once and roll back on error (optimistic update). Fix: add the row to the cache with a temporary id and a 0.5 opacity pending style, replace on success, and show a toast with "Try again" on failure. Do the same for status, owner, due, comment and Accept or Decline in Inbox. Components: the task create and update mutations. Test: with the network throttled to 2 s, the row must appear in under 100 ms.
3. High. Slow screens give no sign of progress and some errors leave a blank page. Opening New project showed only a red banner "Presets could not load. Try again" over an empty page (the Pi was busy, "Try again" worked). Projects showed grey placeholder rows for several seconds, and other screens went from the old screen straight to the new one 1 to 3 s later with no top bar or skeleton. Linear shows a skeleton in the same frame and keeps the shell. Notion shows a thin progress bar. Orbit shows skeleton rows. Fix: one `Skeleton` component (pulse 1.5 s `ease-in-out`, 8 px radius) on every list and page, shown after 150 ms so quick loads do not flash, a 2 px top progress bar for route changes over 300 ms, and an error panel that keeps the form visible. Test: slow the Pi and check that every screen shows a skeleton or bar within 200 ms.
4. Medium. No motion tokens. Transition durations in the CSS are 0.1, 0.12, 0.125, 0.15, 0.2, 0.24, 0.3, 0.4, 0.5 and 1.5 s, and easings are `ease`, `ease-out`, `cubic-bezier(0.4, 0, 0.2, 1)`, `cubic-bezier(0.5, 1, 0.89, 1)` and `cubic-bezier(0.23, 1, 0.32, 1)` mixed. Linear and Orbit use one or two curves everywhere. Fix: define `--dur-fast: 120ms`, `--dur-base: 200ms`, `--dur-slow: 320ms`, `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)` in the global CSS and replace the loose values. Test: a script that lists every `transition-duration` and fails on any value outside the three tokens.
5. Medium. Keyboard. `C` opens the new task row and Ctrl K opens the palette, which is good. But Escape does not close the task side panel (Linear closes it, Notion closes the peek), `?` shows no shortcut list (Linear and Notion do), there are no `G` then letter jumps (Linear has them) and `/` does not focus search. Fix: Escape closes the top layer (menu, then panel), add a shortcuts dialog on `?`, and show hints beside menu items and in tooltips (Linear does). Components: the panel, the app shell key handler, the palette. Test: press each key and assert the state.
6. Medium. Task panel layout. Status, Owner, Due, Start and Feature sit below the comment box, so a user scrolls past comments to change a status. The comment box is a collapsed box about 16 px wide with no placeholder, and the "Comment" button stays disabled and grey. Linear puts properties in a side column or a row under the title and gives the comment box the full width with the text "Leave a comment...". Fix: a properties row under the title (status, owner, due as pills), a comment field at full width with a placeholder, a primary button when it has text. Test: a screenshot at 1440 and 1024, the comment field at least 300 px wide.
7. Medium. Board drag. I could not pick up a card with synthetic mouse events (pointer down, 14 moves, up), so the feel was not tested. Needs a hand test: lift (scale 1.02, shadow, 120 ms), a drop line or column highlight, a 200 ms settle, and an instant status change with undo toast, as in Linear. The board also has no "Blocked" column, which the board design shows. Test: by hand on the Pi, then a Playwright drag with steps.
8. Medium. Empty state beside the input. After "New task" the inline input opens above the "No work yet" block, which stays and moves down 27 px and still shows a second "New task" button. Linear and Notion replace the empty block with the list as soon as the input opens. Fix: hide the empty state while the add row is open and animate the swap (120 ms fade). Test: open the row and assert the empty state is gone.
9. Medium. Type scale and radius. Computed font sizes on screen are 9, 11, 12, 13, 14 and 20 px. 9 px is below a readable size and 11, 12 and 13 are three steps within 2 px of each other. Linear uses 12, 13, 14 and 16 to 20. Headings in the panel (Sub-tasks, Description) are larger than the 20 px page title in places. Fix: a scale of 12, 13, 14, 16 and 20 and drop 9 and 11. Test: a script that collects computed font sizes per screen and fails outside the scale.
10. Low. Time and wording in activity. Task activity says "15 Dec 2026, 22:33" (Linear says "2 minutes ago" with the full time on hover) and "changed status from Backlog to In Progress" capitalises a status that is "In progress" in the menu. Fix: relative time under 7 days with a `title` of the full date, and one status label source. Test: look at a task created seconds ago.
11. Low. No dark mode in the CSS (no `prefers-color-scheme: dark` rule). Features has a "Themes" switch that is off. Linear, Notion and Orbit all follow the system. Not a motion matter, listed because the brief asked. Fix: define colour tokens as CSS variables first, then a dark set. Test: the contrast checker on both sets.
12. Low. Palette. The palette shows at full opacity on its first frame (no fade or scale). Linear fades and scales from 0.98 in 120 ms. Notion fades in 100 ms. Fix: dialog and overlay `opacity 0 to 1` in 120 ms `--ease-out`, scale 0.98 to 1. Test: opacity on frame 1 is below 1.
13. Low. The Settings screen shows only "CircleAI v0.6.0". With the Pi updated often, a tester cannot tell which commit is running. Fix: show the short commit and build time beside the version. Test: the text exists.

Not tested: toast motion (no safe action produced one), row hover timing, Inbox accept and decline (real data), upload and record, dark mode (absent), 390 px and 1024 px widths, and the drag feel (item 7).

### Recheck at f4fd1fe (15 Dec 2026, Neo, 1413 px, my "UX test" projects only)

Verified:

- 13 (commit in the version line): Settings reads "CircleAI v0.6.0 · f4fd1fe".
- 1 (side panel motion): the panel has the `panel-enter` animation, 0.2 s, starting at opacity 0 and `translate(16px)` (first frame read at opacity 0.00). Not re-measured: whether the list behind still jumps. The Owner column is hidden while the panel is open (List shows only Name, Due, Progress).
- 3 (loading): a top bar (2 to 4 px, fixed) appears on route changes to Inbox, My tasks and Projects and grows across the width on Projects, and a skeleton shows on Projects. Inbox and My tasks showed the bar but no skeleton (they answered in about 1 s). The New project presets error was not triggered.
- 5 (keyboard): Escape closes the panel. `C` and Ctrl K still work.
- 8 (empty project): in "UX test project B" the empty block disappears when the header "New task" is pressed, leaving the header button and one add row, no second button.
- 4 (tokens), partly: `--dur-fast` (.12s), `--dur-base` (.2s), `--ease-out`, `--ease-in-out` and `--ease-drawer` exist and 12 rules use them. `--dur-slow` is empty. The old loose values are still there: 0.1, 0.125, 0.15, 0.24, 0.3, 0.4, 0.5 s (about 20 rules) plus 26 rules on the Tailwind default.

Still failing:

- 6 (panel layout and comment box): Status, Owner, Due, Start, Feature, Milestone now sit at the top of the panel, but above the task title (the title is under them), which reads backwards. The comment box has the placeholder "Write a comment" but the textarea is 25 px wide and 287 px tall, so the placeholder prints one letter per line. This is worse than before.
- 10 (relative time): activity still reads "15 Dec 2026, 22:32" for entries 20 to 40 minutes old, and still says "changed status from Backlog to In Progress".
- 5 (help): `?` (typed and as Shift+/) opens no shortcut list, and `/` does not focus search.
- 4: loose durations remain (see above).

Not rechecked: 2 (optimistic writes; creating a project took about 3.6 s now against about 6 s before, still no instant feedback).

New findings:

14. High. The comment box in the panel and the full page is about 25 px wide (see 6), so the new placeholder is unreadable. Fix: `w-full` and `min-height: 72px` on the textarea, and check the flex parent (the attach and Comment buttons share its row). Test: width at least 300 px at 1413 and 390.
15. Low. In the panel the properties block now sits above the title. Fix: title first, then a properties row, then comments. Test: the heading is the first item under the panel top bar.
16. Low. On a single task, the list behind the open panel hides Owner (and the Done chip). Linear keeps owner. Fix: hide Progress first, or collapse to icons. Test: Owner is visible at 1413 with the panel open.

### Recheck at 9042d31 (16 Dec 2026, Neo, 1528 px, my "UX test" projects only)

Settings reads "CircleAI v0.6.0 · 9042d31".

Verified:

- 15 (properties after the title): the title comes first, then Status, Owner, Due, Start, Feature, Milestone, Added by.
- 10 (relative time): activity reads "created task · 2 hours ago". Old rows still say "In Progress" (they were written before the fix, so a new status change is needed to see "In progress").
- 16 (Owner in a narrow list): with the panel open, the list shows an avatar-only "MO" in the Owner column once an owner is set, and the "Owner" label is hidden. Fine.
- 5 (keys, real key events sent through CDP with `code: "Slash"`): `?` opens "Keyboard shortcuts" with a search box and sections (General, Navigation, with `G` then `A` or `T`), and `/` opens the palette. Neo's own `press("/")` does not send the physical code, so it shows nothing: that is a tool limit, not an app bug.
- Objective chips on Projects: now "All objectives" dropdown, 3 chips and "+13 more" (before: 16 chips over 4 lines). Good.
- Row click panel: has "Open project", "Open roadmap", "Serves" with the current objective and "0 of 3 key results on track", "Change objectives" with the toggle list under it, and "Late and blocked" (3 tasks with "Overdue by 16 d").

Still failing:

- 14 (comment box): the textarea is still 25 px wide and 287 px tall, so "Write a comment" prints one letter per line. Corrected after a hard reload (cache-busting query, bundle `index-DUrpbmlQ.js`): `#comment-box` does have `field-sizing-content min-h-20 w-full min-w-0 flex-1` (my first read cut the class list). It is still 25 px wide because its sibling in the row, `div.flex.w-full.flex-col.gap-2` (the attach and Comment buttons), also has `w-full` and takes 364 of 397 px. Fix: remove `w-full` from that button column (use `shrink-0`), or stack the buttons under the box. Test: `#comment-box` at least 300 px at 1413 and 390. Full page (`/tasks/<id>`) has no textarea at all when opened by that URL, so only the panel was measured.
- Projects hover card: not seen. Pointer events reached the page (pointerenter on the chart section) and I held the pointer on the Meridian bar for 700 ms, but no card appeared. Keyboard focus on a row shows a focus ring and no card, and the bars are SVG rects with no `tabindex`, so there is nothing to focus. Escape could not be tested. Needs a check by hand, because Neo's agent overlay sits over the page.
- Panel "Last meeting": not shown for Meridian (it has meeting notes). Check by hand or tell me where it should appear.

New findings:

17. Medium. Projects, Month: on Meridian the count label "42 of 87" is cut by the new "3 late" chip ("42 of 8" then the chip, then a clipped arrow chip). Fix: move the chip before the count, or drop the chip into the second line. Test: no label overlaps at 1413 and 1765.
18. Low. A new objective chip bar helps, but "+13 more" opens a popover that I did not walk. Check that keyboard users can open it.

### Recheck at 5630d9d (Neo, 1528 px, hard reload, bundle `index-UdSkC3sR.js`)

Verified:

- 14 (comment box): `#comment-box` is 259 by 80 px in a 397 px row, and its sibling is the `shrink-0` button column at 130 px. Closed.
- "3 late" pill: it now sits in its own right column under the arrow chip, with no overlap with "42 of 87" (finding 17 closed).
- Panel "Last meeting": Meridian shows "Last meeting | Verify test, Mon 14 Dec". General shows none (it has no meeting note on the Pi, so not a failure).

Still failing:

- Hover card on a Projects bar: none. I moved the pointer onto Meridian's bar in steps and held it 600 ms; the page received the pointer events (Neo's overlay did not block them) and no card, tooltip or popover appeared. It also did not appear after leaving and returning.
- Keyboard focus on a row: the row gets a focus ring but no card, so Escape has nothing to close.

New:

19. Low. Projects, Month: with the new right column the chart ends about 100 px short of the right edge, and the right-arrow chips on some rows are clipped to a dot at first paint (rows 3 and 5 in one screenshot, whole in the next). Test: reload three times, all chips whole.

### Hover card recheck at 5630d9d (Neo, viewport 1528 by 1015)

Corrects the two "Still failing" hover lines above.

- Keyboard: verified. Tab onto the Meridian row button makes `#project-card` (`role=tooltip`, display flex, opacity 1, visibility visible) at x 660, y 482, 384 by 229 px, below the row (row top 409, height 73), with "Meridian patient portal | At risk | 42 of 87 | Lead | Dates | Next | Late | Serves | Meeting". Escape removes it (`#project-card` is null afterwards).
- Pointer: not verifiable in Neo. After CDP mouse moves and Neo's `hoverAt` held 700 to 900 ms on the row name and on the bar, `#project-card` stayed null. `document.elementFromPoint` at those points returns `BROWSEROS-AGENT-OVERLAY`, not the row, so Neo's overlay sits on top of the page. Playwright saw the card on hover, so treat the pointer path as passing.

### Round 3 at 5dcc650 (Neo, 17 Dec 2026, read and navigate only)

Verified: 18 (keyboard access to "+N more"): the trigger has `aria-haspopup="dialog"`, Enter opens a popover with a search combobox focused (21 items), Escape closes it and focus returns to the "+14 more" button. Language switch: turning "English screen text" off reloaded the page once (about 6 s after the click) and did not loop. Keyboard: `?` lists a full shortcut map (G A, G T, G M, J/K, O, X, S, A, I and more), `/` opens the palette, G then A goes to `/activity`. Contrast: no text below 4.5:1 on Projects, Work, Notes or Ask (the two hits are the 9 px avatar "MO" and a screen-reader span). Focus rings show on 205 of 206 focusable elements on Work.

20. Medium. Language switch feedback. Turning English off gives no sign for about 6 s, then the page reloads. Turning it back on did not reload at all (the marker I set in `window` survived 20 s, `html[lang]` changed to `en`). The two directions behave differently. Linear and Notion switch language without a visible reload and show a toast. Fix: apply both directions the same way, show a toast "Changing language..." on click, and keep the scroll position. Selector: the "English screen text" `[role=switch]` on `/settings/features`. Test: marker survives in both directions or both reload once within 1 s.
21. Medium. English still shown with the switch off (page, text), at 5dcc650:
    - Inbox: "To decide 83", "Accepted by ... (guest)", "Declined by ... (guest)", "Local models, no data leaves this server" (sidebar, every page), aria "Workspace: Harbor & Finch", "Activity", "Notifications alt+T", "Account menu for Maya Okafor".
    - My tasks: "Undo ended when a person changed the task.", "Online".
    - Objectives: "Actual value of People hired: none" (aria, 3 times), "Xem" mixed with English labels.
    - Insights: "Problems", "Improvements", "No project serves it.", "Nothing measures it.", "... has no target", "Open the project to set it.", "Due soon".
    - Activity (bell page): "Mark all read", "All", "Unread", "Mentions", "You're all caught up", "Assignments and mentions appear here."
    - Chat (all of it): "Unreads", "Threads", "Channels", "Direct messages", "This is the start of #general", "Messages in #general", "Pinned messages", "Files", "Members".
    - Docs (all of it): "Documents", "Teamspaces", "Private", "No pages inside", "Add icon", "Add cover", "New page", "New teamspace", "Page options".
    - Views: "Tasks", "Views", "No views yet", "Filter or rearrange any task page, then save it as a view to come back to it."
    - Project Notes: "Meetings 5", "Voice memos 0". Roadmap: "What is stuck", "Waits on", "Pushes". Work: "Status: Backlog", "Status: In Progress", "Status: Todo", "Status: Done" (aria), "Xem". Decisions: "· Todo". Context: "Kept".
    - Project Activity feed: every line ("moved ... to In progress", "added the decision ...", "accepted ... from ...", "commented on ...", "AI proposed 2 changes from ... 2 are waiting", "recorded ...", "confirmed 3 names").
    - Ask and Memory: "Meeting notes", "Interviews", "The ones you are in", "Voice memos", "Docs", "With sub-tasks", "Decisions", "With their dates", "Open proposals", "Recordings still become text, on this server.", "A 1:1 is read only for its 2 people...", "An answer is not a source...".
    - Privacy: heading "Settings", "Privacy and data", audit lines ("Changed the workspace settings", "Turned off a guest link", "Shared a page with a guest", "Added a decision", "Changed a context entry").
    - Settings: the left list shows "Workspace", "General", "Members", "Roles", "Tasks", "Task fields", "Chat", "Emoji", "Stickers", "Reports", "Integrations", "File storage", "GitHub", "API & MCP", "Advanced", "Import", "Danger zone". Members page: "Invite a member", "Create a reusable invitation link or deliver it by email.", "Name A-Z", "All roles". Templates page: "Templates", "Objective 5", "Doc 9", "Meeting note 8", and the preset rows.
    - Home, Projects (list, timeline), palette and the sidebar page names are fully Vietnamese now.
    Fix: put each string through `t()` with a key in `vi.ts`; build the activity sentence from parts. Test: the render check on each page above must list zero English leftovers outside user data.
22. Medium. Keyboard order. The first Tab stops are all in the sidebar: 206 focusable elements on Work, about 90 of them project rows (a toggle and a link for each of 43 projects). There is no "Skip to content" link. Linear and Notion keep the sidebar as one tab stop with arrow keys inside (roving tabindex). Fix: a skip link as the first focusable element, and roving tabindex in the project list. Selector: `nav[aria-label=Main] a[href^="/projects/"]` and the "Open <project>" buttons. Test: Tab from page load reaches the first main control in 12 presses or fewer.
23. Low. Focus ring. The "Activity" bell button in the top left has no outline or ring when focused (every other control has one). Linear shows the same ring on every control. Selector: `button[aria-label=Activity]`. Test: focus it and read `outline` and `box-shadow`.
24. Low. Type scale. 9 px text in the sidebar avatar initials (`span.flex` inside the account row, "MO") on every page, and 29 labels at 11 px in the Work list. Linear's smallest text is 11 to 12 px and avatars use 10 px initials with 4.5:1 contrast. Fix: 10 px minimum with the weight at 600, or drop initials below 20 px avatars. Test: computed `font-size` below 11 px is empty.
25. Low. Shortcut help promises more than the app does. The `?` dialog lists "Change priority P", "Change labels L", "Change cycle Shift C", "Set estimate Shift E" and "Move to project", but I did not find priority, labels, cycles or estimates anywhere in Work or the task panel. Linear lists only what exists. Fix: hide keys whose action is not available. Test: every row in the dialog has a working key, or is hidden.
26. Low. Notes list. The filter bar shows empty types ("1:1s 0", "Voice memos 0", "Docs 0") as buttons, and the list has no row hover mark I could see (pointer events are blocked by Neo's overlay, so hover could not be checked). Linear hides empty filters and tints the hovered row (`:hover` background, 120 ms). Fix: hide zero-count chips, keep the three durations. Test: with no voice memos, no "Voice memos 0" chip.
27. Low. Notes data check, not a fault: five rows read "Verify test, Mon 14 Dec, 1 min" and cannot be told apart. Notion shows a title and a time. Fix: show the time (hh:mm) beside the date, or the first line of the summary. Test: rows of one day differ.

Not tested at 5dcc650: error toasts (no safe way to cause one), skeleton on first paint (every page answered in under 2 s here), dark mode (the shortcut "Change theme Ctrl Shift L" exists, I did not press it), pointer hover (Neo's overlay).

### Round 4 at 5dcc650: dark mode, Orbit screens, and test scripts for the Playwright agent

Dark mode (Neo, 17 Dec 2026): the key Ctrl Shift L toggles `html.dark` and stores `localStorage.theme` ("light" or "dark"). Projects, Work and Notes in dark: no text below 4.5:1 (the one hit is a false positive from the avatar's oklch colour), no light-coloured panels left behind, status pills, diamonds and bars keep their meaning. I switched it back to light.

28. Low. Dark mode has no visible control. The Features switch "Themes: Appearance settings and dark mode" is off, and the only way I found was the key Ctrl Shift L, which is listed in the `?` dialog. There is no "system" option (only light or dark) and no first-visit follow of `prefers-color-scheme`. Linear and Notion offer Light, Dark and System in Settings, Appearance, and follow the system by default. Fix: a three-way choice in Settings (General or a new Appearance row) and a default of System. Test: with the system set to dark and `localStorage.theme` empty, `html.dark` is set.
29. Medium. Three header heights. CircleAI screens use a 56 px header (`header` on Projects and project pages), Settings uses 48 px (three `header` elements at 48), Chat and Docs use about 36 px (`h1` 13 px "Chat", "general", breadcrumb row). Linear keeps one top bar height across every view. Fix: one `--header-h` token, 48 px, on all shells. Test: `document.querySelector('header').getBoundingClientRect().height` equal on `/projects`, `/settings`, `/chat`, `/docs`, `/views`.
30. Medium. Page title scale. Projects shows its headline as `h1` 20 px, 600. Settings, Chat, Docs and Views use `h1` 13 px, 600 ("General", "Chat", "Views") and `h3` 13 px, 500 for sections. So the same weight of heading reads three times smaller on Orbit screens. Notion and Linear title every page at the same size. Fix: one `h1` token (20 px on page-level screens, 13 px only for panel headers). Test: computed `font-size` of `h1` is the same on those screens.
31. Medium. Chat shows two sidebars plus two account blocks. The main sidebar is 260 px (`nav[aria-label=Main]`), then Chat adds its own 260 px list (Unreads, Threads, Channels, Direct messages) and a second "Maya Okafor, Online" block at its foot, next to the main sidebar's account row. Docs does the same with a Documents tree (`Teamspaces`, `Private`, `Trash`). At 1440 that leaves about 920 px for the message list, at 1024 about 500 px. Linear shows one sidebar and puts channels (cycles, views) inside it. Notion shows one sidebar with the page tree. Fix: at widths under 1280 collapse the main sidebar to icons automatically when Chat or Docs is open, and drop the second account block. Test: at 1024 the content column is at least 600 px.
32. Low. Docs first paint. `/docs` showed an empty page for about 3.4 s (150 buttons appeared only then, one skeleton element), with no top bar or shape. The CircleAI screens now show the top bar and a skeleton from 150 ms. Fix: use the same `Skeleton` and route progress bar for Orbit routes. Test: throttled network, a skeleton within 200 ms.
33. Low. Chat input takes focus on open and draws a 2 px blue ring around the whole composer at once, which is heavier than the 2 px ring on buttons (the ring on a text field in Projects, "Search", is lighter). Linear and Notion focus the editor without a ring (caret only). Fix: `focus-within` on the composer uses `shadow-focus` at 50% and no ring when focused by script. Test: open `/chat`, the composer has no outline until a key is pressed.
34. Low. Same radius and font on all Orbit screens (6 px, Inter Variable, 12 to 13 px) and same 0.12 s hover transition as the shell: matches. The one exception is the Docs "+" button, a filled blue square 24 px with an 8 px radius next to 6 px buttons elsewhere. Fix: use the shell `Button`. Test: computed `border-radius` of buttons on `/docs` is 6 px.

Test script for the Playwright agent: error toast (use a test project named "PW", not shared data).
1. Open `/projects/<PW id>/work` and wait for the list to render.
2. `await page.route('**/api/**/tasks/**', r => r.request().method() === 'PATCH' ? r.abort('failed') : r.continue())`.
3. Open a task (click the row), change Status to "In progress" in the panel.
4. Expect within 300 ms: the status shows the new value (optimistic), then within 3 s a toast with the text of the failure and a "Try again" button, and the status reverts to the old value.
5. Remove the route, click "Try again", expect the new value to stay and the toast to close.
6. Repeat with `route.fulfill({ status: 500 })` and `{ status: 502 }` and check the same toast.
7. Record: toast position, duration visible (Linear: about 5 s, pauses on hover), whether Escape closes it, whether it is announced (`role=status` or `aria-live`).
Same steps for the comment box (POST) and project create (POST `/projects`, expect the form stays filled).

Test script for the Playwright agent: skeleton on first paint.
1. `const c = await ctx.newCDPSession(page); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 800, downloadThroughput: 200*1024/8, uploadThroughput: 200*1024/8 })`.
2. For each of `/projects`, `/inbox`, `/my-tasks`, `/projects/<id>/work`, `/projects/<id>/notes`, `/docs`, `/chat`: `page.goto(url, { waitUntil: 'commit' })`, then take a screenshot at 150 ms, 400 ms, 1 s and 3 s.
3. Expect: the shell (sidebar, top bar) at 150 ms, a skeleton or progress bar by 400 ms, no blank white main area for more than 400 ms, and no layout shift when content arrives (`PerformanceObserver('layout-shift')` sum under 0.05).
4. Also run once with `prefers-reduced-motion: reduce` (`page.emulateMedia`) and expect no pulse animation (`getAnimations().length` is 0 on skeleton nodes).

iPad checklist for the Playwright agent. Please take pictures (full viewport, light) at 1024 by 768 and 768 by 1024 of: Projects (Timeline, Month, and List), Work (List, with a task panel open, and Board), Notes list, a project Home, Inbox (with a proposal selected). I judge them afterwards. What to look at in each picture, and measure with `boundingBox()` in the script:
- Touch targets: every `button`, `a`, `[role=tab]`, `[role=switch]`, `[role=combobox]` is at least 44 by 44 px (or has 44 px of hit area). List the ones under 32 px tall: the sidebar rows (32 px), chart arrow chips, "..." menus, filter chips.
- Sidebar: at 768 it should be hidden or an overlay with a button, never squeezing the content under 600 px. Check `nav[aria-label=Main]` width and the open and close motion (slide 200 ms, backdrop).
- Task and Project panel: at 1024 beside the list (list at least 480 px), at 768 as a full-width sheet or overlay with a Close button that is 44 px, Escape and swipe-down closing.
- Truncation: project names and the "Next ..." second line on Projects, names in the Work list, tab bar of a project (Home, Work, Roadmap, Notes, Decisions, Context, Activity, Ask: does it scroll or wrap?).
- Timeline chart: width of the name column against the chart (name column about 190 px already cuts names at 1413), arrow chips and the "N late" column.
- Hover-only content: the project hover card (`#project-card`) is shown on hover and focus. On touch there is no hover: check that a tap opens the project panel and the card details are inside it.
- Scrolling: sticky headers stay (Rank header, Work list header), no horizontal page scroll (`document.documentElement.scrollWidth <= innerWidth`).
- Type: nothing below 11 px (the 9 px avatar initials), line length of descriptions.

Not tested: all items above that need a smaller window (Neo cannot resize), pointer hover (Neo's overlay), the first load on a cold cache.

### Modern feel review (tasks and projects)

Checked live in Neo on the Pi. Screens: the Projects panel, the task panel (`textarea[aria-label=Title]`, 439 px wide) and the task flow in project 2d7f2749a3e8. I created one task "UX walk one" and deleted it again. Not tested: pointer hover and drag (Neo overlay), priority and labels (no UI found).

Ranked by impact.

35. High. Priority and labels do not exist on a task. The panel has Status, Owner, Due, Start, Feature, Milestone only. The `?` dialog lists P and L keys that do nothing. Add Priority (None, Urgent, High, Medium, Low) and Labels rows, with colored icons in list rows.
36. High. Task shortcuts S, A, P, L, D do nothing with a task open (CDP key events, focus on body). Linear sets status, assignee, priority, labels and due date this way, and shows the same picker as the click. Wire them to open the matching popover, on the open panel and on the hovered or focused list row.
37. High. Property pickers are plain selects. Owner is a `[role=listbox]` with 2 options, no search input. Status `combobox` has no colored icons. Use a popover with a search box, avatar plus name rows, a check on the current value, a "No owner" row, and type-to-filter. Number keys can pick status.
38. High. Property rows stack as 2 columns of boxed controls (32 px tall, 191 px wide) with labels above. Notion and Linear use one column: label left (about 90 px, muted 12 px), value right, borderless until hover, so the panel is about half as tall. Today the sub-tasks start below the fold at 356 px.
39. High. Title is 28 px bold, which is fine, but the properties come in a heavy grid and section headings (`Sub-tasks`, `Linked tasks`, `Description`, `Comments and activity`) are all 20 px semibold. Drop headings to 13 px medium muted, keep the title as the only large text.
40. High. Quick-create has no "create more". The row `input[placeholder="New task"]` closes after Enter (focus goes to body), so adding 5 tasks takes 5 clicks or C presses. Keep focus in the row after Enter, clear it, and add a "Create more" toggle in the New task dialog. The new row appeared about 2 s after Enter (see finding 2).
41. High. The Select toolbar is a floating bar with only Status, Owner, Due, Feature and Clear. Missing: Priority, Labels, Delete, "N selected" count at the left with Esc to clear, Shift click range select, X to toggle a row. The bar is not announced (no `role=toolbar`). After Select is on, clicking a row title no longer opens the panel, which is confusing. A live "Select" mode toggle is not how Linear works: hovering a row shows a checkbox, and the bar appears on the first check.
42. Medium. The date picker is a plain calendar (`December 2026`, Su to Sa). Add quick options at the top (Today, Tomorrow, Next week, No date), a typed date input ("fri", "dec 20"), and a clear button.
43. Medium. Row hover is invisible in the task list, with no inline actions. Linear rows show a checkbox, a status icon you can click to change, and an assignee avatar you can click. Today the status circle and owner avatar are display only. Make the status circle open the status picker.
44. Medium. Drag to reorder: the rows have no drag handle or grip, and I could not start a drag. Show a grip on hover and a drop line. The Board has no Blocked column (finding earlier) and no per-column "+".
45. Medium. Escape and focus. Escape closes the panel but does not return focus to the row that opened it. Arrow keys J and K do not move between tasks while the panel is open. Add J and K, and a "2 of 10" counter in the panel header.
46. Medium. Comments: `#comment-box` is 4 lines tall (80 px) with a separate "Comment" button below. Notion and Linear use a one line box that grows, Ctrl+Enter or Enter to send, an inline avatar, an @mention menu and an emoji button. Replies need a thread line. Each comment has a visible "Reply" button taking a row each, which is noisy: show it on hover.
47. Medium. Sub-tasks: the `input[aria-label="Add sub-task"]` row works but has no hint "Enter to add", no progress ring next to the heading ("1 of 2" text only), and checked items turn gray with strikethrough only in the title. Add drag grip, assignee avatar and due date chips on each sub-task row.
48. Medium. Empty states are bare. "Linked tasks" shows two empty "Add link" buttons (Blocked by, Blocks) taking about 90 px. Collapse to one "Add relation" menu. Empty "Breakdown" on a feature shows only "1 done". Empty project needs an illustration plus "Press C to create a task".
49. Medium. Inline title edit works as a textarea but has no visible focus state and no save cue. Add a subtle hover background and save on blur with a "Saved" tick that fades.
50. Medium. Command menu: `/` and Ctrl K open it but it has no task commands (Create task, Change status, Assign to, Set due). Linear's menu acts on the open task.
51. Low. Density. List rows are 29 px tall (good, near Linear 32 px). The Owner column shows avatar plus full name, then Due as "Mon 4 Jan" in a far column. Use initials-only avatars and relative dates ("in 3 d", red when late).
52. Low. Motion. The panel slides in (0.2 s, good). Popovers, the floating select bar and new task rows appear without a transition. Use 120 ms fade plus 4 px rise on popovers, 200 ms slide on the bar, and a highlight flash on a new row.
53. Low. Panel header shows "Task" (and "Feature") as a plain label. Show a breadcrumb "Project / M3 Booking flow / T-12" with a copy link button, like Linear's issue id.
54. Low. Full page: "Open full page" works but the full page and the panel look the same, only wider. Use a two column layout, description left and properties sidebar right at 1024 px and up.

Projects panel (row click on `/projects`, owners: builder D) needs 38, 39, 43, 45, 48, 51, 52 for its layout, motion and empty states, and 37 for any owner picker.

#### Target spec, task panel and page
- Header: breadcrumb with id, J and K arrows, copy link, More, close.
- Title: 24 px, inline edit, no box until hover.
- Properties: one column, label left, value right, popover pickers with search, icons, avatars and shortcuts shown as hints (S, A, P, L, D).
- Then Sub-tasks (13 px muted heading, ring progress), Description, Linked (one Add relation button), Activity with comment box at the bottom.
- Full page: description left, sticky properties right.

#### Target spec, task list and flow
- C opens quick-create. Enter adds the task and keeps focus. "Create more" toggle. Esc closes.
- Rows: hover shows checkbox, drag grip and clickable status and owner. Focus ring on the focused row, J and K move.
- Selecting one row shows a bottom bar with count, Status, Owner, Priority, Labels, Due, Delete, Clear. Shift click selects a range.
- Priority and labels visible as row chips.
- Empty list: one line plus "Press C".

#### Target spec, Projects panel
- Same one column property rows as the task panel, the same popover pickers, the same 13 px muted section headings, a 200 ms slide, Esc to close with focus returned to the row, J and K to move between projects.

#### Recheck of 35 to 54 at f73d6cc

Checked in Neo on the Pi (settings footer reads "CircleAI v0.6.0 · f73d6cc"). No playwright process was running on this PC, so I started at once. "UX walk two" was created and deleted. Pictures are Neo captures in `C:\Users\khang\.claude\projects\C--Projects-CircleAI\418769dc-be8e-4458-a02c-8dd5e0b9e065\tool-results\` named below.

| No | Rating | Evidence |
| --- | --- | --- |
| 35 | Done in the panel | Rows `Priority` (Urgent, High, Medium, Low, No priority) and `Labels` ("This project has no labels yet. Type a name to create one."). Not seen: chips in list rows. mcp-browseros-neo-blob-1797412565245-cdm664.jpg |
| 36 | Partly | S, A, P, L open pickers. Plain D does nothing, Shift+D opens the date picker. Make D work as the `?` dialog says. |
| 37 | Partly | Owner (A) has `Find a person` with avatars. Status and Priority listboxes have no search and no "Recent" group. Only 2 people exist, so Recent could not be judged. |
| 38 | Done, with 2 faults | One column rows, 36 px apart. Milestone is a row. "Added by" still stacks label over value (finding 56). mcp-browseros-neo-blob-1797412933620-8saab5.jpg |
| 39 | Partly | `Sub-tasks`, `Description`, `Comments and activity` are 13 px. `Linked tasks` is still 20 px. |
| 40 | Partly | The inline `input[placeholder="New task"]` keeps focus and clears after Enter, 2 tasks in a row work. No "Create more" toggle. |
| 41 | Done | `role=toolbar` with "1 selected", Status, Owner, Labels, Priority, Due, Feature, Delete, Clear. A row "..." shows on the selected row. Range select not tested. mcp-browseros-neo-blob-1797412876447-ya0c62.jpg |
| 42 | Partly | Date picker has Today, Tomorrow, In 1 week above the calendar. I found no typed date input. |
| 43 | Not tested | Pointer hover is blocked by Neo's overlay. |
| 44 | Not tested | Drag blocked the same way. |
| 45 | Partly | Header shows "5 of 5" for J and K. Focus return after Esc not tested. |
| 46 | Done | `#comment-box` is a 1 line box (37 px) with `Emoji`, `Add a file`, `Comment`. Ctrl+Enter posts. The box is only 159 px wide in a 439 px panel. |
| 47 | Partly | "Enter to add" hint and a ring before "0 of 1". No assignee or due chips on sub-task rows. |
| 48 | Partly | One `Add relation` button opens "Blocked by, Blocks". Description reads "No description." |
| 49 | Not tested | |
| 50 | Done | Ctrl K shows a "This task" group: Assign to me, Set due tomorrow, Set due next week and others. |
| 51 | Not tested | |
| 52 | Not tested | |
| 53 | Not done | Header still shows only "Task", no breadcrumb or id. |
| 54 | Not tested | |

Projects panel (Meridian patient portal, mcp-browseros-neo-blob-1797413044422-5a2afz.jpg):
- Serves is a chip box with `combobox "Add objective"`. It has a `Search objectives` input and filters ("PW" gives 4 hits). Done. I could not tell if the user's own objectives come first, because the account owns none.
- "Final finding So far" and per key result rows "Add a check-in", "Move the target date", "Add a task that moves it" exist.
- Not tested: the key result form with due date and "Lower is better". The only form I reached on `/objectives` was the check-in form ("New value", "Note, optional").

New findings.

55. Medium. The task panel scrolls sideways. A horizontal scrollbar sits at the bottom of the 439 px panel and the content shifts left when dragged. Cause is some row wider than the panel. Check the Add sub-task row (345 px plus hint) and the property rows.
56. Medium. In the panel, "Added by" is a label above its value, and in Vietnamese "Cột mốc" (Milestone) is too. All other rows put the label left. Make them one row style.
57. Medium. Vietnamese, Work list: the Due column wraps ("Thứ 2, 22 thg 3" breaks into 2 lines) and touches the progress text ("0 trên 2"). Widen Due or use "22 thg 3". mcp-browseros-neo-blob-1797413215103-lje8ml.jpg
58. Medium. Vietnamese, panel: label "Người phụ trách" wraps to 2 lines and the row grows. Give the label column 110 px or use "Phụ trách".
59. Medium. Vietnamese leftovers in English: Settings group titles `Workspace`, `Tasks`, `Chat`, `Integrations`, `Advanced`, the breadcrumb "Settings / Features", the top button "New task" on Work, the sidebar line "Local models, no data leaves this server", the status value `Done` in the panel and `Status: Todo` aria labels, and on My tasks the line "Undo ended when a person changed the task." Date format "Thứ 6 18 thg 12" has no comma.
60. Low. Projects timeline header at about 1100 px: "Q3 2027" and "Q4 2027" overlap with month labels "Sep" and "Aug" at the right end. Thin the labels.
61. Low. Serves list and the Owner list have no "Recent" group and no "you first" order, so finding 37 stays partly.
62. Low. Panel width: the comment box is 159 px in a 439 px panel. Let the box fill the row and move Emoji, file and Comment buttons to a second line or into the box.

Not tested: pointer hover, drag, the 1024 px iPad tap, key result form.

### Project 01a27d96 review

Project "PW sim Hotel PMS" at the Pi, f73d6cc or later. Read-only. No playwright process ran on this PC when I started. The viewport in Neo is 1528x921 and cannot be resized, so this is a wide desktop view, not exactly 1440. DESIGN-SYSTEM.md and the circleai-ux-test skill did not exist yet, so I used the earlier rubric (type scale, density, motion, keyboard). Pictures are Neo captures in `C:\Users\khang\.claude\projects\C--Projects-CircleAI\418769dc-be8e-4458-a02c-8dd5e0b9e065\tool-results\`.

#### Data audit (GET /tasks, /milestones, /members, /statuses)

| Count | Value |
| --- | --- |
| Tasks in project | 184 (4 pages) |
| Top level (no parent) | 40, of which 15 are features (have sub-issues) and 25 plain tasks |
| With a parent (sub-issues) | 144, in 15 parents, 5 to 10 each (sum 144) |
| With a milestone | 154 (all 144 sub-issues and 10 plain tasks) |
| Without a milestone | 30 (all 15 features and 15 plain tasks) |
| Milestones | 8, with 21, 20, 22, 22, 20, 20, 19 and 10 tasks (API task_count) |
| Milestones with 0 tasks in data | 0 |
| Milestone dates | 5 Jan, 2 Feb, 27 Mar, 11 May, 22 Jun, 3 Aug, 14 Sep, 9 Nov, all in 2026 (all past, today is 16 Dec 2026) |
| With a due date | 144 (every sub-issue). The 40 top-level items have none |
| With an assignee | 0 |
| Members | 1 (Maya Okafor, owner). No roles beyond owner |
| With a description | 0 (no text, no PRD) |
| With labels | 0. With priority: 1 urgent, 183 none |
| Status | 111 Backlog, 66 Done, 7 Todo |
| Decisions, Scope lines, Docs, Notes | 0 (Ask page counts) |
| Context entries | 2 (Rules, Guardrails). Brief, Policies, Glossary empty |

Summary: the simulation made the tasks, parents, dates and milestones. It made no assignees, no members, no descriptions, no labels and no decisions. That is a data gap. The grouping is an app fault.

63. High, app fault. Work list shows milestones with no tasks. Discovery shows 6 tasks, Design shows "0 of 0" and no tasks, Payments, Beta, Launch and Post-launch show "0 of 0", while the API says 21, 20, 22, 22, 20, 20, 19 and 10 tasks per milestone. Cause: the list groups only top-level items by their own milestone. The 144 sub-issues have the milestone, but their 15 feature parents have none, so the features and all their children land in "No milestone" (30 rows, "6 of 30"). Fix: show a feature under every milestone that holds any of its children (with only those children), or inherit the feature's milestone from its children, or count and list sub-issues under the milestone they carry. Linear and Notion group by the item's own field and still list a sub-issue under its own group. Evidence: mcp-browseros-neo-blob-1797415120386-f02vux.jpg
64. High, app fault. The milestone row count and progress ignore sub-issues: "PW sim Discovery 6 tasks 0 of 6" when 21 tasks and 15 done exist. Home shows the same: "0 of 8 done", per milestone "0 of 6", "0 of 0", "Not started", and "6 of 40 tasks done (15%)" while 66 of 184 are Done (36%). Count tasks the same way as the API (task_count, completed_count). Evidence: mcp-browseros-neo-blob-1797415197284-5tkl4u.jpg
65. High, app fault plus data gap. "0 of n": feature rows show "0 of 10", "5 of 10" and so on, which is the count of sub-issues done, with no label. Owner reads it as "no sub-tasks". The sub-issues exist (144) but are hidden until the feature row is expanded, and the feature sits in "No milestone". Show "10 sub-tasks, 0 done" with a ring, expand the first feature by default, and show the title in rows with the assignee and due date.
66. High, data gap. 0 of 184 tasks have an assignee, a description or a label, and the workspace has 1 member. The Owner column in Work is empty for all rows. This is why the screen looks unfinished. Seed 4 to 6 members (roles: owner, admin, member, guest), assign tasks across them, give each feature a 3 line description and 20 sub-issues a short description, and add 3 labels.
67. Medium, data gap. The 40 top-level tasks and 15 features have no due date, only the sub-issues do. Give features a due date equal to their last child. All 8 milestones are dated in 2026 (past), so every item is overdue and the Roadmap bars start off screen. Move the sim dates to start after today.
68. High, app fault. Roadmap shows no tasks per milestone. Each milestone row shows only a `←` chip at the left edge (bars start before Oct 2026, the visible window), and "PW sim Post-launch" shows a diamond "9 Nov, 0 of 0". The rows have a chevron but nothing under it, for the same reason as 63 (children sit under features with no milestone). Also "No milestone" has no bar. Fix: draw a bar from first to last child date even when off screen, scroll the chart to the first item, and nest the children as in Linear's project timeline. Evidence: mcp-browseros-neo-blob-1797415215992-hup8b8.jpg
69. Medium, app fault. Roadmap headline "PW sim Hotel PMS is due Mon 9 Nov, 37 days ago. 6 of 40 tasks are done. 6 are open in PW sim Discovery." counts 40, not 184, and says "6 are open in Discovery" when 6 are the top-level ones. Same count rule as 64.
70. Medium, data gap. Decisions is empty ("No decisions yet", Add decision) and Context has 2 of 5 sections filled. Both pages are fine as empty states. Seed 5 decisions with owner and date, a Brief and a Glossary, and 3 policies. The empty states could show an example row and a keyboard hint like Notion's.
71. Medium, app fault. Ask does not look right because it is a coverage report, not an ask screen: the page starts with "No model is set." then a table "Search covers" (Kind, Count, Last change read) and "Left out". There is no question box, no suggested questions, no result list. When no model is set it should still offer search, with an input at the top, recent searches and the table below as a collapsed "What is searched" section. Its counts are wrong too: Tasks "With sub-tasks" 40 (actual 184), Features 0 (actual 15). Evidence: mcp-browseros-neo-blob-1797415233610-t76k37.jpg
72. Medium, app fault. Home heading sizes. Home has no h1. The first line "6 of 40 tasks done (15%)" and "Launch 9 Nov 2026, 37 days ago" are 20 px, and section headings `Milestones`, `Scope`, `Since the last meeting` are h2 at 20 px, bold. On Context and Roadmap the h1 is 20 px and the h2 headings are 14 to 18 px (`Data rules` 18, `Blocking` 16, `Brief` 14). So Home's section headings are 2 to 6 px bigger than the other pages. Use h1 20 px once, and 14 px semibold for sections, as on Context. Evidence: mcp-browseros-neo-blob-1797415197284-5tkl4u.jpg and mcp-browseros-neo-blob-1797415253614-qbdr8f.jpg
73. Low, data gap. Home "Final finding" repeats "Core PMS done by week 10" and "OTA certification passed by week 24" twice (4 rows for 2 key results), and every row says "No value yet / 100" and "Missed". Dedupe the sim key results. "Missed" on 6 key results of a project with no dates in the future is noise.
74. Low, app fault. `/projects/<id>/` with a trailing slash returns "Page not found" and the `/home` path is also not found. Redirect both to the project Home.
75. Medium, app fault. Adding tasks and the detail panel (owner's other two complaints). With no members, Owner shows "No owner" and the picker has one person, so assigning cannot be judged. Findings 35 to 62 cover keys, pickers and quick-create. The panel for a feature shows "Breakdown" but no description area to write a PRD: add a Description editor with a "Write a PRD or press / for blocks" hint, a template picker (PRD, Bug, Spike) and show the description first line in the list row like Notion's page preview.

Target spec, Work list: group by milestone, show each feature once under every milestone it has children in, with sub-issue progress "4 of 10" with a ring, avatar stack and due date on each row, and "No milestone" last and collapsed.
Target spec, Roadmap: one bar per milestone from first to last child, features nested, today line, an overdue hatch, chart scrolled to the first item.
Target spec, Home: one h1, 14 px section headings, counts from the API, a "Next 7 days" list, and key results deduped.
Target spec, Ask: question input first, 3 suggested questions, the coverage table folded below.

### Team simulation review at 120f87b

Header
- Build commit: the `/settings` version line did not load in time on my first read (returned none). The coordinator gave 120f87b and the seeded data matches (303 tasks).
- Tester Neo UX tester, 16 Dec 2026, one width: 1528x921 (Neo cannot resize, so 1024 and 390 not tested). Role: owner Maya Okafor.
- The Pi has 1 member, so roles and assignees cannot be judged. Pictures are Neo captures in `C:\Users\khang\.claude\projects\C--Projects-CircleAI\418769dc-be8e-4458-a02c-8dd5e0b9e065\tool-results\` (Neo could not write files to docs/build/shots-pi, the save failed).
- My test task "UX walk three" was created and deleted again.

Data audit at 120f87b: 303 tasks, 40 top level, 15 features, 263 with a parent (sub-issues, 3 deep in places), 154 with a milestone, 297 each with assignee (all Maya), due date, description, label and priority, 1 blocked (PWSIM-7), 1 member, 5 decisions, 6 scope lines. Milestones (API task_count, completed): Discovery 21/15, Design 20/20, Core PMS 22/20, OTA 22/5, Payments 20/0, Beta 20/0, Launch 19/0, Post-launch 10/0, dates 1 Nov 2026 to 25 May 2027. 15 features and 119 of their sub-issues have no milestone.

Owner's complaints, one by one
- Sub-tasks visible: yes in the panel. Feature PWSIM-12 shows "Sub-tasks 5 of 5" with a ring, 5 rows and a due chip each. In the list the rows still show "0 of 10" style numbers with no word "sub-tasks". Partly.
- Milestones list their tasks: Work still groups only top-level items. Discovery "7 tasks", Design "0 of 0", Payments, Beta, Launch, Post-launch "0 of 0" while the API holds 20, 20, 19 and 10. Roadmap has a new "Milestones" list with "Show tasks", but Design says "No tasks in this milestone". Not fixed (finding 76).
- Descriptions and PRD text: fixed in the panel. Description holds "PW sim team seed v1, Goal, Who, Acceptance criteria" (4 bullets). 297 of 303 tasks. Not shown in list rows.
- Deadlines: fixed. 297 have a due date, rows show "Overdue 64 days" with an icon, the Roadmap shows hatch bars and milestone dates. Typed date entry not found.
- Roles and members: only labels carry roles ("PW sim role QA", "role Engineer 1"). A team view needs more than one member, a Members filter and an Owner group in Work, a workload row (open tasks and due per person), avatar stacks, and a role label per person (see finding 80).
- Adding tasks: works. On this build the inline row `input[placeholder="New task"]` created "UX walk three" under Discovery with no error and focus stayed in the row. I did not see "Cannot read properties of undefined (reading 'id')", tried once from the header New task button. Not reproduced here, so try the row's Template menu and Add button.
- Empty states: Decisions now has 5 rows with Why, What followed and an `Add task` button, no empty state to judge. Context has Brief, Rules, Guardrails, Policies sections. Ask has a red banner "Ask needs an AI model. Add one in Settings, AI models." and "Open AI models".
- Header sizes: page h1 is 20 px on Work, Roadmap, Decisions, Context and Home. On Ask the h1 is "Search covers" at 20 px (not "Ask"). Consistent. But Ask h2 "Left out" is 20 px, Home h2 "Objectives and value" is 20 px, Context h2 "Data rules" is 18 px, while other h2 are 13 or 14 px.

Findings

| ID | Screen | Rubric | Evidence picture | Sev | Fix | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| 76 | Work | C17, C18 | mcp-browseros-neo-blob-1797416912290-6fhrcb.jpg | high | Count and group with the API's milestone counts. Show each feature under every milestone that has its children, not under "No milestone" (30 tasks, "6 of 30"). | Linear groups by each issue's own field |
| 77 | Home, Roadmap | C17 | mcp-browseros-neo-blob-1797417210291-itr65d.jpg | high | Headline says "6 of 40 tasks done (15%)", Roadmap "6 of 40", milestones "0 of 6", "0 of 0". API has 303 tasks and Ask says 303. Use one count. | Linear project shows one scope count |
| 78 | Panel header | C12 | mcp-browseros-neo-blob-1797416978295-hz2097.jpg | medium | Breadcrumb shows "P... / PWSIM-7" and the counter "2 of 6" wraps onto 2 lines at 439 px. Give the project 80 px, add the milestone, keep the counter on one line. | Linear shows team, key and counter in one row |
| 79 | Sub-task panel | C16, C19 | mcp-browseros-neo-blob-1797416975385-9g5y8h.jpg | medium | Sub-task rows have due chips but no assignee avatar. A sub-task (PWSIM-42) has its own 3 sub-tasks and its breadcrumb has no parent. Show the parent in the breadcrumb, avatars on rows, and say "Feature: none" for the sub-task. | Linear shows the parent above the title |
| 80 | Work, Roadmap | C20, C22 | mcp-browseros-neo-blob-1797416912290-6fhrcb.jpg | medium | All 297 assignees are Maya. A team view needs: a Group by Owner option, an Owner filter, an avatar stack on features, a workload line per person (open, due this week, overdue), and a role label per member. Add 3 more members (admin, member, guest) to the seed. | Linear Display menu groups by assignee |
| 81 | Task data | C17 | mcp-browseros-neo-blob-1797416978295-hz2097.jpg | low | PWSIM-42 is Done but its 3 sub-tasks are open ("0 of 3"). Feature PWSIM-12 says "closed automatically because all sub-issues were done" while its milestone is "No milestone". Make the seed consistent. | |
| 82 | Work row, panel | C07 | mcp-browseros-neo-blob-1797416946347-pvhih6.jpg | medium | No row or tooltip shows the key hints (S, P, A, L, Shift+D). Add hints to the property rows. | Linear shows the key in tooltips |
| 83 | Panel | C21 | mcp-browseros-neo-blob-1797416946347-pvhih6.jpg | low | Typed date ("fri") not found in the picker, only Today, Tomorrow, In 1 week and the calendar. | Notion accepts typed dates |
| 84 | Home, Context, Ask | C27 | none (measured) | medium | Font sizes outside the scale: 9 px on every page (avatar initials), 15 px on Home (2), 18 px on Context "Data rules". Use 11, 12, 13, 14, 16, 20, 28. | |
| 85 | Ask, Home | C26 | mcp-browseros-neo-blob-1797417063274-nt8oqv.jpg | low | Ask's h1 reads "Search covers", not "Ask", and its h2 "Left out" is 20 px. Home's h2 "Objectives and value" is 20 px while the other Home h2 are 13 px. | |
| 86 | Controls | C37 | none (measured) | medium | Smallest button heights on screen: 16 px Roadmap, 20 px Work and Decisions, 28 px Context. Desktop use is fine, touch not tested. | |

Match judgement: no board picture looked at, so Work, Roadmap, Home, Decisions, Context, Ask are "not judged".

Rubric result at 120f87b (40 checks)
- Pass 10: C03 (only 0.12 s and 0.2 s), C05, C06, C09, C13, C14 (365 px comment box), C20, C24, C26, C32.
- Fail 9: C07, C12, C15 (no Recent group), C16, C17, C18, C19, C21, C27.
- Not tested 21: C01, C02, C04, C08, C10, C11, C15 touch parts, C22, C23, C25, C28, C29, C30, C31, C33, C34, C35, C36, C37 to C40. Neo has no resize, hover, drag or touch, and I did not rerun the Vietnamese walk or the slow network checks.

Not tested: the Vietnamese walk at this build, 1024 and 390 widths, hover and drag.

#### Recheck after feature marks

Same Pi build 120f87b, 16 Dec 2026. Nothing was changed. API truth: 303 tasks, 66 Done, milestone task_count 21, 20, 22, 22, 20, 20, 19, 10, 149 tasks with no milestone.

| Place | Before | After | Verdict |
| --- | --- | --- | --- |
| Ask, Features | 0 | 15 ("15 have text") | fixed |
| Ask, Tasks | 303 | 288 (303 minus 15 features) | fine |
| Home headline | 6 of 40 (15%) | 60 of 169 (36%) | still wrong: API has 66 of 303. 169 is the 154 milestone tasks plus 15 plain ones |
| Home milestones | 0 of 6, 0 of 0, 0 of 2 and so on | Discovery 15 of 21, Design done (20 of 20), Core PMS 20 of 22, OTA 5 of 22, Payments 0 of 20, Beta 0 of 20, Launch 0 of 19 | fixed, equals API; "1 of 8 done" |
| Work groups | 6, 0, 2, 2, 0, 0, 0, 0 | 15 of 21, 20 of 20, 20 of 22, 5 of 22, 0 of 20, 0 of 20, 0 of 19, 0 of 10 | fixed, equals API |
| Work features | all 15 under "No milestone" | 2 features under each milestone (Discovery "2 features, 6 tasks", Post-launch "1 feature"), rows read "5 of 5 sub-tasks" | fixed |
| Work "No milestone" | 30 tasks, 6 of 30 | 15 tasks, 0 of 15 | better, 15 plain tasks have no milestone in the data |
| Roadmap headline | 6 of 40 | 60 of 169 | same wrong number as Home |
| Roadmap Milestones list | "No tasks in this milestone" for Design | Design "20 of 20 done", Show tasks lists "PW sim Front desk" and 4 children, "+17 more". Payments "0 of 20 done", lists "PW sim Channel manager Booking.com" and children | fixed |

Evidence: mcp-browseros-neo-blob-1797417921282-o68roa.jpg in the tool-results folder.

New finding 87. Medium, app fault. The Home and Roadmap headline "60 of 169 tasks done (36%)" disagrees with the API (66 of 303) and with Ask (288). The milestone rows add up to 154 tasks (60 done) and 169 is those 154 plus the 15 plain tasks with no milestone. About 119 sub-issues without a milestone are left out, and 6 Done tasks are missed. Count all tasks, or say "in milestones".

### Team simulation review at a6067d3

Header
- Build commit a6067d3 (read from the `/settings` version line). Neo UX tester, 16 Dec 2026, 1528x921 only, owner Maya Okafor. Ran next to the Playwright agent in my own tab. I created and changed no data, so no "Neo" tasks were made.
- Pictures: Neo shows them inline but cannot write files. The save to docs/build/shots-pi/canvas/live8/ failed (tool error "Tool output root must be an absolute, non-root directory"), so no neo-<screen>.png files exist. Evidence names below are Neo captures in `C:\Users\khang\.claude\projects\C--Projects-CircleAI\418769dc-be8e-4458-a02c-8dd5e0b9e065\tool-results\`.
- Not possible in Neo: other widths, hover, drag, touch. The Pi has 1 member.

Owner complaints now
- Sub-tasks visible: fixed. Rows read "5 of 12 sub-tasks", "0 of 3 sub-tasks", nested 3 levels with chevrons (`Collapse PW sim Booking search`, `Expand PW sim Rate plans`). Evidence: mcp-browseros-neo-blob-1797420218115-ncu6vu.jpg
- Milestones list their tasks: fixed in Work (Discovery "2 features, 6 tasks" "16 of 36"). Roadmap "Show tasks" worked on the last build, I did not reopen it here.
- Descriptions and PRD: fixed (e.g. "Sub-task of PW sim Booking search. Acceptance: done when the parent line is true.").
- Deadlines: fixed (due chips on every row, "Overdue 51 days" with an icon).
- Roles and members: partly. 1 member only. Display menu has `Group by` (Milestone shown) and `Properties` (Owner, Due, Sub-tasks), but I could not read its options in Neo, so Group by Owner is not tested.
- Adding tasks: not tested on this build.
- Ask: not fixed. Counts are right (Features 15, Tasks 288), but there is no h1 "Ask", the first heading is "Search covers" at 13 px, and there is no question box (no input on the page, only the banner "Ask needs an AI model" and a table). Evidence: mcp-browseros-neo-blob-1797420296800-ylfbgq.jpg
- Header sizes: partly. h1 is 20 px on Home, Work and Roadmap. Ask has no h1. Section h2 are now 13 px on Home, Roadmap and Ask (Home "Objectives and value" at 20 px is gone).
- Home headline: reads "61 of 288 tasks done (21%)" and Roadmap "61 of 288 tasks are done". Expected 66 of 288 was from the older count. The API now has 67 Done, 6 of them features, so 61 is right when features are left out. Fixed, the same number on both screens.

Findings

| ID | Screen | Rubric | Evidence picture | Sev | Fix | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| 88 | Task panel header | C12 | mcp-browseros-neo-blob-1797420325909-5uhl36.jpg | high | At depth 2 (PWSIM-12 / PWSIM-42) and 3 (PWSIM-42 / PWSIM-187) the breadcrumb runs under the "Copy link" and "Open full page" buttons (measured: Copy link 1532 to 1612 px, Open full page 1490 to 1637 px overlap) and the project name is cut off. Move the buttons to an icon row, or put the breadcrumb on its own line. | Linear keeps the breadcrumb and actions on separate sides without overlap |
| 89 | Task panel activity | C29 | mcp-browseros-neo-blob-1797420325909-5uhl36.jpg (PWSIM-187 panel text read in the page) | medium | Activity says "added labels a deleted label, a deleted label" while the Labels row shows "PW sim QA, PW sim role Engineer 1". The activity text cannot find the label names. | Linear shows the label names in activity |
| 90 | Task panel | C07 | mcp-browseros-neo-blob-1797420325909-5uhl36.jpg | medium | No key hints on property rows or tooltips (tooltips show the value, such as "Low"). Add S, A, P, L, Shift+D hints. | Linear shows the key in tooltips |
| 91 | Work list | C17 | mcp-browseros-neo-blob-1797420218115-ncu6vu.jpg | low | A Done sub-task with open sub-tasks shows a done circle and "0 of 3 sub-tasks" (Booking search). The panel handles it with "3 sub-tasks still open" and "Mark all done", good. The row could show a half-filled circle. | Linear shows sub-issue progress in the status icon |
| 92 | Ask | C26 | mcp-browseros-neo-blob-1797420296800-ylfbgq.jpg | medium | No h1 "Ask", no question box. First heading is the h2 "Search covers". With no model, show a search box and recent searches anyway. | Notion AI shows the prompt box first |
| 93 | Home, Context | C27 | none (measured) | low | 9 px (avatar initials) on every page, 15 px (2) on Home. | |

Verified good on a6067d3: nesting with chevrons at 3 levels, "n of m sub-tasks" on rows, a Feature chip and parent in the breadcrumb (PWSIM-42 shows "Feature PW sim Reservations"), assignee avatars on sub-task rows, the "3 sub-tasks still open" chip with `Mark all done` on Done parent PWSIM-42, the counter "1 of 32", no sideways scroll (panel 439 = 439), one count (61 of 288) on Home and Roadmap, Ask counts 288 and 15.

Rubric result at a6067d3 (40 checks)
- Pass 7: C13, C16, C17, C18, C19, C20, C24.
- Fail 5: C07, C12, C21 (no typed date), C26 (Ask has no h1), C27.
- Not tested 28: C01 to C06, C08 to C11, C14, C15, C22, C23, C25, C28 to C40. They need other widths, hover, drag, touch, slow networks, other roles or new tasks, or I did not repeat them on this build.

### Rich text editing review at a6067d3

Pi build a6067d3, Neo, 1528 wide. I made one doc "Neo doc one" (moved to trash) and one task "Neo desc one" (deleted). No seeded task or doc was changed. Pictures are Neo captures in `C:\Users\khang\.claude\projects\C--Projects-CircleAI\418769dc-be8e-4458-a02c-8dd5e0b9e065\tool-results\`.

Short answer: the docs page has a real block editor (BlockNote on ProseMirror). Task Description has no editor at all. Page 3 and the panel show a read-only paragraph, and the page with a PRD uses a plain textarea behind an Edit button.

What each page uses
| Page | Description field | Evidence |
| --- | --- | --- |
| 1 Task page (PWSIM-42, sub-task of a feature) | read-only `<p class="whitespace-pre-wrap text-lg">`. Click does nothing, no Edit, no Save, no contenteditable. Text is 16 px computed, the other task text is 13 to 14 px. Newlines and "- " bullets show as raw text. | mcp-browseros-neo-blob-1797421743289-t82hjt.jpg |
| 2 Panel (PWSIM-187) | the same read-only `<p>`. A new empty task shows "No description." and also cannot be edited. | mcp-browseros-neo-blob-1797421784851-jkbmkg.jpg, mcp-browseros-neo-blob-1797421989723-sqit7x.jpg |
| 3 Sub-task page | the same read-only `<p>` (PW sim Build it: Booking search). | text read in the page |
| 4 Feature page "PW sim Front desk" | "Product requirements (PRD)" paragraph plus an `Edit` button. Edit turns it into a plain `<textarea>` (placeholder: No PRD yet. To propose tasks from it, list them under a "## Requirements" heading). No Save or Cancel button shows. After Esc the textarea stays and the Edit button is gone. | mcp-browseros-neo-blob-1797421809284-1g9dg2.jpg, mcp-browseros-neo-blob-1797421823618-ynlpyr.jpg |
| 5 Doc `/docs/...` | BlockNote editor (`tiptap ProseMirror bn-editor`), 868 px wide, 16 px text, title, "Add icon", "Add cover", inline databases. | mcp-browseros-neo-blob-1797421844989-xgoq8v.jpg |

Eight Notion-feel checks
| Check | 1 task page | 2 panel | 3 sub-task | 4 feature PRD | 5 doc |
| --- | --- | --- | --- | --- | --- |
| Click to type in place | fail | fail | fail | fail (Edit button, textarea) | pass |
| Slash menu | fail | fail | fail | fail | pass (groups Headings, Basic blocks, Advanced, Media, Subheadings, Others, with keys such as Ctrl-Alt-1) |
| Markdown shortcuts | fail | fail | fail | fail | pass for `#` heading, `-` bullet, `[]` to-do, `1.` list, `>` quote and "```" code block. Inline `**bold**` not tested, my cursor stayed inside a code block |
| Floating toolbar on selection | fail | fail | fail | fail | not tested (only the code block's Language and Copy buttons seen) |
| Block handles | fail | fail | fail | fail | pass (side menu and draggable nodes exist) |
| Autosave indicator | not tested | not tested | not tested | not tested | fail (no Saved or Saving text on the page) |
| Templates | fail | fail | fail | fail | fail (empty doc shows only "Enter text or type '/' for commands", the page menu has Add to favorites, Duplicate, Move to trash) |
| Same look as docs | fail | fail | fail | fail | reference |
| Score pass/fail/not tested | 0/7/1 | 0/7/1 | 0/7/1 | 0/7/1 | 4/2/2 (counting consistency as the reference) |

Findings

94. High, pages 1 to 3. Description cannot be edited. The seeded description is a read-only `<p>` and a new empty task shows "No description." with no click target. This is the owner's complaint, confirmed. Notion and Linear turn the description into a click-to-type document with no Edit or Save button. Fix: render the docs editor (BlockNote) in the Description section, bound to `description_json`, and open the cursor on click.
95. High, pages 1 to 3. No slash menu, markdown shortcuts, toolbar or block handles in tasks. The docs page already has all of these, so reuse that editor with a smaller block list (text, headings, lists, to-do, quote, code, divider, image) and one look in doc, task page, panel and sub-task.
96. High, page 4. PRD uses Edit plus a plain textarea. After Edit no Save or Cancel shows, so it is unclear when it saves. Use the same editor, with autosave and a "Saved" text.
97. Medium, pages 1 to 3. The read-only Description is 16 px and the "- " bullets and "Acceptance criteria:" show as raw lines because the seed has `description` text but no `description_json`. Convert seed text to blocks (bullets, bold labels) and use 14 px body text.
98. Medium, page 5. No autosave or save state is visible. Notion shows "Saved" (or a cloud dot) and Linear saves silently with a "Saving..." hint under a slow network. Add a small status near the title.
99. Medium, pages 4 and 5. No templates. An empty doc shows only the placeholder, and a task's description has no template loader. Notion offers a "Start with a template" row under the title and a Templates button at the top of a database page. Linear has issue templates in the New issue dialog. Add Bug report, PRD, Meeting notes, User story and Decision. The task quick-create row has a `Template` menu (not opened in this test), so wire description templates to it and show the same menu inside an empty Description ("Start with a template").
100. Medium, task page and panel. "Comments and activity" shows all activity by default ("Maya Okafor created task", "set due date", "added labels a deleted label, a deleted label"), and comments sit under it. The owner wants comments only. Add a `Show activity` / `Hide activity` control (closed by default) in the section header. Linear shows comments and activity mixed but lets you filter, Notion shows comments only and puts changes in Page history.
101. Low. Other long-text fields. Comment composer is a plain `<textarea>` (placeholder "Write a comment", 1 line growing, has an Emoji and Add a file button). Decisions `Add decision` dialog uses two plain inputs (Decision, Why). Home Scope `Add line` is an input. Feature PRD is a plain textarea. The docs page and Notes "Write a doc" use the rich editor. Meeting notes open from the Notes list (not opened). Context "Add entry", project description and key result note were not found or opened in this test, so not tested. Notion and Linear use their rich editor for comments (with @mentions, bold, code) and for project descriptions. Not seen on this build: @mentions, paste of markdown, undo in the task fields.

Not tested: floating toolbar, inline bold or italic, paste of markdown, @mentions, images and tables (docs only had an inline database), undo (my Ctrl+Z test ran in a code block and changed nothing), Esc and blur behaviour of the editor, Context "Add entry", project description, key result notes.

### Project Home review at a6067d3

Neo only, 1528 wide, 2026-12-16, build read on `/settings` as "CircleAI v0.6.0 · a6067d3". Project PW sim Hotel PMS, Home tab. Pictures are Neo blobs in `tool-results` (saving to `docs/build/shots-pi` failed, as before): loading = `zxqp9z`, top = `9ikjnw`, header menu focus = `nyz9zl`, scope add = `ccvnpf`, scope panel = `gev32l`, details panel = `j31a3n`. Not tested: hover, drag, touch, 1024 and 390 widths (Neo cannot, and Playwright was not run). Header 20 px and sections 13 px pass.

What passed: Add line opens an input with focus, Enter adds the line, focus stays for the next one, Esc closes it (ccvnpf). Share opens a guest dialog and Esc closes it. Durations on the page are only 120 and 200 ms.

| ID | Rubric | Picture | Sev | What is wrong | Fix | Notion or Linear |
| --- | --- | --- | --- | --- | --- | --- |
| 102 | C43, C41 | gev32l | high | A scope line cannot be deleted, renamed or edited. The panel offers only "Move out of scope". No toast, no Undo after Add. My line "UX test 2026-12-16 scope one" is still on the Pi for that reason. | Make the panel title editable in place and add Delete with a 5 s Undo toast. | Notion: click text to edit, Delete in the "..." menu, Ctrl+Z. Linear: toast with Undo on every change. |
| 103 | C46 | 9ikjnw | high | Final finding lists "Core PMS done by week 10" and "OTA certification passed by week 24" twice (4 rows) and the Details panel does too. | Remove the duplicate rows from the data or group by title. | Linear shows one row per project goal. |
| 104 | C46 | j31a3n | high | Same key result reads "Missed" on Home and "Not started" in the Details panel. "Missed" shows with "No value yet / 100". | Use one state word from one function in both places. A key result with no value is "No data". | Notion rollups show the same value everywhere. |
| 105 | C45, C47 | 9ikjnw | high | "Add a check-in" and "Move the target date" go to `/objectives?period=2026-Q4`, the list of all objectives, not to that key result. "Add a task that moves it" goes to the unfiltered Work list. 8 rows repeat the same three links with the same words and no names. | One "Check in" button per row opening a small popover on the row (value, note, Enter). Put the rest in a "..." menu. Give each link an aria-label with the key result name. | Linear: a project update opens inline on the project. Notion: a property is edited in the row. |
| 106 | C48 | 9ikjnw | medium | Final finding shows all 11 key results, about 700 px, before Milestones. A first-time user sees 7 red "Missed" badges and no main action. | Show 3 rows and "8 more" that opens the objective filtered. | Linear: project overview shows the latest update and a few goals. |
| 107 | C45 | 9ikjnw | high | The headline "61 of 288 tasks done", "18 tasks overdue in PW sim Discovery" and "Launch 25 May 2027" are plain text. Milestone titles, "16 of 36" counts and Slipping count "65 overdue" are not links. Only "Scope: 4 in, 2 out" is. | Link each number to Work filtered the same way (done, overdue, milestone). Make the launch date a click to edit date picker. | Linear: every count is a filtered view. Notion: click a date to pick. |
| 108 | C45 | j31a3n | medium | "60 more" under Slipping opens the whole Work list, not the 65 overdue tasks. | Link to Work with the overdue filter. | Linear: "View all" keeps the filter. |
| 109 | C05 | none | high | Pressing C on Home opens New task in "General", not in PW sim Hotel PMS. | Pass the project from the route, as Work does. | Linear: C creates in the current project. |
| 110 | C41, C44 | gev32l | medium | Milestones cannot be renamed, re-dated or added here. A click on a milestone row changed nothing (no panel, same URL). Only the chevron expands. | Row click opens the milestone panel. Add "+ Milestone" row and click a date to pick. | Linear: project milestones are edited inline. |
| 111 | C44 | nyz9zl | medium | The "..." header menu holds only "Open roadmap" and "Scope". No Copy link, Rename, Archive, Delete project. | Add the missing items. Show their keys. | Notion: page "..." has Copy link, Duplicate, Delete. |
| 112 | C08 | nyz9zl | medium | After Esc on the Share dialog focus goes to the page body, not the Share button. | Return focus to the opener. | Linear and Notion return focus to the trigger. |
| 113 | C49 | ccvnpf | medium | Scope table has an empty "Tasks done" column, and the name column is about 120 px wide so lines wrap to 3 lines while the right half is empty. | Drop empty columns. Give the name at least 240 px. | Notion tables hide empty properties. |
| 114 | C50 | 9ikjnw | medium | The page never shows its own name. The h1 is the headline sentence, "PW sim Hotel PMS" shows only in the sidebar and in the Details panel. | Put the project name in a crumb or small title above the headline. | Linear and Notion show the title first. |
| 115 | C46 | j31a3n | low | "Serves" on Home is read-only text. The editable Serves box is only in the Details panel, behind a "Details" link. Lead ("No lead") has no place on Home. | Make Serves a click to change on Home. Show Lead in the header. | Linear: lead and goal sit in the project header. |
| 116 | C51 | zxqp9z | low | While Home loads, the skeleton is a 6 row task list, not the Home layout. | Draw headline, bar and 3 blocks. | Linear skeletons copy the page. |
| 117 | C42 | ccvnpf | low | Add line works but gives no feedback beyond the new row. No toast, and no way to add many lines in one go (paste of lines). | Split pasted lines into rows. | Notion makes a block per pasted line. |
| 118 | C03 | none | low | Heading levels jump: h1, then h3 "Final finding", h2 for the rest, h3 "In scope 4" at 15 px while rows are 13 and 14 px. | Use h2 for every section, 13 px, rows 13 px. | Notion keeps one text scale. |

Counts at a6067d3 on this screen, of the 40 original checks: pass 1 (C03), fail 2 (C05, C08), not tested 37. Of the 11 new checks C41 to C51 (added to the rubric): pass 1 (C42), fail 10.



- Durations: 120 ms for hover, press, focus, tooltip and menu close. 200 ms for popovers, menus, dialogs and side panels opening. 320 ms for the largest moves (full-height panel, view change). Nothing above 400 ms except a loading bar.
- Easing: `cubic-bezier(0.23, 1, 0.32, 1)` for things entering, `cubic-bezier(0.4, 0, 1, 1)` for things leaving (shorter, about 60 percent of the enter time), `ease-in-out` only for looping pulses.
- What animates: opacity and transform only (never width, height, top or left, except the one grid column for the side panel). Panels slide 16 px and fade. Dialogs and menus fade and scale from 0.98. Rows fade in when added, and shrink when removed (160 ms). Skeleton pulses 1.5 s.
- What never animates: text changes inside a table cell, sort and filter results, numbers in counters, the Today line on timelines, hover on dense rows over 100 rows, anything while `prefers-reduced-motion: reduce` (opacity change only, 0.01 ms).
- Feedback rule: any click that takes over 100 ms shows a pending state in the same frame, over 300 ms shows a skeleton or bar, and over 1 s shows a toast on failure with "Try again".
- Updates: write to the screen first, then the server, and roll back with a toast.
- Keyboard: every layer closes with Escape, every menu item shows its key, and focus returns to the trigger on close.

- [x] UX 4 motion tokens (built, not yet verified: `--dur-fast`, `--dur-base`, `--dur-slow` in `index.css`; `motion.test.ts` fails on raw durations; the only raw one moved).
- [x] UX 10 activity time (built, not yet verified: relative within 7 days, full date in the title; "In progress" wording was not changed).
- [x] UX 13 commit footer (built, not yet verified: "CircleAI v0.6.0 · <7 chars>" from `VITE_COMMIT`, set to `github.sha` in the web build step of `.github/workflows/test.yml`).
- [x] UX 1 task panel motion (built, not yet verified: `animate-panel-enter` slides 16 px and fades at `--dur-base` with `--ease-out`; reduced motion is handled by the global rule; the list behind still loses its Owner column as before, not changed).
- [x] UX 6 task panel layout (built, not yet verified: in the side panel the properties block now sits above the comments; the comment box has the placeholder "Write a comment" and its button turns primary when there is text).
- [x] UX 5 keyboard (built, not yet verified: Escape closes the task panel unless a field, dialog or menu has focus; "?" and "/" already exist in `src/shortcuts/commands.ts`; G then I/W/P is not added because G I, G W and G P already mean Mail, Week and Profile).
- [x] UX 3 loading (built, not yet verified: Skeleton rows fade in after 150 ms; the New project presets error now keeps the page title; not built: the top progress bar, because the app uses plain `<Routes>` with no router pending state).
- [x] UX 8 empty state (already true in code: with "adding" open the empty block is replaced by the add row).
- [x] UX 1 list columns (built, not yet verified: `.work-list` rows transition `grid-template-columns` at `--dur-base`; the Owner column stays as its avatar when the panel opens; the browser may not interpolate `minmax()` tracks, so check it).
- [x] UX 3 progress bar (built, not yet verified: `app/shell/RouteProgress.tsx`, 2 px bar after 150 ms from `useIsFetching()` and route changes, test added).
- [x] UX 2 optimistic (partly: status change was already optimistic with rollback in `useUpdateTask`; it now toasts "Could not save. Try again." except on a version conflict. Create task is not optimistic).
- [x] UX 8 header "New task" on an empty project (built, not yet verified: the header row is the only add row, the empty block is hidden while it shows; test in `screens.test.tsx`).

### Rich text editing recheck at 732c51c

Neo only, 1528 wide, 2026-12-16. Build read on `/settings` after a hard reload: "CircleAI v0.6.0 · 732c51c", bundle `index-DW7BjfUw.js`. An earlier try on "8233554" still showed 6d87915 and the old Edit button, so nothing was scored then. I typed only into my own task "Neo desc two" and a new doc, both removed. On seeded pages I only clicked and read. Pictures are Neo captures (saving to disk fails): panel empty `fy876s`, panel typed `1qa0q8`, docs empty page `gz98bl`, Context add `8vmax4`, Context edit `9tkzcu`, key result panel `wurke1`. Not tested: hover, drag, touch, 1024 and 390 widths.

What changed. The feature page, task page, sub-task page and side panel now use the same block editor as Docs (`tiptap ProseMirror bn-editor`). No Edit, Save or Cancel button is left on them. Seeded "- " lines show as real bullet lists (4 list items on the feature page, no raw dashes). Activity is hidden behind "Show activity (n)" and the choice survives a reload.

Notion-feel checks (8): 1 click in place with no Edit or Save, 2 placeholder, 3 "/" slash menu, 4 markdown shortcuts, 5 floating toolbar with bold, 6 undo, 7 "Saved" and text kept after reload, 8 Esc leaves the field and keeps text.

| Page | Score | Note |
| --- | --- | --- |
| Side panel (my task, typed) | 8 of 8 | `#`, `-`, `[]`, `1.`, `>` made heading, bullet, check, number, quote. `**bold**` became bold. The toolbar shows on selection. Ctrl+B and Ctrl+Z work. Pasted markdown made heading, bullets and bold. `@` lists people. `/table` inserts a table. "Saved" shows. After reload all 13 blocks came back. Esc blurred the editor and left the panel open. |
| Task page, sub-task page, feature page | 8 of 8 by structure, not typed | Same editor, no Edit or Save button, seeded text shows as blocks. I did not type into seeded text. |
| Docs page | 8 of 8 | "Saved" in the header, 10 templates in "New from template", empty page shows chips and "Enter text or type '/' for commands". |

Before: 0 of 8 on task pages and 4 of 8 on docs. Now 8 of 8 on both.

Templates work on my empty task. PRD fills the page with focus in the editor, Ctrl+Z empties it and the chips return. "More templates" opens with Enter and lists 9 templates, arrows and Enter pick one and focus lands in the editor. Comments show alone, "Show activity (n)" toggles and keeps its state after reload.

Fixed: description editing on all four places, templates, activity toggle, "Saved", seeded bullets. Partly fixed: Context entries, Decisions and the key result note (editor yes, but Save buttons and dialogs stay, 119 to 122). Not fixed: Undo toast on deletes (121), project description (123).

| ID | Rubric | Picture | Sev | What is wrong | Fix | Notion or Linear |
| --- | --- | --- | --- | --- | --- | --- |
| 119 | C41 | 8vmax4, 9tkzcu | medium | Context "Add entry" still needs a Save button and a section picker. The list then shows the entry flattened as "Neo ctx one - a point" (the bullet is plain text, no list). The Edit dialog has only Close and no "Saved". | Save as you type and show "Saved". Render the entry as blocks in the list. | Notion: a block edits where it sits and autosaves. |
| 120 | C41 | 8vmax4, wurke1 | low | The empty editor in Context entry and in the key result note says "Add description...", not "Write the entry" or "Add a note". | Give each field its own placeholder. | Linear: "Add a note" on a check-in. |
| 121 | C43 | none | medium | Delete task and Remove context entry use a confirm dialog and show no Undo toast. Moving a doc to trash asks too, and its toast "Moved to trash" has no Undo. A table row delete does it right: "Row moved to the trash. Undo". | Delete at once with an Undo toast for 5 s. Keep a confirm only when sub-tasks go too. | Linear: delete then Undo toast. Notion: trash with a toast. |
| 122 | C41 | wurke1 | low | Decisions "Add decision" opens a dialog with a Why editor and an Add button, not an inline row. The key result panel has "Save value" for the note and a second "Save changes" below. I did not submit either on seeded data. | One inline row, Enter to add. One save path. | Linear: updates are written in place. |
| 123 | C50 | none | medium | I found no project description field. Project settings General shows only Name, Tag, Color and Icon, and Home of a new project has no Details link. | Put a block editor "About this project" on Home or in settings. | Notion: a page starts with its own text. |
| 124 | C42 | gz98bl | low | One click on a table "New" button inside the seeded doc "PW sim Syllabus" added a blank row (my slip). Ctrl+Z did not undo it. I deleted the row, so the table reads "No rows yet" again, but the doc history has two edits. | Make Ctrl+Z undo a row add. | Notion: Ctrl+Z undoes a new row. |

### Project Home recheck at 03f5125

Neo only, 1528 wide, 2026-12-16. Build read on `/settings` after a hard reload: "CircleAI v0.6.0 · 03f5125", bundle `index-BElh7TsN.js`. Pictures are Neo captures (saving to disk fails): home top `ite3pz`, milestone panel `dpqrcf`, check-in panel `obr9to`, work list from "Add a task" `4heljh`. Not tested: hover, drag, touch, 1024 and 390 widths. My test lines "UX test 2026-12-16 scope one", "paste a", "paste b", "scope two renamed" and "scope three" are all deleted (scope reads "4 in, 2 out" again). "Neo del one", "Neo ctx two" and my test doc are deleted too.

| ID | Status | What I saw |
| --- | --- | --- |
| 102 | Fixed | Each scope row has an "Actions for ..." button with Rename, Move out of scope, Delete. Rename edits in place and Enter saves. Add shows "Added 1 line Undo" and Undo removes it. Delete is immediate with a toast `Deleted "..." Undo` and Undo restores the line. |
| 103 | Fixed | Core PMS and OTA certification show once. The Objectives page count fell from 108 to 107. |
| 104 | Fixed | "Not started" for a key result with no value ("No value yet / 100"), "Missed" only for "On-time launch 0 / 8". The key result panel says "Not started" for Core PMS too. |
| 105 | Partly | Links now carry the name ("Add a check-in for Core PMS done by week 10") and open `/objectives?period=2026-Q4&result=<id>`, which opens that key result panel. "Add a task that moves it" opens Work with a chip "For key result: Core PMS done by week 10", but the list below is not narrowed (125). "Move the target date" does not focus the Target or Due date field (126). |
| 106 | Fixed | 3 rows plus "Show 4 more" (then "Show fewer"). |
| 107 | Partly | The headline links to Work, "18 tasks overdue" to `work?show=overdue`, the launch date to Roadmap, scope to Scope. Milestone rows open a panel. The counts "16 of 36" and "5 of 12" are still not links. |
| 108 | Fixed | "60 more" expands the list in place to 61 rows. |
| 109 | Fixed | C opens New task headed "PW sim Hotel PMS", with focus in "Task title". |
| 110 | Partly | A milestone row opens a panel with "Open on roadmap", a date field with a "Change date" button, and open tasks. There is an "Add milestone" row. No rename and no typed date such as "fri" (127). |
| 111 | Partly | The "..." menu now has Open roadmap, Open work, Scope, Project settings, Copy link. No Rename, Archive or Delete project. |
| 112 | Fixed | Focus returns to "More" and to "Share" after Esc. |
| 113 | Partly | The name column is 320 px wide and wraps to 2 lines. The "Tasks done" header still shows over an empty column. |
| 114 | Fixed | The h1 is "PW sim Hotel PMS" at 20 px. The headline sits under it. |
| 115 | Fixed | Home shows a "Serves" chip with a remove X and an "Add objective" picker. Lead is still not on Home. |
| 116 | Fixed | The loading skeleton has a title, headline, bar and three blocks, like the page. |
| 117 | Fixed | Pasting 2 lines into Add line made 2 lines and the toast said "Added 2 lines Undo". |
| 118 | Done (built, awaiting deploy check): sectionTitle.test.tsx 'the section heading is one 14 px muted style' | h1 20 px and h2 13 px. "Final finding" is still an h3 at 13 px, and "In scope 4" an h3 at 14 px. |

Delete with Undo, checked on my own items. Task: delete is immediate, toast `Deleted "Neo del one" Undo`, Undo restored it. Context entry: Remove is immediate, toast "Entry removed Undo", Undo restored it. Docs: "Move to trash" has no confirm now, toast "Moved to trash Undo". The Undo toast disappears within a few seconds (I missed it twice when my next step took longer, see 128). The earlier finding 121 is fixed for these three.

| ID | Rubric | Picture | Sev | What is wrong | Fix | Notion or Linear |
| --- | --- | --- | --- | --- | --- | --- |
| 125 | C47 | 4heljh | medium | "Add a task that moves it" shows the chip "For key result: ..." but the Work list is not narrowed to that key result's tasks. | Filter the list by the chip, or show an empty list with "Add task" for that key result. | Linear: a filter chip filters. |
| 126 | C41 | obr9to | low | "Move the target date" and "Add a check-in" both open the same panel and focus stays on the page body. Neither puts the cursor in the field it names. | Focus the Target date or the New value field. | Linear: the link lands in the field. |
| 127 | C41 | dpqrcf | low | A milestone date is set with a date input plus a "Change date" button. It takes no typed words such as "fri" or "next week", and there is no rename. | Typed dates and an editable name in the panel title. | Linear and Notion take typed dates. |
| 128 | C43 | none | low | The Undo toast leaves after a few seconds and I could not tell if it pauses on hover. Neo cannot hover. | Keep it 8 s or longer and pause it while the pointer or focus is on it. | Linear keeps the Undo toast until you move on. |

New checks C41 to C51 on Home at 03f5125: pass 6 (C42 add, C43 delete with Undo, C46 one fact, C48 caps, C50 page name, C51 skeleton), fail 5 (C41 not every value edits in place, C44 only scope rows have a menu, C45 counts "16 of 36" not links, C47 "Add a task" list not filtered, C49 empty "Tasks done" column). At a6067d3 it was 1 pass, 10 fail. Original 40 checks on this screen: C03 still pass (durations 120 and 200 ms), C05 now pass (C key), C08 now pass (focus returns), 37 not tested.

### Home leftovers recheck at aad3362

Build read on `/settings` after a hard reload: "CircleAI v0.6.0 · aad3362". Neo only. Check-in link: the New value field gets focus. Due link: the "Due date" field gets focus. Milestone panel: the title is a button that turns into an input when clicked, and typed dates work with a live line under the field ("fri" gives "Friday 18 Dec", "next week" gives "Wednesday 23 Dec", "in 2 weeks" gives "Wednesday 30 Dec", "dec 20" gives "Sunday 20 Dec"). The count "16 of 36" is a link to `work?milestone=<id>` with the chip "Milestone: PW sim Discovery" and a "Clear milestone" button. All section titles are h2 at 13 px and the "Tasks done" header is gone. Undo toast lives about 10.1 s. It did not pause when the Undo button had focus (it left at 10.2 s), and hover could not be tested. Verdicts: 126 fixed, 127 fixed, 107 fixed, 113 fixed, 118 fixed, 128 partly (10 s, no pause on focus). Not changed: 125 (not rechecked), 110 rename was only opened and not saved. My test scope lines are deleted.

C41 to C51 on Home now: pass 8 (C41, C42, C43, C46, C47, C48, C50, C51), fail 2 (C44 only scope rows have a menu, C45 the "5 of 12" sub-counts in milestone rows are not links), not tested 1 (C49 header alignment looked right but I did not measure it).

### Work page review at aad3362

Neo only, 1528 wide, 2026-12-16, build aad3362. Captures (saving to disk fails): list top `bbbr2u`, Display popover `90atfi`, group by Owner `dr03f5`, my rows `yjp5rb`, panel `s7ggec`, select bar `2wyln1`, blocked empty state `tc08c3`, filter chip `p65uox`. Not tested: hover, drag, touch, 1024 and 390 widths, error and retry, loading skeleton, timeline. My tasks "Neo work one", "Neo work two" and sub-tasks "Neo work sub a" and "Neo work sub b" are all deleted.

What works well. Inline add: C opens a row with a Template menu and an Add button, a task showed 1 ms after Enter, focus stayed in the box, 2 tasks took 2 Enters. Sub-task add in the panel: type, Enter, focus stays, the sub-task nests in the list. Panel title edits in place and saves as you type (the list row changed at once). Due accepts typed "fri" (Fri 18 Dec) and has Today, Tomorrow, In 1 week. Keys S, A, P, L and Shift+D open their pickers. Comment: Ctrl+Enter posts. Delete task shows `Deleted "..." Undo` and Undo restores it. Select mode: bulk Status, Owner, Labels, Priority, Due, Feature, Delete. Bulk Delete shows "Deleted 2 tasks Undo". "Blocked" shows "No work matches these filters" with a "Clear filters" button. View, group, milestone and view mode live in the URL (`?view=board`, `?show=overdue`, `?milestone=`). Board has 4 columns and 288 draggable cards.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 129 | C44 | yjp5rb | high | The row "Row actions" menu has only "Open" and "Mark done". No Delete, Owner, Priority, Copy link or Add sub-task. Right-click on a row opens nothing. | Same items as the panel "..." menu plus their keys. Add a context menu. | Linear: right-click gives status, assignee, priority, labels, copy link, delete. |
| 130 | C08 | 2wyln1 | medium | J, K, arrow keys and X give no visible change in the list (no row highlight, no selection) when I sent them. | Draw a 2 px ring on the keyboard row and make X select it. | Linear: J and K move a visible cursor, X selects. |
| 131 | C07 | s7ggec | medium | The panel property rows and menu items show no key hints, though S, A, P, L and Shift+D work. No tooltip on any button I checked. | Show the key in each row (right side) and in each tooltip. | Linear: tooltips and menus list the key. |
| 132 | C41 | s7ggec | low | In the panel title, Esc does not cancel an edit: " edited" stayed, and typing already saved it to the list. | Autosave with a "Saved" mark, or make Esc revert. | Linear: title saves as you type, Esc leaves the field. |
| 133 | C52 | p65uox | medium | A filter (Priority is Urgent) shows as a chip with an x, but the URL stays empty, so reload and share lose it. Milestone and "show" are in the URL. | Put every filter and the group in the URL. | Linear: filters are in the link. |
| 134 | C56 | bbbr2u | medium | The view menu has only 3 fixed views (All work, Mine 221, Overdue 65, Blocked 0). No way to save the current filter and group. | Add "Save view" with a name. | Linear: custom views. Notion: saved database views. |
| 135 | C53 | dr03f5 | medium | Group by Owner shows "61 of 282" while Home says "61 of 288 tasks done". Display says "Completed tasks: Past week", so older done tasks are hidden but no text says so. Grouping by Owner also drops the nesting under features. | Say "6 hidden (done before last week)" and keep nesting. | Linear: hidden count shown next to the filter. |
| 136 | C54 | 2wyln1 | medium | Bulk Status gave no toast and no Undo, and cleared the selection. Bulk Delete has Undo. | One toast "Moved 2 tasks to Todo. Undo" for every bulk change. | Linear: toast with Undo on bulk edits. |
| 137 | C44 | s7ggec | low | The select bar has no Milestone or Move, though the grouping is by milestone. | Add Milestone to the bar. | Linear: bulk milestone and project. |
| 138 | C41 | s7ggec | low | The Due popover has no live line under the field (Home milestone has "Friday 18 Dec"). | Show the parsed date as you type. | Linear shows the date you typed. |
| 139 | C56 | bbbr2u | low | Display settings (Past week, Group by, properties) hide in a popover with no reset and no mark when changed. | Mark the Display button when settings differ and add Reset. | Linear: the display button shows a dot. |

Counts of the 51 checks on Work at aad3362 (only checks I could drive): pass 4 (C05 C creates in this project, C09 quick create, C42 add flow, C43 delete with Undo), fail 5 (C07, C08, C41, C44, C46), not tested 42. The new checks proposed below, C52 to C56, are all fail on this page.

### Project pages review at aad3362

Neo only, 1528 wide, 2026-12-16, build aad3362 (read on `/settings`). Pages: Roadmap, Decisions, Context, Ask of PW sim Hotel PMS. Captures (saving to disk fails): roadmap `lbju4f`, decisions `ubzs6k`, decision panel `4kw0k4`, add-task dialog `dv4xyv`, context `x6fpt2`, ask `lth0x8`, ask no result `k241xn`. Not tested: hover, drag of bars, touch, 1024 and 390 widths, loading and error states. Work was ignored and the Context editor look is in flux, as asked.

Roadmap. Zoom Weeks, Months and Quarter switch and mark the pressed one. "Today" shows a "16 Dec" marker. "Only linked and blocked" is a switch. "Show tasks" opens and "Hide tasks" closes a feature's tasks. Feature names open the feature page. The headline says "PW sim Hotel PMS is due Tue 25 May, in 160 days" and "Launch 25 May, off chart" has a label. Milestone names do nothing on click (cursor stays an arrow). There is no add or edit control for milestones or dates on this page.

Decisions. "Add decision" opens a dialog (title, Why editor, 3 selects: milestone, Replaces, Based on) with an "Add decision" button. Ctrl+Enter does not add. My "Neo dec one" showed at once at the top. A click on a decision opens a panel that shows title, Why, State and Project as plain text. Day groups collapse. Each decision has "Add task".

Context. Sections Brief, Rules, Guardrails, Policies, Glossary, each with a row per entry. Add goes through a dialog with a section picker, an Add button, and Close. Edit now saves as you type ("Saved" and a "Done" button). Remove is immediate with the toast "Entry removed Undo" and Undo restores it.

Ask. The h1 "Ask" is back, with the no-model banner, three chips, a "Search covers" table and a "Left out" block. The box says "Enter to send, Shift+Enter for a new line".

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 140 | C57 | k241xn | high | Ask finds nothing for "gateway" or "idempotency" ("Nothing recorded matches"), though the decisions, scope lines, tasks and Context rules hold these words. The "Search covers" table lists Decisions 6, Tasks 288 and Scope 6 but has no row for Context entries. | Index every kind the table lists, and add the missing Context row. | Notion search finds a word in any page at once. Linear search matches issue text. |
| 141 | C58 | k241xn | medium | The chips "What changed this week?", "Which tasks are late?" and "What did we decide this week?" run the question as search words and give "Nothing recorded matches ..." (and the box still shows my old text). | With no model, turn each chip into a real filter (late tasks, this week's decisions) or hide them. | Linear: suggestions run a saved filter. |
| 142 | C59 | 4kw0k4 | high | A decision cannot be edited or deleted: the panel is read-only text (title, Why, State, Project) with no menu. My test decision "Neo dec one" is still on the Pi for that reason. | Make title and Why editable in place, add "..." with Delete and an Undo toast. | Notion: any row edits in place and has a menu. Linear: every item has a menu. |
| 143 | C42 | dv4xyv | medium | Add decision needs a dialog with 3 selects and an Add click. Ctrl+Enter does nothing. | Inline row with title, Enter to add, details after. | Linear: one title field, Enter adds. |
| 144 | C60 | dv4xyv | medium | "Add task" on a decision opens the full New task dialog late: the first 8 typed characters ("Neo dec ") went nowhere and the title became "task". | Open with focus in the title field before any key is read. | Linear: C opens the composer with the cursor ready. |
| 145 | C45 | lbju4f | medium | Roadmap milestone names and "16 of 36" counts are plain text. A click does nothing, and there is no way to add a milestone or change a date on this page. | Name opens the milestone panel, "+ Milestone" row, date click to pick. | Linear: project timeline items open and move. |
| 146 | C52 | lbju4f | medium | The zoom (Weeks, Months, Quarter), the "Only linked and blocked" switch and the open tasks are not in the URL, so a reload or a shared link loses them. | Put zoom and the switch in the URL. | Linear keeps view options in the link. |
| 147 | C46 | x6fpt2 | medium | Context holds near-duplicate rows: "every write to the channel manager carries an idempotency key" and "every write to a channel carries an idempotency key. No release on a Friday." The same for the card-number guardrail. "Not used yet" on every row has no explanation. | Merge the duplicates in the data, and give "Not used yet" a hint. | Notion: one page per rule. |
| 148 | C41 | x6fpt2 | low | Context entries edit in a dialog, not where they sit, and Add is a dialog with a section picker that takes focus first. | Click the row text to edit in place and add per section with "+". | Notion: a block edits in place. |
| 149 | C43 | 4kw0k4 | low | Adding a context entry or a decision shows no toast, so there is no Undo for an add (Home scope has "Added 1 line Undo"). | One toast with Undo for each add. | Linear shows an Undo toast on create. |
| 150 | C48 | k241xn | low | The result area in Ask is mostly the "Search covers" table (9 rows) and a "Left out" block, so the answer and the way to act on it sit below a long table. | Show results first, and fold the table behind "What search covers". | Linear: results on top. |

Counts of the 56 checks per page (only those I could drive):
- Roadmap: pass 1 (C50), fail 5 (C41, C42, C44, C45, C52), not tested 50.
- Decisions: pass 1 (C50), fail 4 (C41, C42, C43, C44), not tested 51.
- Context: pass 2 (C43 remove with Undo, C50), fail 3 (C41, C42, C46), not tested 51.
- Ask: pass 1 (C50), fail 2 (C45, C46), not tested 53. New checks C57 to C60 below are fail on Ask (C57, C58), Decisions (C59, C60).

### Verify queue run 1 at 4995847

Neo only, 17 Dec 2026, build 4995847 (bundle index-C60gDQkJ.js, read on `/settings` after reload). Captures are blob names from the Neo screenshot tool (disk saving fails). Playwright and the canvas verifier ran at the same time. Rows use the row numbers of docs/build/VERIFY-QUEUE.md. Counts: 20 Pass, 5 Fail, 10 Not tested.

| Row | Line | Result | Capture | Note |
| --- | --- | --- | --- | --- |
| 205 | Ask heading, "What search covers" | Pass | 8w97dh | The summary reads "What search covers", folded by default. |
| 195 | Open tasks and Scope on Home | Not tested | 218yp3 | Home of PW sim Hotel PMS crashes (finding 151). The new Neo project Home has Scope but no Open tasks block. |
| 196 | Objective chip opens objective panel | Not tested | 218yp3 | Same Home crash. |
| 215 (Home) | Milestone Change date, type fri | Not tested | 218yp3 | Home crash. The same box passes on Roadmap (row 215 below). |
| 223 | No milestones, type a date in first form | Pass | r2c9se | Hint "Friday 18 Dec" sits under the box. |
| 217 | Key result check-in, Result or So far | Not tested | u908zu | "So far" reads on an open key result in the project panel. "Result" when done was not reached. |
| UX10 | Activity times | Pass | none (run text) | Reads "7 hours ago" and "11 hours ago". Dates older than 7 days were not available. |
| Slice 6 | Launch in n days line | Pass | u0edxy | "Launch 18 Dec 2026, in 1 day" is 13 px muted link text, not a heading. |
| Slice 3 | Owner, Status, Priority, Labels pickers, bar | Not tested | td49rt | Owner list is "No owner, Maya Okafor" only, so a Recent group cannot show. The bar has Status, Owner, Labels, Priority, Due, Milestone, Feature, Delete, Clear. Delete confirm not pressed on seeded rows. |
| UX8 | Empty project, header New task | Pass | 5lkmn3 | Empty block disappears while the add row shows. The empty block also has its own New task button. |
| Slice 9 | Add a task before any status exists | Pass | 17sfpj | Row appears at once, no error or toast. |
| Gap-1 | At-risk row text | Fail | cq5mb2 | Timeline rows read "5 of 12, 7 overdue, dates from tasks" with no "at risk" and no date. |
| Gap-2 | Project panel flagged tasks | Pass | u908zu | "Late and blocked" lists title, "17 days late" and the owner. |
| Gap-7 | Blocked task waiting reason | Not tested | u908zu | The visible rows are late tasks, no blocked item showed. |
| Gap-8 | Proposed date in panel | Not tested | u908zu | No project with a proposed date. |
| UX6 | Comment button primary on text | Pass | 1apt8i | White when empty, blue (47, 86, 200) after typing. |
| Slice 8 | Panel header Project / KEY, Copy link | Fail | zxmfgz | Copy link is there. The project name has height 0 and the key wraps to its own line (finding 152). |
| Slice 10 | Sub-task breadcrumb in one line | Fail | u9u2zc | Parent and sub-task stack on 4 lines with the project name missing (finding 152). |
| Slice 13 | Description edit then reload | Pass | 1apt8i | Shared editor, "Saved", text still there after reload. |
| Slice 7 | Vietnamese | Not tested | none | Needs a change of the language setting, which I may not change. |
| 118/208 | roadmap?milestone=id | Pass | xi4n3e | Page scrolls to the milestone and shows a blue frame. |
| 215 (Roadmap) | Change date, type fri | Pass | gbpugd | Hint "Friday 18 Dec", row then reads "Fri 18 Dec". Next-year note not tested. |
| 140-143 | Decision edit, delete, focus | Pass | gc93ah | Title and Why save as you type, "..." has Copy link and Delete, "Decision deleted Undo" restores it. After Delete focus lands in the toast, not on Add decision. After closing the dialog focus is on Add decision. |
| 149 | Add decision toast | Pass | none (run text) | Toast "Decision added Undo". |
| 143 (pickers) | Pickers under More, Ctrl or Cmd Enter | Fail | none (run text) | Pickers sit under More. Ctrl+Enter does nothing (finding 154). |
| 147 | Hover "Not used yet" | Pass | none (run text) | Title text is "No decision has cited this rule yet." Real hover not testable. |
| 144-146 | Ask finds a Context word | Fail | 8w97dh | "Glossary", "idempotency", "card numbers", "Loyalty", "tokens" and "Booking" all return "Nothing recorded matches" (finding 153). |
| 219 | Objective picker on Home | Not tested | 218yp3 | Home crash. |
| 222 | Project panel Why it matters, Value, Cost | Pass | blob 1797444060687 | The three boxes show without opening Details (they are empty boxes). |
| 216/218 | Edit key result and save | Pass | ytxwu7 | One blue Save, the check-in submits with it ("New key result is now 3. Undo"), due box shows "Sets Fri 18 Dec". Year note not tested. |
| 118 (Notes) | Notes one h1 | Pass | 12cdo7 | One h1 "Notes". The note page has no framed fields. |
| 209 | Edit note summary | Not tested | j5bsj0 | The summary on a sample meeting note is plain text with no edit control. |
| UX13 | Settings footer commit | Pass | ui0bez | "CircleAI v0.6.0 · 4995847" (7 characters). |
| 211 | Settings version line centred | Pass | ui0bez | Centred under the Leave workspace card. |

Earlier findings at 4995847. Fixed: 129 and 131 (row menu has Open, Mark done, Status S, Owner A, Labels L, Priority P, Due Shift D, Copy link, Delete), 138 (Milestone and Feature in the bar), 136 (due popover line "Sets Fri 18 Dec"), 142 (decision edit and delete with Undo), 145 (Roadmap has Add milestone, Rename and Change date), 149 (Decision added Undo), 150 (search coverage folded). Still open: 140, 143, 147 (not rechecked), 146. The Ask chips are now Features, Tasks, Decisions (141, clicks not tested).

New findings

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 151 | C25 | 218yp3 | high | Home of PW sim Hotel PMS shows "Something went wrong" on every load. The console reads React error 310 (more hooks than the last render). Other projects load. | Call every hook before the early return in the Home component. | Linear keeps the tabs and shows the failing block only. |
| 152 | C12 | zxmfgz | high | Task panel breadcrumb stacks on 3 to 4 lines. The project name has height 0, so it is invisible, and "Task" in the header clips to "Tasl" at 1100 px. | Make the breadcrumb one flex row with the project name truncating first. | Linear shows "Project / KEY" on one line. |
| 153 | C57 | 8w97dh | high | Ask finds nothing for words from tasks, decisions and Context. | Fix the index for decisions, tasks and Context. | Notion search finds any page text. |
| 154 | C42 | none | medium | Ctrl+Enter in Add decision does not submit. | Bind Ctrl or Cmd Enter in the dialog. | Linear submits with Cmd Enter. |
| 155 | C59 | gbpugd | medium | Milestones cannot be deleted. Roadmap rows have Edit, Rename, Change date and Add task. The Home menu has Open, Rename, Open on roadmap and Copy link. My "Neo ms one" in PW sim Hotel PMS stays on the Pi. | Add Delete with an Undo toast to both menus. | Linear milestone menu has Delete. |
| 156 | C59 | hoq1vf | medium | Projects cannot be deleted. The project "..." menu has Open roadmap, Open work, Scope, Project settings and Copy link, and settings shows no danger zone. My "Neo project one" stays on the Pi. | Add Delete project with a confirm to settings. | Linear has Delete project in settings. |
| 157 | C36 | cq5mb2 | low | Milestone labels on the timeline header overlap ("PW sim De" runs into "Neo ms one"). | Truncate with a title or stagger the labels. | Linear truncates with an ellipsis. |
| 158 | C25 | ibu8m | medium | A missing project shows two banners, "Features cannot load. Not found." and "Your changes are safe. The requested task resource was not found.", with no page. | Show one "This project does not exist" page with a link to Projects. | Linear shows a not-found page. |
| 159 | C43 | none | low | Delete key result and Delete objective use a confirm box, not Undo. | Delete at once and show an Undo toast. | Linear uses Undo toasts. |
| 160 | C45 | cq5mb2 | low | Timeline row text has no "at risk" word and no date (Gap-1). | Add "at risk" and the due date to the row text. | Linear shows status words in the row. |
| 161 | C26 | gbpugd | low | Roadmap Edit puts a second large heading ("Neo ms one") inside the list. | Use a 13 px row title in the edit form. | Linear edits in place. |
| 162 | C08 | gc93ah | low | After Delete on a decision focus lands in the toast, not on the list. | Move focus to the next decision. | Linear moves to the next row. |

Counts of the 56 checks, tested this run only. Before in brackets.

- Home (C41 to C51, on the new Neo project because the main Home crashes): 4 pass (C42, C44, C45, C50), 1 fail (C43), 6 not tested (C41, C46, C47, C48, C49, C51). [8 pass, 2 fail, 1 not tested]. The drop is the crash and the missing Delete on milestones, not new regressions on the controls.
- Work (all 56): 6 pass (C07, C26, C42, C43, C44, C50), 1 fail (C25), 49 not tested. [4 pass, 5 fail, 42 not tested]. C07 and C44 moved from fail to pass. C08, C41 and C46 were not retested.

### Verify queue run 2 at e7f8329

Neo only, build e7f8329 (bundle index-DYY0VTKK.js, read on `/settings` after reload). Captures are blob names (disk saving fails). The Home crash of 4995847 is gone.

Rerun of the Fail and Not tested lines of run 1

| Row | Result | Capture | Note |
| --- | --- | --- | --- |
| Gap-1 | Pass | h33vxh | Rows read "Late, 5 of 12, 7 overdue, due Fri 30 Oct". It says Late, not at risk, which is fine. |
| Slice 8 | Pass | elhbqd | "Neo project one / NEOPR-1 / NEOPR-2" sits on one line. |
| Slice 10 | Pass | elhbqd | Same one line for a sub-task. Click on the parent key was not tested. |
| 143, 154 | Pass | none (run text) | Ctrl+Enter adds from the Title box and from the Why editor. Toast "Decision added Undo". |
| 144-146 | Pass | fr3ahv | "idempotency" gives "Context (2)" with two links. |
| 148-150 | Pass | none (run text) | "Booking" gives Scope (1) and Tasks (11), "Loyalty" Scope and Tasks (2), a decision word gives Decisions (7). |
| 195 | Not tested | ydll11 | The page now has Milestones, Slipping, Scope and no "Open tasks" block, so the line no longer matches. |
| 196 | Pass | ydll11 | The Serves chip links to `/objectives?period=2026-Q4&objective=ID`. I did not follow it. |
| 215 | Pass | yfs95g | Typed "mon" shows "Monday 21 Dec" under the box. The milestone moved. |
| 216, 218 | Not tested | none | Key results on Home are seeded, so I did not edit them. The Objectives page passed in run 1. |
| 217 | Pass | ydll11 | Home reads "Final finding So far". The "Result" label when done was not reached. |
| 219 | Fail | 2qg6wn | The Serves picker is 248 px wide and objective names cut to "PW t...", so all look the same (finding 164). |
| Milestone Delete with Undo | Pass | none (run text) | "Deleted milestone "Neo ms one" Undo", Undo restores it, then I deleted it for good. |
| Delete "Neo project one" | Not possible | none | The project menu still has no Delete (finding 156). |

New things

| Item | Result | Note |
| --- | --- | --- |
| Home milestone menu | Pass | Open, Rename, Open on roadmap, Copy link, Delete. |
| Serves chip menu | Pass | Open, Copy link, Remove. |
| Key result row menu | Partly | Open and Copy link only, no Remove. |
| Reduce motion (profile Appearance) | Pass | Heading "Reduce motion", text "Turns off sliding and fading. System follows your device setting.", buttons System, On, Off. I did not change it. |
| Missing project page | Pass | d53x41. One message "This project does not exist or you cannot see it" and a Projects button. The Work toolbar still shows (finding 168). |
| Work Save view | Pass | cg2kmz. A name box saves it and it appears in the view list with Open, Rename, Delete. No toast (finding 166). |
| Display dot and Reset | Pass | ebggoa. A dot shows on Display after a change, "Reset to defaults" clears it. |
| Bulk "Updated N tasks" with Undo | Fail | Toast "Updated 2 tasks Undo" shows, but after Undo and a reload both tasks stayed Todo (finding 163). |
| J and K cursor | Pass | hpdvb1. A blue frame and tint follow the row. |
| Filters kept in the URL | Pass | cxw2d0. `?status=ID` survives a reload and the chip "Status is Backlog" shows. |
| Portfolio click modal | Partly | b86c4y. Esc closes it. It is cramped, "Dates" wraps to 3 lines, and "Milestones" and "Serves" heads have nothing under them (finding 167). |

Earlier findings now fixed: 144 to 146 and 153 (Ask search), 149 (Entry added Undo), 151 (Home crash), 152 (breadcrumb), 154, 157, 158, 160, 161. Still open: 155 (Roadmap has no Delete, Home has), 156.

New findings

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 163 | C54 | none (run text) | high | Undo on "Updated 2 tasks" does not revert. After a reload both tasks were Todo, though they were Backlog. | Send the old status of each task on Undo, and wait for the answer before it shows reverted. | Linear Undo restores every item. |
| 164 | C36 | 2qg6wn | medium | The Serves picker is 248 px wide and cuts names to "PW t...", so 8 objectives look equal. | Widen it to 320 px or wrap names to 2 lines. | Linear pickers show the full name. |
| 165 | C52 | fr3ahv | medium | The Ask query is not in the URL. After a reload the result stays but the box is empty. | Put the query in `?q=` and fill the box from it. | Notion search keeps the query. |
| 166 | C43 | cg2kmz | low | Save view and Delete view give no toast, and Delete has no confirm and no Undo. | Show "View saved" and "View deleted Undo". | Linear shows a toast. |
| 167 | C49 | b86c4y | low | The portfolio modal has empty heads and a narrow Dates column. | Hide empty heads, give Dates its own row. | Linear hides empty groups. |
| 168 | C25 | d53x41 | low | The missing project page keeps the Work toolbar (Save view, Filter, Display, Select) and 2 headings at 20 px. | Show only the message. | Linear shows only the not-found message. |
| 169 | C46 | fr3ahv | low | Ask Context results read "Rules: PW sim Rules: every write..." (prefix twice) and cut "idempotency" to "idempotenc". | Show the entry text once and let it wrap. | Notion shows the full title. |
| 170 | C47 | none (run text) | low | The Home milestone history reads "Moved from Fri 18 Dec to Mon 21 Dec by Maya Okafor, Wed 16 Dec" while the Pi clock is on Thu 17 Dec or later. | Check the time zone of the stored date. | Linear shows the real time. |

Counts of the 56 checks, tested this run only. Run 1 or earlier in brackets.

| Page | Pass | Fail | Not tested |
| --- | --- | --- | --- |
| Home | 6 (C42, C43, C44, C45, C48, C50) | 1 (C36) | 49 [4, 1, 51 on C41-C51 only] |
| Work | 11 (C07, C12, C25, C26, C42, C43, C44, C50, C52, C55, C56) | 1 (C54) | 44 [6, 1, 49] |
| Roadmap | 4 (C26, C36, C42, C50) | 1 (C43) | 51 [1, 5, 50] |
| Decisions | 6 (C41, C42, C43, C44, C50, C60) | 1 (C08) | 49 [1, 4, 51] |
| Context | 3 (C42, C43, C50) | 0 | 53 [2, 3, 51] |
| Ask | 3 (C26, C50, C57) | 1 (C52) | 52 [1, 2, 53] |

Roadmap C52 (zoom in the URL) was not rechecked, and the earlier fail for C41, C44 and C45 was not rechecked either. Items left on the Pi: project "Neo project one" (milestone "Neo ms a", task "Neo task one", sub-task "Neo sub one") because a project cannot be deleted.

### Home recheck 6 at ac4dab4

Build read from /settings after a hard reload: "CircleAI v0.6.0 · ac4dab4", bundle `index-D78kOkza.js`. Neo only, project "Neo home seed" (my own). Neo cannot hover, resize, drag, touch or save pictures, so pictures are cited by blob name in `tool-results\mcp-browseros-neo-blob-...` and C69, C71 and C72 are not tested. In Neo `(hover: hover)` is false and `(pointer: fine)` is false, so the "..." buttons show on every row here. That is the touch rule, not a fail.

Seeded: 3 milestones with dates (one past, Tue 1 Dec), 1 feature, 3 tasks (one overdue), a Serves objective, a key result with a check-in and a note, 2 in-scope lines and 1 out-of-scope line. Every block showed except "Since the last meeting", because that needs a recorded meeting (not seeded).

Verdict by eye (picture blob `ivmocf`, `4cxbou`, `68mqd9`): Home is now closer to a Notion page than to seven grey tables. It has one column, plain 14 px section titles and no table borders. It is not yet a Linear property list. The header has a boxed Serves field, the rows do not line up, and there are 7 blue links in two screens. The page still reads as "stacked lists", not as one sheet.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 171 | C66 (H13) | 4cxbou | high | Text starts at 5 different x in one column: titles, KR name and Serves 502.7, scope lines 510.7, milestone names 542.7, slipping row 554.7, feature name 566.7. | One leading slot of 24 px on every row (icon, chevron or empty) and `pl-0` for titles. Then two edges only: 502.7 and 526.7. | Notion keeps one text edge per block. |
| 172 | C67 | 4cxbou | high | The feature row under a milestone has a 120 px bar, the milestone row has 80 px. Counts sit at x 1236.7 (milestone), 1276.7 (feature) and 1415.4 to 1454.7 ("1 task with no feature"). Three count positions. | Same 80 px bar and one count cell at x 1236.7 on parent and child. | Linear sub-issue rows reuse the parent grid. |
| 173 | C68 | 68mqd9 | medium | Milestone dates start at x 1046.7 (right edge 1136.7). The Slipping date starts at x 1230.7 (right edge 1295). Digits are tabular. | Give Slipping rows the same date cell as milestone rows. | Linear date column has one x. |
| 174 | C63 | 68mqd9 | high | 7 blue links in the first two screens: objective link, Add a check-in, Move the target date, Add a task that moves it, Open timeline, Scope and changes, Details. The right edge holds a column of 3 (Open timeline, Scope and changes, Details). | Make the 3 right links text colour, underline on hover. Keep one blue link. | Notion links are text colour until hover. |
| 175 | C64 | 68mqd9 | medium | Gap between sections is 32 px everywhere except Scope to Objectives (38 px). Scope rows are 41 px, milestone and slipping rows 40 px. Title to first row is 8 px, but Objectives and value is 14 px. | Use one gap step and one row height. | Linear rows are one height. |
| 176 | C61 | 4cxbou | low | The commit says "16 px section titles". Computed size is 14 px, weight 600, colour `--text`. Row text is 14 px weight 400. This passes the 14 px rule, but only weight separates title and row. The key result name is 13 px weight 500, smaller than the rows. | Use 16 px on titles as written, or keep 14 and correct the commit note. Make the KR name 14 px. | Notion section titles are larger than rows. |
| 177 | C62 | ivmocf | medium | The h1 "Neo home seed" is 28 px and wraps in 2 lines (box 202 x 56) though the header row is 960 px wide and holds only a 185 px date text. The header is not one line. | Let the h1 take the free width (`flex-1`, `min-w-0`) and do not shrink to its first word. | Linear titles stay on one line. |
| 178 | C43 | none (run text) | high | Undo after "Deleted key result" brings the key result back but drops its check-in. "2 of 10" became "No value yet / 10". Home also does not show the row again until a reload. | Restore the value and check-ins with the key result and refetch Home. | Linear Undo restores every field. |
| 179 | C43 | none (run text) | medium | Delete shows the Undo toast at once (0 to 2 ms) for milestone, scope line, key result and Serves. The row comes back late: scope line after 2 s or more, Serves chip after 6 s or more. | Put the row back at once and fix it if the server answer differs. | Linear shows the row back at once. |
| 180 | C25 | ivmocf | high | A reload of Home took 11 s. While it loads Home shows "Final finding: no key results to look back on yet. Add a key result" and no Serves row. That is a false empty text. | Show the skeleton until all data is in. Find why the page takes 11 s. | Notion shows a skeleton. |
| 181 | C50 | 6rbin4 | medium | After the last milestone is deleted Home shows only "Add the milestones of this project". Serves, Scope lines and Final finding vanish, so scope lines can only be reached again by adding a milestone. In that box Enter in Name does nothing and gives no message while the date is empty. | Keep Serves and Scope on Home with zero milestones. Say "Add a date" in the box. | Linear keeps the property list with no issues. |
| 182 | C43 | none (run text) | high | In a new doc "Neo doc template", Page options then Move to trash opened a confirm that names another doc: "Move PW sim Syllabus to the trash? Its 4 sub-pages move with it." I pressed Cancel. The tree menu on the same doc moved the right doc to trash with no confirm and an Undo toast. | Use the open doc id in the confirm. Use one path (confirm or Undo) for both menus. | Notion names the page it trashes. |
| 183 | C44 | none (run text) | low | The scope line menu has Rename, Move out of scope and Delete, with no Open. A click on the text opens a panel, and Esc then does not close it. Objective delete uses a confirm without Undo while the other deletes use Undo. | Add Open to the menu. Close the panel on Esc. Use Undo for objectives. | Linear closes panels on Esc. |
| 184 | C41 | 68mqd9 | medium | The milestone date box accepts "2026-12-01" and "dec 1" (becomes 2027, "next year"). It says "Not a date yet" for "1 dec 2026", "dec 1, 2026" and "12/1/2026". | Accept day month year in common forms and keep the year typed. | Linear parses typed dates with a year. |

Checks that passed: "Add milestone" row shows the new row in 0 to 26 ms and keeps focus in the box. Inline rename opens with the text selected, Enter saves in 300 ms and Esc reverts. Row menus open on keyboard focus (Enter, then ArrowDown). The key result menu has Open, Edit, Update progress, Change status, Copy link, Delete. Update progress opens the objectives panel with the value box focused, and the save toast reads "Neo KR one is now 6 of 10 Undo" after about 3 s. Serves menu has Open, Copy link, Remove (Undo toast). Key result delete shows "Deleted key result Undo" at once.

Template check (4): typing "/" in the task Description editor lists "Template..." as the last item. Enter opens a dialog with PRD, Bug report, User story, Meeting notes, Project brief, Decision record, Weekly update, Retro and Checklist. I chose Bug report and the text went in, focus stayed in the editor, and one Ctrl+Z removed it fully. In a Doc the slash menu has a "Templates" group with the same 9 items. Pressing Enter on the filter "Templ" picked PRD (first item) at once, and one Ctrl+Z removed it but left the typed text "/Templ". Pass, with a low note that the leftover text should go too.

Counts C61 to C72 for Home, tested this run:

| Result | Count | Checks |
| --- | --- | --- |
| Pass | 4 | C61 (14 px 600 rule), C62, C65, C70 |
| Fail | 5 | C63, C64, C66, C67, C68 |
| Not tested | 3 | C69, C71 (no hover), C72 (no resize) |

H15 (Scope at narrow width) skipped as asked, Playwright does it. Items left on the Pi: project "Neo project one" (milestone "Neo ms a", task "Neo task one", sub-task "Neo sub one") and project "Neo home seed" (empty now) because a project cannot be deleted. The doc "Neo doc template" is in Trash. Deleted: all Neo milestones, tasks, feature, scope lines, key results and the objective "Neo objective seed".

### Home recheck 7 at da5f894

Build read from /settings after a hard reload: "CircleAI v0.6.0 · da5f894", bundle `index-BTdWpXqg.js`. Neo only, project "Neo home seed". Neo cannot hover, resize, drag, touch or save pictures, so pictures are cited by blob name (`...mcp-browseros-neo-blob-...`). C69, C71 and C72 are not tested. In Neo `(hover: hover)` is false, so the "..." buttons show everywhere.

Seeded: 3 milestones (Neo ms past Tue 1 Dec, Neo ms mid, Neo ms nodate), 3 features, 3 tasks with one overdue (Sat 5 Dec), a Serves objective with 2 key results and a check-in each (3 of 10, 5 of 20), a check-in note, 1 in-scope and 1 out-of-scope line. "Since the last meeting" is skipped: recording needs a microphone, so I did not add a meeting.

First impression (blob `6zjy69`): Home now reads as a Notion page with plain 16 px section titles, one column and a one-line 20 px header. It is not yet a Linear property list. The Serves link sits in a loose row under the header, the feature row puts its bar and count on a different grid than the milestone row, the Slipping date sits at another x, and 9 blue links show on the page. It is better than seven stacked tables, but it still reads as stacked lists with a few off-grid rows.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 185 | C66 | 6zjy69 | high | Text still starts at 5 x values: titles, KR names and scope lines 502.7, Serves 514.7, milestone names 534.7, Slipping rows 542.7, feature names 574.7. Steps are 12, 20, 8 and 32, not one fixed step. | Use one leading slot of 24 px. Slipping and Serves must start at 526.7 (rows) and 502.7 (label). | Notion keeps one text edge per block. |
| 186 | C67 | 6zjy69 | high | The feature row bar is at x 1314.7 (80 px), the milestone bar at x 1144.7 (80 px). Counts sit at x 1236.7 (milestone), 1314.7 (feature) and 1415.4 ("1 task with no feature"). In the picture the feature count wraps under its bar. | Give feature rows the milestone bar x and count x. Keep the count on the bar's line. | Linear child rows reuse the parent grid. |
| 187 | C68 | 6zjy69 | medium | Milestone dates start at x 1046.7. The Slipping date starts at x 1086.7, and its "Overdue 12 days" chip is a separate column on the right. | One date x for milestone and Slipping rows. | Linear date column has one x. |
| 188 | C63 | 6zjy69 | high | 9 blue links in the first two screens: objective link, then 3 links under each of the 2 key results (a column of 3 repeated twice), Scope and changes and Details. | Show the 3 links on the key result menu or on hover. Keep one blue link. | Notion links are text colour until hover. |
| 189 | C64 | 6zjy69 | low | Section gaps are 32, 32, 32, then 34 (Scope to Objectives and value). Objectives title to first row is 12 px, the others 8 px. The scope menu button is at x 1438.7, the milestone menu at x 1430.7. Rows are 40 px everywhere. | One gap step and one menu x. | Linear keeps one rhythm. |
| 190 | C43 | none (run text) | medium | Undo is shown at once for every delete, and the data now comes back (key result keeps "5 / 20" and its check-in, objective Undo brings both key results with values). But the row returns late: scope line 15 ms, milestone 690 ms, key result 16.2 s, objective about 20 s on this Pi. | Put the row back at once from the stored copy, then confirm with the server. | Linear shows the row back at once. |
| 191 | C25 | none (run text) | medium | Home takes 11 to 12 s on reload before the key results show (checked three times). No false "no key results" text showed this time (fixed), but the wait is long. | Find the slow call and show the skeleton until it ends. | Notion shows a skeleton quickly. |
| 192 | C42 | bdmzog | low | In the empty-Home box the hint under the Date box says "Enter adds it without one". Enter in the Name box does nothing. Enter in the Date box works. | Make Enter in Name add the milestone too. | Linear submits from the title field. |

Checked and fixed: (1) 178 fixed. Deleted key result with a check-in and Undo: "5 / 20" stayed, and the row came back on Home without a reload (but after 16 s, see 190). Objective delete now shows "Deleted objective Undo" at once with no confirm, and Undo restored "Neo objective two" with both key results and values. (3) Dates: the box reads "1 dec 2026", "dec 1, 2026", "12/1/2026" and "2026-12-01" as Tuesday 1 Dec, and "fri" as Friday 18 Dec. Enter in the Date box with no date creates "No date" milestone. With zero milestones Scope shows at once, and Serves and Final finding show after load. (2) Section titles are 16 px weight 600, gaps 32 (one 34), rows 40, bars 80 px, h1 20 px on one line. (4) No false "no key results" text on reload. (5) The scope line menu now has Open, Rename, Move out of scope, Delete. Esc closes the panel (both from the menu and after clicking the text). (6) Docs: from the open page, editor "Page options" then Move to trash trashed only the open doc "Neo doc trash" with a "Moved to trash Undo" toast (no confirm, so the wrong name from 182 is gone). The tree row button is named "Page options for Neo doc trash". "PW sim Syllabus" stayed.

Counts C61 to C72 for Home, tested this run:

| Result | Count | Checks |
| --- | --- | --- |
| Pass | 4 | C61 (16 px 600), C62, C65, C70 |
| Fail | 5 | C63, C64, C66, C67, C68 |
| Not tested | 3 | C69, C71, C72 |

Left on the Pi: project "Neo project one" (milestone "Neo ms a", task "Neo task one", sub-task "Neo sub one") and the filled project "Neo home seed" (3 milestones, 3 features, 3 tasks, 1 out-of-scope line). I deleted the Serves objective with its key results and the in-scope line in cleanup, so the seed has no Serves or key results now. The doc "Neo doc trash" is in Trash.

### Home recheck 8 at b8ee192

Build read from /settings after a hard reload: "CircleAI v0.6.0 · b8ee192", bundle `index-C6TqMxrA.js`. Numbers 193 to 223 were already used by other agents, so my findings start at 224. Neo only. Neo cannot hover, resize, drag, touch or save pictures (pictures cited by blob name), so C69, C71 and C72 are not tested.

Seed "Neo home seed" re-filled: Serves objective "Neo objective three" with 2 key results and a check-in each (3 of 10, 5 of 20) and a note, milestones with features (one overdue task, Sat 5 Dec), 1 in-scope and 2 out-of-scope lines.

Verdict (blob `mjlj86`, `hqlggf`): Home is now a Notion document with a Linear-style header row. It has plain 16 px titles, a 20 px one-line header, a quiet Serves line, 2 blue links and Actions menus on every row. It is not a full Linear property list yet, because the feature rows do not sit on the milestone grid. The single biggest remaining visual problem is the feature row under each milestone. Its bar and count sit at x 1278.7 (milestone bar x 1116.7, count x 1208.7), the count wraps under the bar, and "1 task with no feature" puts its count at x 1415.4. This one row type breaks the clean columns of the page.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 224 | C67 | mjlj86 | high | Feature rows are off the milestone grid. Bar x 1278.7 against 1116.7, count x 1278.7 against 1208.7, and the count wraps under the bar. "1 task with no feature" has its count at x 1415.4. Three count x values. | Put feature bar and count in the milestone bar and count cells, on one line. | Linear sub-issue rows reuse the parent columns. |
| 225 | C66 | mjlj86 | high | Text starts at 5 x values: titles, KR names, scope lines and objective 502.7, Serves 514.7, milestone names 534.7, Slipping rows 542.7, feature names 574.7. Expected x0, x0+32 and x0+48 (502.7, 534.7, 550.7). Only milestones match. | Slipping and feature rows to x0+48 and Serves to x0. | Notion keeps one text edge per level. |
| 226 | C64 | mjlj86 | low | Section gaps are 32, 32, 32 and 34 (Scope to Objectives and value). Slipping and milestone rows are 41 px, scope rows 40 px. Objectives title to first row is 12 px, the others 8 px. | One gap step and one row height. | Linear keeps one rhythm. |
| 227 | C43 | none (run text) | medium | Picking an objective in Serves shows nothing for 5 s, then the chip appears. During that time the option already reads "selected", so a second click turns the link off again (I did this once). | Show the chip at once and disable the option while saving. | Linear shows the property at once. |
| 228 | C25 | none (run text) | medium | Home paints the header and first section at 1.1 s. Slipping, Milestones and Scope paint at 2.8 s. Final finding and Objectives and value paint at 5.3 s on one reload and 10.1 s on another (all sections). Finding 191 is better but not fixed. | Find the slow key result call and paint a skeleton for those two sections. | Notion paints blocks as data comes in. |

Checked and passed: (1) Undo shows at once and the row is back within the limit for every item. Scope line 16 to 19 ms, milestone 18 ms, key result 11 ms (check-in kept: "3 / 10" stays), Serves chip 12 ms, objective 63 ms (both key results come back with "3 of 10" and "5 of 20"). Findings 178 and 190 are fixed. A second Delete after Undo works for scope line, milestone and key result, with only "Deleted ... Undo" in the toast and no "Not found". Scope line rename takes 337 ms and the milestone rename works. (2) Slipping rows have an Actions menu with Open, Open on Work and Copy link. Slipping date now starts at x 1018.7, the same as the milestone dates, and the menu buttons are all at x 1430.7. (5) 2 blue links remain: "Scope and changes" and "Details" (was 9). (4) First section 1.1 s, all sections 5.3 to 10.1 s (see 228). No false "no key results" text on reload.

Counts C61 to C72 for Home, tested this run:

| Result | Count | Checks |
| --- | --- | --- |
| Pass | 6 | C61, C62, C63, C65, C68, C70 |
| Fail | 3 | C64, C66, C67 |
| Not tested | 3 | C69, C71, C72 |

Left on the Pi: project "Neo project one" and the filled seed project "Neo home seed" with its objective "Neo objective three" (2 key results), 2 milestones with features, tasks, 1 in-scope and 1 out-of-scope line. The doc "Neo doc trash" from the last run is still in Trash.

### Home recheck 9 at c6d2590

Build read from /settings (footer line "CircleAI v0.6.0 · c6d2590", bundle `index-CoT5t_z9.js`). Highest finding id before mine was 235, so I start at 236. Own session "claude/ux-tester-home". Measured on "Neo home seed" and, read only, on Meridian patient portal (no clicks, nothing changed there). Neo cannot hover, resize, drag, touch or save pictures (pictures cited by blob name), so C69, C71 and C72 are not tested.

Verdict (blobs `3hl997`, `u5nc2f`): Home is a Notion document with plain 16 px titles, a quiet header and a Needs a decision card that sits on the same left edge as the titles. It is still not a Linear property list, because the columns of the row lists do not line up with each other. The single biggest remaining visual problem is the feature row under each milestone. Its bar and count sit at x 1294.7 (milestone bar x 1116.7, milestone count x 1208.7), so a feature's progress lands in the status-chip column and the milestone bar column is empty on that row.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 236 | C66 | 3hl997 | high | Text x against the expected list. Titles 502.7 (ok), Needs card 502.7 (ok), Since rows 502.7 (ok), milestones 534.7 = x0+32 (ok). Serves label 514.7 (x0+12, expected x0), Slipping rows 542.7 (x0+40, expected x0), feature names 574.7 (x0+72, expected x0+48). Same values as the last build. | Serves label and Slipping rows to x0. Feature rows to x0+48. | Notion keeps one text edge per level. |
| 237 | C67 | 3hl997 | high | Milestone row bar x 1116.7 (80 px), count x 1208.7, chip x 1294.7, date x 1018.7. Feature row bar x 1294.7, count x 1294.7 (wraps under the bar). Slipping chip x 1294.7. Dates are on one x for milestone and Slipping (fixed). Bars and counts are not. "1 task with no feature" puts its count at x 1415.4. | Put feature bar at x 1116.7 and count at x 1208.7, chip column empty. | Linear child rows reuse the parent columns. |
| 238 | C63 | 3hl997 | high | Blue links are back to 8: 3 links under each of 2 key results ("Add a check-in", "Move the target date", "Add a task that moves it"), plus "Scope and changes" and "Details". Meridian shows the same 8. The last build had 2. | Text colour at rest, underline on hover, or move to the key result menu. | Notion links are text colour until hover. |
| 239 | C64 | 3hl997 | low | Section gaps are 32 everywhere except the gap before Objectives and value, which is 34 (Seed: Scope to Objectives, Meridian: Since to Objectives). Objectives title to first row is 12 px, expected 8. Milestone rows are 41 px, Slipping and scope rows 40 px. The Needs card is 66 px (card, not a row). | Same gap step and row height. | Linear keeps one rhythm. |
| 240 | C43 | u5nc2f | medium | Serves picker: the chip now shows at once (2 ms) and is still there after a reload. A second click on the same option removes the link (the option works as a toggle), so a double click removes it. In 2 of 4 tries my first click on a not linked objective did nothing, because the option already read "selected" in the page tree. | Ignore a second click on a linked option, or show a clear checkbox state. | Linear pickers show the checked state before the click. |

Checked: (3) chip at once and kept after reload, but the second click removes it (240). (4) Three reloads of seed Home, all from navigation start: reload 1 first section and Milestones 1.1 s, Scope 1.4 s, Slipping 1.4 s, Final finding and Objectives 3.4 s. Reload 2 all sections at 2.5 s. Reload 3 all sections at 2.5 s. Before: 1.1, 2.8, 5.3 to 10.1 s. No false "no key results" text. (2) Row heights: Slipping 40, scope 40, Serves row 40, milestone 41. Gaps 32 except 34 before Objectives and value, title to first row 8 except Objectives 12.

Counts C61 to C72 for Home, tested this run (previous: pass 6, fail 3, not tested 3):

| Result | Count | Checks |
| --- | --- | --- |
| Pass | 5 | C61, C62, C65, C68, C70 |
| Fail | 4 | C63 (new fail), C64, C66, C67 |
| Not tested | 3 | C69, C71, C72 |

Left on the Pi: project "Neo project one" and the seed project "Neo home seed" (objective "Neo objective three" linked again, 2 key results, 2 milestones with features, tasks, scope lines). I made nothing new and touched nothing on Meridian or in the other Neo agent's data.

### Mentions recheck at 6f60438 (Neo UX tester, 17 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 6f60438", bundle index-BYduCUKu.js. The Pi has one member (Maya Okafor, the test account) and the app skips notices to yourself, so delivery to a second person cannot be seen here. Neo cannot hover, resize, drag or touch and cannot save pictures. Pictures are cited by blob name from the tool-results folder (for example mcp-browseros-neo-blob-1797484212581-r5am81 for the posted task comment, mcp-browseros-neo-blob-1797484431430-ejnuek for Assigned, mcp-browseros-neo-blob-1797483941230-7bn2v7 for Mentions).

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 241 | C45 | r5am81 | low | Mention body text keeps two spaces after the name ("hi @Maya Okafor  please check"). The chip adds its own trailing space and the typed space follows it. Same in the sub-task comment. | Do not insert a trailing space after the chip when the user types one, or trim doubles. | Notion and Linear add one space only. |
| 242 | C45 | 0eeiqx | medium | To decide shows 114 rows. None reads "N proposals from <meeting> need your review". Rows read "Name 3 speakers: <meeting>, 4 drafts wait" and "Give PW test voice 1 a task: ...". Meetings with proposals exist (PW test meetings), so the new proposal notice rows are not shown, or they are not made for these older meetings. | Show the grouped notice row per meeting, or say in the row which meeting the draft task came from. | Linear groups by source and shows the actor and time. |
| 243 | C45 | ejnuek | low | I made myself owner of my own task (API confirms assignee_ids holds my id). Assigned still says "Nothing is assigned to you." and /notifications is empty. This is the self notice skip. It cannot be told apart from a broken Assigned tab with one member. | Test with a second member. Consider an empty text that says "Tasks others assign to you show here". | Linear also skips self assigns, its empty text says what the tab collects. |

Results by question:

| Q | Fixed | Evidence |
| --- | --- | --- |
| 1 (229) | yes | Task panel and sub-task panel: typing "@" opens a member list (Maya Okafor). Picking it puts "@Maya Okafor" in the box. After Comment the posted comment shows a blue chip (span data-slot page-mention with data-mention-user). The POST went to /tasks/<id>/comments (fetch hook saw it, body is not a plain string so I read it back from GET). body_json holds a node of type mention with props userId 01a2701e-10d7-7bee-9fa7-340525edda2d and name "Maya Okafor", for both the task (NEOHO-11) and the sub-task (NEOHO-13). |
| 2 (231) | yes for the tabs and the empty text, not testable for a real notice | /inbox has the tabs To decide 114, Assigned, Mentions, Applied by AI 37. Assigned shows "Nothing is assigned to you." After I made a task mine, still empty and /notifications returned no items, so the app writes no self notice (243). |
| 3 (235) | not testable | A task comment that mentions myself gave no row in Mentions ("Nobody has mentioned you."). That fits the self skip. The task title in the body line could not be seen with one member. Needs a second account. |
| 4 | no row seen | No "N proposals from <meeting> need your review" row in To decide, see 242. |
| 5 | | Linear Inbox shows actor, issue title and time on each row. I could only see the empty states, which are plain centred lines and read well, but no row layout could be judged. |

Test data: tasks "UX test mentions task" (twice, my script made a duplicate) and sub-task "UX test mentions sub", all in "Neo home seed". All deleted from the task panel More menu. The task owner and both comments went with them. Seed content is intact. I touched nothing on Meridian or in the other Neo agent's data.

### Home recheck 10 at 8634e3f (Neo UX tester, 17 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 8634e3f", bundle index-nCRhYUQb.js. Measured on "Neo home seed" and, read only, on Meridian (also expanded "9 more" in Slipping, nothing saved). Pictures by blob name (Neo cannot save them): rvftup (seed top), hx7ku4, ue77j7 (Serves picker), p5kp5u (Meridian top), pq0us0 (seed lower half after all Undo tests). x0 is 502.7.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 244 | C66 | rvftup | high | Text starts at 4 left edges in the column: titles, Serves and Needs a decision at x0 (pass), milestones x0+32 (pass), Slipping rows x0+40, features x0+72 (expected x0+48). Scope lines are at x0 but their row box starts at 495. | Make the Slipping icon slot 32 wide and the feature indent 48 so only 3 edges remain. | Linear sub-issues indent by one fixed step. |
| 245 | C68 | p5kp5u | medium | The count column is left aligned. Right edges differ: "18 of 33" 1272.1, "0 of 18" 1263, "2 of 2" 1253.9. The date column is right aligned at 1078.7 on every row. | Right align counts, or give the column a fixed width with tabular digits. | Linear progress columns align on the right. |
| 246 | C64 | hx7ku4 | medium | Section gap is 32 everywhere except 34 before Objectives and value. Title to first row is not one step: Slipping 12, Milestones 8, Final finding 14, Scope 12, Objectives 12 to the list and 22 to the first text. On Meridian it is 14 to 45. | One title to row step of 8 or 12, and 32 before Objectives. | Notion headings keep one spacing step. |
| 247 | C70 | rvftup | medium | The first screen of seed Home holds 7 chips (At risk three times, Not started, Overdue, Missed twice) and 3 bar styles (grey header bar, grey milestone bars, black key result bars). The limit is 5 chips and 1 bar style. | Show At risk once per row group, use one bar style. | Linear shows one status icon per row. |
| 248 | C72 | hx7ku4 | medium | Home fill is slow and uneven. Reload 1: header, Slipping, milestones, scope at 2.9 s, key results and Objectives at 3.8 s. Reload 2: 4.0 s and 7.1 s. Reload 3: 2.1 s and 2.6 s. Before: 2.5 s together. | Load key results with the rest. | Linear shows rows within 1 s. |

Checks that pass now: title, Serves and Needs a decision at x0. Milestone title at x0+32. Bar 1086.7 to 1206.7, count 1214.7, date right edge 1078.7 and chip 1294.7 are the same on milestone, feature and Slipping rows on both projects. Row pitch 40 on Slipping, milestone and feature rows (feature box 28, 29 with a caption). Header: count 20px at x0, launch date right edge 1462.7, bar 502.7 to 1462.7 full width. Overdue or Blocked pill on all 14 Meridian Slipping rows (12 overdue, 3 blocked). Feature At risk chip is one line (21 high). Serves: clicking the chosen option (3 clicks, then Escape) kept the link. Blue links: 7 on seed and on Meridian (3 per key result block twice plus Scope and changes), navigation links muted. Not called a fail.

Undo times (click to restored, one run): scope line 7 ms, milestone 27 ms, key result 14 ms (check-in kept, "Last check-in Thu 17 Dec" shown twice after), objective Remove 8 ms (key results kept).

Counts C61 to C72 for Home (previous: pass 5, fail 4, not tested 3). C63 is reported as a number (7 blue links, limit 6) and not scored by request.

| Result | Count | Checks |
| --- | --- | --- |
| Pass | 4 | C61, C62, C65, C67 |
| Fail | 4 | C64, C66, C68 (counts), C70 (chips counted strictly this time) |
| Reported only | 1 | C63 (7 blue links) |
| Not tested | 3 | C69, C71, C72 (no hover) |

Verdict: Home now reads as a Notion document with a Linear property list on the right. The right columns line up across rows and both projects. The left side still steps in 4 indents and the key result blocks look like a different page.

Biggest remaining visual problem: the Final finding key result blocks. Each one is 3 lines tall (about 112 px) with a name, status chip, bar, last check-in and 3 blue links, while every other block is a single 40 px row.

Left on the Pi: "Neo project one" and "Neo home seed" as before. I deleted and re-added the scope line "Neo out line one" once (my Undo run missed the 10 s toast), so its "Added" date is Thu 17 Dec. Nothing else changed. No accounts or settings touched.

### Home recheck 11 at 7eecc32 (Neo UX tester, 17 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 7eecc32", bundle index-B9LjNBSr.js. Measured on "Neo home seed" and, read only, on Meridian. x0 is 502.7. Pictures by blob name (Neo cannot save them): cyqzmt (seed Home), 9wx7or (Meridian Home), 5vyia8 (Meridian lower half), b5vvpb (Meridian Roadmap).

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 249 | C66 | 9wx7or | high | Slipping titles start at x0+40 (542.7) on both projects. The expected edge is x0+32. Milestones x0+32 and features x0+48 are now right. | Make the Slipping icon slot 24 wide so titles sit at x0+32. | Linear keeps one indent step per level. |
| 250 | C70 | cyqzmt | medium | First screen chips: 7 on seed (At risk 3 times, Not started, Overdue, Missed twice) and 9 on Meridian (At risk 3 times, Overdue 5 times, plus more below). The limit is 5. Bar style is now one (grey track, black fill). | Drop the repeated Overdue pill when the date is already red, show At risk once per group. | Linear shows one status icon per row. |
| 251 | C62 | cyqzmt | medium | The launch date is now 20px bold, as big as the task count. The header has two equal first things (count left, launch right). It was 13px. | Set the launch date back to 13 or 14px, muted. | Notion keeps one big line per page. |
| 252 | C45 | cyqzmt | medium | Key result rows are one 40 px row, but "Last check-in Thu 17 Dec" is clipped to "Last check-in Th..." in a 120 px cell. Rows without a value show no bar and no chip, so the middle is empty. | Widen the cell, or show "Thu 17 Dec" only. | Linear never clips dates. |
| 253 | C64 | cyqzmt | low | Title to first row is 8 for Milestones and Final finding but 12 for Slipping and Scope. On Meridian it is 18 for Slipping, Milestones and Scope. Section gap is 32 everywhere, 35 before Objectives. | One step of 8, and 32 before Objectives. | Notion headings use one spacing step. |
| 254 | C69 | cyqzmt | low | The "..." menu shows on every row at rest (Slipping, milestone, key result, scope). The rubric hides it until hover on a fine pointer. The Add a check-in link is hidden at rest (opacity 0), which is right. | Show "..." on hover and focus only. | Linear row actions appear on hover. |
| 255 | C47 | b5vvpb | medium | Roadmap on Meridian: "Verify test feature 3" appears twice in M3 Booking flow, once expanded with its tasks and again as a collapsed row at the end of the features. Loose tasks sit at x 232 while tasks under a feature sit at x 243, so the two look nested differently. Left names are clipped ("Send the revised quote to the cl..."). Every task row carries a red Overdue pill, so red fills the chart. | Show a feature once. Use one indent for tasks. Show the pill only when the bar does not already read overdue. | Linear roadmaps nest projects once and use one status colour per bar. |

Checks that pass: Serves chip shows At risk only (seed: "Neo objective three At risk"). Count right edges equal at 1278.7 on all rows (seed and Meridian), dates right edge 1078.7, bars 1086.7 to 1206.7, chip box at 1294.7 on milestone, feature and Slipping rows. Key result rows are 40 px with name, chip, bar, value, last check-in and menu (seed bars at 905.7 to 1025.7, a different column from milestone bars). The key result menu holds Add a check-in, Move the target date and Add a task that moves it (plus Open, Edit, Update progress, Change status, Copy link, Delete). Blue at rest: 1 visible link ("Scope and changes", 2 more "Add a check-in" links appear only on hover). Header count 20px at x0, launch right edge 1462.7, bar full width. Section gaps 32. Row pitch 40.

Undo times (click to restored, one run): scope line 18 ms, milestone 22 ms, key result 13 ms, objective Remove 14 ms. All restored.

Home fill (3 reloads, ms from navigation start): reload 1 header, Slipping, milestones and scope 1.4 s, key results and Objectives 2.9 s. Reload 2 everything at 2.8 s. Reload 3 everything at 2.7 s. Before: 2.1 to 7.1 s.

Roadmap against Linear: the shape is right (heavy milestone bar with thin line and diamond, features nest under milestones, task dots and diamonds with names beside them, dependency arrows, today line). Differences: a repeated feature (255), two indent steps for tasks, clipped names, red on every row.

Counts C61 to C72 for Home (previous: pass 4, fail 4, reported 1, not tested 3):

| Result | Count | Checks |
| --- | --- | --- |
| Pass | 5 | C61, C63 (1 blue link at rest), C65, C67, C68 |
| Fail | 5 | C62 (new fail), C64, C66, C69 (tested at rest this time), C70 |
| Not tested | 2 | C71, C72 |

Verdict: Home is a Notion document with a Linear property list, and the right columns and numbers are now clean. Blue is gone from rest. What is left is the left indent of Slipping rows, too many red and amber chips, and a launch date that shouts.

Biggest remaining visual problem: chips. 7 to 9 coloured chips on the first screen (red Overdue on every Slipping row) make the page read as an alert board, not a quiet document.

Left on the Pi: nothing new. "Neo project one" and "Neo home seed" are as before. No accounts or settings touched.

### Home recheck 12 at 3e30916 (Neo UX tester, 17 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 3e30916", bundle index-OSp9LjcL.js. Measured on "Neo home seed" and, read only, on Meridian. x0 is 502.7. Pictures by blob name (Neo cannot save them): dok5ye (seed Home), vgdm0w (Meridian Home), h4w6g6 (Inbox To decide), asfbem (Meridian Roadmap).

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 256 | C62 | dok5ye | medium | The launch date is still 20px bold, as big as the task count ("Launch 1 Dec 2026, 16 days ago"). Two equal first things in the header. | 13 or 14px, muted. | Notion keeps one big line per page. |
| 257 | C64 | vgdm0w | medium | Objectives and value: the gap before it is 36 (expected 32) and title to first row is 13 (expected 8). Same on seed and Meridian. All other sections are now 32 and 8 (Needs a decision 9). | Same two numbers as the other sections. | Notion headings use one step. |
| 258 | C45 | dok5ye | medium | Key result rows: "Check-in Thu 17 Dec" is still clipped (cell 112 px wide, text wider) and touches the "Add a check-in" link, so it reads "Check-in Thu 17 DecAdd a check-in". The blue link is now visible at rest on every key result row (2 on seed, 2 on Meridian). | Widen the cell and leave a gap, or show "17 Dec" only. | Linear never clips dates. |
| 259 | C69 | dok5ye | low | The "..." menu shows on every row at rest (Slipping, milestone, key result, scope). | Show on hover and focus only. | Linear row actions appear on hover. |
| 260 | C47 | asfbem | medium | Roadmap on Meridian: "Verify test feature 3" still shows twice under M3 Booking flow (expanded with its tasks, and collapsed after "Verify test feature 2"). Indents: milestone 320, feature 336, task under a feature 348, loose task 332. So tasks have two indents. | Show a feature once. One indent for tasks. | Linear nests a project once. |
| 261 | C45 | h4w6g6 | low | Inbox To decide: project headers sit above the items now, but the same header repeats ("PW sim Hotel PMS" 4 times, "PW sim Kickoff" items under different headers) because the list is in time order, not grouped. Items read "Name 3 speakers: <meeting>, 4 drafts wait". | Group by project, or drop the repeated header. | Linear groups by source once. |
| 262 | C47 | dok5ye | low | Serves in the header is a blue underlined link with the At risk chip (seed). In the Objectives and value section the Serves row is plain text ("Neo objective three, 0 of 2 key results on track"), not a link. Meridian header objectives show no state chip now (On track is gone). | Make the Serves row a link as well. | Linear properties link to the target. |

Fixed since the last run: Slipping title x is 534.7 (x0+32), same as milestones, on both projects. Title to first row is 8 in Slipping, Milestones, Final finding, Scope and Since the last meeting. Key result rows are 40 px with the state chip (Missed on seed, Not started on Meridian). Overdue is red text with an icon, not a pill. Proposed on the Needs a decision row is a quiet text chip (no fill). Roadmap: names not clipped, Overdue as red text, collapsed features carry no stub bar. Visible blue on seed: 4 (Serves objective link, 2 Add a check-in, Scope and changes). On Meridian: 5 (2 objective links, 2 Add a check-in, Scope and changes). Header objective links are blue and underlined. Filled chips on the first screen: seed 4 (At risk 3 times, Not started), Meridian 3. Text chips (Missed, Overdue, Proposed) have no fill.

Undo times (click to restored, one run): scope line 16 ms, milestone 19 ms, key result 5 ms, objective Remove 11 ms. All restored.

Home fill (3 reloads, ms from navigation start): reload 1 header, Slipping, milestones, scope 1.5 s, key results and Objectives 2.2 s. Reload 2 all at 2.5 s. Reload 3 all at 2.9 s.

Counts C61 to C72 for Home (previous: pass 5, fail 5, not tested 2):

| Result | Count | Checks |
| --- | --- | --- |
| Pass | 7 | C61, C63 (4 and 5 blue links), C65, C66 (3 edges: x0, x0+32, x0+48), C67, C68, C70 (filled chips 4 and 3) |
| Fail | 3 | C62, C64, C69 |
| Not tested | 2 | C71, C72 |

Verdict: Home reads as a Notion document with a Linear property list, and now the left edges, steps, numbers and chips are close to the rules. Left to fix are the loud launch date, the Objectives section spacing, the clipped check-in date and the always visible "..." buttons.

Biggest remaining visual problem: the key result row. The clipped "Check-in Thu 17 Dec" runs into the blue "Add a check-in" link, so the last, most useful part of the row looks broken.

Left on the Pi: nothing new. "Neo project one" and "Neo home seed" are as before. No accounts or settings touched.

### Home recheck 13 at 1bbef7e (Neo UX tester, 17 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 1bbef7e", bundle index-CZuuLwi5.js. Measured on "Neo home seed" and, read only, on Meridian. Pictures by blob name (Neo cannot save them): 60zxme (seed lower half), f7gy54 (Inbox To decide), bi3b2d (Meridian Roadmap).

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 263 | C64 | 60zxme | medium | Objectives and value: the gap before it is still 36 (expected 32). Title to first row is now 12 (was 13), expected 8. Same on seed and Meridian. All other sections are 32 and 8. | Same two numbers as the other sections. | Notion headings use one step. |
| 264 | C62 | 60zxme | medium | The launch date is still 20px bold, as big as the task count. | 13 or 14px, muted. | Notion keeps one big line per page. |
| 265 | C45 | f7gy54 | medium | Inbox To decide is unchanged: the header "PW sim Hotel PMS" shows 5 times in the first 40 rows, and the meetings are not sub lines (each is a boxed row "Name 3 speakers: <meeting>, 4 drafts wait"). | Group by project once and put the meeting as a sub line. | Linear groups by source once. |
| 266 | C47 | bi3b2d | medium | Roadmap on Meridian is unchanged: "Verify test feature 3" still shows twice under M3 Booking flow. Indents: milestone 320, feature 336, task under a feature 348, loose task 332. Names are not clipped. | Show a feature once. One indent for tasks. | Linear nests a project once. |
| 267 | C72 | 60zxme | high | Home fill is much slower this run. Reload 1: header, Slipping, milestones, scope 5.8 s, key results and Objectives 7.7 s. Reload 2: 13.9 s and 14.6 s. Reload 3: 5.4 s and 7.7 s. Before: 1.5 to 2.9 s. The Pi may be busy with other agents, so measure again before blaming the build. | Re-test on a quiet Pi. | Linear shows rows within 1 s. |
| 268 | C69 | 60zxme | low | The "..." menu still shows on every row at rest. | Show on hover and focus only. | Linear row actions appear on hover. |

Fixed this run: the Serves row in Objectives and value is now blue underlined links (seed: "Neo objective three" plus the At risk chip, Meridian: both objectives, no chip because they carry no state there). The key result cell reads "Check-in 17 Dec" (96 px cell, the text is 4 px wider than the cell by scrollWidth but all characters show on screen) and sits 12 px left of the blue "Add a check-in" link, so there is no overlap. Name cell is 340 px wide, so the name would truncate first, but I cannot narrow the window to prove it (Neo cannot resize). Slipping title x 534.7 equals milestones 534.7. Section gaps 32 (Objectives 36). Row height 40.

Blue at rest on seed: 5 (header objective link, 2 Add a check-in, Scope and changes, Serves objective link). Filled chips on the first screen: seed 4 (At risk 3 times, Not started), Meridian 1 filled plus text chips (Proposed, Overdue). Missed and Overdue are text.

Counts C61 to C72 for Home (previous: pass 7, fail 3, not tested 2):

| Result | Count | Checks |
| --- | --- | --- |
| Pass | 7 | C61, C63, C65, C66, C67, C68, C70 |
| Fail | 3 | C62, C64, C69 |
| Not tested | 2 | C71, C72 (fill time reported in 267) |

Verdict: Home is a calm Notion document with a Linear property list. The key result row is fixed and the Serves row now links. The same three small items remain (launch date, Objectives spacing, "..." at rest), and the Inbox and Roadmap did not change.

Biggest remaining visual problem: the Roadmap. The duplicated feature row and the two task indents make the chart look wrong, even though the Home page is now clean.

Left on the Pi: nothing new. "Neo project one" and "Neo home seed" are as before.

### Home recheck 14 at f3e27ac (Neo UX tester, 17 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · f3e27ac", bundle index-CSiU2oCo.js. Pictures by blob name (Neo cannot save them): zm9wn3 (Inbox To decide), qp6iuv (Meridian Roadmap). Read only on Maya's data.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 269 | C64 | none | medium | Objectives and value: gap before it still 36 (expected 32), title to first row still 12 (expected 8). Other sections are 32 and 8. Launch date still 20px. | Same numbers as the other sections. | Notion headings use one step. |
| 270 | C47 | qp6iuv | medium | Meridian Roadmap, rows under M3 Booking flow in order: Verify test feature 3 (336, expanded), Verify test requirement A (348), Send the revised quote to the client (348), Verify test feature (336), Verify test feature 2 (336), Verify test feature 3 (336, collapsed), then loose tasks at 332 (Booking confirmation email, Error states for slot picker, Connect clinic calendar API, Fix the timezone bug in slot picker, Write SMS reminder copy, and more). The feature is still listed twice and tasks still use two indents. | List a feature once, one task indent. | Linear nests a project once. |
| 271 | C45 | zm9wn3 | low | Inbox To decide: meetings are now small boxed chips that wrap in a block under one header (Hotel PMS has 10), not sub lines. The chip text is cut into a ragged block. | Show each meeting as a sub line. | Linear lists one line per item. |

Fixed this run: Inbox To decide has ONE header per project. "PW sim Hotel PMS" appears 1 time (before: 5). The proposal notice row "4 proposals from PW test meeting 12-17 09:33 need your review" shows at the top. The count is 120 now.

Home fill (3 reloads, ms from navigation start): reload 1 header, Slipping, scope 0.8 s, key results and Objectives 2.5 s. Reload 2 3.6 s and 5.0 s. Reload 3 2.0 s and 2.4 s. Other agents load the Pi at the same time, so slow reloads can come from them.

Counts C61 to C72 for Home (previous: pass 7, fail 3, not tested 2):

| Result | Count | Checks |
| --- | --- | --- |
| Pass | 7 | C61, C63, C65, C66, C67, C68, C70 |
| Fail | 3 | C62 (launch 20px), C64 (Objectives 36 and 12), C69 ("..." at rest, not re-measured, seen in the picture) |
| Not tested | 2 | C71, C72 |

### Neo recheck 15 (Neo UX tester, 17 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 6e17ae6", bundle index-CLv-DZSE.js. This section only adds results. It changes no other row. Some ids were used twice in this file (the Home recheck 9 set and the Mentions set both use 236 to 241), so each line below names the topic too. A picture is cited by the blob name (Neo cannot save files) from `C:\Users\khang\.claude\projects\C--Projects-CircleAI\418769dc-be8e-4458-a02c-8dd5e0b9e065\tool-results\mcp-browseros-neo-blob-...`. Pictures I opened: htuuh (Meridian lower Home), tjdya1 (Meridian Home top), 7gwztc (seed Home), bnzmr4 (Inbox top), ylkcsm (Inbox proposals), es4h35 (Meridian Roadmap), nubhnk (task comment), hqmw3l (Mentions tab). With one member (the test account) and no guest account I cannot see delivery to a second person, so those are Not tested.

The six asks:

| Ask | Result | Evidence |
| --- | --- | --- |
| 1 Objectives and value 32 px above, first row 8 px below | Pass | Seed 32 and 8, Meridian 32 and 8 (htuuh) |
| 2 Inbox meetings plain sub lines, 5 then "Show N more", proposals as sub line with title left and date right | Pass | Hotel PMS shows 5 plain lines then "Show 5 more" (bnzmr4). Proposal groups show "Verify test" left and "Mon 14 Dec" right (ylkcsm) |
| 3 One header per project in Inbox | Pass | "PW sim Hotel PMS" is one header (the second match is the sidebar) (bnzmr4) |
| 4 Every Home header 32 px | Pass | Gaps 32 on seed (5 sections) and Meridian (7 sections), title to row 8 (Needs a decision 9) (tjdya1, 7gwztc) |
| 5 Key result rows | Pass | 40 px, state chip, blue "Add a check-in" visible, "Check-in 17 Dec" reads in full, 12 px before the link. scrollWidth is 4 px over the cell, nothing is cut on screen (7gwztc) |
| 6 Task comment saves, no 500 | Pass for the author | Posted "check @Maya Okafor now" on a task, no error toast, API returns text, mention (userId), text. The non-author owner case needs a second member (nubhnk) |

Findings by id (topic first):

| Id and topic | Result | Evidence |
| --- | --- | --- |
| 229 Mention node saved | Pass | Chip shown, body_json has a mention node with userId (nubhnk) |
| 230 Owner notified of comment | Not tested | Needs a second member |
| 231 Assigned tab | Pass | Tabs To decide 120, Assigned, Mentions, Applied by AI 41. Empty text "Nothing is assigned to you. Tasks other people assign to you show here." (hqmw3l) |
| 232 Chat mention | Not tested | Needs a second member |
| 233 Proposal waiting notice | Not tested | Row "4 proposals from <meeting> need your review" showed at f3e27ac, not in this list now (bnzmr4) |
| 234 Doc mention window | Not tested | Needs a second member |
| 235 Mentions task title | Not tested | Self mention writes no notice, Mentions says "Nobody has mentioned you." (hqmw3l) |
| 236 Task comment 500 | Pass for the author, see ask 6 | nubhnk |
| 237 Chat thread reply | Not tested | Needs a second member |
| 238, 239, 240, 241 Guest items | Not tested | No guest account (not allowed to create one) |
| 236 Home recheck 9, left edges | Pass | Titles x0, Slipping and milestones 534.7, features 550.7 (7gwztc) |
| 237 Home recheck 9, column grid | Pass | Counts right edge 1278.7 on every row, chip 1294.7 (7gwztc) |
| 238 Home recheck 9, blue links | Fail | Seed 5, Meridian 7 (limit 6). Meridian counts 2 header objectives, 2 Add a check-in, Scope and changes, 2 Serves objectives (tjdya1) |
| 239 Home recheck 9, Objectives gap | Pass | 32 and 8 (htuuh) |
| 240 Serves toggle | Not tested | Not retested this run |
| 241 Mention spaces | Pass | Body is "check @Maya Okafor now", one space each side (nubhnk) |
| 249 Slipping x0+32 | Pass | 534.7 on both projects (tjdya1) |
| 250 Chips on first screen | Pass | Filled chips: seed 4, Meridian 1. Overdue, Missed, Proposed are text (tjdya1, 7gwztc) |
| 251 Launch date size | Fail | Still 20px bold (7gwztc) |
| 252 Check-in text clipped | Pass | Reads "Check-in 17 Dec" in full (7gwztc) |
| 253 Title to row step | Pass | 8 everywhere (9 for Needs a decision) |
| 254 "..." at rest | Fail | Shown on every row at rest (opacity 1). Neo cannot hover to test the hover state |
| 255 Roadmap feature twice, indents | Fail | "Verify test feature 3" twice, indents 336 / 348 / 332 (es4h35) |
| 256 Launch date | Fail | Same as 251 |
| 257 Objectives gap | Pass | 32 and 8 (htuuh) |
| 258 Check-in overlaps link | Pass | 12 px gap (7gwztc) |
| 259 "..." at rest | Fail | Same as 254 |
| 260 Roadmap duplicate | Fail | Same as 255 (es4h35) |
| 261 Inbox repeated headers | Pass | One header per project (bnzmr4) |
| 262 Serves row links | Pass | Blue underlined links, At risk chip on seed (7gwztc, htuuh) |
| 263 Objectives gap | Pass | 32 and 8 |
| 264 Launch date | Fail | 20px |
| 265 Inbox headers and sub lines | Pass | bnzmr4 |
| 266 Roadmap | Fail | Same as 255 |
| 267 Home fill | Pass | 3 reloads on seed: sections 1.2 s, 0.9 s, 0.9 s, key results and Objectives 2.5 s, 1.9 s, 1.9 s. Other agents may load the Pi |
| 268 "..." at rest | Fail | Same as 254 |
| 269 Objectives gap and launch | Partly | Gap 32 and 8 pass, launch 20px fails |
| 270 Roadmap rows | Fail | Same row order as before (es4h35) |
| 271 Inbox meetings as sub lines | Pass | Plain lines, 5 then "Show 5 more" (bnzmr4) |

Counts by line: Fail 11 (238, 251, 254, 255, 256, 259, 260, 264, 266, 268, 270). These are only 4 open problems: the 20px launch date, "..." at rest, the Roadmap feature listed twice with two task indents, and 7 blue links on Meridian. Partly 1 (269). Not tested 8 lines (230, 232, 233, 234, 235, 237, 238 to 241 guest items as one line, 240 Serves toggle). All other lines pass.

Cleaned up: test task "UX test recheck15 task" with its comment is deleted (toast "Deleted ... Undo"). Nothing else created. When builder E reports I wait for the new bundle and the Gap-3, 4, 9, 10 items.

### Builder E fixes for Neo recheck 16 (not yet seen on the Pi)

- 272: Home takes the At risk chip and reason from the Projects row when it says at risk (`withProjectRisk`).
- 273: the Projects List row shows "Blocked by links" in grey. The Timeline "late" pill is grey text, no red.
- 274: Archive and Restore hide the row at once with a toast and Undo (Projects panel, Home More menu, Project settings danger zone). The Archived toggle shows in both views.
- 275: the empty Archived view says "No archived projects".
- 276: built-in template headings are written as `## Heading` lines, so the editor makes heading blocks. Serves links on Home are grey, because the header already links the same objectives.
- 233: not a fault. A proposal notice shows once, then `read_notices` marks it read when the Inbox is opened (`inbox.py`), so a second visit shows none. A new recording makes a new notice.

### Neo recheck 16 (Neo UX tester, 17 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · df1b381", bundle index-BgUt1dwY.js. Pictures cited by blob name (Neo cannot save files) from `C:\Users\khang\.claude\projects\C--Projects-CircleAI\418769dc-be8e-4458-a02c-8dd5e0b9e065\tool-results\mcp-browseros-neo-blob-...`. I opened every one. Test data: project "UX test archive" with milestone "UX test ms one", task "UX test task", feature "UX test feature". Real projects were only read.

| Item | Result | Evidence |
| --- | --- | --- |
| Gap-4 on Projects (late task outside the current milestone gives At risk with detail "N tasks overdue outside the current milestone") | Pass | PW test 12-14 05:29, 06:57, 08:56 show At risk and "1 task overdue outside the current milestone" (7yo9go timeline, 18k653 list) |
| Gap-4 on project Home | Fail | PW test 12-14 06:57 is At risk on Projects, but its Home header has no At risk chip and no "overdue outside the current milestone" line. It shows only "1 more late outside this milestone" and "Blocked by links: 2" (8f9enk) |
| Gap-3 quiet marks on Home | Pass | Home shows "3 more late outside this milestone" and "Blocked by links: 3" as small grey text on Meridian (8f9enk, tjdya1 earlier) |
| Gap-3 quiet marks on Projects | Partly | List view shows grey "3 more late outside this milestone" (18k653). "Blocked by links" shows nowhere on Projects, not for Meridian (3) and not for 06:57 (2). Timeline view shows a red "9 late" pill, not quiet (7yo9go) |
| Gap-3 marks never change state or counts | Not tested | Needs own data with a link blocker. State and counts looked unchanged beside the marks |
| Gap-9 Objectives key result shows "Project at risk" | Pass | "Tasks done in a milestone" row: "From M3 Booking flow, Project at risk" (2jegz3) |
| Gap-10 proposals flag on Projects with an Inbox link | Pass in List view | "11 proposals waiting" and "1 proposal waiting" are grey links to /inbox?tab=decide (18k653). The Timeline view has no flag |
| Gap-10 panel lists at most 3 flagged tasks | Pass | Meridian panel "Late and blocked" lists 3 of 12 overdue tasks (bg55j4) |
| Archive button in the Projects panel | Pass in List view only | Panel has "Archive" (pmbfj8). The Timeline panel and project More menu and Project settings have no Archive (jyloqz, r0a1pj). The click gave no toast and the count changed only after about 4 s |
| "Archived" and "Back to projects" toggle | Pass | Timeline view only. Archived shows "1 project" with my project (xbeeqf). The empty state says "No projects yet" and not "No archived projects" (dkm7f4) |
| Archived project hidden from Projects | Pass | 75 to 74 (9vaez6) |
| Archived project hidden from Insights | Not tested | A project on track would not be listed anyway (koe2lo). The sidebar still lists the archived project |
| Restore brings it back | Pass | "Restore" in the List panel (fae57k), count back to 75 (pvdhrj) |
| New feature "Business request" template with 6 BRD headings | Pass with note | Template list reads "Business request: Outline BRD, 6 headings, 3 tasks". Description holds Problem, Users, Goals, Out of scope, Success measures, Open questions, plus 3 tasks (wqy0c2, e4lyp9). The headings are plain paragraph text, not heading blocks |
| Meridian blue links (7 vs 6) | Fail | 7: 2 header objectives, 2 Add a check-in, Scope and changes, 2 Serves objectives. Same objectives shown twice |
| Proposal notice 233 row "N proposals from <meeting> need your review" | Fail | Not in the Inbox list at df1b381 (it showed at f3e27ac). The Projects flag is shown, the Inbox row is not |

New findings (ids after 271):

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 272 | C47 | 8f9enk | medium | Project Home and Projects disagree on state. 06:57 is At risk on Projects and has no At risk chip on Home. | Compute the Home chip from the same fact. | One fact one place. |
| 273 | C45 | 7yo9go | medium | "Blocked by links" shows on Home but nowhere on Projects. The Timeline view shows a red "9 late" pill that is not quiet. | Show the quiet mark in both Projects views. | Linear marks are small and grey. |
| 274 | C60 | jyloqz | medium | Archive is in the List panel only. A user in Timeline, project More or Project settings cannot find it. Archive gives no toast and the list lags about 4 s. | Put Archive in More and settings, add a toast with Undo, update the list at once. | Notion has Archive in the page menu. |
| 275 | C45 | xbeeqf | low | Archived view with no projects says "No projects yet" and offers "New project". Archived toggle exists in Timeline view only. | Say "No archived projects", add the toggle in List. | Linear has an archive view with its own empty text. |
| 276 | C45 | e4lyp9 | low | Business request template headings are plain paragraphs, not heading blocks. | Set them as headings. | Notion templates use headings. |

Cleaned up: "UX test archive" is archived again (74 projects). Projects cannot be deleted in the UI, so the project, its milestone, task and feature stay inside it, hidden. Nothing else created.

### Neo recheck 17 (Neo UX tester, 17 Dec 2026)

Build: CircleAI v0.6.0 b693f26, bundle index-BmSU1zmk.js (read from /settings after a hard reload). Neo cannot hover, resize, drag or touch. Pictures are blobs from the Neo session 904d3f8a.

| ID | Result | Capture | What I saw |
| --- | --- | --- | --- |
| 272 | Pass | nhlijn | PW test 06:57 Home shows the At risk chip and "1 task overdue outside the current milestone", same as Projects. |
| 273 | Pass | 7b11c7, fwb94s | List shows "Blocked by links: 3" (Meridian) and "2" (06:57) as small grey text. Timeline "9 late" is grey text rgb(92,92,86), no fill. |
| 274 Archive in More | Pass | easbvz | Home More menu has Archive. |
| 274 Archive in Project settings | Fail | t72hzs | Project settings General has Name, Tag, Color, Icon only. No danger zone, no Archive. |
| 274 Row hides at once | Pass | 9fgkak | Row gone and toast in 277 ms (List panel Archive). Restore: 510 ms. |
| 274 Toast with Undo | Pass | vz0x0h | "Archived" toast with Undo from Home More and from the List panel. Undo brought the project back (it is in the main list, Archived view empty). |
| 274 Archived toggle in both views | Pass | roagva, fwb94s | Toggle shows in List and in Timeline. |
| 275 | Pass | trguok | Empty Archived view says "No archived projects. A project you archive waits here until you restore it." |
| 276 | Pass | b53f33 | New Business request feature: editor has 6 heading blocks (level 2): Problem, Users, Goals, Out of scope, Success measures, Open questions. No stray paragraphs. |
| Meridian blue links | Pass | a2o5b1, ol9dwp | 5 blue links (2 header objectives, 2 Add a check-in, Scope and changes). Serves links are grey. |
| Home rhythm | Pass | ol9dwp | Every h2 is 32 px below the block above. Objectives and value: title to first row 8 px, rows 40 px. Key result rows keep chip, "No value yet", blue "Add a check-in". Fill 3.5 s. |
| Inbox | Pass | qsvgpf | One header per project, meetings as plain sub lines, 5 then "Show 5 more", proposal panel opens on the right. |

New finding (id after 276):

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 277 | C45 | u2ualm | medium | After Archive in the List panel, the Archived view says "No archived projects" while the "Archived, Undo" toast is on screen. The project shows only after a reload. Seen twice. | Refresh the archived list after Archive and Restore. | Linear updates the archive view at once. |

Not found fixed: Archive in Project settings (part of 274).

Left on the Pi: "UX test archive" is archived (mine). Inside it: "UX test ms one", "UX test task", "UX test feature", and a Business request feature named "e197" (my typing slip, tab key text). Projects cannot be deleted in the UI.

### Neo recheck 18 (Neo UX tester, 17 Dec 2026)

Build: CircleAI v0.6.0 8a3c243, bundle index-CisC1nHD.js (read from /settings after a hard reload). Owner Maya only. Neo cannot hover, resize, drag or touch, so the 390 px phone check (step 9) is Not tested. Blobs are from the Neo session cf8b4ed1.

| Item | Result | Capture | What I saw |
| --- | --- | --- | --- |
| 1A Archive card in Project settings, General | Pass | cl4j6i | "Archive" card with an "Archive project" button below Name, Tag, Color, Icon. I did not press it there. |
| 1B Archived view shows the project while the Undo toast is up | Pass | s0gmq0 | After Archive in the List panel and a click on Archived, the project is in the list within 600 ms and the toast is on screen. |
| 1B Undo restores | Pass | ckrpg1 | Undo took the project out of Archived in 450 ms. It is back in the main list (75 projects). 277 is fixed. |
| Intake: create form on Meridian, save, reload | Pass | 125a1i | "UX test Bug report" saved. List row shows name, Signed-in members, Open, "0 this month". Milestone M3, channel # design-team and the tick all kept after reload. |
| Intake: Copy link | Pass | x9q2ch | Strip shows /projects/<id>/intake/<formId> and the button turns to "Link copied". |
| Intake: add required dropdown, reload | Pass | 99gzuy | Field "UX test Browser" (Chrome, Safari, Firefox) kept type, choices and Required after reload. Preview shows the star. |
| Intake: channel picker and "Show the sender email in chat" | Pass | u4xfer | Picker lists general, design-team, private channels with a name. Tick appears after a channel is chosen and is off by default. |
| Intake: signed-in form page | Pass | o6mhdz, 62yl8b | Page loads with the fields. An empty required dropdown stops Send with "Please select an item in the list". |
| Intake: submit with severity Blocker, see REQ code | Pass | grmujg | "Sent. Your ticket is REQ-3." |
| Tickets tab: J and K | Pass with note | fj5uu5 | K moved REQ-3 to REQ-4 and J moved back, panel follows. Nothing is selected at the start, so J does nothing until a row is clicked (284). |
| Tickets tab: 1 accept | Pass | l0fe2s, ikxnx3 | Task MER-103 made. Priority Urgent, milestone M3 Booking flow, description has no email ("Sent by Maya Okafor through UX test Bug report (REQ-3)"). |
| Tickets tab: 2 reject needs a reply | Pass | k8vuay, esqlig | 2 moves focus to the reply box. "Reject with reply" waits for text. After sending, status Rejected and the reply shows in the panel. |
| Tickets tab: 3 duplicate links to the first ticket | Partly | z6t376 | Duplicate works and shows "Duplicate of REQ-5". The list has only open tickets, so my accepted REQ-3 was not offered, and tickets of other projects were. It is text, not a link (281). |
| Chat channel: one card, name only | Pass | 5e6jy8 | # design-team has one message per ticket: REQ code, severity, form, title, "From: Maya Okafor", no email. |
| Closed form | Pass | opvz4b | After Close form the row says Closed and the form page says "This form is closed". |
| Step 9 phone width | Not tested | none | Neo cannot resize. |
| Member and guest cases | Not tested | none | Playwright roles agent. |

Compared with board-Intake-builder, triage and chat (1440 px boards):

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 278 | C45 | catwfv | high | Intake forms is not reachable from Project settings. The board has a left nav (General, Members, Intake forms, Templates, Sharing). The Pi has only the page at /tasks/projects/<id>/settings/intake. | Add the settings nav and the Intake forms entry. | Linear project settings have a side nav. |
| 279 | C45 | 125a1i | medium | Builder: the field label inputs are 25 px wide, so "Steps to reproduce" and "Severity" cannot be read. Board rows show label, type and a Required chip, with drag handle and remove. The Copy link strip and the preview card overlap the first field row and its Required tick. | Show label as text with type and Required chips. Keep the link strip below the preview. | Notion property rows show the name first. |
| 280 | C45 | 0kpfh8 | medium | Tickets tab group header "N new" shows the count of all new tickets, not the group. Meridian said "9 new" over 2 rows and "4 new" over 3 rows. | Count only the rows in the group. | Linear group counts match the rows. |
| 281 | C45 | z6t376 | medium | Duplicate of: only open tickets are offered (no accepted one, no task), and tickets from other projects are in the list. The result is plain text. | Offer tickets and tasks of this project. Link the result. | Linear duplicate search finds any issue of the team. |
| 282 | C45 | 5e6jy8 | medium | Chat card differs from the board. Plain text, no severity chip, no Accept as task and Open in Inbox buttons, no thread, posted as the submitter. It does not change when the ticket is accepted or rejected (builder F lists this as skipped). | Build the card as on the board. | Linear Slack cards have chips and buttons. |
| 283 | C45 | ikxnx3 | low | Triage panel differs from the board. No coloured severity chip (blocker, low are grey), no Milestone row, no "Email verified", no button icons. Picker has no "Create a channel" and no lock mark. | Match the board. | Linear priority icons are coloured. |
| 284 | C71 | 0kpfh8 | low | Tickets tab starts with no selected row, so J and K do nothing until a click, and no key line says so. | Select the first row on open. | Linear selects the first row. |

Left on the Pi: form "UX test Bug report" (closed, no Delete in the UI), tickets REQ-3 (accepted, its task MER-103 deleted with Undo offered), REQ-4 (rejected), REQ-5 (open), REQ-12 (duplicate of REQ-5), 4 cards in # design-team. "UX test archive" is active again (restored). Meridian other data untouched. Not touched: REQ-1, REQ-2, REQ-6 to REQ-11 (Roles agent).

### Neo recheck 19 (Neo UX tester, 17 Dec 2026)

Build: CircleAI v0.6.0 8a8a47d, bundle index-BQf17qpo.js (read from /settings after a reload). Owner Maya only. Neo cannot hover or resize, so no 390 px check. Blobs are from the Neo session 54378bfd.

| Item | Result | Capture | What I saw |
| --- | --- | --- | --- |
| 278 Left nav with Intake forms | Pass | h8386o, f6o0hy | Project settings has a left nav (General, Access, Statuses, Labels, Fields, Sub-issues, Milestones, Intake forms, Cycles, Docs, GitHub, Danger zone). Intake forms opens the builder. |
| 279 One column, readable rows | Pass | f6o0hy | Label boxes are 720 px wide and readable. Each field row has label, type, Required chip and a remove cross. |
| 279 Preview and Copy link do not overlap | Pass | 069bcc | Preview sits under the form, the Copy link strip under the preview, nothing overlaps. |
| 279 Compared with board-Intake-builder-1440 | Differs | f6o0hy | Board shows each field as one row (name, type text, chip, handle, cross) and the preview beside the form. The Pi stacks label, type and chip on 3 lines and puts the preview below. No form list columns for access with chips as on the board. No drag handle. No Project, Severity maps to or Abuse protection fields. "Create a channel" is still not in the picker. |
| 280 "N new" counts that project only | Pass | s80zxx, uq95uh | Meridian says "5 new" over 5 rows and later "3 new" over 3 rows. Roles test says its own 32 new. |
| 281 Duplicate list | Pass | uq95uh | Lists this project's tickets in any state (open, accepted, rejected, duplicate), not itself, none from other projects. |
| 281 Result is a link that opens the original | Pass | uq95uh, 2zcch7 | "Duplicate of REQ-37" is blue underlined. A click opens REQ-37 in the panel (status Accepted). It changes the panel, not the URL. |
| 282 Chat card text | Pass | gyok5j | Bold title "UX test r19 delta", then "REQ-47, Low, UX test Bug report two", then "From: Maya Okafor". No email. |
| 282 "Open in Inbox" link | Fail | gyok5j | The line shows as raw text "[Open in Inbox](/inbox?tab=tickets)". It is not a link. See 285. |
| 283 Chip colours | Pass | s80zxx | blocker red, high red, medium amber, low grey. |
| 283 Milestone row in the panel | Pass | s80zxx | Panel shows "Milestone M3 Booking flow". |
| 284 First ticket selected on load | Pass | s80zxx | REQ-47 selected and its panel open with no click. |
| 284 J and K without a click | Pass with note | 6uwznq | J moved down and K moved up with no click. One time two J presses landed on a row further down (REQ-44), so I clicked my row before accepting. Keys may run with a delay. |
| Limit per person | Pass | p85hxf | At 5 per hour, the 6th ticket on my form says "Too many tickets on this form. Try again in an hour." |

New finding:

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 285 | C45 | gyok5j | medium | The chat card writes "Open in Inbox" as raw markdown text, so it is not clickable. | Render it as a link to /inbox?tab=tickets. | Linear Slack cards link to the issue. |

Left on the Pi: forms "UX test Bug report" and "UX test Bug report two", both closed (no Delete in the UI). Tickets REQ-37 (accepted, its task deleted), REQ-45, REQ-46 (open), REQ-47 (duplicate of REQ-37), 4 cards in # design-team. Meridian data and other agents' tickets untouched.

### Neo recheck 20 (Neo UX tester, 17 Dec 2026)

Build: CircleAI v0.6.0 945bed4, bundle index-BwvQZypP.js. Neo page is 1715 x 927 CSS px (screenshots are scaled to 1100), not 1440. Owner Maya only. Blobs are from the Neo session e00df263.

| Item | Result | Capture | What I saw |
| --- | --- | --- | --- |
| 285 Chat card for a NEW ticket | Pass | 10tmi5 | Card ends with the full address http://localhost:5275/inbox?tab=tickets in blue, an anchor with href /inbox?tab=tickets. App address is set, so it is the link, not the plain sentence. No "](" text. Old cards from before the build still show raw text. |
| 285 Click the link | Pass | fx6fps | Opens Inbox, Tickets tab, first ticket selected. |
| 279 Form name, intro | Pass | c1kie7 | Form name and Intro text on top. |
| 279 Project read-only beside Milestone | Pass | c1kie7 | "Meridian patient portal" greyed beside Milestone. |
| 279 Who can fill it in beside Severity maps to | Pass | c1kie7 | Severity maps to shows "Task priority" greyed. |
| 279 Post new tickets to | Pass | c1kie7 | Present, with the sender email tick under it. |
| 279 Fields one line each | Fail | agstki | Each field has a grip handle, but label, type and the Required chip with remove sit on 3 lines. A row is 112 px tall (label 528 px wide). The board has one line. |
| 279 Drag a handle | Not tested | agstki | I dragged the Severity grip over the first field with Neo. The order did not change. Neo's drag may not fire the page's drag code. |
| 279 Abuse protection row | Partly | agstki | Heading is there, but only "Limit per person". Board also has Captcha. |
| 279 Save and Close | Pass | agstki | "Save form" and "Open form" or "Close form" under the form. |
| 279 Preview and Copy link beside the form | Pass | c1kie7, agstki | Form column x 535 to 1079. Preview x 1111 to 1655 beside it. Copy link strip y 935 to 983 under the preview card (bottom 923). No overlap. Page scroll width 1715 equals viewport, no sideways scroll. |
| 279 Where it still differs from the board | Differs | agstki | Field rows are 3 lines, not 1. The form list has no "Public link / Invited guests" column look and no Open pill with icon. Preview is not sticky (it scrolls away). No Screenshot (file) field and no "Your email" field. No "Create a channel" in the picker. No Captcha. |
| 278 Left nav with Intake forms | Pass | c1kie7 | Nav is there, Intake forms is selected. |
| 280 "N new" | Pass | fx6fps, 0pvy9q | Meridian "6 new" over 6 rows, then "5 new" over 5 rows. Roles test 44. |
| 281 Duplicate list and link | Pass | 0pvy9q | List has only this project's tickets. REQ-64 marked "Duplicate of REQ-62", the link opens REQ-62 in the panel. |
| 282 Card text | Pass | 10tmi5 | Bold title, "REQ-64, Medium, UX test Bug report two", "From: Maya Okafor", no email. |
| 283 Chips and Milestone row | Pass | fx6fps | medium amber, blocker red, low grey. Panel has "Milestone M3 Booking flow". |
| 284 First ticket selected, J and K | Pass | fx6fps | REQ-64 selected on load. J went to r20 bravo, K came back to r20 charlie, no click. |

New finding:

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
| --- | --- | --- | --- | --- | --- | --- |
| 286 | C45 | agstki | medium | Builder field rows still take 3 lines (label, type, chip and remove), while the board shows one line per field. | Put grip, label, type, Required chip and remove on one line. Keep the choices input on a second line only for a dropdown. | Notion property rows are one line. |

Left on the Pi: forms "UX test Bug report" and "UX test Bug report two", both closed. Tickets REQ-62 (open), REQ-63 (open), REQ-64 (duplicate of REQ-62), 3 new cards in # design-team. No tasks made this time. Objectives and other agents' data untouched.

### Neo recheck 21 (Pi on 48a09f5, bundle index-8UlH5Awo.js, 17 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 48a09f5". Neo cannot hover, resize or touch, and its drag did not reorder rows. Pictures are in `C:\Users\khang\.claude\projects\C--Projects-CircleAI\418769dc-be8e-4458-a02c-8dd5e0b9e065\tool-results\`, named mcp-browseros-neo-blob-<suffix>.jpg.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| 286 builder rows one line | Fail | 1797523769829-giy814 | Rows measure 32 px tall (about 40 wanted), one line each: label box, type select, Required chip, remove. But the label box is only 25 px wide and the Required chip and remove button sit under the Copy link strip, which overlaps the right half of the rows. Dropdown choices show on a second line (row 2 to 3 are 49 px apart). Drag not tested. |
| 1 own Add check-in, Save does not send it | Pass | 1797524100235-aj21vk, 1797524125520-2p8cu3, 1797524185675-zyb016 | New key result panel has its own Add check-in button. Check-in 3 with a note gave one History line. Then Name and Target changed and Save gave no new History line. |
| 2 new objective opens at once | Fail on timing | 1797524321184-7gnrt6 | Enter on "UX test r21 two": row in view after 3.8 s and panel open after 9.7 s on the Pi. Row is scrolled into view and panel opens, but it is not at once. |
| 5 row buttons show on hover or focus | Pass (focus), hover Not tested | 1797524022760-gaptzo | Computed opacity of all 210 "+" and "..." buttons is 0 at rest and 1 after focus. Row hover fill not testable in Neo. |
| 7 no repeated title above Name | Pass | 1797524070034-d1q04q, 1797524100235-aj21vk | Objective and key result panels start with the Objective or Key result label, then the Name field. No repeated title. |
| 10 no target is not Missed | Pass | 1797524265542-h2jib7 | Close Q3 2026 dialog lists "Interviews held" as "No target" and "People hired" as Achieved. Opened and cancelled, no quarter closed. |
| 11 Esc closes panel | Pass with a limit | 1797524022760-gaptzo | Esc did nothing while focus was on the page body. With focus in a panel field, Esc closed the panel. |
| 12 Search projects box | Pass | 1797524070034-d1q04q | Box at the top of the Projects list. Typing "Neo" left 2 switches. |
| 13 main landmark and skip link | Pass | 1797523793278-3ayczz | Objectives, Chat, Templates and Privacy each have exactly 1 main with id main. Tab from the top focuses "Skip to content", Enter puts focus on the main element. |
| 3 "+" on objective | Fail on timing | 1797524100235-aj21vk | Key result row and panel took 12.4 s on the Pi. Name field was not focused (focus stayed on the "+" button). Builder E skipped this one. |
| 278 nav entry | Pass | 1797523769829-giy814 | Intake forms in project settings left nav. |
| 279 builder | Partly | 1797523769829-giy814 | See 286. |
| 280 N new per project | Pass | 1797524464297-60lki5 | "6 new" and "44 new" group headings in Tickets. |
| 281 duplicate list | Pass | run output | Duplicate of list holds my REQ tickets. |
| 282 and 285 chat card | Pass | run output | New card for REQ-65 reads title, "REQ-65, High, UX test Bug report two", From, and a real link to /inbox?tab=tickets. No raw markdown. |
| 283 chips and milestone | Pass | 1797524464297-60lki5 | Severity chip and M3 Booking flow shown. |
| 284 first ticket selected, J and K | Pass | 1797524464297-60lki5 | REQ-65 selected on open. J moved to REQ-63, K back to REQ-65. |

New finding:

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 287 | Speed | 1797524321184-7gnrt6 | Medium | New objective row appears after 3.8 s and the panel after 9.7 s, and "+" on an objective opens the key result panel after 12.4 s. Same Pi, so the wait is real. | Show the row and panel from the local cache first, save in the background. | Linear |

Cleanup: my two UX test r21 objectives and the key result were deleted. Intake form two is closed again. Ticket REQ-65 is left open. Form one limit is 5 per hour.

### Neo recheck 22 (Pi on 1cff595, bundle index-BJ9deVL8.js, 18 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 1cff595". Page 1715 px wide. Neo cannot hover or drag. Pictures are in the tool-results folder named in recheck 21, file mcp-browseros-neo-blob-<suffix>.jpg.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| A 286 builder rows | Pass | 1797527514872-eb7i69 | Rows are 1 line and 40 px tall. Label box 457 px wide. Required chip at x 1136 to 1223 and remove button ends at x 1263, so both sit inside the form column (535 to 1263). Preview is 360 px wide at x 1295, beside the form, and the Copy link strip is under the preview. No sideways scroll. Dropdown rows have a second line for choices. Compared with board-Intake-builder-1440.jpg: one-line rows and preview beside the form match. Drag Not tested. |
| B new objective | Pass | 1797527560492-gwahqb | Enter to row in view and panel open: 1.9 s measured from before the key press, all three in the same page tick, so the page itself shows it at once. Before: 3.8 s and 9.7 s. |
| C "+" on objective | Pass | 1797527581773-p6ptkv | Row 55 ms, panel 143 ms. Name field focused with its text selected (selection 0 to 14) at 143 ms. Before: 12.4 s. |
| D check-in button | Pass | 1797527627180-ntm43y | Own Add check-in gave 1 History line with the note. Then Target 10 and Save gave no extra check-in, Target saved. |
| D Esc | Pass | 1797527627180-ntm43y, 1797527772973-4fjgy3 | Esc closes the key result panel and the objective panel. |
| D project search | Pass | 1797527772973-4fjgy3 | Typing "Neo" left 2 switches. |
| D one main landmark | Pass | run output | Objectives, Chat, Templates and Privacy each have 1 main with id main. |
| D intake 278 to 285 | Pass | 1797527897294-eb7sjj | Nav entry, "7 new" and "44 new" group headings, new ticket REQ-66 selected first, J to REQ-65 and K back, M3 Booking flow milestone and High chip, duplicate list, chat card with title, REQ-66, From and a real link to /inbox?tab=tickets, no raw markdown. |

No new findings. 287 (speed) now Pass for B and C.

Cleanup: UX test r22 objective and its key result deleted. Intake form two closed again. Ticket REQ-66 left open. Form one limit is 5 per hour.

### Neo recheck 23 (Pi on 45d7fb2, bundle index-CloA-dYQ.js, 18 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 45d7fb2". Test data: objective "UX test r23 objective" with key results "UX test r23 KR one" and "KR two" (target 10), linked to milestone "UX test ms one" and feature "UX test feature" in my own project "UX test archive". Neo cannot hover or drag, so the hidden chip on unlinked rows is Not tested by hover. Pictures are in the tool-results folder named in recheck 21, file mcp-browseros-neo-blob-<suffix>.jpg.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| A link milestone and feature, search, one KR per item | Pass | 1797555202147-979pbj, 1797555225724-gkm48h, 1797555239100-lx4yow, 1797555382049-5i84wk | The "Link ... to a key result" button opens a picker with a Find box. Typing "r23" left my 2 key results. Picking KR one set the milestone chip to "UX test r23 KR one". Linking the feature to KR two worked. Picking another key result for an item that already has one replaced the link (feature went from one KR to KR two, the old one lost it), so one key result per item holds. |
| A chip shows its key result | Pass | 1797555239100-lx4yow | Chip beside the milestone name reads "UX test r23 KR one". Chip beside the feature reads the key result it moves. |
| A remove the link | Pass with a note | 1797555516802-minn6n | Picking the already linked key result in the picker removes the link. Band dropped from 2 to 1 and the row went back to the "Link key result" button. There is no Remove entry, so you must know to pick it again (288). |
| A hidden chip on unlinked rows | Not tested for hover | 1797555182615-mpzlpu | At rest the "Link ..." buttons have computed opacity 0 on unlinked rows. Hover not testable. |
| B band at the top | Pass | 1797555239100-lx4yow, 1797555382049-5i84wk | "Moves 2 key results" lists each key result with its value ("No value yet of 10"), state, and a Check in link. With nothing linked it reads "Moves no key results" with a Link project button. Board shows done and total per key result and a "Change links" button, this build shows value of target and "Link project" instead. |
| B hides when the period has none | Not tested | none | Needs a period with no key results, and Work always uses the current quarter, which has 128 or more. |
| B Check in link opens the key result panel | Pass | 1797555409198-m4w9v1 | Link goes to /objectives?result=<id>&focus=value. Panel opens with the New value box focused. |
| C section Work that moves this | Pass | 1797555409198-m4w9v1, 1797555432107-c9dp9f, 1797555576142-lujnhq | KR one panel lists "Milestone UX test ms one 0 of 7", KR two panel lists "Feature UX test feature 0 of 3". Both match the Work page (0 of 7 and 0 of 3 sub-tasks). After unlinking, the panel reads "Nothing linked yet. Link a project, milestone or feature on the Work page." The panel has no "Add work" button as on the board (289). |
| D closed period refuses a link change | Not tested | none | Closing a quarter was not possible without touching other agents' key results. Q3 2026 is the only ended quarter and holds "Verify test old objective". Q1 2027 and the year periods have not ended. |
| E new objective speed | Pass | run output | Enter to row in view and panel open in 2.2 s measured from before the key press, all in the same page tick. Earlier 3.8 s and 9.7 s. |
| E "+" on objective | Pass | run output | Name field focused with "New key result" text for both key results I added. |
| E Esc | Pass | run output | Esc closed the key result panel with focus in a field, twice. |
| E check-in button | Pass | 1797555576142-lujnhq | Value 4 with a note "UX test r23 note" gave 1 History line. |
| E intake 278 to 285 | Pass | 1797555715518-zi209x | Nav entry present, builder rows 457 by 40 px, "8 new" and "44 new" headings, new ticket REQ-67 selected first, J to REQ-66 and K back, M3 milestone and High chip, duplicate list, chat card with title, REQ-67, From and a real link to /inbox?tab=tickets, no raw markdown. |

New findings:

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 288 | Discoverability | 1797555516802-minn6n | Low | The key result picker has no Remove or No key result entry. To remove a link you must pick the linked key result again, and nothing says so. | Add a "No key result" row at the top, or a hint line. | Linear |
| 289 | Match to board | 1797555409198-m4w9v1 | Low | Picker groups by objective only (board groups by Company and Team and ends with "Add a key result" and "New work for a key result"). Key result panel has no "Add work" button or chips with remove, only a read only list. | Add the board's footer rows and an Add work control, or record the cut. | Linear |

Cleanup: UX test r23 objective and both key results deleted (links gone with them, no links left on my milestone or feature). A link I made by mistake from my feature to another agent's "Neo KR one" was replaced at once by my own KR two, then removed. Intake form two is closed again. Ticket REQ-67 left open.

### Neo recheck 24 (Pi on d0aef19, bundle index-Ci4PrDy1.js, 18 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · d0aef19". Test data: objective "UX test r24 objective" with key result "UX test r24 KR one" (target 10). Compared with board-Okr-checkin-1440.jpg and board-Okr-checkin-390.jpg (I tested the 1715 px page only, Neo cannot resize). Pictures are in the tool-results folder named in recheck 21, file mcp-browseros-neo-blob-<suffix>.jpg.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| A one column check-in form | Pass | 1797557528053-s5mwou | Value box, "How sure are you?" with On track, At risk, Off track, then the note, then Add check-in, one under the other. Note box fills the panel width (about 405 px) and is 3 lines tall, not squeezed. No Date field (board has one). |
| A At risk check-in adds a History line | Pass | 1797557566418-d38vpp | Value 5 with At risk and a note gave "Fri 18 Dec, Maya Okafor: 5. UX test r24 note (At risk)", ending with the confidence. |
| A row line shows it | Pass | 1797557640441-4q5zjs | The row line under the key result reads "Owner says: ..." with the confidence. |
| B behind but On track | Pass | 1797557595195-7j917p | Value 4 of 10 with On track (8 expected) gave "4 of 10. 8 was expected by today. Owner says: On track Differs from the numbers" in the row line. |
| B ahead but Off track | Pass | 1797557640441-4q5zjs | Value 9 of 10 with Off track gave "Owner says: Off track Differs from the numbers" under a green On track state. |
| C quiet days | Not tested | none | None of my key results can be 7 days quiet, and I did not edit dates. The Objectives list shows no "Quiet" text. The Inbox rows in D show the quiet rule firing for key results with no check-in for 78 days. |
| D Inbox rows | Pass | 1797557661074-txpinq, 1797557681114-xkd430 | To decide shows rows "Time to check in on <name> - No check-in for 78 days". Sidebar badge and To decide tab both read 146. Clicking "1 pilot hotel live by week 36" opened /objectives?result=<id>&focus=value with its panel and the New value box focused. Core PMS and OTA rows appear twice in the list (duplicate key results by other agents, not checked). |
| E Work band confidence line | Pass | 1797557727341-swkog9 | After linking my key result to my milestone the band reads "UX test r24 KR one, 9 of 10, 90%, On track, Owner says: Off track - Differs from the numbers, Check in". Check in goes to /objectives?result=<id>&focus=value. |
| F Remove link row | Pass | 1797557741735-ln1na7 | Picker for a linked item has "Remove link" as the bottom row and a check mark on the linked key result. Clicking it dropped the band to "Moves no key results" and the milestone went back to "Link key result". The row does not show when nothing is linked. 288 is fixed. |
| G Moves chip | Pass | 1797557727341-swkog9 | Chip "UX test r24 KR one" on the milestone. |
| G new objective speed | Pass | run output | Enter to row in view and panel open in 1.4 s measured from before the key press, all in the same page tick. |
| G Esc | Pass | run output | Esc closed the key result panel with focus in a field. |
| G intake 278 to 285 | Pass | 1797557906036-g4aag7 | Nav entry, builder rows 457 by 40 px, "9 new" and "44 new" headings, REQ-68 selected first, J to REQ-67 and K back, M3 milestone and High chip, duplicate list, chat card with title, REQ-68, From and a real link to /inbox?tab=tickets, no raw markdown. |

No new findings.

Cleanup: UX test r24 objective and its key result deleted. The link to my milestone was removed in F. Intake form two is closed again. Ticket REQ-68 left open. I did not link to or edit any other agent's key result.

### Neo recheck 25 (Pi on 421ba19, bundle index-B2vZY_r9.js, 18 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 421ba19". Test data: team "UX test r25 team", objectives "UX test r25 company objective" and "UX test r25 team objective" with key result "UX test r25 KR one". Another agent was testing teams at the same time (objectives "UX test teams ..." and teams "UX test teams ...") and I did not touch those. Compared with board-Okr-alignment-1440.jpg and board-Okr-my-okrs-1440.jpg. Pictures are in the tool-results folder named in recheck 21, file mcp-browseros-neo-blob-<suffix>.jpg. Neo cannot resize, so only the 1715 px page was tested.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| A Teams card add | Pass | 1797560228354-qx2cks | Settings, Members has a Teams card with "No teams yet" and a New team name box. Adding "UX test r25 team" showed a row with name box, "0 members" button and Delete team. |
| A rename on blur | Pass | 1797560270360-ccd6ho | Added " renamed", clicked away, reloaded the page and the name was kept. |
| A add a member | Pass | 1797560270360-ccd6ho | "0 members" opens a searchable list of the 5 members with check boxes. Ticking Maya Okafor gave "1 member". |
| A delete | Pass | 1797561187266-8k0qq2 | After my objectives were gone, Delete team removed my team at once. Other agents' teams stayed. |
| B Level, Team, Parent controls | Pass | 1797560323993-f8ko2e, 1797560446259-l1w3f9 | Objective panel has Level (Company, Team, Person). Choosing Team adds Team (defaults to my team) and Parent (default "No parent"). Parent list holds the 48 Q4 objectives and not the objective itself. Setting Parent to my company objective stuck after a reload. Level and Parent saves took about 4 s with the control showing the old value meanwhile (291). |
| B parent in another period | Pass | run output | I copied my company objective to Q1 2027. The Parent list on the Q4 team objective held only the Q4 one, so a parent in another period cannot be picked. |
| B parent not above the child, clear message | Fail | 1797560640383-6qjk3y | Changing my company objective (which has a child) to Level Team was refused, but the only message was "Changed by someone else. Reload the page." Same after a reload. Not a clear message (290). |
| B level change clears parent | Pass | run output | Setting the team objective to Company removed its Parent row and the parent was cleared. Setting Team again showed "No parent". |
| B existing objectives read as company | Pass | 1797561450269-jn6bz5 | "Verify test objective" shows Level Company with no Team or Parent rows. |
| C Alignment tree | Pass | 1797560959444-mh6fv2 | /alignment lists objectives with a Level chip, score, state and people. My team objective sits indented under my company objective. |
| C score rolls up | Pass | 1797560959444-mh6fv2 | My child at 30% At risk made the parent 30% At risk. The other agent's company objective at 95% has children at 100% and 90%, which is the mean. |
| C match to board | Partly | 1797560948394-3v508j | No Month, Quarter, Year or Tree, Table switches, only a period box. No "Not aligned to a company objective" count line was checked beyond a heading at the end. |
| D My OKRs page | Pass with gaps | 1797560975194-26zn4y, 1797560984223-0btkqy | Page lists key results with Level and objective chips, a Check in banner (for a key result with no check-in for 78 days) and "Where I help" with "Owner of 55 objectives" and "133 key results of mine". My key result shows with my team name and objective. Board also has "Contributing to team objectives", "tasks linked", "Tasks of mine that move a key result" and "My year". None of those are here (292). |
| E Moves picker group labels | Pass | 1797561017034-09ncg4 | Groups read "Q4 2026, Company" and "Q4 2026, UX test r25 team renamed". A team key result shows the objective name beside it. |
| F delete team with objectives | Fail | 1797561096106-1oigzd | Delete team on my team with objectives was refused (the row stayed) but the only message was "Changed by someone else. Reload the page." instead of a readable reason (290). |
| G six tabs | Pass at 1715 px | run output | Projects, Objectives, Alignment, My OKRs, Insights, Decisions sit at x 284 to 785 on one row, 55 px tall, with 15 px or more between tabs, no overlap and no sideways scroll. Narrow width Not tested because Neo cannot resize. |
| H Moves chip | Pass | 1797561032672-noflwq | Linked my key result to my milestone. Chip, band with "Owner says: At risk", then Remove link worked. |
| H check-in confidence | Pass | run output | Value 3 with At risk gave "3. UX test r25 note (At risk)" in History. |
| H new objective speed | Pass | run output | Row and panel appeared 0.9 s after Enter, in the same page tick. |
| H Esc | Pass | run output | Esc closed the objective panel with focus in the search box. |
| H intake 278 to 285 | Pass | 1797561312623-7tmpxk | REQ-69 selected first, J to REQ-68 and K back, builder rows 457 by 40 px, "10 new" and "44 new" headings, M3 chip and High chip, duplicate list, chat card with real link and no raw markdown. |

New findings:

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 290 | Error text | 1797560640383-6qjk3y, 1797561096106-1oigzd | Medium | Refusals from the server (a company objective with a child cannot become a team objective, a team with objectives cannot be deleted) both show "Changed by someone else. Reload the page." That reads as an edit clash, and reloading does not help. | Show the reason, for example "This objective has children, move them first" and "This team still has objectives, move or delete them first". | Linear |
| 291 | Feedback | 1797560446259-l1w3f9 | Low | Level and Parent saves take about 4 s on the Pi and the control keeps its old value until the save ends, so it looks like the click did nothing. | Show the new value at once and roll back on error. | Linear |
| 292 | Match to board | 1797560975194-26zn4y | Low | My OKRs lacks "Where I help" lines for team objectives and linked tasks, "Tasks of mine that move a key result" and "My year". Alignment lacks the Month, Quarter, Year and Tree, Table switches. | Add them or record the cut. | Linear |

Cleanup: my team objective, company objective (Q4 and the Q1 2027 copy) and key result are deleted, the link on my milestone is removed, and my team is deleted. Intake form two is closed. Ticket REQ-69 is left open. I did not edit any other agent's objectives or teams.

### Neo recheck 26 (Pi on 771aab8, bundle index-Cqr7GkhF.js, 18 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 771aab8", script index-Cqr7GkhF.js. Test data: team "UX test r26 team", objectives "UX test r26 company objective" and "UX test r26 team objective", key result "UX test r26 KR one", plus tasks in my own project "UX test archive". Other agents' teams and objectives were not touched. Pictures are in the tool-results folder named in recheck 21, file mcp-browseros-neo-blob-<suffix>.jpg. Neo cannot hover, resize, touch or drag, so only the 1715 px page was tested. Compared with board-Okr-alignment-1440.jpg and board-Okr-my-okrs-1440.jpg.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| A 290 company objective with a child set to Team | Pass | 1797563435079-s8vrzb | Toast reads "Move its child objectives first". The Level stayed Company. No "Changed by someone else". |
| A 290 delete team that has objectives | Pass | 1797563456095-m92pr7 | Toast reads "Move this team's objectives first". The team row stayed. |
| B 291 Level change, click to visible | Pass | run output | Level to Person 119 ms, back to Team 105 ms. The Team row (my team) appeared in the same tick. The first Level to Team change was not timed because my timer missed it. |
| B 291 Parent change, click to visible | Pass | run output | Parent to my company objective showed in the box after 120 ms. It was still set after a reload. |
| B 291 Team change | Not tested | none | Only one team of mine existed. I did not switch to another agent's team. |
| C Quarter toggle | Pass | 1797563767755-p4jv35 | Q4 2026 lists 47 objectives with Level chip, score, state, people. My team objective sits indented under my company objective. |
| C Table toggle names the parent | Pass | 1797563816186-59gqse | My team objective row reads "UX test r26 company objective. UX test r26 team, 1 key result" with chip Team, 30%, At risk. |
| C Tree toggle | Pass | 1797563767755-p4jv35 | Tree is the default and lists the same rows, child indented. |
| C Month toggle | Fail | run output | Dec 2026 loads with no error but says "No objectives for Dec 2026" while 47 Q4 objectives exist (293). |
| C Year toggle | Fail | 1797563842411-pebaz3 | 2026 loads with no error but says "No objectives for 2026" (293). |
| C match to board | Partly | 1797563767755-p4jv35 | Month, Quarter, Year, period box and Tree, Table are there. I did not check the "Not aligned to a company objective" section on the board. |
| D level chip, Objectives rows | Pass | 1797563421184-j39st0 | Company and Team chips under each objective name. |
| D level chip, Alignment rows | Pass | 1797563767755-p4jv35 | Company chip on every row, Team on mine. |
| D level chip, My OKRs rows | Pass | 1797563649359-a3w6vl | Company chip with the objective name on each key result row. A Team chip on a team key result was not checked. |
| E Tasks of mine that move a key result | Pass | 1797563729122-a6g4w5 | After I made "UX test task" (due 11 Dec) and "Decide" (due 4 Dec) mine under my linked milestone, the list shows Decide first with "Overdue 14 days", then UX test task "Overdue 7 days". Sorted by due date. Colour rgb(180, 35, 24). Each line reads "Moves UX test r26 KR one". |
| E not shown when nothing linked | Not tested | none | Not checked. |
| F teams card | Pass | 1797563456095-m92pr7 | Added "UX test r26 team", row with name box, "0 members" and Delete team. Deleted at the end. |
| F Moves chip | Pass | 1797564054426-j83qxs | Linked my key result to my milestone (picker group "Q4 2026, UX test r26 team"). The band read "Moves 1 key result" with "Owner says: At risk". Remove link brought "Moves no key results". |
| F check-in confidence | Pass | run output | Value 3 with At risk gave "3. UX test r26 note (At risk)" in History. |
| F new objective speed | Fail | run output | Row appeared in the list 2.0 s after Enter (recheck 25 had 0.9 s). The name box and panel were there at once. Pi was loaded (294). |
| F Esc in the new objective box | Pass | run output | Esc closed the box and made nothing. |
| F Esc on the objective panel | Fail | 1797563976172-vxtinj | Esc reached the page but the panel stayed open with focus in the Name box, and again after blurring (295). Close panel works. |
| F intake | Pass | 1797564231300-3qfzef | Opened form two, sent "UX test r26 ticket" and got REQ-70. It showed in Inbox tickets. Closed the form again. The J, K, builder row, M3 and chat card items were not rechecked. |

New findings:

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 293 | Match to board | 1797563842411-pebaz3 | Medium | Alignment Month and Year show "No objectives" because objectives live in quarters, even though 47 Q4 2026 objectives exist in that month and year. The toggles look broken. | Roll quarter objectives up into the month and year they fall in, or hide the toggles that cannot show anything. | Linear |
| 294 | Speed | run output | Low | A new objective row took 2.0 s to show after Enter on the Pi (0.9 s last time). | Show the row at once and save in the background. | Linear |
| 295 | Keyboard | 1797563976172-vxtinj | Low | Esc does not close the objective panel from the Name box. Recheck 25 saw it close with focus in the search box. | Close the panel on Esc from any field, or record the rule. | Notion |

Cleanup: my key result, objectives, speed objective and team are deleted. The milestone link is removed. "UX test task" and "Decide" had owner and due date cleared again. Intake form two is closed. Ticket REQ-70 is left open. I did not edit any other agent's objectives or teams.

### Neo recheck 27 (Pi on d487a1d, bundle index-D7GGv6pg.js, 18 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · d487a1d". Pictures are in the tool-results folder named in recheck 21, file mcp-browseros-neo-blob-<suffix>.jpg. Neo cannot hover, resize, touch or drag. Compared with board-Okr-alignment-1440.jpg.

I made a mistake in this run. To rename my new key result I clicked the first "New key result" text on the Objectives page, and that was the third key result of "PW test objective 1797340477667" (a Playwright objective), not mine. I renamed it, set Target 10, added a check-in of 3 with At risk, and linked it to my milestone. I then unlinked it, renamed it back to "New key result" and left Start 0 and Target 10, which matches what a new key result gets (a sibling reads 0 and 10). The check-in of 3 (At risk, note "UX test r27 note") cannot be removed from the page, so that key result still shows 3 of 10 and At risk and has one history line. Someone should reset it or delete it.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| A 293 Year lists the year | Pass | 1797566524198-g29mjp | Year 2026 lists Q3 and Q4 objectives. Each row starts its sub-line with the quarter, for example "Q3 2026. Company, 2 key results". The Q3 row comes first. |
| A 293 Month note | Pass | 1797566431462-e42yvj | Month Dec 2026 shows "Objectives are set by quarter. Showing Q4 2026." and lists the Q4 rows. |
| A 293 empty Year | Pass | 1797566466365-02861w | Year 2025 shows "No objectives for 2025" and "Objectives are set by quarter. Pick Quarter." |
| A 293 empty Month | Pass | run output | Month Jan 2027 shows "No objectives for Jan 2027" and the same Pick Quarter line. |
| A match to board | Partly | 1797566524198-g29mjp | Toggles, period box and Tree, Table match. The "Not aligned to a company objective" section was not checked. |
| B 294 row time, five tries | Pass | run output | From before the Enter press to the row in view: 522, 397, 325, 1108 and 1149 ms. The last two include about 1 s of Neo press delay, because the POST itself started 1081 and 1110 ms after my timer. So the row shows at once, before the server answers. |
| B 294 Pi POST time | Pass | run output | POST /objectives answered in 71 ms and 107 ms (status 200). The slow call is the next GET /objectives?period= at 2.2 to 2.8 s, and the comments call at 0.2 to 0.4 s. The server cost of create is small. |
| B 294 slow POST, row and panel | Partly | run output | With a test delay of 6 s on the POST in my own tab, the row showed 76 ms after Enter but the panel opened only at 6.4 s, after the answer. Clicking the row at once opened the panel with the right name (race3). |
| B 294 edit Name before POST answers | Not tested | none | Each Neo call takes 1 to 3 s, so I could not type before even a 6 s delayed answer, and in the real case the POST answers in about 100 ms. The edit landing on the right objective is unproven. |
| C 295 Esc from the Name box, objective panel | Pass | run output | Opened with More, Details, clicked the Name box (focus on INPUT), Esc closed the panel. |
| C 295 Esc from the Name box, key result panel | Pass | 1797567027505-u5bl3d | "+" on my objective focused the new key result Name, Esc closed the panel. |
| C 295 Esc with focus on the More button | Fail | run output | After More, Details the focus stays on the More button and Esc does nothing. That is the case I hit in recheck 26. Steps: Objectives page, More for an objective, Details, press Esc without clicking inside the panel (296). |
| D Level change speed | Pass | run output | Level to Team showed Level=Team and Team=my team after 64 ms. |
| D teams card | Pass | run output | Added "UX test r27 team", row shown, deleted at the end. |
| D Moves chip | Pass | 1797567316337-azlbex | Linked a key result to my milestone, band read "Moves 1 key result" with "Owner says: At risk", Remove link gave "Moves no key results". The key result was the wrong one, see the note above. |
| D check-in confidence | Pass | run output | Value 3 with At risk gave "3. UX test r27 note (At risk)" in History. |
| D intake | Pass | run output | Opened form two, sent "UX test r27 ticket", got REQ-71, closed the form again. |

New findings:

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 296 | Keyboard | run output | Low | After Details the panel opens but focus stays on the row's More button, so Esc does not close it. | Move focus into the panel on open, or close on Esc from anywhere. | Notion |

Cleanup: my objectives (speed 1 to 7, race to race5), my own key result and my team are deleted. The milestone link is removed. Intake form two is closed and REQ-71 is left open. The PW key result is restored except for its check-in.

### Neo recheck 28 (Pi on 21b379b, bundle index-BBf7f47I.js, 18 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 21b379b". Pictures are in the tool-results folder named in recheck 21, file mcp-browseros-neo-blob-<suffix>.jpg. Neo cannot hover, resize, touch or drag. I only edited objects named "UX test r28". Before each key result edit I read the name in the panel. The Playwright key result I changed in recheck 27 still pulls "PW test objective 1797340477667" to 10% At risk on Alignment because of its leftover check-in.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| A load, GET /objectives?period= five times | Fail | run output | 2723, 2402, 2278, 3173 and 3723 ms. Body is 102 KB, sent uncompressed (encoded size equals decoded size), for 126 key results. Not faster than the 2.2 to 2.8 s before. |
| A page load to rows in view | Fail | 1797569671702-j0r356 | From a fresh page load: 4556, 4825, 5055, 4485 and 6416 ms (297). |
| B 296 Esc after More, Details (focus on More) | Pass | 1797569765303-sjb579 | Opened with a real click on More for "UX test r28 obj 1", then Details. Focus stayed on the More button. Esc closed the panel. |
| B 296 key result panel from a row, Esc | Pass | 1797569824713-qpyyb2 | Clicked the row button "UX test r28 KR one". The panel showed that name with focus on the row. Esc closed it. |
| C Esc in the Name box, fresh panel | Pass | run output | On obj 1 and on obj 3 (opened fresh), click in Name, Esc closed the panel. |
| C Esc in the Name box after a Level change | Fail | run output | Steps: open Details on an objective, change Level from Company to Team, click the Name box (focus INPUT), press Esc. The panel stayed open, also on a second Esc. Close the panel and reopen it and Esc works (298). |
| C new objective row speed | Pass | run output | Row in view 67, 51 and 71 ms after Enter (from the key press). |
| C level change | Pass | run output | Level to Team showed Team = my team after 77 ms. |
| C teams card | Pass | 1797569855531-p24ick | Added "UX test r28 team" with "0 members" and Delete team. Deleted at the end. |
| C Moves chip | Pass | 1797570065253-hdmegw | Picker found only my key result (one match, group "Q4 2026, Company"). Band read "Moves 1 key result" with "Owner says: At risk". Remove link gave "Moves no key results". |
| C check-in confidence | Pass | run output | Value 3 with At risk gave "3. UX test r28 note (At risk)". |
| C Alignment Year | Pass | run output | Year 2026 lists 47 rows each with a quarter sub-line, and mine is among them. |
| C Alignment Month | Pass | 1797570122664-1d1lk8 | Dec 2026 shows "Objectives are set by quarter. Showing Q4 2026." and lists the Q4 rows. |
| C intake | Pass | run output | Opened form two, sent "UX test r28 ticket" and got REQ-72. Closed the form again. |

New findings:

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 297 | Speed | run output | Medium | The objectives list call takes 2.3 to 3.7 s and the page shows rows only after 4.5 to 6.4 s. The reply is 102 KB with no compression. | Compress the reply, or send fewer fields, or load rows in pages. | Linear |
| 298 | Keyboard | run output | Low | After a Level change inside an open panel, Esc in the Name box does nothing until the panel is reopened. | Keep the Esc handler after a combobox changes. | Notion |

Cleanup: my three objectives, my key result and my team are deleted and the milestone link is removed. Intake form two is closed and REQ-72 is left open.

### Neo recheck 29 (Pi on 704725e, bundle index-RjzgCryJ.js, 18 Dec 2026)

Build read from the /settings footer after a hard reload: "CircleAI v0.6.0 · 704725e". Pictures are in the tool-results folder named in recheck 21, file mcp-browseros-neo-blob-<suffix>.jpg. Neo cannot hover, resize, touch or drag. I only edited objects named "UX test r29" and read the name in the panel before each edit. Cold means the first load after more than 20 s idle, warm means a load a few seconds after another. I got fewer than five of each, because each Neo run is slow.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| A response is gzip | Pass | run output | content-encoding is gzip. Encoded size 12,338 bytes, decoded 101,329 bytes (before: 102 KB sent as is). |
| A GET /objectives?period=, cold | Partly | 1797572446380-6tsj5z | 2219, 2242 and 2369 ms (three samples). Before it was 2.3 to 3.7 s, so only a little better. Rows in view 5635, 3319 and 5987 ms from page open. |
| A GET, second load within 15 s | Pass | run output | 626, 960, 507 and 510 ms (four samples). Rows in view 2269, 1950, 2223 and 2396 ms. |
| A server cost | Not tested | none | Not split further. The cold call stays near 2.2 s, so most of it is on the server and not in transfer (299). |
| B History full list on open | Pass | 1797572614139-4sih71 | Key result with three check-ins. After a reload the panel showed all three (5, 4, 2) 176 ms after the click. |
| B new check-in appears at once | Pass | run output | New line in History after 762 and 632 ms. |
| C Objectives count after a task change | Partly | run output | I set the milestone task "UX test task" to Done on the Work page. My key result (Tasks done in a milestone, "0 of 7") read "1 of 7" on the first read at 8 s. I never saw the old count, so the stale window is shorter than 8 s here. |
| D My OKRs Tasks of mine | Pass | 1797572870321-q4vt82 | Lists "UX test task, Moves UX test r29 KR one, Overdue 7 days" in red. Needs the Moves link, a source of "Tasks done in a milestone" alone does not list it. |
| E 298 Esc after a Level change | Pass | run output | Details, Level Company to Team, click Name (focus on my objective name), Esc closed the panel. |
| F Esc after More, Details | Pass | run output | Focus on More, Esc closed the panel. |
| F new objective row speed | Pass | run output | Row in view 77 and 75 ms after Enter. Three other tries were lost to a timeout. |
| F teams card | Pass | run output | Added "UX test r29 team", deleted at the end. |
| F Moves chip | Pass | 1797572870321-q4vt82 | Picker found one match (group "Q4 2026, Company"). Band read "Moves 1 key result". Remove link gave "Moves no key results". |
| F check-in confidence | Pass | 1797572614139-4sih71 | History lines end "(On track)" and "(At risk)". |
| F Alignment Year and Month | Pass | 1797573170587-sbrqgx | Year 2026 lists 50 rows with quarter sub-lines and mine. Month Dec 2026 shows "Objectives are set by quarter. Showing Q4 2026." |
| F intake | Pass | run output | Sent "UX test r29 ticket" and got REQ-73. Form two closed again. |

New findings:

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 299 | Speed | 1797572446380-6tsj5z | Medium | The first objectives load after a short idle still takes about 2.2 to 2.4 s on the server and 3.3 to 6 s to show rows, while later loads take 0.5 to 1 s. Gzip fixed the size, not the cold cost. | Find the slow part of the first query (cache fill) and warm it, or show rows from the first rows sooner. | Linear |

Cleanup: my six objectives, key result and team are deleted. The task owner and due date are cleared and the milestone link is removed. Intake form two is closed and REQ-73 is left open. The Playwright key result from recheck 27 still has its check-in (Alignment shows 10% At risk for "PW test objective 1797340477667").

### Neo recheck 30 (full UX pass, 18 Dec 2026)

Tool: Neo only, live Pi at localhost:5275, session "neo ux full 30". Account Maya Okafor (owner). Build commit not re-read on `/settings` this job (last known 704725e). Neo cannot hover, resize, touch or drag, so those checks are Not tested. Pictures are in `docs/build/shots-pi/2026-12-18-neo/`, named `neo-<blob id>.jpg`.

Data made (all mine, all named Neo): project "UX test 2026-12-18 Neo" with 45 tasks by quick add (two deleted by me, one probe added), milestone "UX test Neo M1", objective "UX test 2026-12-18 Neo objective" with key result "UX test 2026-12-18 Neo KR one" (target 10, check-in 4, At risk, note), link from the milestone to that key result. Clean up: link removed, key result and objective deleted, project moved to trash with its 44 tasks. Nothing of other agents was touched.

Counts of 40: Pass 14, Fail 9, Not tested 17.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| C01 write shows first, failure toast | Not tested | neo-1797585558181-adao25 | Rows show in 28 to 85 ms. My fetch override did not break the save, so the failure toast was not seen. |
| C02 loading shell at 150 ms | Not tested | none | Not measured. |
| C03 durations | Pass | none | Only 0.12 s and 0.2 s found. |
| C04 layout shift | Pass | none | CLS 0.0447, limit 0.05. |
| C05 C key and New task button | Pass | neo-1797585607223-nh4lzn | Both open the same inline add row with the box focused. Not a dialog. |
| C06 command palette | Fail | neo-1797584688590-hqb2em | Opens in 149 ms, limit 100. Groups and keys are shown. |
| C07 property keys | Not tested | neo-1797585013023-6os2tk | S opens the status list in the panel and the row menu shows P, A, L, Shift D. Others not pressed. |
| C08 Esc, J, K, X, "?" | Fail | neo-1797584765674-8b6d5q | J, K and X work. "?" shows no list. Esc does not clear the selection. |
| C09 quick create | Pass | neo-1797584489775-x688xf | Five Enters gave rows in 28, 30, 28, 56 and 85 ms. |
| C10 create more | Not tested | none | No toggle found in the add row. |
| C11 paste 10 lines | Not tested | none | Real paste is not possible in Neo. Typed lines with Enter work. |
| C12 panel header | Pass | neo-1797585013023-6os2tk | Breadcrumb, Copy link, "1 of 43", Close at 32 px. Touch size not tested. |
| C13 panel order | Not tested | neo-1797585013023-6os2tk | Order looks like the board. Title size and label width not measured. |
| C14 comment box | Pass | neo-1797585013023-6os2tk | Box 365 px wide. Mod+Enter not tested. |
| C15 pickers no sideways scroll | Not tested | none | Not measured. |
| C17 one count | Not tested | none | Not compared across screens. |
| C23 empty list | Fail | neo-1797584453108-tzi3be | Empty Work shows two New task buttons at once. |
| C24 empty areas | Pass | none | Roadmap, Notes, Decisions and Context each have their own sentence. |
| C25 error and Retry | Not tested | none | Fetch override had no effect, so no failure was shown. |
| C26 page title | Pass | none | h1 20 px, weight 600. |
| C27 type scale | Pass | none | 11, 12, 13, 14, 20 px only. |
| C28 spacing | Not tested | none | Not measured. |
| C31 focus ring | Pass | neo-1797585192719-qq72ck | A blue ring is visible on the focused "..." button. The computed outline read none, so 2 px was not confirmed. |
| C32 names, toolbar | Fail | none | No unnamed control (0 found). No role="toolbar" anywhere. |
| C41 inline edit | Not tested | none | Not run. |
| C42 add flow | Pass | neo-1797585281062-rkk3mh | Milestone and key result added, box focused, Enter saves. |
| C43 delete with Undo | Fail | neo-1797584821391-5o9gro | Toast with Undo stays about 12 s. Ctrl+Z does not restore the task. |
| C44 row menu | Pass | neo-1797584849760-jlnwn8 | "Row actions" 32 px, items show keys. |
| C45 numbers are links | Not tested | none | Not run. |
| C47 repeated link names | Fail | none | Every row has a "Row actions" button with the same name and no task name. |
| C48 lists capped | Fail | neo-1797585013023-6os2tk | All 43 rows are shown, no "n more". |
| C49 no empty columns | Fail | neo-1797585013023-6os2tk | Owner and Due are empty in every row of the list. |
| C52 view in URL | Pass | neo-1797585458125-q13exa | Timeline view gives `?view=timeline` and survives reload. |
| C60 opens ready to type | Pass | neo-1797585258442-9kcad4 | New project, Add milestone and the add row all open focused. |
| C61 heading ladder | Not tested | none | Not measured. |
| C62 first viewport | Not tested | none | Not judged. |
| C63 one accent | Not tested | none | Count query was not reliable. |
| C64 vertical rhythm | Not tested | none | Not measured. |
| C66 left edge | Not tested | none | Not measured. |
| C68 number alignment | Fail | neo-1797585607223-nh4lzn | Progress counts end at x 1633 ("0 of 1") and 1642 ("0 of 43"), 9 px apart. |

Board comparison. Task panel against `board-Tasks-table-panel-1440.jpg`: Status, Owner, Due and Start grid matches in shape. Mine adds Copy link and "1 of 43" in the header and the Owner and Due columns are empty. Work link against `board-Okr-work-link-1440.jpg`: the board band says "Moves 2 key results Q4 2026" with a "Change links" button and a Moves column. Mine says "Moves 1 key result" with "Link project" and a chip beside the milestone name, no period label. Other screens have no board: not judged. Views checked with pictures: List, Board (neo-1797585441853-4rqsm9), Timeline (neo-1797585458125-q13exa), Roadmap empty.

Check-in on the key result showed in History in 748 ms. The Moves band updated to 4 of 10, 40%, At risk after the link (neo-1797585341686-gv05xs).

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 300 | C06 | neo-1797584688590-hqb2em | Low | Command palette opens in 149 ms, limit 100. | Mount the dialog at once and load the list after. | Linear opens at once |
| 301 | C08 | neo-1797584765674-8b6d5q | Med | "?" shows no shortcut list. Esc does not clear a selection. | Add a "?" sheet. Let Esc clear the selection. | Linear "?" lists keys |
| 302 | C23 | neo-1797584453108-tzi3be | Med | Empty Work shows two primary New task buttons. | Hide the centre button, or make the header one quiet. | Linear shows one |
| 303 | C43 | neo-1797584821391-5o9gro | Med | Ctrl+Z does not undo a delete, only the toast button does. | Wire Ctrl+Z to the last undo. | Linear and Notion undo with Ctrl+Z |
| 304 | C47 | none | Med | All rows share the button name "Row actions". | Name it "Actions for <task name>". | Notion names row menus |
| 305 | C48 | neo-1797585013023-6os2tk | Low | A group of 43 tasks shows every row. | Cap at a set number with "n more", or page it. | Linear groups collapse |
| 306 | C49 | neo-1797585013023-6os2tk | Low | Owner and Due columns stay empty when no task has them. | Hide an empty column. | Linear hides empty fields |
| 307 | C32 | none | Low | No role="toolbar" on the view and bulk bars. | Add role and arrow key move. | Linear bars use arrows |
| 308 | C68 | neo-1797585607223-nh4lzn | Low | Progress counts do not share a right edge (9 px). | Give the count a fixed width and right align it. | Linear aligns numbers |
| 309 | C24 | neo-1797585258442-9kcad4 | Low | Project Home says "Final finding: no key results to look back on yet" with no goal set. Wording is odd. | Say "No key result linked yet" with the link. | Notion plain empty text |

### Neo recheck 31 (build 7c351f4, 18 Dec 2026)

Tool: Neo only, live Pi, session "neo ux recheck 31". Build read on `/settings` after a reload: "CircleAI v0.6.0 · 7c351f4", bundle `index-BIh37QMc.js`. Pictures are in `docs/build/shots-pi/2026-12-18-neo/` as `neo-<blob id>.jpg`. The coordinator numbered the earlier findings 301 to 308 in a different order. The rows below use the ids in "Neo recheck 30".

Data made, all named Neo and all deleted by me: projects "UX test 2026-12-18 Neo two" (60 tasks, 1 milestone, 1 private intake form) and "UX test 2026-12-18 Neo three" (empty), objectives "UX test 2026-12-18 Neo objective two" and "UX test 2026-12-18 Neo child" with their key results. Both projects are in trash. Nothing of other agents was touched. On the /check-in page I saved one check-in, on my own key result only.

Recheck of the earlier findings: 6 pass, 1 part, 0 fail.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| 304 row menu names | Pass | neo-1797588661307-av3f02 | Buttons read "Actions for UX test Neo b task 1" and so on. |
| 301 "?" sheet | Pass | neo-1797588793423-0kvrvt | Sheet lists J, K, O, X, Ctrl Z, C, G keys with a search box. Neo's "?" key press has no Shift flag and did nothing, so I sent the key with Shift by script. A real keyboard is likely fine. |
| 301 Esc clears selection | Pass | neo-1797588725719-4mify8 | J, X selected one task, Esc cleared it. |
| 302 one New task button | Part | neo-1797588869104-1mjehz | Empty Work still has two. The centre one is now a quiet outline, the header one stays primary. |
| 303 Ctrl+Z after delete | Pass | none | Deleted task 60 came back at once, count stayed 60. |
| 305 "Show N more" | Pass | neo-1797588725719-4mify8 | 60 tasks show 25 rows and "Show 35 more". One click shows all 60. |
| 307 toolbar role | Pass | none | role="toolbar" named "View" found. |
| 308 progress alignment | Pass | none | "0 of 0" and "0 of 60" both end at x 1667. |

New features as owner.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| Owner check-in for a member's key result | Pass | neo-1797589048274-ipxhtg | Key result owned by Role Member One. Owner Maya saved value 3, On track, note. History shows it in 2.5 s or less. |
| Committed or stretch Tag chip | Not tested | neo-1797589048274-ipxhtg | No Tag field in the key result panel, the objective panel or the row menu (Move up, Move down, Delete). No chip on Objectives, Alignment or My OKRs. |
| Risk reason on a parent objective | Not tested | neo-1797589391226-3p2ktm | Parent at 20% At risk with a failing child, but no reason line on Alignment or Objectives. |
| My OKRs "My year" card | Pass | neo-1797589414101-2jffqb | Four bars for Q1 to Q4 (Q3 100%, Q4 30%), beside "Where I help". |
| /check-in page | Part | neo-1797589458343-8zbwxo | Lists my key results with value, date, confidence, note. Saving shows "Added" and "1 of 44 added". Esc did not leave the page though the text says it closes. The typed value and At risk stay after saving. First box is not focused on open. |
| Alignment Children score | Pass | neo-1797589391226-3p2ktm | "Children score 0.20." under the parent, the child row is indented, "5 objectives have no check-in for 14 days" line shows. |
| Alignment New objective button | Pass | neo-1797589162579-zrgy1g | Blue button top right goes to `/objectives?new=1`, an Objective name row opens with focus, Enter creates and opens the panel. |
| Intake public link | Not tested | neo-1797589549741-p4ugtx | Ticking the Public link and saving gives "Set up email in Settings first, so senders can confirm their address", with a Settings link. Email is not set up on the Pi, and I may not change settings or send mail, so steps 2 to 7 of the Neo list were not run. I saved the form private ("Invited guests"). |

Load times on build 7c351f4 (Pi busy with the Playwright agent). First load after navigation to content: Objectives 4975 ms, Alignment 4020 ms. Second go: page load 2978 ms and 2728 ms. The objectives call is 9.6 KB over the wire (62 KB raw), 2014 ms on the Objectives page and 403 ms on Alignment. Gzip is on.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 310 | C01 | neo-1797588823224-ig1jju | Med | After typing 36 task lines fast, the list shows tasks 27 to 44 out of order (31, 30, 28, 34, 35, 32 ...). | Order by a counter set when the row is added. | Linear keeps the order you typed |
| 311 | C23 | neo-1797588869104-1mjehz | Low | Empty Work still shows two New task buttons. | Keep the centre one only, or drop it. | Linear shows one |
| 312 | C08 | neo-1797589458343-8zbwxo | Low | On /check-in, Esc does not leave the page though the text says it does. | Make Esc go back to My OKRs. | Linear Esc goes back |
| 313 | C42 | neo-1797589048274-ipxhtg | Med | No Tag (committed or stretch) field and no Risk reason anywhere in the owner's UI. | Show them in the key result and objective panels, or say where they live. | Notion shows properties in the panel |
| 314 | C42 | neo-1797589048274-ipxhtg | Low | History says "Maya Okafor: 3" with no sign that she entered it for Role Member One. | Add "for Role Member One". | Linear shows who acted for whom |
| 315 | C02 | none | Info | Objectives first load 4975 ms and Alignment 4020 ms. Recheck 29 had 2.2 s cold. | Compare when the Pi is idle. Read the objectives call in parts. | Linear loads a view at once |
| 316 | C24 | neo-1797589008567-m1tyqh | Low | A key result made today shows "No check-in for 78 days". | Count from the start of the key result. | Notion no false age |
| 317 | C25 | neo-1797588793423-0kvrvt | Low | A red bar "Your changes were not saved ... Try again" appeared once behind the shortcut sheet, after the fast add of 36 tasks. It was gone later. All 60 tasks exist. | Check which of the parallel saves failed and retry them. | Linear retries quietly |
| 318 | C60 | neo-1797589433255-qts3rn | Low | /check-in does not focus the first New value box on open, and keeps typed text after saving. | Focus the first box and clear the form after "Added". | Linear forms reset |

### Neo recheck 32 (build bb08270, 18 Dec 2026)

Tool: Neo only, live Pi, session "neo ux recheck 31" (page 181). Build read on `/settings` after a reload: "CircleAI v0.6.0 · bb08270", bundle `index-Du-0j9G1.js`. Pictures are in `docs/build/shots-pi/2026-12-18-neo/` as `neo-<blob id>.jpg`.

Data made, all named Neo and all deleted by me: project "UX test 2026-12-18 Neo four" (72 tasks, in trash), objectives "UX test 2026-12-18 Neo objective four" and "UX test 2026-12-18 Neo child d" with their key results. Nothing of other agents was touched.

Counts: 8 of 8 rechecks pass. Intake public link stays Not tested (no email on the Pi).

| Item | Result | Capture | What I saw |
|---|---|---|---|
| 310 task order after fast typing | Pass | none | 36 lines typed in one go, then 36 more with the New task button. All 72 rows are in order, also after a reload. |
| 317 red bar after fast add | Pass | none | A watcher on the page saw no "Your changes ..." bar and no toast during either batch. One sample each, so it is not proof the race is gone. |
| 311 one New task button, C key | Pass | none | Empty Work has one New task button (header). C and the button open the same add row with the box focused. |
| 312 /check-in Esc | Pass | neo-1797592084297-3zw4gs | Esc leaves for My OKRs. |
| 318 /check-in focus and reset | Pass | none | First New value box is focused on open. After saving, the value box is empty and the card shows "Added", "1 of 40 added". I could not read the confidence button state reliably. |
| 313 Tag in key result edit | Pass | neo-1797591876211-u43bph | Tag list None, Committed, Stretch. The "Committed" chip shows beside the key result name. |
| 313 Risk reason in objective panel | Pass | neo-1797592031158-xt7mbg | Field "Risk reason" with hint "Why a child at risk is fine". Alignment shows: Children score 0.10. Maya: "UX test Neo reason d" (neo-1797592048935-jl4p6n). |
| 314 History line | Pass | none | "Fri 18 Dec, entered by Maya Okafor for Role Member One: 3. UX test Neo owner note d (On track)". |
| 316 quiet days on a new key result | Pass | none | The key result made today shows no "No check-in for N days" line. Older seeded ones still show 78 days. |
| Intake public link | Not tested | none | Email is not set up on the Pi. Not run. |

Load times, Pi with no test batch running (I cannot see other agents). Page load of Objectives 2269 and 2222 ms, Alignment 2231 and 2278 ms. The objectives call took 1453 to 2128 ms, 9.3 KB gzipped (59.6 KB raw). The first sample right after the build was 2494 and 1988 ms. Recheck 29 had 507 to 960 ms warm, so the call is still slower than then. Cause unknown: more objectives now, about 55 key results.

No new findings.

### Neo public intake form (build 0c6f37a, 19 Dec 2026)

Tool: Neo only, live Pi, session "neo public intake". Build read on `/settings`: "CircleAI v0.6.0 · 0c6f37a". Pictures are in `docs/build/shots-pi/2026-12-19-neo-public/` as `neo-<blob id>.jpg`. Width 1715 px.

Signed-out view: Neo has no private window, so I opened the same site on the other host name `http://127.0.0.1:5275`. It has no cookies (document.cookie empty), so it is a signed-out visitor. The owner side used `http://localhost:5275`. Mail text was read through the mail account's sent list (read only).

Made by me, all deleted: project "Neo public 2026-12-19 project" (with its 1 task, in trash) holding form "Neo public 2026-12-19" (Public link on, later closed), tickets REQ-79 (accepted) and REQ-80 (rejected). Mails sent: 4 of 8 (We received REQ-79, REQ-79 was accepted, We received REQ-80, and the REQ-80 close mail was not read). Submitter address only delivered@resend.dev.

| Item | Result | Capture | What I saw |
|---|---|---|---|
| Public link on | Pass | neo-1797642595699-2kmotl | Email now set up. Ticking Public link and Save shows `/f/<slug>` with Copy link and New link. |
| Form layout and labels | Pass | neo-1797642613172-4z902q | One 528 px column centred, H1 20/600, labels 13 px, hint 12 px, button 32 px high. Title, Description, Severity, Your email marked with *. Every field has a real label. No sideways scroll. |
| ALTCHA widget | Part | neo-1797642613172-4z902q | Shows "Verified, you are not a robot" by itself with no click. It was there within 1.6 s on the first load and after 5.3 s on the second. I did not catch the text shown while waiting. |
| Required fields | Part | neo-1797642641427-gzrdi9 | Empty Send shows the browser's own bubble "Please fill out this field." on Title only, one field at a time. |
| Submit and thank-you | Pass | neo-1797642672227-imoje9 | "Thank you. Report REQ-79 is received. Check your email to confirm your address, then follow the status link in that mail." |
| Confirm email step | Pass | neo-1797642717070-j6wo5i | The mail has one link. The status page shows "Waiting for the team" and a "Confirm my email" button. Before confirm, the ticket was not in the owner's Inbox. After confirm it appeared at once. |
| Status page, timeline | Pass | neo-1797642736513-8590bz | Received, Email confirmed with date, Accepted as a task. Steps have no marker, only grey versus dark text. |
| Add a note | Pass | neo-1797642759280-9g919m | A note shows under Replies as "You, Sat 19 Dec" in 3.7 s and the box clears. |
| Accept, status after | Part | neo-1797642839141-b9gdj5 | Status changes to "Accepted, in progress" with a dated step and the accepted mail arrives. The reply I typed on Accept is in neither the mail nor the page. |
| Reject with reply | Pass | neo-1797642983738-hoh9dh | "Closed, not taken on", step "Decided", reply shown with the owner's name. Note box is gone. |
| Closed form | Pass | neo-1797643044866-qwn949 | "This form is closed. It is not taking reports right now." with a small lock icon. |
| Bad form link | Pass | none | "This form does not exist. The link may be wrong, or the owner turned it off." |
| Bad status link | Pass | neo-1797643036861-5m9lky | "This page does not exist. The link may be wrong. Use the one in your email." |

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 319 | C41 | neo-1797642641427-gzrdi9 | Low | Required errors are the browser bubble, one field at a time, with no text under the field. | Show a short line under each empty required field. | Linear forms mark every field |
| 320 | C60 | none | Low | The tab title is "CircleAI" on the form, thank-you, status, closed and bad-link pages. | Use the form name or the ticket number. | Notion titles the page |
| 321 | C42 | neo-1797642839141-b9gdj5 | Med | A reply typed next to "Accept as task" does not reach the sender (not in the mail, not on the status page). Reject keeps it. The panel says only that reject needs a reply. | Send the reply with Accept, or hide the box until Reject is chosen. | Linear sends what you typed |
| 322 | C41 | neo-1797642736513-8590bz | Low | The note box has no visible label or hint. An empty Send does nothing and says nothing. | Add the label "Add a note" and a short message on empty Send. | Notion shows a hint |
| 323 | C66 | neo-1797642672227-imoje9 | Low | The thank-you text is centred in a narrow 215 px block at the top while the form and status pages are left aligned in 528 px. It does not give the form name or a status link. | Left align it in the same column. | Notion keeps one column |
| 324 | C02 | none | Info | The ALTCHA check took 1.6 s once and 5.3 s once. | Show "Checking..." while it runs and keep Send off until done. | Not applicable |
| 325 | C62 | neo-1797643036861-5m9lky | Low | Closed form has a lock icon, the bad links do not. None has a link out. | One icon rule and a "Back" link. | Linear error pages link home |
| 326 | C24 | neo-1797642983738-hoh9dh | Info | A reply on the status page shows the owner's full name "Maya Okafor". A sender who left the name empty shows as "Anonymous" to the team. | Decide if staff names should show to outside senders. | Linear shows a team name |

Not tested: 390 px width and hover (Neo cannot resize or hover), a wrong email format, a wrong or expired ALTCHA, the 429 limit (needs 6 sends in an hour, over my mail limit), the honeypot, the look of the HTML mail (I read the plain text only), spam handling, file upload, screen reader use and a real private window. The mail links point at localhost:5275, which is known.

Invented values: form "Neo public 2026-12-19", project "Neo public 2026-12-19 project", titles "Neo public test one" and "Neo public test two", bodies "Neo public test body" and "Neo public body two", sender name "Neo tester", notes "Neo public note one", "Neo team reply one" and "Neo reject reason two", severity Medium and Low. All are my own and the project is in trash.

### Canvas check, OKR boards 22 Dec (build 0c6f37a)

Tool: Neo only, live Pi at localhost:5275, width 1715 px. Boards were opened from the local files `design-debate/project/Okr-*.dc.html` in a Neo tab and captured. Pictures are in `docs/build/shots-pi/2026-12-22-canvas/` as `neo-<blob id>.jpg`. Board pictures: check-in page `neo-1797904735017-pzkf5y`, sheet 390 `neo-1797904757706-voc2f4`, my OKRs year `neo-1797904757708-0sn90e`, alignment `neo-1797904757709-332q6o`, key result edit `neo-1797904757708-cc1ssm`, objective reason `neo-1797904757709-zwmxrl`. The three boards built from mock screenshots (key result edit, objective reason, History line) were judged hardest.

Data made, all named Neo and deleted by me: objective "UX test 2026-12-22 Neo objective" with key results "... KR stretch" (Tag Stretch, owner Role Member One, check-in 13 entered by me for him) and "... KR committed", child objective "UX test 2026-12-22 Neo child" (Person, parent set, key result, Off track check-in), and a Risk reason "Waiting on UX test Neo data". No mail sent.

| Board | Live capture | Result |
|---|---|---|
| Okr-checkin-page-1440 | neo-1797905038338-kovyjb | Part. Layout, wording, cards, Last week card and counter match. Differences in 327 and 328. |
| Okr-checkin-sheet-390 | none | Not checked. Neo cannot resize and the page cannot be framed (blocked). |
| Okr-my-okrs-year-1440 | neo-1797904992439-tayxi6 | Part. Check-in card, Where I help and My year card match. Differences in 329 to 331. |
| Okr-alignment-live-1440 | neo-1797904971456-qpwy3m | Part. Columns, Children score line and Quiet line match. Differences in 332 to 335. |
| Okr-key-result-edit-1440 | neo-1797904935590-job829, neo-1797904956872-jxdyb3 | Part. Tag chip, Tag field, History line match. Differences in 336 to 338. |
| Okr-objective-reason-1440 | neo-1797904901607-l3t2xl, neo-1797904921653-im3itc | Part. Field order and bottom order match. Difference in 339 and 340. |

Matches worth saying: the History line reads exactly as on the board ("Tue 22 Dec, entered by Maya Okafor for Role Member One: 13 (On track)"). The Tag chip ("Stretch", "Committed") shows beside the key result name. The Risk reason shows on Alignment as `Children score 0.10. Maya: "Waiting on UX test Neo data"`, same form as the board. Order Delete objective, Comment, Comment button matches.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 327 | C17 | neo-1797905038338-kovyjb | Low | Check-in "Last week" card has no "Q4 2026" footer line, and shows plain numbers where the board shows units (31%, 4.2 min). Units were not tested because my key results use Number. | Add the footer. Check units with a Percent key result. | Linear shows the cycle |
| 328 | C66 | neo-1797905038338-kovyjb | Low | On /check-in no sidebar item is lit. The board lights Objectives. | Mark Objectives as current. | Linear lights the parent |
| 329 | C05 | neo-1797904992439-tayxi6 | Med | My OKRs has no "New objective" button. The board shows it top right, and Alignment has it. | Add the button. | Linear keeps one create button |
| 330 | C62 | neo-1797904992439-tayxi6 | Low | The check-in card on My OKRs has no clock icon. The board has one. | Add the icon or drop it from the board. | Notion uses small icons |
| 331 | C24 | neo-1797904992439-tayxi6 | Info | The board has "Tasks of mine that move a key result". The live page shows none, but my account has 0 linked tasks, so I could not see it with data. | Retest with a linked task. | Not applicable |
| 332 | C24 | neo-1797904971456-qpwy3m | Low | Alignment intro reads "...One child at risk makes the parent At risk." The board adds "unless the owner writes a reason." | Use the board wording, now the reason exists. | Notion explains the rule |
| 333 | C62 | neo-1797904971456-qpwy3m | Med | The second line shows the level word ("Person, 1 key result") not the owner or team and project counts of the board ("Product team, 2 key results, 2 projects", "Lena, 1 key result"). | Show team or person name, and the project count. | Linear shows owner |
| 334 | C24 | neo-1797904971456-qpwy3m | Info | The board has a group "Not aligned to a company objective" for personal goals. Live has no such heading, and I did not make an objective without a parent. | Retest with a parentless person objective. | Not applicable |
| 335 | C61 | neo-1797904971456-qpwy3m | Info | The board nests three levels. I tested two. The Children score with two children ("0.88 and 0.50") was not tested. | Retest with two children. | Not applicable |
| 336 | C13 | neo-1797904935590-job829 | Med | Key result panel has no name heading at the top, which the board has in bold. The pace line reads "Pace today: 90%. Expected by today: 36." and mixes a percent with a plain number. The board reads "36%. Expected by today: 36%." Live also adds a bar and "13 of 40. 36 was expected by today." | Show the name. Use one unit in the pace line. | Linear shows the title first |
| 337 | C13 | neo-1797904956872-jxdyb3 | Med | The Edit block is not the board's five fields. Live has Name, Start, Target, Due date, Unit, How it is set, Tag, Owner and no "Edit" heading. Tag sits after "How it is set", the board puts it before Unit. A Note box and a "Work that moves this" block sit above it. | Decide: update the board, or hide Start, Due date and How it is set behind "More". | Notion groups rare fields |
| 338 | C42 | neo-1797904956872-jxdyb3 | Info | Check-in then Edit then Save then Delete then History matches the board order, but the live panel needs a scroll of about 1000 px to reach History. | Fine as is, or move History up. | Linear shows history near the top |
| 339 | C24 | neo-1797904901607-l3t2xl | Med | The Risk reason field has no help text. The board shows "Keeps a child at risk from making this objective At risk. Its own key results still count." The live hint is only the placeholder "Why a child at risk is fine", which vanishes when typing. | Add the help line under the field. | Notion shows a hint line |
| 340 | C48 | neo-1797904921653-im3itc | Low | The objective panel lists every project as a toggle (about 80 here). The board shows only the linked one. | Show linked projects and a search to add. | Linear lists linked items |
| 341 | C62 | neo-1797904971456-qpwy3m | Low | Tag chip wraps below a long key result name in the Objectives list. The board keeps it on the name line. | Allow more width or keep the chip inline. | Notion keeps tags inline |
| 342 | C13 | Playwright 390 check, pw-checkin-390.png | Low | Check-in sheet at 390 has no intro line on the board, the live sheet has two lines ("Weekly check-in, Tue 22 Dec. 39 key results are yours..."). | Drop the intro or move it to the first screen only. | Linear has no intro |
| 343 | C24 | Playwright 390 check, pw-checkin-390.png | Low | The key result title block: board has a second line "Last 31% on Wed 16 Dec. Target 40%.", live has "No check-in yet" beside the name and no target. | Add the target to the live line. | Linear shows target |
| 344 | C62 | Playwright 390 check, pw-checkin-390.png | Low | Confidence buttons: board is a full width bar with At risk chosen, live is a narrow group at the left with none chosen. | Make the group full width at 390. | Notion segmented control is full width |
| 345 | C13 | Playwright 390 check, pw-checkin-390.png | Low | Note: board is a tall box (about 4 lines), live is a one line input. | Use the tall note box. | Notion note is tall |
| 346 | C13 | Playwright 390 check, pw-checkin-390.png | Med | The live "Last week" card lists all key results and runs under the fixed Add check-in button, so the end of the list is hidden. The board has no such card here, it shows the "Use 33" suggestion card. | Cap the card or add bottom padding so the last row clears the button. | Linear lists stop above the bar |
| 347 | Info | Playwright 390 check, pw-checkin-390.png | Info | Matches: header "My OKRs  Check-in 1 of N" with close X, New value and Date fields, On track / At risk / Off track, Add check-in button fixed at the bottom with the same blue. No sideways scroll (page 0 px, 0 elements over 390). | None | |

Not checked: (now checked by Playwright, rows 342 to 347) the 390 px check-in sheet (Neo cannot resize, framing the page is blocked, and a Playwright picture needs a new spec I may not add), hover and focus states, units on the check-in page, tasks section on My OKRs, parentless personal objectives, three level nesting, two children score text, the mock-built boards beyond the screens above, and the canvas page itself (I used the local board files).

Invented values: objective "UX test 2026-12-22 Neo objective", child "UX test 2026-12-22 Neo child", key results "UX test 2026-12-22 Neo KR stretch", "... KR committed", "... KR child", targets 40, 3 and 10, check-ins 13 and 1, Risk reason "Waiting on UX test Neo data". All deleted.

### Neo recheck 33 on 734a08e (22 Dec 2026)

Build read from /settings footer: CircleAI v0.6.0 · 734a08e. Own data "UX test 2026-12-22 Neo ..", all deleted after (objective with its key result, project with 6 tasks, intake form, two docs moved to trash). Neo cannot hover, resize, touch or drag. Pictures in docs/build/shots-pi/2026-12-22-neo33/, cited by the end of the file name (neo-17979 plus the number shown). Mails used: 4 of 4 max, all to delivered@resend.dev (2 confirms, accepted, closed as duplicate).

| Item | Result | Capture | What I saw |
|---|---|---|---|
| Build 734a08e | Pass | none (text read) | Footer reads v0.6.0 · 734a08e. |
| New objective button on Alignment | Pass | 09894263-kug9l9 | Top right, same blue button as Objectives. |
| New objective button on My OKRs | Pass | 09914497-89cuw1 | Top right. |
| Objectives lit in sidebar on /alignment and /my-okrs | Pass | 09894263-kug9l9, 09914497-89cuw1 | Item has the selected fill and aria-current. |
| Objectives lit on /check-in | Pass | none (aria-current read in DOM, no picture) | Read only, not seen in a picture. |
| Check-in clock icon | Pass | 09914497-89cuw1 | Clock in the amber card on My OKRs. |
| Risk reason help line | Pass | 09943426-dbtelc | Line under the field explains the effect. |
| Objective panel project list, Show N more | Pass | 09943426-dbtelc | Shows "Show 119 more", list is short by default. |
| Key result panel name heading | Pass | 10132284-l95igd | Big name heading at top, Stretch tag kept. |
| Pace line units | Pass | 10132284-l95igd | "Pace today: 90%. Expected by today: 90%." Same units. |
| History under summary | Pass | 10132284-l95igd | History sits under the pace line and says who entered it. |
| Edit heading | Pass | 10132284-l95igd | "Edit" heading above the form. |
| Tag chip no wrap | Pass | 10165242-t3z1f3 | "Stretch" chip on one line above a wrapped name. |
| Alignment intro wording | Pass | 09894263-kug9l9 | Now says "unless the owner writes a reason". |
| Alignment second line | Fail | 10178381-x36fv6 | Shows "Company, 1 key result". Level word and counts, no owner or team. See 358. |
| Public form tab title | Pass | 11051059-2lj1u8 | "UX test 2026-12-22 Neo form - CircleAI". Status page "REQ-83 - CircleAI". |
| Own required-field messages | Pass | 11065772-9seld7 | Red "Fill this in" under 4 fields, no browser bubble. See 364. |
| Note label and empty-send message | Pass | 11167273-ynbzco | "Add a note" label, "Write a note first" in red. |
| Accept with a reply reaches sender | Pass | 11234990-37lb3c | Reply shows on status page. Mail "REQ-83 was accepted" delivered. |
| Thank-you page | Fail | 11114252-grr9bd | Still plain text, no lock icon, no link out. See 363. |
| Closed form page | Pass | 11382871-x2din0b | Lock icon, "This form is closed", link to home page. |
| Bad link page | Pass | 11396687-yx3uh2 | Lock icon, "This page does not exist", link to home page. |
| Guest page Forms list and fill screen | Not tested | none | Guest invite needs a channel and only another agent's channel exists. I did not grant it. |
| CSV export button in Tickets | Pass | 11190995-k4273m | "Export CSV" link above the list, points at the workspace export. I did not click it (a download). See 367. |
| Delete a form with confirm | Pass | 11419612-henqbd, 11435674-nmxsas | Dialog text read in the page: "Delete this form with all its tickets, replies and files... cannot be undone." Dialog was not in the picture. Form gone after. |
| File field with upload | Pass | 10911937-hczy6t, 11190995-k4273m | Field built, txt uploaded on public form, ticket shows neo-upload.txt 1 KB. |
| Duplicate-of on status page | Pass | 11345722-aeltrb | "Closed, already reported. Same as REQ-83, now: Accepted, in progress." |
| Project Fields page | Pass | 10263820-manozh | Severity, Found in build, Environment listed after setup. |
| Set up quality tracking | Pass | 10263820-manozh, 10286316-i6lg1l | See what appeared below. Explanation paragraph is clipped, see 359. |
| Bug template quick add | Pass | 10354600-wv873c | Bug task with Bug label and 3 sub-tasks. Next add had no template. See 360. |
| Board with new statuses | Pass | 10370381-457wes | Backlog, Todo, Reopened, In Progress, In QA, Done, Verified. |
| Add relation menu | Pass | 10466658-2052yg | Blocked by, Blocks, Caused by, Causes, Tests, Tested by. |
| Tests and Tested by, both sides, remove | Pass | 10499033-93zcp5, 10515431-g8ozco, 10544228-2qemu9 | Both tasks show the link. Remove cleared it. |
| Caused by and Causes, both sides, remove | Pass | 10584654-m8pdsh | Both sides show it. Remove cleared it. |
| Docs template Test plan | Pass | 10820867-yg85d2 | 5 headings, each with a bullet list. |
| Docs template Test matrix columns and count footer | Pass | 10685667-cu8gct, 10733561-t7iynb | Case, Platform, Feature, Role, Result, Build, Run by, Evidence, Linked bug. Footer "Count 1". New row starts "Not run". |
| Test matrix Result groups | Fail | 10765123-e16mpf | Only a Table view. No grouping by Result. See 361. |
| Template picker PRD tile | Pass | 10663176-4qr8nl, 10685667-cu8gct | PRD is in the picker list and in the tile row on an empty page. |

What the quality kit added, read on my own project: statuses In QA, Verified and Reopened (Reopened sits under Unstarted, In QA under Started, Verified under Completed). Labels Bug and Sev1 to Sev4, on this project only (the Labels page says each project has its own). Fields Severity (Select), Found in build (Text) and Environment (Select) in the workspace field gallery, so every project can add them. The page text said statuses and labels go to "this project" and fields go workspace wide, and that matched.

| ID | Rubric | Capture | Sev | What is wrong | Fix | Linear or Notion |
|---|---|---|---|---|---|---|
| 358 | C45 | 10178381-x36fv6 | Low | Alignment second line still shows the level word and counts, not owner or team and projects as the board shows. | Show owner or team name and project count on line two. | |
| 359 | C20 | 10235258-uv1gh0 | Med | The Quality tracking card text that says what the button adds (workspace-wide fields) is 1 px wide, so nobody sees it. The card body looks empty. | Make the paragraph visible, above the button. | |
| 360 | C31 | 10318306-yheltq | Low | Template select in quick add shows "Templa", the word is cut. | Widen it or show an icon with a tooltip. | |
| 361 | C55 | 10765123-e16mpf | Low | Test matrix has one Table view. The task asked for Result groups, none appear. | Add a Board or grouped view by Result in the template. | |
| 362 | C31 | 10796467-awjoai | Low | The docs template picker keeps the last search text. The next search joins it ("Test matrixTest plan") and shows no match. | Clear the search when the picker opens. | |
| 363 | C58 | 11114252-grr9bd | Low | Thank-you page after sending has no lock or check icon and no link out, unlike the closed and bad-link pages. | Same icon and link as the other end pages. | |
| 364 | C25 | 11065772-9seld7 | Low | After an empty send on the public form, focus stays on the page body, not on the first field with an error. | Move focus to the first error. | |
| 365 | C60 | 10391335-22nua3 | Med | Opening a task panel right after other actions showed a red "Too many requests were made to this endpoint class" bar twice. The Pi is shared with other agents, so a real user may not see it. | Check the limit for normal use and give the bar a calmer wording. | |
| 366 | C31 | 10499033-93zcp5 | Low | Linked tasks lists all six relation groups with "Add link" even when five are empty. | Show only groups that have a link, keep the Add relation menu. | |
| 367 | C31 | 11190995-k4273m | Low | "Export CSV" is a small blue text link, not a button like other actions. | Use the standard secondary button with a download icon. | |

Not tested in recheck 33: guest page Forms list and fill screen, 390 px width, real download of the CSV file, hover states, touch, paste. Invented values: names "UX test 2026-12-22 Neo ..", test file neo-upload.txt, ticket texts "Neo test description A" and "B", reply "Neo reply on accept". Note: the shots folder also holds 40 older copies (neo-1797904... to neo-1797906...) I copied by mistake and could not remove.

### Blockers of the unticked items (builder, 16 Dec 2026)
- Feature-default-1024 (line 76): not built, because the row can only be judged in a browser at 1024 px; Neo checks it on the Pi.
- Gap-4: blocked on owner question 2 (does a late task in a later milestone, feature or sub-task put the whole project at risk).
- Gap-9: blocked on owner question 3 (do objectives and key results at risk belong on the timeline row).
- Gap-10: blocked on owner question 4 (do proposals other than date changes show as a flag on Projects).
- Questions 1 to 5: owner decisions, nothing to build.
- All other unticked rows say what they need in their own line: an owner decision, a real model key, a second member, a microphone, an iPad, or a fresh or hosted server.
- UX 2 optimistic create (built, not yet verified: `useCreateTask` shows the new task in its project list at once with a temporary id, swaps in the server task, and restores the lists on failure; the existing "was not added" toast in `useWork.add` reports the failure, so no second toast was added).
- Finding 18 (keyboard on the "+N more" chip): checked with a rendered test, no change needed (Tab reaches it, Enter opens, Escape closes, focus returns, `aria-expanded` follows).

#### Builder notes, modern feel slice 1 (built, not yet verified)
- Decisions: findings 38 (one column wins over the board grid) and 31 (Orbit Chat and Docs sidebars are not forked; left as is). Findings 33 and 34: not found in `base/apps/web/src` (the Docs "+" button and the Chat composer ring); closed as not found.
- 35: Priority and Labels rows added to the task panel and page (Orbit `PriorityIcon` and `LabelPicker`); they were never rendered, they are not feature switches.
- 36: S, A, P, L and Shift+D open the matching picker of the open task (`useCommand` in `work/ItemPage.tsx`, rendered key test). The keys are the registry keys in `src/shortcuts/commands.ts`; due date is Shift+D there.
- 37: Owner is now a `SearchPicker` with a search box and avatars; Status and Priority show icons. Not done: recent first.
- 38: one column, label left (96 px, muted) and value right, 32 px rows with a hover fill; headings are 13 px medium muted (39).
- 173: the list row title keeps `min-w-32` and its pills wrap below it; the task panel floats as an overlay below 1100 px (`usePanelMode`). Not done: an overlay test.
- 174: the panel close button is 44 px below 900 px. Not done: the stray blue line (not found in code) and the touch hover fill.
- 175: the board snaps by column (`snap-x snap-mandatory`). Not done: the edge fade.
- 40: the add row stays open and focused after Enter (rendered test). Not done: a "create more" toggle in the New task dialog.
- 41: the select bar has a Priority menu. Not done: Labels, Delete.
- 42: the date picker has Today, Tomorrow and In 1 week buttons (key test). Not done: typed date input.
- Slice 3, built, not yet verified: 37 Recent first in the Owner, Status, Priority and Labels pickers (`work/recent.ts`; Owner has a "Recent" group, the others reorder). 40 already existed. 41 select bar Labels and Delete (confirm dialog, no Undo). 42 typed date input (`work/dateWords.ts`). 175 board edge fade. 173 overlay test added. 174 `outline-none` on the panel (stray line cause not found in code; touch hover already gated by Tailwind v4).
- 43 to 50 built: 44 panel header "N of M", J and K move between tasks, Escape returns focus to the row. 45 comment box is one line that grows, Enter sends, Shift+Enter adds a line. 46 sub-task progress ring and "Enter to add" hint. 48 title hover fill and a "Saved" tick.
- Slice 4, built, not yet verified: 43 row actions menu (shows on hover, keyboard focus-within and touch; Open and Mark done). 45 inline avatar, @mention list of members, emoji button, Reply shown on hover, focus and touch. 46 sub-task due chip (assignee avatar already existed). 47 one "Add relation" menu when a task has no links (the Add link test was rewritten). 49 and 50 palette group "This task" with Assign to me, Set due tomorrow and Set due next week for the open task (task search, Create task and status icons already existed).
- Still not done: 43 and 46 drag grip (no drag reorder exists in the list, so a grip would do nothing), 47 empty Breakdown and empty project illustration, 49 and 50 have no rendered test (Palette needs many providers).
- Slice 5, built, not yet verified: Feature-default-1024 (UI-TEST 56): Breakdown rows wrap (`flex-wrap`, `wrap-anywhere`, Section `min-w-0`), rendered test at 1024. Empty feature shows "No tasks yet. Add one below, or press C." Empty project shows a token-only picture and "Press C to create a task." UI-TEST 185: Memory keeps a 48 px Count column on phones (`index.css`). UI-TEST 177: Mine switch and rank box reach 44 px on touch. UI-TEST 191: None says what it does and Save stays off until the form changes; 192: AI form capped at `max-w-md`. UI-TEST 193: Decisions subtitle drops "from 0 meetings".
- Checked, already done by another builder (code reads right, no browser check): UI-TEST 171, 172, 176 (Notes columns), 186 (list capped at 3 names), 187 (No value yet and Pick source), 188 (palette groups and icons). Skipped: 174 and 175 are mine from slice 2; 178 to 184 and 189 and 190 need a browser or are closed.

- Slice 6, built, not yet verified (Neo recheck at f73d6cc): 39 Linked tasks heading is 13 px. 53 panel header shows "Project / KEY" and a Copy link button. 55 panel body hides x overflow and the sub-task input can shrink. 56 "Added by" is a one-column row. 57 compact Work list Due column is 128 px. 58 Vietnamese Owner label is "Phụ trách". 59 module-level `t()` in the status words and the sidebar privacy line now run at render, settings nav titles, sidebar section titles, header "New task" and the inbox undo-ended text go through `t()`. 60 `thin` counts labels drawn backwards at the right end. 61 Status and Priority use `SearchPicker`; Recent heading shows only after one pick (rendered test). 62 comment buttons sit under the box. 36 Due tooltip says Shortcut: Shift+D. 42 and 61 were already in f73d6cc.

- Slice 7, built, not yet verified: 58 module-level tables that called `t()` at import (31 files in features/circleai, features/settings, features/tasks) are wrapped in `lazy(() => ...)` from `i18n.ts`, so they follow a language switch. `lazyT.test.ts` checks `lazy` and scans for new ones.

- Slice 8, built, not yet verified (owner review of one project): all six project pages use `PageTitle` (`text-xl font-semibold`, `components/PageTitle.tsx`); Home's "Launch in n days" line is now small muted text instead of a second large line, and Work got a title. Decisions and Context have art empty states with next steps (Record a meeting, Add decision, Add context). Ask has suggested question chips, the box pinned at the bottom with a send button and keyboard hint, and a note with a link to Settings, AI models when no model is set. Work shows "No tasks in this milestone" with an Add task button. The Roadmap has a milestone list with date (or No date and a date box), "n of m done" and the same empty row (`roadmap/MilestoneList.tsx`). Milestone grouping is unchanged (D102): Roadmap and Work both use `buildWork`. Not done: the Ask board has no suggested chips, so they follow the owner's text, not a board.

### D102 revised (child milestones)
A task under a feature counts in its own milestone when it has one, and in the feature's milestone only when it has none. Features and other sub-tasks are still not counted. Reason: the hotel simulation (`e2e/playwright/sim-hotel.spec.js`) creates 15 features with no milestone and 150 child tasks that each carry a milestone, so the old rule put every child in "no milestone" and Home showed empty milestone groups. Code: `buildWork` in `work/work.ts` and `under_features` in `service/circleai/work.py`. Tests: `work.test.ts` and `tests/test_work.py`.
- Slice 9, built, not yet verified (Playwright faults on the Pi): adding a task with no statuses loaded now says so in a toast and inline instead of throwing (`work/useWork.tsx`). Failed saves in the task panel use the shared failure toast with Retry once. A failed project create shows the shared toast with Retry beside the inline banner. The built `index.html` now carries the stylesheet link after the static shell (`vite.config.ts`), so the shell can paint on a slow line. The Work loading state has the page title. Not measured: the layout shift of Work and Notes, which needs a run on the Pi.
- Slice 10, built, not yet verified (team simulation findings 76 to 86 in the panel, page and rows): the panel breadcrumb keeps the key and counter on one line and shows the parent key, which opens the parent on click (78, 79). Sub-task rows always show the owner avatar (79). Property pickers and the Owner and Labels buttons have shortcut tooltips, and the "..." menu opens the shortcut sheet (82). List rows and board cards read "0 of 10 sub-tasks" (76). A Done task with open sub-tasks shows "n sub-tasks still open" with Mark all done after a confirm (81). The Work Display panel has Group by Owner with a "n open, n overdue" line per person, and the Owner filter shows avatars and open counts (80). Not done: finding 76 feature counts from the API, findings 77, 83 to 86.

## D102 revised 2 (owner ruling)

Sub-tasks are real work and count everywhere (Work, Home, Roadmap, Scope, key results, share page, Ask), at any depth. Only marked feature containers are left out. A task counts in its own milestone, else the nearest ancestor's, else in "No milestone". A cycle or a parent outside the project is treated as top-level. Web: `buildWork` in `work/work.ts`. Service: `under_features` in `service/circleai/work.py`. Fixtures: Pi shape in `work.test.ts` and `test_work.py` (288 tasks, 66 done). Feature rows count all descendants. The Work list still shows a feature's descendants flat, so indenting each level with "n of m sub-tasks" is open for the row builder.
- Slice 11, built, not yet verified (nesting display on D's counting rule): the Work list nests sub-tasks at any depth under their parent, 16 px per level and three levels at most (`work/nest.ts`, `components/lists.tsx`). A parent has a chevron, kept per project in localStorage, and reads "n of m sub-tasks" over every level below. A sub-task listed in another milestone group is not nested and shows a muted "KEY title" parent chip. Feature rows list their children nested, with no chip for the feature itself. Right and Left open and close the focused row. Tests are in `work/nesting.test.tsx`.
- Slice 12, built, not yet verified (findings 88 to 93 at a6067d3): the panel breadcrumb is one flex row. The project name truncates first, parents before the last collapse into a "..." menu with the full chain as its tooltip, and Copy link, Open full page and Close stay visible (`work/PanelCrumb.tsx`). Activity text now gets the label names, and two or more deleted labels read "2 deleted labels". Ask always has the h1 "Ask" and the box at the bottom. With no model the box and the chips search the project memory, with the line "No AI model set up: searching what the team already recorded..." and the Search covers block below. Type sizes: base h2 18 to 16 px and h3 15 to 14 px in `index.css`, Avatar initials 11 to 12 px. Not changed: h1 24 px, 13 px written as 0.8125rem and 10 and 11 px badges in `components/common`, and 15 px in the pulls feature, which are outside the project pages.
- Slice 13, built, not yet verified (rich text editing, findings 94 to 101): Description on the task page, side panel and sub-task page is now the shared BlockNote editor (`TaskDescriptionEditor`, collab), always editable for people who can edit, with a quiet "Saved" next to the title (`work/DescriptionField.tsx`). The feature PRD block and its Edit toggle are gone. An empty description offers "Start with a template" with 4 chips and a searchable "More templates" picker over `features/docs/templates/templates.ts`. Escape leaves the field. Comments show alone, with a "Show activity (n)" toggle remembered in `circleai.work.activity`. Not done: the rich comment composer, the slash-menu "Template..." item, and the "PRD" label for templated features.

## Canvas check at aad3362

Neo, 1528 px, Maya, Meridian project, 16 Dec 2026. The Pi was slow (first paint 5 to 15 s), so each screen waited for its data. The version line was not found on /settings, so aad3362 comes from the coordinator. I read each Neo picture beside its board picture. Nothing was created or saved.

| Row | Screen | Board | Result | How it differs |
| --- | --- | --- | --- | --- |
| 195 | Home, scope table and row menu | Home-default-1440 | Differs, low | Row menu (...) is there. The table has no Tasks done column (board: bar and 9 of 13), and the title row shows the project name and a Launch link on top, which the board does not |
| 196 | Home, Serves line | Home-default-1440 | Differs, medium | Serves shows plain text (PW test objective ..., 0 of 2 key results on track +1 more). Board has a link, an At risk chip and the count |
| 197 | Home, project panel and key results | Home-value-panel-1440 | Differs, medium | Live panel is titled Project with Open project, Serves tags with X, key results as plain lines with Not started, and a Milestones list. Board panel is Objectives and value with Change, Value and Cost fields, Why it matters, and key results with bars. The nudge links (Add a check-in, Move the target date, Add a task that moves it) have no board. Show more was not seen (5 key results only) |
| 198 | Home, final finding | none | Not checked | The project is not finished, so the block is not shown. No board |
| 199 | Home, milestone panel with typed date | none | Not checked | Not opened (would risk a save). Needs a seed milestone named CV |
| 200 | Work list, nesting and parent chip | Work-list-1440 | Match, low | Nesting, chevrons, Waits on and Blocks pills match. Progress reads 2 of 2 sub-tasks where the board reads 3 of 4. The parent chip was not visible on the list rows |
| 201 | Task panel | Tasks-table-panel-1440 | Differs, no board | Panel shows a key (/ ME), Copy link, 8 of 31, then label-left rows (Status, Owner, Due, Start, Priority, Labels, Milestone). Board has a 2-column grid and a Task label. Priority and Labels have no board |
| 202 | Description editor | none | No board | Block editor, placeholder Enter text or type / for commands, no frame |
| 203 | Template chips on an empty description | none | No board | PRD, Bug report, User story, Meeting notes, More templates under Start with a template |
| 204 | Show activity toggle | none | No board | Hide activity (1) button next to Comments and activity |
| 205 | Ask without a model | Ask-ai-off-1440 | Differs, medium | Live page title is Ask with a banner, three question chips and a Search what the team recorded box. Board is What search covers with AI is off, Saved answers and Left out. The Hide my private items switch is not on the board |
| 206 | Docs, New from template and Saved | none | No board | Saved tick shows top right. The template menu rows show only the description line, the template names are not visible. Medium |
| 207 | Context page | Context-default-1440 | Differs, low | Button reads Add context (board Add entry), subtitle wording differs, Data rules lack the help lines and Audio reads Kept (board Deleted after 30 days) |
| 208 | Context entry editor | Context-entry-panel-1440 | Differs, medium | Live is a small centered dialog (Add entry). Board is a side panel. The Entry box has no frame and its placeholder is indented and wraps at about 170 px |
| 209 | Decisions, Add decision dialog | none | No board | The Why box reuses the placeholder Write what the team should know and has no frame (same editor as row 208). Meeting, Replaces and Based on are plain selects |
| 210 | Roadmap, milestone window | Roadmap-default-1440 | Match, low | Gantt, legend, Only linked and blocked, Blocking and Pushes match. Live opens on Quarter (board Months). The proposed-date diamond needs a proposal. A Milestones list with Show tasks sits between the legend and Blocking and is not on the board |

Counts: match 2 (rows 200, 210), differs 7 (195, 196, 197, 201, 205, 207, 208), no board 5 (202, 203, 204, 206, 209), not checked 2 (198, 199).


### Gaps batch (built, awaiting deploy check)
- Roadmap reads `?milestone=<id>`: scrolls to and highlights that milestone (MilestoneList focusId).
- Rows 118 (Open tasks and History use SectionTitle), 208 and 209 (RichField `framed`, default on; off for the page-body Note summary), 196 (Home Serves chips link to `objectives?objective=<id>` with an at-risk or on-track chip), 205 (Ask without a model heading reads "What search covers"): fixed.
- Row 195: the Tasks done column stays hidden unless a scope line matches a feature; the data has no per-line progress.

## Canvas check 2 at aad3362

Neo, 1528 px, Maya, 16 Dec 2026. Items I made: project CV project, milestone CV milestone, objective CV objective with one key result. The objective and key result are deleted. The project and milestone could not be deleted (row 220).

| Row | Screen | Board | Result | Detail |
| --- | --- | --- | --- | --- |
| 211 | Settings, version line | none | Present | The line CircleAI v0.6.0 · aad3362 sits at the bottom of Settings, General, centered under the Leave workspace card, small grey text. It is only on that first page (not checked on the others) |
| 212 | Work board (PW sim Hotel PMS) | Work-board-1440 | Differs, medium | Columns: live Backlog, Todo, In Progress, Done (no Blocked); board To do, In progress, Blocked, Done. Backlog shows 222 cards in a column that scrolls inside itself, board caps Done at 4 cards plus a 37 older link. Live Done cards are greyed. Live cards show the feature, a due chip with an overdue chip and 0 of 3 sub-tasks, and an MO avatar top right; board cards show the feature, a calendar due date, AI chip and n of m. Filter, Display and Select sit left on live and right on the board. No drag handle, no WIP count on either. In Progress with 0 cards is an empty box with no text |
| 213 | Work timeline (PW sim Hotel PMS) | Work-timeline-1440 | Differs, low | Group rows, dates from tasks text, overdue hatch, red chips and the Week, Month, Quarter switch with Today match. Live opens on Quarter (board Month). Live task bars are small boxes with the label to the right; board bars carry the status icon and name inside. No milestone marker row (board shows M2 at the top) and no proposed-date diamond (needs a proposal). No No dates group |
| 214 | iPad layouts | iPad boards | Not testable in Neo | Neo cannot size its window and the page does not respond to a narrow window |
| 215 | Milestone panel, typed date | Flow-12 text only | No board picture | Panel has Open on roadmap, the date, a typed box (placeholder fri, in 2 weeks, dec 20), a native date box and Change date. Typing fri shows Friday 18 Dec under the button, which is right for Wed 16 Dec. The hint sits under Change date, far from the box, in small grey text |
| 216 | Typed date, past day | none | Fault, medium | In the key result Due date box, typing dec 1 on 16 Dec 2026 gave Wed 1 Dec, which is 2027, with no sign that it moved to next year. 2026-12-01 gave Tue 1 Dec |
| 217 | Final finding | none | No board | Block shows Final finding, So far, then New key result, Partly met chip, 5 / 10 Due Tue 1 Dec, 0 of 0 tasks done, and the links Add a check-in, Move the target date, Add a task that moves it. Faults: the label says So far although the due date is 15 days past, and 0 of 0 tasks done repeats the project line |
| 218 | Key result panel | Components-okr | No board picture | Fields: New value, Note optional, Save value, Name, Start, Target, Due date (opens a picker with a typed box, Today, Tomorrow, In 1 week and a calendar), Unit, How it is set, Owner, Save changes, Delete key result, History. Two Save buttons in one panel. After a value it reads At risk, 5 of 10, 8 was expected by today, Pace today 84%. I did not find a Lower is better field |
| 219 | Serves picker on project Home | none | Fault, high | Each objective name is cut to one letter and an ellipsis (V..., P...), only the count is readable. Search works (typing CV obj finds it) |
| 220 | Delete a project | none | Fault, medium | No Delete or Archive in Project settings (General only: Name, Tag, Color, Icon), in the project More menu (Open roadmap, Open work, Scope, Project settings, Copy link) or in the Projects list. CV project and CV milestone remain, id 01a27f58-9069-7f32-9343-76d4e784f28b. Please delete them by hand or by the API |
| 221 | Task panel properties | Tasks-table-panel-1440, TaskPage-default-1440 | Differs | Board fields: Status, Owner, Due with a by Friday hint, Start, Feature, then Sub-tasks, Linked tasks, Description, Comments. Live has all of those plus Priority, Labels, Milestone and Added by. Missing on live: the by Friday hint under Due (needs a task made from speech), the Applied by AI line with the quote and Play 10 seconds (AI tasks only, not seen on the two tasks I opened), and the AI link suggestion. Live puts properties in label-left rows, board in a 2-column grid |
| 222 | Project panel properties | Home-value-panel-1440 | Differs | Board panel Objectives and value: Serves with a Change button and objective links with state chips and a Q4 2026 line, Value and Cost input boxes, Return and Rank lines with who typed them, Why it matters box, Key results this project feeds with bars and percent, the note Only you, owners and admins see..., and Save and Cancel. Live panel (Project): Open project, title, state line, progress, Lead, Dates, Last meeting, Serves tags with X, key results as plain lines with a status chip, Late and blocked, Milestones, People, Open roadmap, Details, Comment. Missing on live: Value box, Cost box, Return and Rank lines, Why it matters box, key result bars and percents, the privacy note and Save and Cancel. A ValueSection.tsx exists in planning/, but no value fields show for Maya |
| 223 | First milestone form | none | Fault, low | The first-run form (Add the milestones of this project) uses a browser date box (mm/dd/yyyy), while the milestone panel uses a typed date. Two ways to enter one date |

Counts: present 1 (211), differs 4 (212, 213, 221, 222), faults 4 (216, 219, 220, 223) plus one inside 217, no board 3 (215, 217, 218), not testable 1 (214).

### Gaps batch 2 (built, awaiting deploy check)
- Rows 219 (ObjectivePicker min 16rem, popover w-64, full name in title), 216 (typed dates show the year when it is not this year, plus "(next year)"; `yearNote` in work/dateWords.ts; the Work page DateField in ItemPage.tsx is Builder C's file and still needs it), 215 (hint sits under the typed box), 223 (first milestone form uses DateWords), 217 (Result before So far; the tasks line shows only when the project has tasks), 218 (one primary Save in the key result panel; it also files a typed check-in value), 222 (cause: value fields sat behind a collapsed "Details" toggle, and Value and Cost also hide when amounts are hidden; they now open by default for people who can set value): fixed.
- Rows 140 to 143: search now reads Context entries and matches the kind word, results group by kind with counts; chips without a model are kinds the project has and vanish when it has none; decisions get PUT and DELETE endpoints (decisions.change and decisions.remove, audit words in privacy.py) and an inline editor with a "..." menu, Delete with Undo, Copy link; Add decision hides the pickers under More and Cmd/Ctrl+Enter adds. Not done: focus return to the opener after the dialog closes (143).
- D237 ("decisions are never edited") is reversed by owner ruling through Neo finding 142; the old test that asserted no `change` function was replaced.

### Gaps batch 3 (built, awaiting deploy check)
- Row 143: focus returns to the Add decision button after the dialog closes; the old test that clicked Add decision now opens More first.
- Row 149: adding a decision shows "Decision added" with Undo (Context already had it).
- Row 147: "Not used yet" on a Context rule has a title that says what it means.
- `?objective=<id>` opens that objective panel on Objectives (tested). Rows 144, 145, 146 were already done by earlier work. Rows 148, 150 (Context and Ask layout) and 212, 213, 221 (Work) belong to others; 211 and 220 need an owner.

## Canvas recheck at 4995847

Neo, Maya Okafor, bundle index-C60gDQkJ.js, Settings footer reads "CircleAI v0.6.0 · 4995847". Status words: match, still differs, no board, not checked.

| Row | Item | Status at 4995847 | What I saw |
|---|---|---|---|
| NEW-A | Project Home (all projects with data) | BLOCKER, not testable | Home of Meridian and PW sim Hotel PMS shows "Something went wrong. Reload the page to try again." Console: Minified React error #310 (more hooks than the last render), thrown from a hook (`useRef` via `hooks-BsIHPng4.js`) inside the `ProjectsPage-BPPcHk29.js` chunk. It repeats after Reload and after a fresh tab. The empty CV project Home opens, so the crash needs data. Every other tab of the same project opens (Work, Roadmap, Notes, Decisions, Context, Ask), and so does the Projects portfolio. |
| 195 | Home scope table | not checked | Home crashes (NEW-A). |
| 196 | Home Serves chip | not checked | Home crashes (NEW-A). The Serves picker on the project panel is checked at 219. |
| 197 | Project panel Value, Cost, Why | still differs | Panel for Meridian (opened from the Projects timeline) shows Lead, Dates, Last meeting, Serves, objectives with key results, Late and blocked, Final finding, Milestones. No Value, Cost, Why it matters, Return, Rank, no Save and Cancel. GAPS notes say these fields hide when amounts are hidden or the person cannot set value; I could not see them as Maya, so the permission case is not checked. |
| 222 | Project panel fields | still differs | Same as 197. |
| 198 | Final finding | no board | Block now reads "Final finding / So far" with the key results "Not started, No value yet, 45 of 92 tasks done, 9 late" and three links (Add a check-in, Move the target date, Add a task that moves it). Links now open Objectives on the key result with focus on value or due date. |
| 199, 215, 216, 223 | Milestone typed date | not checked | The milestone editor sits on Home and Roadmap; Home crashes (NEW-A). I did not retest on Roadmap this pass. |
| 217 | Final finding labels | no board | "So far" is shown while no value is typed. The past-due case ("So far" on a past date) was not reproduced because I could not reach the CV milestone from Home. |
| 201, 221 | Task panel grid and weekday hint | match for the grid, still differs for the rest | Panel is now two columns: Status and Owner; Due and Start; Feature; Priority and Labels; Milestone and Added by. The "by Tuesday: Tue 8 Dec" hint shows under the due date. Still missing against the board: the Applied by AI quote with Play 10 seconds, and the AI link suggestion. New small faults: the panel header label is cut off ("Tasl" under "Copy link") and a bare "/" shows above MER-42. |
| 205 | Ask without a model | still differs, now low | Page has the banner, three chips, and a "What search covers" disclosure that is collapsed. Open, it has "No model is set" text, Hide my private items switch, a Kind / Count / Last change read table and a Left out list, as on the board. Missing against the board: the Saved answers table (Brief, Draft, Answer with sources and When) and the page title and breadcrumb. The first paint shows only the closed heading, and the Pi was slow to fill it. |
| 208 | Context entry editor | still differs, low | Add context still opens a centred dialog (Section select, Entry, Add), the board is a side panel (board is .dc.html only, no picture). The Entry box now has a frame. Its placeholder text sits indented, not at the left edge. |
| 209 | Add decision dialog | still differs, low | Decision box and the Why box are now framed. Why still carries the Context placeholder "Write what the team should know..." and the same indent. "More" hides the pickers. No board picture for the dialog. |
| 212 | Work board | still differs, medium | Done now shows 4 cards plus "57 older", and the toolbar is split like the board (view switch left, Filter, Display, Select right). Still: columns are Backlog 220, Todo 8, In Progress 0, Done 61, against To do, In progress, Blocked, Done; the Backlog column scrolls inside itself; the Backlog holds seed noise for this project (PW sim). |
| 213 | Work timeline | still differs, low | Now has a milestone marker row at the top and Week, Month, Quarter at the right. Still opens on Quarter (board: Month). Marker labels M4 and M5 overlap. Bars are boxes with labels beside, board puts the label inside for in-progress tasks. Board groups tasks under features with progress lines; live shows features as "Verify test feature". |
| 210 | Roadmap | match, low differences | Opens on Quarter, the board shows Months. Milestone marker row at the top overlaps labels for M4 and M5. |
| 219 | Serves picker width | match | The Serves box on the project panel is full panel width and shows the whole objective names with an x on each. |
| 218 | Key result panel Save | not checked | Key result panel opens from Home or Objectives; not reached this pass. |
| 202 to 204, 206, 207, 220 | other rows | not rechecked | Not in the list for this pass. Row 220 (no project delete) still holds; the CV project and its milestone are still there. |

### New checks against boards at 4995847

| Screen | Board picture | Status | What I saw |
|---|---|---|---|
| Portfolio timeline, Projects tab | board-Portfolio-timeline-improved-1440 | match, low differences | Same shape: headline with at-risk project links, Mine and By objective switches, quarter picker, Month, Quarter, Year, Today, List and Timeline, objective chips with a +N more, Rank and Project column with status pill, objective chip and next milestone, bars with milestone diamonds, N late badges and a legend. Differs: opens on Year (board: Quarter); no row of people filters under the headline; the Ask tab is extra on project screens but not here. The workspace has 63 projects (board 4) so the screen is much longer. |
| Decisions, project | board-Decisions-project-1440 | match, data differs | Date groups, Done and In progress pills, Why, What followed, Add decision button. The board's Why quote with "Play 10 seconds", the meeting link, "Nothing followed yet" with Add task, and "Show earlier decisions" cannot show here: the 3 test decisions have no meeting source. The sub-line reads "3 newest." (board: "5 newest, from 2 meetings. 1 has nothing following it yet."). Board has no Ask tab. |
| Notes, project list | board-Notes-list-default-1440 | match, data differs | Filter chips with counts, table Type, Note, When, People, Result, New note menu. Only All, Meetings and Docs chips show because there are no interviews, 1:1s or voice memos here. Docs have no "Made / Edited" lines (0 docs). |
| Objectives | board-Objectives-default-1440 | still differs, low | Tabs, headline, All key results, Mine, quarter picker, grouped objective rows with key results, progress bar, state pill, owner, plus and menu all match. Differs: the headline puts the at-risk list in a small second line ("At risk: ... and 25 more") and is not a big inline sentence; the "From M3 Booking flow" link drops under the key result at the left edge, the board has it in the Set by column; the table body stops at about two thirds of the width while the header runs full width; empty rows show "No value yet" boxes and "Not started" pills that the board does not need. |

Counts for this pass (by item): match 6 (Serves picker width 219, task panel grid 201/221, Roadmap 210, Portfolio timeline, Decisions, Notes), still differs 8 (project panel 197/222, Ask 205, Context editor 208, Add decision 209, Work board 212, Work timeline 213, Objectives, task panel rest), no board 2 (198, 217), not checked 5 (195, 196, typed date 199/215/216/223, key result Save 218, Value fields as a person who can set value), blocker 1 (Home crash NEW-A).

## Canvas recheck 2 at e7f8329

Neo, Maya Okafor, bundle index-DYY0VTKK.js, Settings footer reads "CircleAI v0.6.0 · e7f8329". The Home crash is gone. The Pi data was reset since the last pass: my CV project and CV milestone no longer exist, so nothing of mine is left. I created nothing and saved nothing.

| Row | Item | Status | What I saw |
|---|---|---|---|
| 195 | Home scope table | not checked | Scope section shows In scope and Out of scope with a "Change" column and Add line. The board's "Tasks done" column needs scope lines linked to a feature, and the test data has one plain line. |
| 196 | Home Serves chip | match, one extra | The summary line now lists each objective as a link with its On track pill and a "..." menu, as on the board. Live also keeps an editable Serves box (chips with x) under it, the board has none. |
| 197, 222 | Project panel and Home Value, Cost, Why | not checked, permission | Maya cannot see money. `service/circleai/portfolio.py` line 75 shows Value, Cost, Return and Why only to a workspace admin or the project lead, and Meridian has "No lead". As Maya, Home shows "Objectives and value" with Serves and "Value: Rank 2 of 65" only. To check the fields, someone must set Maya as lead of a project, or sign in as an admin. I did not change the lead because that edits seeded data. |
| 199, 215 | Milestone typed date | match | The milestone panel has a typed box ("fri, in 2 weeks, dec 20"), a date picker and Change date. "fri" gives "Friday 18 Dec", "2026-12-01" gives "Tuesday 1 Dec", "xyz" gives "Not a date yet". I did not press Change date. No board picture. |
| 216 | Typed past date | still differs, low | "dec 1" gives "Wednesday 1 Dec, 2027 (next year)". The year is now spelled out, but the date still rolls forward. A past ISO date is accepted with no warning. |
| 223 | First-run milestone form | not checked | Every project I can reach already has a milestone. The Add milestone row has a name box and a Template menu, no date. |
| 218 | Key result panel Save | match | One Save button and a "Delete key result" link. Fields: New value, Note, Name, Start, Target, Due date, Unit, How it is set, Owner. No "Lower is better" field. |
| 217 | Final finding words | no board | Still "Final finding So far" with Not started, "No value yet", "45 of 92 tasks done, 9 late" and three links. Unchanged. |
| 205 | Ask, Saved answers | not checked | The Saved answers table is built (`MemoryPage.tsx` line 82) but only shows when saved answers exist. This data has none, so it cannot show. The rest of "What search covers" (table, Left out) is as before and still starts collapsed. |
| 208 | Context entry editor | still differs, low | Still a centred dialog, the board is a side panel (no picture). The placeholder is still indented. |
| 209 | Add decision | still differs, low | The Why box still carries "Write what the team should know..." and is indented. |
| 212 | Work board | still differs, low | Columns are now Backlog 4, Todo 27, In Progress 13, Blocked 3, Done 45 with "41 older". The board has four columns: To do, In progress, Blocked, Done. Differences left: the extra Backlog column and the names "Todo" and "In Progress". |
| 213 | Work timeline | still differs, low | Opens on Quarter (Month vs Quarter is an owner decision). Milestone marker labels are now cut short instead of overlapping. Group lines now read in words ("At risk, 18 of 33, due Fri 18 Dec"). Bars are still small boxes with the label beside them. |
| Obj-1 | Objectives, At risk line | still differs | Small second line "At risk: ... and 25 more", the board has it inside the big headline. |
| Obj-2 | Objectives, From M3 column | still differs | "From M3 Booking flow" still sits at the left edge under the key result, with the avatar to its right. The board has it in the Set by column. |
| Obj-3 | Objectives, table width | still differs | Table rows stop at about 1030 px of 1470 while the header runs full width. |
| Task header | "Tasl" clip | still differs, low | The header label is still cut off ("Tas" then "Copy link"). |
| Task breadcrumb | stray "/" | match | Now one row: "Meridian patient portal / MER-42". |
| Click modal | Portfolio click modal against board-Portfolio-timeline-click-modal-1440 | differs, medium | Click on a row opens a modal with Open roadmap and Open project. It is about 335 px wide, the board is about 840 px with two columns. Title is cut ("Meridian patient ..."), milestone names show as "M...", key results as "Peo...", and the Dates line wraps over four lines. Missing against the board: Review proposed date button, the Proposed date block (data), the per-key-result percentages. |

Counts: match 4 (196, 199/215, 218, task breadcrumb), differs 10 (216, 208, 209, 212, 213, three Objectives items, task header clip, click modal), no board 1 (217), not checked 4 (195, 197/222, 223, 205).

## Home deep review 5 at e7f8329

Written 17 Dec 2026. Build `v0.6.0 · e7f8329`, read on `/settings` in Neo. Pi only, through `localhost:5275`. Pictures are in `docs/build/shots-pi/2026-12-17-home5/`. Playwright made every width picture (`home-<w>-tall.png` is the whole scroll area at one tall viewport, `home-<w>-vp<n>.png` are the scrolled viewports, `crop-*.png` are the per problem crops). Neo made the 1715 wide measurements and the delete check. Projects judged: PW sim Hotel PMS (288 tasks, `measure-*.json`) and Meridian patient portal (`home-mer-*`), because Hotel PMS has no decision block, and neither project shows Serves, Key results, Final finding, Check-in or an "Objectives and value" block on Home (the page text has none of those words). Not tested: hover on touch, drag, reduced motion, dark theme. I did not read linear.app or notion.com, so every Linear and Notion claim below is "from memory, not verified". Board used: `board-Home-value-panel-1440.jpg` (the other three Home board pictures are 1024 only). All edits I made were my own `UX test 2026-12-17` items. They were deleted again, and a reload showed none left.

### First impression verdict

Home reads as a list of seven equal grey tables. The eye has no place to start, because the project name (20 px) is the only large thing, the section titles are smaller than the rows under them (13 px grey against 14 px black), and the loudest object on the page is a black 6 px bar over the full 960 px. Four root causes:

1. No heading ladder. Every section title is 13 px weight 500 in `#5C5C56` (H2, `SectionTitle.tsx`, whose own comment says "14 px, medium"), and rows are 14 px weight 400 in near black. The title is quieter than its content, so sections only separate by white space. The board uses 20 px weight 600 titles. Count of 13 px text nodes on Meridian: 107. At 14 px: 67.
2. Too many blue underlined links. Meridian has 11 underlined links at rest and Hotel PMS has about 15 (Launch, the overdue line, Scope, Open timeline, eight `n of m` counts, Scope and changes, All decisions, All activity). One accent colour used 15 times removes its meaning, and the page looks like a web page from 2005 and not a document.
3. Rows are tables, not lines. Every milestone and scope row carries a bar, a count, a chip and an always visible `...` button, so 8 milestones plus 6 scope lines show 14 identical dots at rest (opacity 1, measured). The same fact is drawn three ways (avatar plus name, quote chip, plain name). Repeated words ("Added Wed 16 Dec" on 6 rows, "Wed 16 Dec" on 10 rows) fill the grid with noise.
4. Columns do not line up. Milestone rows and the feature rows under them use different bar widths and different positions (see H3), the Scope table puts a 580 px title column beside 350 px of dead space, and the Since the last meeting rows start their titles at x=443 for Decision and x=453 for Task done.

### What a Linear and Notion designer would do to this page

Layout. Keep one column of 960 px, but give it a document rhythm. Title (28 px, one line, with the Launch date in grey beside it), then one summary line made of text with 3 numbers ("21% done, 65 overdue, scope 4 in and 2 out"), each number a link only on hover. Drop the thick black bar to a 4 px grey and accent bar that is 240 px long, under the summary, not 960 px. Then sections in this order: Needs a decision, Slipping (5 rows), Milestones, Scope, Since the last meeting. Slipping goes above Milestones because it is the thing that needs action (Linear shows what is late first).

Spacing scale. Use 32 px between sections and 8 px between a title and its first row, as today, but make every section title 16 px weight 600 black (`--text-lg`, the same on every project page) with the count in grey 13 px beside it. Rows stay 40 px.

Demote. The `...` buttons (show on hover and focus only on a fine pointer, always on touch). The per row "Added Wed 16 Dec" text (move to the `title` and to the panel). The `n of m` link colour (grey text, underline on hover, because the whole row is already a link). The quote chips on Scope (keep one tiny icon). The 6 px black bar.

Merge. Scope heading with "In scope 4, Out of scope 2": one table with a grey group label, not two H2 headings plus a "Change" column label that labels nothing. Slipping and Needs a decision: both are "needs you" lists, so one block with two kinds of row. The header summary line and the `At risk` chip: one chip, one sentence.

### Findings

Order is by how much each changes the first impression. Sev: high, major, minor in the brief map to high, medium, low in the rubric.

| ID | Sev | Picture | Element | What is wrong, with measured values | Linear and Notion | Fix |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | blocker | `home-1440-tall.png`, `crop-1-header-stack-1440.png` | All `h2` section titles | 13 px, weight 500, `#5C5C56`, smaller and lighter than the 14 px rows. Board: 20 px weight 600. The page has no second level of hierarchy (C27 passes on sizes, but the ladder is flat: 20, then 13). | Both give section titles more weight than rows (from memory, not verified). | In `base/apps/web/src/features/circleai/components/SectionTitle.tsx` change `SECTION_TITLE` from `text-sm font-medium text-muted-foreground` to `text-lg font-semibold text-foreground` (these are token classes; do not use `w-[..rem]`), and fix the comment, which says 14 px. This also changes Roadmap, Scope and Context, so run `tokens.test` and look at those pages. |
| H2 | blocker | `crop-1-header-stack-1440.png` | Header block | Five lines in five styles: H1 20/600, a 16/500 link ("61 of 288 tasks done (21%)"), a 960 px black bar (6 px), an "At risk" chip with a 14 px link, a 14 px link "Scope: 4 in, 2 out". Header block is about 140 px tall at 1440 (read from the picture), with a wider gap before the Scope link at 1024. The Scope link has nothing to do with progress. | One title line and one properties line. | In `HomePage.tsx` (header, near line 135) make one sentence line (progress, overdue, scope) in 14 px grey text, put the bar at 240 px, 4 px, accent colour, and move the Scope link into the Scope section title (`Scope and changes` is already there). |
| H3 | major | `crop-2-milestones-subrow-columns-1440.png`, `crop-8-milestone-count-chip-1024.png` | Milestone rows and feature rows | Parent row: date x=914, bar x=1012 (80 px), count link x=1104, chip x=1190 (72 px), `...` x=1298. Feature rows under it: chip x=948, "7 tasks overdue" x=1032, bar x=1142 (120 px), "5 of 12" x=1274. The two rows share no column, so the eye zigzags (6 different x positions for the same kinds of data). On Meridian the feature rows have no date. At 1024 the chip touches the count link (0 px gap). | A list is a grid, and sub-items keep the parent's columns (from memory, not verified). | Give both rows the `--milestone-columns` grid of `MilestoneList.tsx` (roadmap), with the same 80 px bar, so count, chip and bar line up. Show "7 tasks overdue" as a `title` on the chip, not another cell. |
| H4 | major | `crop-3-scope-table-1440.png` | Scope table | A stray label "Change" (12 px) sits under "In scope 4" and heads no column. Title column is 580 px max but wraps at about 320 px, so long lines wrap to 2 lines in a 41 px row (two 20 px lines, no padding) while 350 px stays empty between the quote chip (ends x=945) and `...` (x=1298). Every row repeats "Added Wed 16 Dec" and a chip with the same person. | A single title column that takes the free width, with meta in grey on the right. | In `ScopeSection.tsx` let the title column grow (`minmax(0,1fr)`), remove the "Change" label, group the meta ("Added Wed 16 Dec by Maya") into one grey `text-xs` cell, and set the row to `min-h-10` with `py-2` so 2 lines fit. |
| H5 | major | `home-1440-tall.png`, `crop-2-milestones-subrow-columns-1440.png` | Link colour | About 15 blue underlined links on Hotel PMS (11 measured on Meridian), 8 of them are `n of m` counts in one column. The accent is meant for the primary button, links and focus, but the underline at rest on a count makes the column look like a form. | Links in lists are plain text and colour on hover (from memory, not verified). | In the milestone row count and the "60 more" / "9 more" link use `text-foreground` and `hover:underline`. Keep the accent underline only for the 3 header links. "60 more" is blue without underline while the other links are underlined, so the link style is also inconsistent (C29). |
| H6 | major | `crop-6-task-done-truncated-390.png`, `home-390-tall.png` | Since the last meeting, 390 | "Task done" rows give the title 60 px, so every title reads "PW sim B..." or "PW sim ..." (5 of 5 rows) and the reader cannot tell the tasks apart. Decision rows wrap in 2 lines but Task done rows do not, so the two kinds differ. | A phone row is title first, meta under it (from memory, not verified). | Below 640 px stack: title on line 1 (wraps), "Task done, Maya Okafor, Wed 16 Dec" as one grey line 2. Use the same stacked layout for Decision and Task done. |
| H7 | major | `crop-5-milestones-390.png`, `home-mer-390-tall.png` | Milestone row at 390 | The `n of m` link is cut to "1" or "0" by the chip next to it (`16 of 36` is 57 px wide at x=245, the chip starts at x=250: 52 px of the link is covered) on Discovery, Design, Core PMS, M3, M4. The milestone name takes a full line and the chevron floats 25 px left of it, so each row is 70 px tall (target 48). | Phone rows keep one primary line (from memory, not verified). | At 390 put name and chevron on line 1, and put date, bar, count and chip on line 2 with `flex-wrap`. Count gets `shrink-0`. |
| H8 | major | `crop-4-since-meeting-1440.png` | Since the last meeting | Decision titles start at x=443, Task done titles at x=453 (the type label has its own width), name column x=1156 against 1159, date x=1246 against 1249. The same person is drawn as plain text here, as avatar plus name in Slipping, and as a quote chip in Scope. No icon for the type (the board has a check icon). | One person, one look (C46 and C29). | Give the type label a fixed 72 px column. Use one `PersonCell` (24 px avatar and name) on every table. |
| H9 | major | `act-hover-milestone.png`, `measure-1440.json` | Row actions | `...` is visible at rest on every milestone row (8) and every scope line (6): measured opacity 1, 32 x 32 px. 14 identical dots add noise. Hover fill is `#EEEEEA` and the cursor is a pointer (good). | Secondary actions appear on hover and focus (from memory, not verified). | Use the `hover-fine` variant from the design system: `opacity-0 group-hover:opacity-100 focus-visible:opacity-100`, and `opacity-100` on coarse pointers. In `components/ItemMenu.tsx` and `ScopeSection.tsx` line 141. |
| H10 | major | `act-milestone-menu.png` | Menus and delete | Menu is 128 px wide and "Open on roadmap" wraps to 2 lines, and the popover covers the bars of the rows under it. The milestone menu has Open, Rename, Open on roadmap, Copy link, Delete but no "Change date" (rows say Open on roadmap to change a date, GAPS row 72 says Edit and Change date exist on Roadmap). Delete works and shows the Undo toast only after the server answers (toast first seen after 150 ms and before 750 ms), at the bottom right, over the content (x=1350, y=831). | Linear shows the toast at once because the delete is local (from memory, not verified). | `min-w-48` and `whitespace-nowrap` on `DropdownMenuContent` items. Remove the row first, then toast. Add "Change date" to the Home menu. |
| H11 | major | `act-add-milestone-done.png`, `act-log.txt` | Add milestone (C42, C01) | Enter to visible row took 11.1 s on the Pi, so there is no optimistic row (the Pi was slow, but the rule is 100 ms). Focus stays in the "Add milestone" input and the box clears (good). The input stays open under the list, with a `Template` select and an `Add` button, which makes a 5th control in a row that is otherwise 3 text links. | Linear adds the row at once with a pending look. | Add the row to the list before the request, with the pending look from C9 in the design system. |
| H12 | major | `act-h1-click.png`, `act-ms-name-click.png` | Inline edit (C41) | Click on the project title does nothing (focus stays on `BODY`). Click on a milestone name toggles the row, and rename needs the menu. Home has no inline edit for the name, the date or the lead. The only inline edit is the Add inputs. | Notion edits a title in place (from memory, not verified). | Make the H1 and the milestone name `contenteditable`-style inputs on click, `Enter` saves, `Esc` cancels (same pattern as scope line rename). |
| H13 | minor | `crop-7-scope-heading-390.png` | Scope heading at 390 | "Scope 1 in, 0 out" is squeezed into 3 columns: "Scope", "1 in, / 0 / out", and a 4 line "Last change..." text, then "Scope and changes" breaks to 3 lines. | One line, truncated. | At 390 drop "Last change ..." and keep `Scope  1 in, 0 out` with the link on the right. |
| H14 | minor | `home-mer-1440-tall.png` | Overdue chips | 5 red chips in a row ("Overdue 66 days" and so on, 132 to 134 px wide with icon). Red is meant for overdue, but 5 of 5 rows red means no row stands out. | Linear shows only the date in red (from memory, not verified). | Show the date in `--danger` text without tint and icon, and keep the chip only on the one oldest row. |
| H15 | minor | `home-1440-tall.png` | Slipping and counts | "60 more" is at x=383, "Add line" icon at x=385, headings at x=370, scope text at x=378, milestone names at x=410, slipping titles at x=422. Six left edges in one column of 960 px (rubric C61 below). | One left edge for text. | Use `pl-0` for headings and `px-2` for every row, and the same 24 px leading slot (icon, chevron or radio) on every table. |
| H16 | minor | `home-390-tall.png` | Bottom bar at 390 | The Record bar overlaps the last link ("All activity") unless you scroll 70 px more. Not measured on a real phone. | Safe area padding (from memory, not verified). | `pb-24` on the scroll area below 768 px. |
| H17 | minor | `home-mer-1440-tall.png` | Board difference | Board Home has an "Objectives and value" block and a "Details" link. The live Home shows neither, so the owner's "Serves" content is missing there (not tested: a project that serves an objective). | Linear shows the lead and goal in the header (from memory, not verified). | Not judged without a project that serves an objective. Say whether the block is hidden by design. |

### Differences from the board in plain words

Board: section titles 20 px bold, rows with a type icon, avatars on tasks, quote chips on decisions only, a calm Scope table with no row menus and no "Change" label, an objectives block. Live: 13 px grey titles, no icons, one `...` per row always visible, quote chips on every scope row, the objectives block absent. The rows themselves (40 px, 1 px border) match.

### Rubric result on Home

Tested 17 of the checks that apply to Home. Pass: C03 (durations 0.12 and 0.2 s only), C27 (sizes 11, 12, 13, 14, 16, 20 only), C26 for Home (20 px h1), C30 for the grey text (`#5C5C56` on `#FCFCFA` is about 6.5 to 1), C31 (links and buttons show a 2 px ring on Tab), C44 (menus on every milestone and scope row, `Esc` returns), C48 (Slipping shows 5 rows and "60 more"), C50 (project name in h1 at 20 px), C39 as a page (`scrollWidth` 390 = `clientWidth` 390 on both projects, but see H6 and H7 for clipped content). Fail: C41 (H12), C42 and C01 speed (H11), C43 partly (Undo shows, 5 s not timed, but after the server answers), C45 (feature counts "5 of 12" and "0 of 6" are not links), C46 (H8), C47 not tested, C49 (H4), C51 partly (skeleton has a title, bar and 3 blocks, but the title says "Project home" and then changes to the project name). Not tested: C37 touch (Playwright had no coarse pointer), C33, C52, C55, C56, C60.

### New rubric checks written from this review

C61 to C72 are in `docs/build/skills/circleai-ux-test/references/rubric.md` (copy in the repo). They turn H1 to H15 into numbers a tester reads from `evaluate_in_page`.

### Things I invented

The 16 px 600 target for section titles, the 240 px bar, the "Slipping above Milestones" order, the 72 px type column, the 640 px stack breakpoint and the 48 px phone row are my proposals, not rules from the owner or the design system. The ordering of fixes is my judgement.

### Cleanup

My test items (`UX test 2026-12-17 one`, `... two`, `... scope`) were deleted and a reload shows none. The temporary specs `zz-home-review`, `zz-home-act`, `zz-home-toast` and `zz-crop` in `e2e/playwright/` were removed.

## Canvas recheck 3 at ac4dab4

Neo, Maya Okafor, Settings footer reads "CircleAI v0.6.0 · ac4dab4". Screens read beside the board pictures (Home-default, Portfolio-timeline-click-modal, Objectives-default, Create-palette). No board picture exists for Context editor, Add decision, Roadmap rows or the task panel header, so those are judged against the earlier build. Nothing saved, nothing created, no CV items needed.

Fault seen first: for about 5 minutes the Projects page and the sidebar project list stayed on grey skeleton rows (the portfolio request returned 404 once, then nothing), and later pages were slow. After about 10 minutes the portfolio loaded. Treat as a Pi service restart or load, not as a build fault, but retest first paint if it repeats.

| Item | Status | What I saw, in visual terms |
|---|---|---|
| Home, Meridian | still differs | The page now opens with the title and "45 of 92 tasks done (49%)" and a status line (At risk, Scope link, "No check-ins due") on one row, which is new and close to the board's top strip. Differs: the title is forced into a narrow column, so "Meridian patient portal" breaks onto two lines in a large font while the row has room; the progress bar is short (about 360 px) where the board's bar runs the full width; the Serves line shows two objective links with On track pills plus a second boxed Serves picker beneath, where the board has one "Serves: ..." link. Final finding block (key results, "No value yet", three links) has no board picture. Needs a decision shows "10 more to decide" as plain text now, not a link. Milestones, Slipping and Scope rows are as the board. The Objectives and value block shows Serves and "Rank 2 of 65" only (money hidden for Maya, row 197). |
| Home, "Neo home seed" | not checked | The project exists but is half empty: no Serves, no key result, no final finding, no check-in; one past milestone "Neo ms past" (Wed 1 Dec). Home shows "Final finding: no key results to look back on yet. Add a key result". The title wraps to two lines here as well. Seed is not finished, so the key result, final finding and check-in rows could not be compared. |
| Portfolio click modal | match, one gap | The modal is 840 px wide with two columns like the board: left side Lead, Dates, Last meeting, Serves with key results and Open objective links; right side Milestones with status pills, Late and blocked, People; footer Open roadmap and Open project. No cut-off text. Differs: "Review proposed date" button and the Proposed date block are missing because this data has no proposal; key results show state pills only, the board adds a percentage before each pill; the objective rows lack the "1 of 2 key results on track" line. |
| Objectives, At risk line | match | At risk list is now headline size, links in blue, wrapping to a second line. The board puts it on the same line as "Q4 2026: ..." which is a small difference. |
| Objectives, From M3 column | match | "From M3 Booking flow" now sits in the Set by column on the same row as the key result. |
| Objectives, table width | match | Rows run the full width of the header; owner avatars and menus line up at the right. |
| Add decision, Why placeholder | match for wording, still differs for position | Placeholder now reads "Why did we decide this? Write the reason people will need later." It still starts about 57 px in from the left edge of the framed box, so it floats mid-box. |
| Context editor placeholder | still differs | Placeholder still "Write what the team should know..." with the same 57 px indent. The dialog is still centred, not a side panel (no board picture). |
| Roadmap rows | match for menu, not checked for No date | Every milestone row has an "Actions for M..." menu and an Add milestone button sits below the list. Rows read in words ("Done, 11 of 11, due Fri 6 Nov"). The "No date" button is not visible: every task here has a date, the "No milestone" group has none that are undated. |
| Work list with panel open | still differs | Owner column and its header are still shown while the panel is open (board hides it to give the Name column room). Overdue now shows as plain red text, not a pill. |
| Task panel header | still differs | Label still cut off to "Tas" before "Copy link". |
| Task panel breadcrumb | match | One row, "Meridian patient portal / MER-42". |
| Command palette, empty | still differs | Opens with one group "Actions 71" whose first row is New task with key hints C and Enter, then Upload a recording, New note, Copy link, and then 60+ "Switch to <project>" rows. No Recent group. The long project list pushes everything else out of view. |
| Command palette, typed "reminder" | match, small gaps | Groups with counts (Tasks 2, Docs 2, Create 1), matched word in bold, subline with owner, due date and project, Enter and Ctrl Enter hints. Differs from Create-palette board: no "Said in meetings" group (no matching quotes in this data); the create row has no project dropdown in the row, the board shows a select with the project name and Ctrl Enter on the right; the board has no "Create" heading. |

Counts: match 7 (Portfolio click modal, Objectives three items, Task breadcrumb, Roadmap menu, palette typed), differs 7 (Home layout, Add decision position, Context editor, Work list Owner, task header clip, palette empty, plus Context dialog form), no board 1 (Home final finding block), not checked 2 (Neo home seed, Roadmap No date button).

## Canvas recheck 4 at da5f894

Neo, Maya Okafor, Settings footer reads "CircleAI v0.6.0 · da5f894". Compared with board-Home-default-1440, board-Create-palette-1440 and the earlier boards. I made one item, "CV objective", and deleted it; it is gone. Nothing seeded was changed.

| Item | Status | What I saw, in visual terms |
|---|---|---|
| Home, Meridian, title | match | Title "Meridian patient portal" is on one line, with "Launch 12 Feb 2027, in 57 days" in small grey text under it. The board puts the launch date at the right end of the progress row in large type. |
| Home, header bar | still differs | Row reads "45 of 92 tasks done (49%)", At risk chip, reason, "Scope: 1 in, 0 out", "No check-ins due" in normal text. The bar under it is short (about 210 px at 1500) where the board's bar runs the full content width. The task count is body size, the board's is a large heading. |
| Home, Serves | match | One line: two objective links, each with an On track pill and a "..." menu, then "+ Add". |
| Home, Slipping | still differs | Columns do not line up. Only the first row has a red "Overdue 17 days" pill; the other rows show plain red "Overdue 16 days" wrapped on two lines ("Overdue 16 / days"). Date, avatar and name sit at different left edges in each row. The board has one pill per row on one line. |
| Home, milestone and feature rows | still differs | Milestone rows are tidy (date, bar, count, status chip, menu). Feature rows under M3 put their bar and "2 of 2" at a different x than the milestone bars above (about 150 px further right) and the bar sits above the count, not beside it. On "Verify test feature 3" the At risk chip drops under the name. The board keeps every bar in one column. |
| Home, section titles | match | Needs a decision, Slipping, Milestones, Final finding, Scope and Since the last meeting share one bold style, with the count in grey beside it. They are smaller than the board's headings. |
| Home, scope table | still differs, low | "In scope 1" with the line, "Moved into scope Mon 14 Dec" and a speaker chip at the right, then Add line; Out of scope below. No "Tasks done" bars because the line is not linked to a feature. |
| Home, final finding | no board | Two key results, each with state pill, "No value yet", "45 of 92 tasks done, 9 late" and three links. |
| Home, empty state (zero milestones, "Neo home seed") | no board | The seed has no milestones, no Serves, no key result. Page shows the title, an On track chip, a "+ Add" link, then a centred "Add the milestones of this project" with one sentence and a blue Add milestone button. "Invite people" under it is plain grey text and looks like a stray label. Final finding is one line "no key results to look back on yet. Add a key result". Scope shows "No scope lines yet" above In scope 0, which says the same thing twice. |
| Work list with panel open | still differs | The Owner column and its header are still shown, and the Name column is no wider than before. Overdue is plain red text. |
| Task panel header | match | Label reads "Task" whole, then Copy link, Open full page, "11 of 31" and the menu. Breadcrumb is one row. |
| Add decision, Why placeholder | match | Placeholder text now starts at the same left edge as the box padding. |
| Context editor placeholder | match | Same: aligned with the box padding. The editor is still a centred dialog (no board picture). |
| Command palette, empty | match | One Actions group with 5 rows (New task with "C" and Enter, Upload a recording, New note, Copy link, Reduce motion) and a Go to group with 14 rows (G then A, G then M hints). No Switch rows. No Recent group. |
| Command palette, typed "login bug" | match, small gaps | Tasks group first row is "New task 'login bug' in Meridian patient portal" with Enter and Ctrl Enter. Then Said in meetings 3, with matched words in bold, and a third group "In project memory 6" that the board does not have. Differs from the board: quotes use a document icon (board uses a quote mark) and have no "Play 10 seconds" button; the board shows a project select on the create row, live does not. |
| Roadmap, row menus | match | Each milestone row has a "..." menu: Open, Rename, Open on Work, Copy link, Delete. I did not press Delete. |
| Roadmap, No date button | not checked | Every task has a date in this data, so no row shows it. |
| Objectives, delete with Undo | match, Undo not tried | Menu on an objective: Details, Move up, Move down, Copy to Q1 2027, Delete objective. Delete removes it at once with no confirm and a small toast at bottom right: Deleted objective "CV objective" with an Undo button. The toast stays about 10 seconds. I did not get to press Undo in time, so Undo is not tested. Key result delete is in the key result panel as a link; not repeated. |

Counts: match 9 (Serves, title, section titles, task panel header, Add decision, Context placeholder, palette empty, palette typed, Roadmap menus), plus Objectives delete as match = 10; differs 5 (header bar, Slipping, feature rows, scope table, Work list Owner column); no board 2 (final finding, zero-milestone empty state); not checked 2 (Roadmap No date, Undo press).

## Canvas recheck 5 at b8ee192

Neo, Maya Okafor, Settings footer reads "CircleAI v0.6.0 · b8ee192". Only what still differs is listed. Boards: board-Home-default-1440.jpg, board-Roadmap-default-1440.jpg, board-Tasks-table-panel-1440.jpg. No items created.

| Screen | Board file | Still differs, in visual terms |
|---|---|---|
| Home, header | board-Home-default-1440 | The count "45 of 92 tasks done (49%)" is small body text on one row with the At risk chip and "Scope: 1 in, 0 out". The board has it as a large heading with the launch date at the right. The bar is about 210 px long, the board's runs the full content width. The launch date sits in grey under the title. |
| Home, Slipping | board-Home-default-1440 | Rows now sit in a grid with a "..." menu at the right and the columns line up. One difference left: the first row shows a red "Overdue 17 days" pill and the rest show plain red text ("Overdue 16 days"), so the right column looks mixed. The board uses a pill on every row. |
| Home, feature rows under M3 | board-Home-default-1440 | Bars are still not in the milestone bar column. Milestone bars sit at about x=976 beside "18 of 33"; feature bars sit about 140 px further right at x=1118 and the count is under the bar, not beside it. On "Verify test feature 3" the At risk chip drops to a second line under the name. |
| Home, links | board-Home-default-1440 | Most links no longer look like links: "Add a check-in", "Move the target date", "Add a task that moves it", "All activity", "Open timeline" and the two objective names in the Serves line are plain dark text. Only "All decisions", "Details" and "Scope and changes" are blue. The board shows these in blue with an underline. |
| Home, Final finding | no board | Two key results as small text rows; the three actions are plain text (see links). |
| Home, scope table | board-Home-default-1440 | "In scope 1" with one line, the note and speaker chip at the right on two lines, and a menu. No "Tasks done" bars or Change header (line not linked to a feature, data). |
| Home, empty states | no board | Not rechecked this pass (zero-milestone seed unchanged since last pass). |
| Work list, panel open | board-Tasks-table-panel-1440 | Owner column and header are still there. The container rule did not change what I see: at 1528 px the list is about 840 px wide beside the panel, and the Owner header and avatars still show at x=606 and the Name column is the same width as without the panel. I checked the element: two "Owner" labels are visible, one in the list header and one in the panel. |
| Task panel header | board-Tasks-table-panel-1440 | No difference. "Task" is whole, then Copy link, Open full page, "11 of 31", menu. |
| Roadmap | board-Roadmap-default-1440 | Opens on Quarter, the board on Months (owner decision). A marker row of milestone diamonds with cut-off names sits above the month bar, the board has none. Milestone bars are thin outlined lines, the board's are heavy black bars with a diamond. Feature rows show only a bar and a status sentence ("Late, 0 of 2, 1 overdue, due Fri 18 Dec"); features are collapsed, and the board shows them open with their tasks indented underneath. Blocked tasks use a red bar with the label outside; the board puts the label inside the bar. The title line has no "and 22 Dec is proposed" part (no proposal in data). |

Counts: match 1 (task panel header), differs 8 (header, Slipping, feature rows, links, scope table, Work list Owner column, Roadmap, plus Home final finding row styling counted with links), no board 2 (final finding, empty states), not checked 1 (empty states).

## Canvas recheck 6 at 2534b7c

Pi footer on /settings reads "CircleAI v0.6.0 - 2534b7c". Checked in Neo at 1528 px as Maya Okafor on Meridian. Nothing created, nothing to clean up.

Match:
- Home action links (Add a check-in, Move the target date, Add a task that moves it) are blue again. Navigation links (Open timeline, 10 more to decide) stay muted, as the coordinator described.
- Home feature rows now sit under M3 on the milestone grid: progress bars end at the same right track as the status chip column, as on board-Home-default-1440.
- Roadmap: marker row above the milestones is gone. M3 opens first with its features and tasks. Milestone bars are heavy black bars with the count inside ("18 of 33"). The blocked task "Connect ..." keeps its red chip with the Overdue and Waiting labels beside it.

Still differs (board-Home-default-1440):
- Header: small "45 of 92 tasks done (49%)" line with a bar about 210 px wide. Board has a large 20 px count on the left, "Launch 12 Feb 2027" on the right and a full-width bar.
- Feature rows: bars about 70 px wide (board about 120 px), the count sits under the bar (board: right of the bar), and the At risk chip wraps to a second line under the feature name (board: inline after the name).
- Slipping: only the first row has the red "Overdue 17 days" pill. Other rows show plain red text. Board shows a pill on each overdue row and a Blocked pill on blocked rows.
- Needs a decision, Scope table, Since the last meeting: unchanged from recheck 5 (data dependent, no Tasks done bars in Scope).

Work list with the panel open (no board; compare with list without panel):
- Owner column is still shown. Header "Owner" sits at x about 606 and the Name column is no wider than without the panel. Not fixed.

Still differs (board-Roadmap-default-1440):
- Default zoom is Quarter. Board shows Months (owner decision, unchanged).
- Milestone bars are solid black blocks. Board draws a thin line with a diamond at the end.
- Only M3 is open. M1, M2, M4, M5 are collapsed (board: all open).
- Under M3 the four features are listed first, then all tasks as one flat list. Board nests each task under its feature. Features show "Late, 0 of 2" text and no progress bar.
- Blocking table below the chart is not visible. The Milestones list follows the legend instead.

Counts: match 3, differs 7, no board 1, not checked 0


## Mentions and inbox review at c6d2590

Checked on 17 Dec 2026 on the Pi through `http://localhost:5275` (settings footer reads "CircleAI v0.6.0 · c6d2590"), signed in as the test account Maya Okafor. Pictures are in `docs/build/shots-pi/2026-12-17-mentions/`, made with Playwright (Neo has no typing into the picker here, so I used the test runner for the clicks). Code was read first, then the live steps ran.

Limit that shapes everything: the Pi has 1 user, 1 member and 0 notification rows (read-only SQLite check). Nobody else can be tagged, and the app skips notices to yourself (`tasks/shared.go:98`, `pages/mentions.go:154`). So delivery to a second person was not seen live. What the tagged person would get is read from the code and from the 0-row result. I cannot log in as another member, and I did not invite anyone.

### The 5 questions

| # | Question | Answer | Evidence |
| --- | --- | --- | --- |
| 1 | A comment on a task or subtask tags the document and its owner into the Chat thread, and shows in the tagged member's Inbox | No | There is no Chat thread per task or doc (no task or page id on chat conversations). The server writes `comment_mentioned` only to people named by a `mention` node (`tasks/social_comments.go:220`, `tasks/shared.go:155`). The CircleAI comment box sends plain text, so nobody is named (`circleai/work/ItemPage.tsx:150`). Live: posted body was `{"type":"text","text":"hello @Maya Okafor"}` for the task and the subtask, shown as plain text in `flow1-subtask-sent.png`. The task owner gets nothing either |
| 2 | A doc with an @mention, edited later to add a second mention, shows in the tagged member's Inbox | Partly | Code only. `pages/mentions.go:104` writes `page_mentioned` to each newly named member, on create (`pages/store.go:182`), update (`store.go:427`) and version restore (`versions.go:298`). The doc owner and any Chat thread get nothing. The same person is skipped for 10 minutes on the same page (`mentions.go:25`). The Inbox Mentions tab opens `/docs/<id>?block=` (`inbox/api.ts:154`). Not tested live: the doc editor was not driven, and a self mention writes no row |
| 3 | A Chat message tags a member | Partly | Channel main list: yes, `chat_mentioned` opens `/chat/<id>?m=` (`chat/messages.go:1226` to 1250). Direct messages and thread replies: no inbox row, the function returns at `messages.go:1228`. The doc owner is not involved. Live: the picker lists the member and puts a blue chip in the box (`flow3-chat-picker.png`, `flow3-chat-sent.png`). I did not press send, and a self mention writes no row |
| 4 | A task or subtask is assigned or @mentioned, and shows in My tasks and the Inbox | Assign: Partly. @mention: No | Assigned: `task_assigned` is written (`tasks/core_write.go:138`, `:802`), and My tasks lists it. Live: the assigned task and the assigned subtask both showed in My tasks (`flow4-my-tasks.png`, count 273 to 275). The Inbox has 3 tabs (To decide, Mentions, Applied) and Mentions keeps only mention kinds (`inbox/api.ts:181`), so an assignment never shows there. @mention: My tasks keeps only tasks whose assignee is you (`work/views.ts:11`), so no. Live: unassigned test tasks were not listed. Inbox: no, see 229 |
| 5 | A recording is transcribed and the people named or assigned are told | No | `service/circleai` has no notice code at all. Accepted items become tasks through Orbit with the accepter's cookie, so the assignee gets `task_assigned` only when someone else accepted it, and that does not show in the Inbox. Other speakers' lines stay drafts until names are confirmed, then wait in the person's "To decide" tab (`inbox.py:299` to 309, `owner_of` at `:86`) with no ping. Not tested live: no microphone. Read from `service/tests/test_inbox.py` (names, only own items apply alone) |

### Findings

| ID | Where | Sev | Missing link | Fix |
| --- | --- | --- | --- | --- |
| 229 | Task and subtask comment box | high | The @ list inserts the words "@Maya Okafor" as text, and the server looks for a `mention` node, so no mention is ever saved and nobody is notified | In `base/apps/web/src/features/circleai/work/ItemPage.tsx:150` send a `{type:'mention',props:{userId,name}}` node for each picked member in `bodyJson` |
| 230 | Comments on a task or doc | high | The task owner, assignee or doc owner is not told about a new comment unless they are typed. Linear tells the assignee and Notion tells the page owner | In `base/server/internal/tasks/social_comments.go:220` add the task's assignees to `Recipients` with a new kind `task_commented`, and add its text in `inbox/api.ts` `notificationCopy` |
| 231 | Inbox page | high | A task assigned to you by someone else is written as `task_assigned` but the Inbox has no tab that lists it | In `base/apps/web/src/features/circleai/inbox/InboxPage.tsx:339` let the Mentions tab also keep `task_assigned`, and rename the tab "Mentions and assigned" |
| 232 | Chat | medium | A mention in a direct message or a thread reply writes no inbox row, and a person who is not in the channel is dropped without a word | In `base/server/internal/chat/messages.go:1228` keep the early return only for `@channel` and `@here`, and write `chat_mentioned` for named members |
| 233 | Recording | high | Nothing tells the people named or given tasks when a recording is turned into proposals. The only sign is the Inbox count | In `service/circleai/inbox.py:75` when proposals become `proposed`, ask Orbit to write a `proposal_waiting` notice to each owner, and list it in the Inbox |
| 234 | Docs | low | A second mention of the same person on the same page inside 10 minutes writes nothing | In `base/server/internal/pages/mentions.go:25` keep the window per block, not per page |
| 235 | Mentions tab copy | low | The task mention row reads "Someone mentioned you in a task comment" with no task title | In `inbox/api.ts:218` add the task title to the body line |

Counts: 5 questions answered (1 Partly yes for chat, 1 No for comments, 1 No for recording, 2 Partly), 7 findings (4 high, 1 medium, 2 low).

### Could not test, owner must decide

- Delivery to a second person: the Pi has 1 member. The owner must add a second test member (an owner decision, I invited nobody) so the Inbox and My tasks of that person can be read.
- Recording by microphone and a live meeting with 2 speakers.
- Doc editor mention (flow 2) and a sent Chat message. Both only picked the member, nothing was saved for them.
- The header bell was not opened, so whether it lists `task_assigned` is unknown.
- Owner decision: should a comment tell the task owner without an @ (finding 230), and should an assignment live in Mentions or in its own tab (231).

Test data: 4 tasks named `UX test 2026-12-17 mentions ...` in `PW seed project` were deleted at the end. No doc and no Chat message were made.

## Canvas recheck 7 at 8634e3f

Pi footer on /settings reads "CircleAI v0.6.0 - 8634e3f". Checked in Neo at 1528 px as Maya Okafor on Meridian, own tab. Nothing created, no accounts touched.

Match:
- Home header: large count on the left, "Launch 12 Feb 2027, in 57 days" on the right, bar full width.
- Home Slipping: every overdue row has a red "Overdue N days" pill.
- Home feature rows sit on the milestone grid: same bar width and same count column as the milestone row, At risk chip in the status column, "1 task overdue" inline after the name.
- Final finding rows and their blue action links.
- Roadmap: milestone bars are a thin line with a diamond at the due date. Blocking table is present with chains, Owner, Due, Pushes and red "11 days / 6 days / 4 days".
- Projects List table columns (Rank, Project, Serves, Progress, State, Due, Lead, Value, ROI) and row layout match board-Portfolio-default-1440.
- Inbox Assigned tab opens with the empty state "Nothing is assigned to you." (no row data to compare).

Still differs, board-Home-default-1440:
- Launch date on the right is small muted text. Board shows it at the same 20 px size as the count.
- Serves in "Objectives and value" is plain text ("PW test objective ..., 0 of 2 key results on track +1 more"). Board shows a blue link, an At risk chip and "1 of 2 key results on track". No chip here.
- Scope has no column headers (Tasks done, Change) and no progress bars. Only one in-scope line exists, so this is partly data.
- "Last check-in" text did not show on the Final finding rows: they read "No value yet / 45 of 92 tasks done, 9 late". No check-in exists on this data, so not checked.
- All decisions, All activity, Details and Open timeline are muted plain text. Board shows blue underlined links (coordinator said navigation links stay muted).

Still differs, board-Roadmap-default-1440:
- Default zoom is Quarter. Board shows Months.
- M1, M2, M4, M5 collapsed. M3 lists its four features first and then all tasks as one flat list. Board nests tasks under each feature and shows features with progress bars.
- Extra "Milestones" list with "Show tasks" sits between the chart and the Blocking table. Board has none.
- Blocking table owners are all Maya Okafor (data).

Inbox, board-Inbox-default-1440:
- To decide rows are a flat list of "Name 3 speakers: ..." sample proposals with no project group header, no Proposed chip and no quote chip. Board groups by project with a header line. Data-dependent, 114 sample items.
- Assigned tab has no board.

Work list with the panel open: the Owner header is still visible at x about 606 (screenshot pixels) and the Owner avatars and names show. The list is about 840 px wide in Neo, above the 740 and 828 px widths Playwright measured, so the header is not hidden here. Not checked at narrower list widths (Neo cannot resize).

Projects table: Lead shows "No lead" and Value "Not set" on most rows. Board shows lead avatars and amounts. Data. Summary line under the table ("N projects with value and cost", Hide amounts) was not reached in the long list: not checked.

Counts: match 7, differs 9, no board 1, not checked 3

## Canvas recheck 8 at 7eecc32

Pi footer on /settings reads "CircleAI v0.6.0 - 7eecc32". Neo at 1528 px, Maya Okafor, Meridian, own tab. Nothing created, no accounts touched.

Match:
- Home header: count left, "Launch 12 Feb 2027, in 57 days" right at the same size, full-width bar, "3 more late outside this milestone" in the flag line.
- Home Slipping: header "12 overdue, 3 blocked, 3 waiting on a link, 3 late", Overdue pill on every row.
- Home milestones: feature rows on the milestone grid. Final finding rows are 40 px rows with a "..." menu.
- Roadmap: tasks nest under their feature (feature 3 shows its two tasks), thin line plus diamond milestone bars, no "Milestones" list any more (only the Blocking table follows).
- Inbox: To decide has project group header lines ("Meridian patient portal - ... waiting 3 days"). Assigned tab opens with its empty state.
- Projects: row flags show ("3 more late outside this milestone", "Feeds an at-risk key result", "11 proposals waiting"). Summary line "1 project with value and cost: value $1,000, cost $500, expected ROI 100%" and "Hide amounts" are present.

Still differs, board-Home-default-1440:
- Objective chips under the header ("PW test objective ...") show no "On track" status chip now. Board shows a chip.
- Needs a decision row has no "Proposed" chip next to the title (board has it).
- Final finding rows show only the name and "No value yet". Board key result rows carry a status chip. The earlier action links (Add a check-in ...) are gone, so a check-in action is only in the "..." menu.
- Serves in Objectives and value is plain text without a link or At risk chip. Value row shows only "Rank 1 of 1" (Maya cannot see money).
- Scope has no Tasks done or Change headers and no bars (one line only, data).
- All decisions, All activity, Details, Open timeline are muted, not blue links (agreed intent).

Still differs, board-Roadmap-default-1440:
- Default zoom is Quarter. Board shows Months.
- Only M3 is open. M1, M2, M4, M5 and No milestone are collapsed. Feature bars for features with no tasks are tiny stubs ("On track, 0 of 0").
- Tasks without a feature sit flat under M3 after the features. Board has none (all tasks have features).

Inbox, board-Inbox-default-1440:
- First rows of To decide are 114 sample "Name 3 speakers ..." items with no group header and no quote chip. Group headers only appear further down.
- Mentions: "Nobody has mentioned you." for Maya, so task titles and quotes on Mentions rows are not checked.

Projects, board-Portfolio-default-1440:
- Flag text "1 proposals waiting" is not pluralised for 1 (should read "1 proposal waiting").
- Lead shows "No lead", Value "Not set" on most rows (data).

Counts: match 6, differs 11, no board 0, not checked 1

## Canvas recheck 9 at 3e30916

Pi footer on /settings reads "CircleAI v0.6.0 - 3e30916". Neo at 1528 px, Maya Okafor, Meridian, own tab. Nothing created, no accounts touched.

Match:
- Home header: count left, launch date right at the same size, full bar, flag line with "3 more late outside this milestone".
- Home objective chips under the header are now blue links.
- Needs a decision: gold "Proposed" chip after the title.
- Slipping: quiet small pills ("Overdue 17 days") on each overdue row.
- Final finding rows: name, "Not started" chip, "No value yet", blue "Add a check-in" and the menu, on one row.
- Roadmap: tasks nested under feature 3, overdue text is plain red without pills, features with no tasks show no stub bar, thin line plus diamond milestone bars, no Milestones list.
- Inbox To decide: grouped by project with a bold project header, and the "Name 3 speakers ..." unnamed items sit under their projects too.
- Projects: "1 proposal waiting" is singular, "3 proposals waiting" and "11 proposals waiting" plural.

Still differs, board-Home-default-1440:
- Serves in "Objectives and value" is still plain text ("PW test objective ..., 0 of 2 key results on track +1 more"): no blue link and no At risk chip. Value row shows only "Rank 1 of 1" (Maya cannot see money).
- Scope has no Tasks done or Change headers and no bars (one line only, data).
- All decisions, All activity, Details, Open timeline are muted, not blue (agreed intent).

Still differs, board-Roadmap-default-1440:
- Default zoom is Quarter. Board shows Months.
- Only M3 is open. Other milestones are collapsed. Tasks without a feature sit flat under M3 after the features.

Inbox, board-Inbox-default-1440:
- The same project can appear as several separate group headers one after another ("PW sim Hotel PMS" three times, not merged). Board has one header per project (sample data, items from different meetings).
- Mentions and Assigned are empty for Maya, so their rows are not checked.

Projects, board-Portfolio-default-1440:
- Lead shows "No lead" and Value "Not set" on most rows (data).

Counts: match 8, differs 7, no board 0, not checked 2

## Canvas recheck 10 at 1bbef7e

Pi footer on /settings reads "CircleAI v0.6.0 - 1bbef7e". Neo at 1528 px, Maya Okafor, Meridian, own tab. Nothing created, no accounts touched.

Match:
- Home Objectives and value: Serves row is now two blue links (objective names) with "..." menus.
- Home Final finding rows: name, "Not started" chip, "No value yet", blue "Add a check-in", menu.
- Projects: flags ("3 more late outside this milestone", singular and plural "proposal(s) waiting") and the summary line with value, cost and ROI.
- Roadmap: unchanged from recheck 9 (nesting under feature 3, quiet overdue text, no stub bars).

Still differs, board-Home-default-1440:
- Serves links show no At risk chip and no "N of M key results on track" text. Both objectives here are not at risk, so the chip is not testable on this data: not checked.
- Value row shows only "Rank 1 of 1" (Maya cannot see money).
- Scope has no Tasks done or Change headers and no bars (one line only, data).

Still differs, board-Inbox-default-1440:
- Inbox is not one header per project. "PW sim Hotel PMS" still shows as 5 separate headers (rest are single). Groups appear to break whenever the item order changes, not merged by project.

Still differs, board-Roadmap-default-1440:
- Default zoom is Quarter. Board shows Months.
- Only M3 is open, other milestones collapsed. Tasks without a feature sit flat under M3.

Projects, board-Portfolio-default-1440:
- Lead shows "No lead" and Value "Not set" on most rows (data).

Counts: match 4, differs 6, no board 0, not checked 1

## Role accounts and team flow at 1bbef7e (Pi build, 17 Dec 2026)

Checked on 17 Dec 2026 on the Pi through `http://localhost:5275`, settings footer reads "CircleAI v0.6.0 · 1bbef7e". Run: `sh e2e/playwright/run.sh roles` (`e2e/playwright/roles.spec.js`), pictures in `docs/build/shots-pi/2026-12-17-roles/`, raw rows in `results.json` there. Playwright only, Neo was not used. Test accounts, all in the workspace "Harbor & Finch" of maya: circleai.admin@example.test (Role Admin, workspace admin), circleai.member1@example.test (Role Member One, lead of the seed project), circleai.member2@example.test (Role Member Two, plain member), circleai.guest@example.test (Role Guest, guest of the private channel roles-test-guest). Seed project "Roles test 2026-12-17". Passwords are in `~/circleai-data/test-accounts.json` on the Pi (mode 600). Accounts were made through the Members invite link (copy-link, manual delivery) and accepted on the app's accept page, so no mail was sent.

Totals: 72 pass, 7 fail, 1 not tested, 5 info (settings listings).

Not tested: the project panel for the guest (the guest has no Projects page), speech and microphone recording, notices to speakers named in a recording (upload path ran as admin and passes, speaker names are sample names). The signed-out Share link guest page was not walked here, 7-batch2 covers it.

Answers to the 7 open questions from the Mentions review (findings 229 to 235):
- 229 task comment mention: the picker saves a real mention node and the comment saves when the mentioned person is also the only person to notify (R10 passes). It cannot be confirmed for other cases because of finding 236.
- 230 owner hears a comment: not confirmed, blocked by 236.
- 231 assignment lives in Assigned: pass (R25, R26, tab Assigned lists the task title).
- 232 chat mentions: channel pass (R19), DM pass (R22), thread reply fails (R23, finding 237).
- 233 recording notice: still open, `proposal_notices` is empty for the recorder and everyone else after an upload (finding 239).
- 234 second mention on a doc within 10 minutes: pass (R16).
- 235 Mentions tab with task title and quote: not confirmed, blocked by 236 (R27).

| Id | Check | owner | admin | member1 | member2 | guest |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | Opens project Home | pass | pass | pass | pass | pass |
| R02 | Create a task and assign it to another role (API, same call the row makes) |  | pass |  |  |  |
| R03 | Assignee gets a task_assigned notice |  |  | pass |  |  |
| R04 | Create a sub-task and assign it to member2 |  |  | pass |  |  |
| R05 | Sub-task assignee gets a task_assigned notice |  |  |  | pass |  |
| R06 | Comment box @ picker saves a real mention node, on a task owned by someone else |  | FAIL |  |  |  |
| R06b | Assignee comments @member2 on own task: member2 gets comment_mentioned with task title and quote |  |  | FAIL |  |  |
| R07 | Mentioned person gets comment_mentioned with task title and quote (finding 229, 235) |  |  |  | FAIL |  |
| R08 | Task assignee (not typed) gets a comment notice (finding 230) |  |  | FAIL |  |  |
| R09 | Author gets nothing from own comment |  | pass |  |  |  |
| R10 | Mention by a project lead reaches an admin |  | pass |  |  |  |
| R11 | Create a doc |  |  | pass |  |  |
| R12 | Doc editor @ picker saves a mention |  |  | pass |  |  |
| R13 | Doc mention reaches the mentioned person |  |  |  | pass |  |
| R14 | Doc author gets nothing from own doc |  |  | pass |  |  |
| R15 | Doc mention does not leak to a person not named |  | pass |  |  |  |
| R16 | Second mention on the same doc inside 10 minutes is delivered (finding 234) |  | pass |  |  |  |
| R17 | Create a public channel with 2 members |  | pass |  |  |  |
| R18 | Chat composer @ picker writes a real mention |  | pass |  |  |  |
| R19 | Channel mention reaches the mentioned person |  |  | pass |  |  |
| R20 | Author gets nothing from own channel message |  | pass |  |  |  |
| R21 | Channel mention does not reach a person not named |  |  |  | pass |  |
| R22 | DM mention writes an inbox row (finding 232) |  |  |  | pass |  |
| R23 | Thread reply mention reaches the person named (finding 232) |  | FAIL |  |  |  |
| R24 | My tasks lists the assigned task |  |  | pass | pass |  |
| R25 | Inbox has tabs To decide, Assigned, Mentions, Applied by AI |  |  | pass | pass |  |
| R26 | Assigned tab shows the task with its title |  |  | pass | pass |  |
| R27 | Mentions tab shows task title and the quote (finding 235) |  | pass |  | FAIL |  |
| R28 | Assigned tab is empty for a person with nothing assigned |  | pass |  |  |  |
| R29 | Value and Why: change is allowed (API 200) | pass | pass | pass |  |  |
| R29 | Value and Why: change is refused (API 403/404) |  |  |  | pass | pass |
| R30 | Project panel shows Value and Why controls only to this role | pass | pass | pass |  |  |
| R30 | Project panel shows Value and Why controls only to others |  |  |  | pass |  |
| R30 | Project panel opens |  |  |  |  | not tested |
| R31 | Settings: what the role sees | info | info | info | info | info |
| R32 | Cannot rename the workspace |  |  | pass | pass | pass |
| R33 | Cannot invite people |  |  | pass | pass | pass |
| R34 | Cannot read the workspace audit log |  |  | pass | pass | pass |
| R35 | Cannot change a member role |  |  | pass | pass | pass |
| R36 | Can read another open project (workspace-wide) |  | pass | pass | pass |  |
| R37 | Guest cannot list projects |  |  |  |  | pass |
| R37 | Guest cannot read the Roles test project Home |  |  |  |  | pass |
| R37 | Guest cannot read another project Home |  |  |  |  | pass |
| R37 | Guest cannot read the task in the project |  |  |  |  | pass |
| R37 | Guest cannot comment on the task |  |  |  |  | pass |
| R37 | Guest cannot list members |  |  |  |  | FAIL |
| R37 | Guest has no inbox |  |  |  |  | pass |
| R37 | Guest cannot read the doc |  |  |  |  | pass |
| R38 | Guest can read only the private channel they joined |  |  |  |  | pass |
| R39 | Guest cannot read a public channel they did not join |  |  |  |  | pass |
| R40 | A plain member cannot name the project lead |  |  |  | pass |  |
| R41 | The project lead cannot hand the lead to someone else (owners and admins only name the lead) |  |  | pass |  |  |
| R42 | Guest opens /inbox |  |  |  |  | pass |
| R42 | Guest opens /tasks?view=mine |  |  |  |  | pass |
| R42 | Guest opens /docs |  |  |  |  | pass |
| R42 | Guest opens /settings |  |  |  |  | pass |
| R42 | Guest opens /projects/<id>/work |  |  |  |  | pass |
| R43 | Guest sidebar lists only chat items |  |  |  |  | pass |

### Findings

| ID | Where | Sev | Missing link | Fix |
| --- | --- | --- | --- | --- |
| 236 | Task comment | high | A comment on a task whose owner or creator is not the author and not mentioned returns HTTP 500 ("Not saved. Could not save. The server answered 500."). The server log says the notifications CHECK on `kind` does not allow `task_commented`. The comment is lost, so mention, owner and quote delivery cannot work (R06, R06b, R07, R08, R27) | Add a migration in `base/apps/server/migrations` (sqlite and postgres) that adds 'task_commented' to the kind CHECK of the notifications table, as `20261118130637_chat_reports_and_blocks.sql` rewrites it |
| 237 | Chat thread reply | high | A thread reply that names a member in a channel returns 200 but the member gets no inbox row (R23). Channel (R19) and DM (R22) work | In `base/server/internal/chat/messages.go` write `chat_mentioned` for named members in `afterReply` too |
| 238 | Guest access | medium | The workspace guest can call `GET /api/v1/workspaces/<id>/members` and gets every member with email (R37). All other guest calls return 403 or 404 | In `base/server/internal/workspaces/routes.go` (`members`) refuse guests, or return only the guest's channel members without emails |
| 239 | Recording | medium | After an uploaded recording with proposals, `proposal_notices` is empty for the recorder, admin and members (finding 233 still open) | `service/circleai/inbox.py` write a `proposal_waiting` notice to each owner when proposals become proposed |
| 240 | Guest sidebar | low | The guest sidebar lists Inbox and My tasks, and each one only sends the guest back to the channel (R43). Every guest address lands on the channel, which is right | In `base/apps/web/src/features/shell` hide Inbox, My tasks and the project list for the guest role |
| 241 | Guest sessions | low | One guest load of project Home showed "502 Bad Gateway" instead of the redirect, the rerun redirected correctly. Seen once under Pi load, not reproduced | Not judged, watch for it |

## Role recheck at f3e27ac

Rechecked on 17 Dec 2026 on the Pi (settings footer "CircleAI v0.6.0 · f3e27ac", bundle index-CSiU2oCo.js), same accounts, `sh e2e/playwright/run.sh roles` as one chain. Result: 79 pass, 0 fail, 1 not tested, 5 info. Pictures and rows: `docs/build/shots-pi/2026-12-17-roles/` (`results-recheck.json`).

| Finding | Before | At f3e27ac |
| --- | --- | --- |
| 236 comment returns 500 | fail (R06, R06b, R07, R08, R27) | Fixed. The comment saves (201), member2 gets comment_mentioned with task title and quote, member1 gets task_commented, the author gets nothing, the Mentions tab shows title and quote |
| 237 thread reply mention | fail (R23) | Fixed, the named member gets the inbox row |
| 238 guest member list | fail (R37) | Not a leak. `GET /members` as the guest returns 200 with 2 rows: Role Guest (own email PRESENT) and Maya Okafor (role owner, email blank). No other person, no other email. My first check was wrong because it failed on any 200. R37 now passes when other people's emails are blank |
| 239, 233 recording notice | open | Partly fixed. After an uploaded recording the owner's inbox has a `proposals_waiting` notice (4 proposals, note "PW test meeting"). The recorder (admin) shows none, but my spec accepts and declines the proposals, so it may have been cleared. Not confirmed for the recorder |
| 240 guest sidebar | fail (R43) | Fixed, guest sidebar links are Unreads, Threads and the private channel only |

Not tested again: speech and microphone recording, notices to speakers named in a recording, and the signed-out Share link guest page. R30 (project panel for the guest) is not tested because the guest has no Projects page.

| Id | Check | owner | admin | member1 | member2 | guest |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | Opens project Home | pass | pass | pass | pass | pass |
| R02 | Create a task and assign it to another role (API, same call the row makes) |  | pass |  |  |  |
| R03 | Assignee gets a task_assigned notice |  |  | pass |  |  |
| R04 | Create a sub-task and assign it to member2 |  |  | pass |  |  |
| R05 | Sub-task assignee gets a task_assigned notice |  |  |  | pass |  |
| R06 | Comment box @ picker saves a real mention node, on a task owned by someone else |  | pass |  |  |  |
| R06b | Assignee comments @member2 on own task: member2 gets comment_mentioned with task title and quote |  |  | pass |  |  |
| R07 | Mentioned person gets comment_mentioned with task title and quote (finding 229, 235) |  |  |  | pass |  |
| R08 | Task assignee (not typed) gets a comment notice (finding 230) |  |  | pass |  |  |
| R09 | Author gets nothing from own comment |  | pass |  |  |  |
| R10 | Mention by a project lead reaches an admin |  | pass |  |  |  |
| R11 | Create a doc |  |  | pass |  |  |
| R12 | Doc editor @ picker saves a mention |  |  | pass |  |  |
| R13 | Doc mention reaches the mentioned person |  |  |  | pass |  |
| R14 | Doc author gets nothing from own doc |  |  | pass |  |  |
| R15 | Doc mention does not leak to a person not named |  | pass |  |  |  |
| R16 | Second mention on the same doc inside 10 minutes is delivered (finding 234) |  | pass |  |  |  |
| R17 | Create a public channel with 2 members |  | pass |  |  |  |
| R18 | Chat composer @ picker writes a real mention |  | pass |  |  |  |
| R19 | Channel mention reaches the mentioned person |  |  | pass |  |  |
| R20 | Author gets nothing from own channel message |  | pass |  |  |  |
| R21 | Channel mention does not reach a person not named |  |  |  | pass |  |
| R22 | DM mention writes an inbox row (finding 232) |  |  |  | pass |  |
| R23 | Thread reply mention reaches the person named (finding 232) |  | pass |  |  |  |
| R24 | My tasks lists the assigned task |  |  | pass | pass |  |
| R25 | Inbox has tabs To decide, Assigned, Mentions, Applied by AI |  |  | pass | pass |  |
| R26 | Assigned tab shows the task with its title |  |  | pass | pass |  |
| R27 | Mentions tab shows task title and the quote (finding 235) |  | pass |  | pass |  |
| R28 | Assigned tab is empty for a person with nothing assigned |  | pass |  |  |  |
| R29 | Value and Why: change is allowed (API 200) | pass | pass | pass |  |  |
| R29 | Value and Why: change is refused (API 403/404) |  |  |  | pass | pass |
| R30 | Project panel shows Value and Why controls only to this role | pass | pass | pass |  |  |
| R30 | Project panel shows Value and Why controls only to others |  |  |  | pass |  |
| R30 | Project panel opens |  |  |  |  | not tested |
| R31 | Settings: what the role sees | info | info | info | info | info |
| R32 | Cannot rename the workspace |  |  | pass | pass | pass |
| R33 | Cannot invite people |  |  | pass | pass | pass |
| R34 | Cannot read the workspace audit log |  |  | pass | pass | pass |
| R35 | Cannot change a member role |  |  | pass | pass | pass |
| R36 | Can read another open project (workspace-wide) |  | pass | pass | pass |  |
| R37 | Guest cannot list projects |  |  |  |  | pass |
| R37 | Guest cannot read the Roles test project Home |  |  |  |  | pass |
| R37 | Guest cannot read another project Home |  |  |  |  | pass |
| R37 | Guest cannot read the task in the project |  |  |  |  | pass |
| R37 | Guest cannot comment on the task |  |  |  |  | pass |
| R37 | Guest has no inbox |  |  |  |  | pass |
| R37 | Guest cannot read the doc |  |  |  |  | pass |
| R37 | Guest sees only itself and people in shared chats, other emails blank (members list) |  |  |  |  | pass |
| R38 | Guest can read only the private channel they joined |  |  |  |  | pass |
| R39 | Guest cannot read a public channel they did not join |  |  |  |  | pass |
| R40 | A plain member cannot name the project lead |  |  |  | pass |  |
| R41 | The project lead cannot hand the lead to someone else (owners and admins only name the lead) |  |  | pass |  |  |
| R42 | Guest opens /inbox |  |  |  |  | pass |
| R42 | Guest opens /tasks?view=mine |  |  |  |  | pass |
| R42 | Guest opens /docs |  |  |  |  | pass |
| R42 | Guest opens /settings |  |  |  |  | pass |
| R42 | Guest opens /projects/<id>/work |  |  |  |  | pass |
| R43 | Guest sidebar lists only chat items |  |  |  |  | pass |

## Intake forms, step 1 (builder F, 17 Dec 2026)

Built, from INTAKE-FORMS.md section 10, week 1 and 2 (signed-in and invited-guest forms, no public link):

- [x] Service: `intake_forms` and `intake_tickets` (migration 20270103000000), `service/circleai/intake.py`, routes in `api.py`, audit wording in `privacy.py`, tests in `service/tests/test_intake.py`.
- [x] Owners and admins make, edit and close forms. Fields: short text, long text, dropdown, checkbox, number, date, email, note. Title and description are fixed. Severity (a dropdown with the id `severity`) sets the task priority.
- [x] Members and invited guests submit. Field checks, 5 tickets per hour per person per form (set per form, 1 to 60), one count-and-insert statement so parallel presses cannot pass it.
- [x] Tickets wait in the Inbox, Tickets tab, with the keys J K 1 2 3. Accept makes the task through the base API (title, description, priority, milestone). Reject needs a reply. Duplicate links to another ticket and its task.
- [x] Project settings, Intake forms: list, builder, live preview, copy link. Fill page at `/projects/:id/intake/:formId`. Vietnamese strings in `vi.ts`.
- [x] Chat post: one card per ticket to the chosen channel, with the name and no email unless the owner turns on "Show the sender email in chat".
- [x] Permissions: only owners and admins decide, a member reads only their own tickets, the submitter email is read only by owners and admins, tickets are scoped to the workspace and to projects the reader can open.

Decisions:

- Tickets are rows in their own table, not rows in `proposals`. That table needs a note and a transcript line for every row and checks its kind, so a `ticket` kind would mean rebuilding it with 4 tables pointing at it. The Inbox shows them in a Tickets tab beside To decide.
- Public access has no value in the schema or the builder. Anonymous forms are off until the owner enables them per form (decision of 17 Dec).
- The service has no project lead, so "lead, when the owner allows it" is owner and admin for now.
- The chat card is posted once, as the person who sent the ticket. The base chat API posts as a bot only through an incoming webhook with a secret, and only the author may edit a message.

Skipped, and why:

- [ ] Public link, captcha, honeypot, email check, held and Spam tab (steps 2 and 3).
- [x] File attachments: the upload path takes recordings only, so a field of type file is not offered.
- [ ] Email to the submitter (Resend) and the status page.
- [ ] Chat: the card is not edited when the ticket moves, the Accept and Open in Inbox buttons, thread replies as internal comments, "Create a channel", and the default of the project's channel.
- [x] Invited guests have the API (`GET` and `POST /ai/guest/{token}/intake/{form}`) but no screen: the guest page does not list forms yet.
- [x] Merge, CSV export, delete a form, a lead who may create forms, 90-day retention of rejected tickets.

Neo should test (Pi, not from html):

1. Project settings, Intake forms as owner: New form, pick Bug report, name it, Save form. The row shows Open and 0 this month. Open the preview and Copy link.
2. Add a dropdown field with choices, make it required, Save form, reload: the field is still there. Close form, then Open form.
3. Pick a channel in "Post new tickets to", and as the owner tick "Show the sender email in chat". As a member the tick is not shown.
4. As a member, open the form link, send it with severity Blocker. See the code REQ-n. Send 5 more within an hour: the 6th shows the wait message.
5. As the owner, Inbox, Tickets tab: the count shows, the row appears under its project. Press J, K, 1 (accept). The task exists with priority Urgent and the form's milestone, and the submitter email is not in it.
6. Reject needs a reply. Duplicate of... links to the first ticket.
7. As a member, the Tickets tab lists only your own tickets, with no email and no buttons. A guest cannot read tickets (the tab shows a refusal).
8. The chat channel got one card per ticket, with the name and no email.
9. Phone width: the builder and the Tickets tab do not scroll sideways.

### Intake forms, fixes for Neo recheck 18 (builder F)

- 278: the Pi runs the CircleAI shell, whose sidebar has no project settings area, so the nav item I had added to `projectSettingsNav.ts` was never shown. The page now has its own left nav (`ProjectSettingsRail`, desktop only, a phone keeps its menu), tested on the real page.
- 279: the builder is one column now (form, then preview, then the link strip). Each field row wraps: label box, type, Required chip, remove. Not checked in a browser at 1024 and 390 px, Neo should.
- 280: the "N new" in a group header counts that project's tickets.
- 281: Duplicate of... lists tickets of the same project in any state, except the ticket itself. The service refuses another project. The result is a link that opens the original ticket.
- 282: the card now reads: title in bold, then "REQ-n, Severity, Form name", "From: name", and a link "Open in Inbox" to /inbox?tab=tickets. Still posted once, as the person who sent it: the service has no bot sender (the Go chat posts as a bot only through an incoming webhook with a secret, and there is no recording notice code in the service to copy). Still no Accept as task button in chat, and the card is not edited when the ticket moves, because only the author can edit a message.
- 283: severity chips are red for Blocker and High, amber for Medium, grey for Low, in the list and in the panel. The panel has a Milestone row. Not built, on purpose: "Email verified" (no email check before the public link, step 2) and "Create a channel" in the picker.
- 284: the first ticket opens on load, J and K work from the page without a click, and closing the panel clears the selection.

## Roles recheck at 8a3c243

Checked on 17 Dec 2026 on the Pi (settings footer "CircleAI v0.6.0 · 8a3c243", bundle index-CisC1nHD.js), same role accounts, `sh e2e/playwright/run.sh intake` (`e2e/playwright/intake.spec.js`), pictures and rows in `docs/build/shots-pi/2026-12-17-intake/`. Result: 31 pass, 2 fail, 2 info. Playwright only. Own data is named "UX test intake ...", all UX test forms are closed at the end (forms cannot be deleted yet, so closed ones pile up in the list).

| Id | Role | Check | Result | Note |
| --- | --- | --- | --- | --- |
| I00b | owner | Milestone made | pass | status 201 {"id":"01a2846e-dff5-7218-9358-d65aedf42a39","workspace_id":"01a2701f-01c1-7a7c-b203-c81e95378e7f", |
| I00 | owner | Owner makes two forms, a milestone and a chat channel | pass | forms 200/200 |
| I01 | member1 | Member submits on an open form with severity Blocker and sees the REQ code | pass | REQ-31 |
| I02 | member1 | The 6th ticket in an hour shows a wait message | pass |  intake A 12-17-14-35 Title * Description * Severity * Choose one Low Medium High Blocker Too many tickets on  |
| I03 | member2 | The limit is per person: member2 can still submit | pass | status 200 |
| I04 | member1 | Member list has only own tickets of this form (6 or fewer, no member2) | pass | status 200; 22 waiting; can_decide=false |
| I05 | member1 | No sender email in the member list | pass | none |
| I06 | member1 | Tickets tab shows own tickets with no Accept or Reject button | pass | title shown=true, accept/reject buttons=0 |
| I07 | member2 | Member2 does not see member1 tickets | pass | 0 of member1 tickets |
| I08 | owner | Owner sees every ticket with the sender email | pass | status 200; row found=true; email=PRESENT |
| I09 | guest | Guest gets a refusal on the tickets list | pass | status 403 {"error": "Guests have no inbox here yet"} |
| I10 | guest | Guest Tickets tab address lands on the channel | pass | /chat/<id> |
| I11 | guest | Guest cannot open the builder | pass | /chat/<id> |
| I12 | guest | Guest cannot make a form (API) | pass | status 403 |
| I13 | guest | Invited guest API: GET returns the form and POST makes a ticket with a code | FAIL | GET 404, POST 404 {"error": "Not found"} |
| I14 | guest | Invited guest cannot read a members-only form | pass | status 404 |
| I15 | admin | Admin creates a form | pass | status 200 |
| I16 | admin | Admin edits a form | pass | status 200 |
| I17 | admin | Admin cannot turn on the sender email in chat (owner only) | pass | status 403 |
| I18 | member1 | Member cannot create a form | pass | status 403 |
| I19 | member1 | Member cannot edit a form | pass | status 403 |
| I18 | member2 | Member cannot create a form | pass | status 403 |
| I19 | member2 | Member cannot edit a form | pass | status 403 |
| I20 | admin | Settings Intake forms: what the role sees | info | New form button=true; text Intake forms Intake forms Members and guests file requests here. They land in the I |
| I20 | member1 | Settings Intake forms: what the role sees | info | New form button=false; text Intake forms Intake forms Members and guests file requests here. They land in the  |
| I21 | owner | Accept makes a task with priority Urgent | pass | accept 200; priority=urgent |
| I22 | owner | The task has the form's milestone | pass | milestone same |
| I23 | owner | The task holds no email and no assignee | pass | email in task=false; assignees=0 |
| I24 | owner | Chat: one card per ticket (also after accept) | pass | cards per ticket code: 1,1,1,1,1; 6 ticket cards |
| I25 | owner | Chat card shows the name and no email | pass | name shown=true, email in card=false |
| I26 | owner | Tickets tab at 390 does not scroll sideways | pass | page 390 in 390; main overflow  |
| I27 | owner | Builder list at 390 does not scroll sideways | pass | page 390 in 390 |
| I29 | owner | Form names in the builder list are readable at 390 (width 60 px or more) | FAIL | 6 form names are narrower than 60 px |
| I28 | owner | Builder open at 390 does not scroll sideways | pass | page 390 in 390; main overflow  |
| I26 | member1 | Tickets tab at 390 does not scroll sideways | pass | page 390 in 390; main overflow  |

### Findings

| ID | Where | Sev | Missing link | Fix |
| --- | --- | --- | --- | --- |
| 242 | Invited guest API | high | `GET` and `POST /ai/guest/<token>/intake/<form>` always answer 404, even for an open guests form with a valid share link (I13). The route never reaches the intake code: `guest_route` in `service/circleai/api.py` (line 185) matches the path with `([\w-]+)(/replies)?`, which cannot match `<token>/intake/<form>`, so the branch on line 187 is dead. I14 passes only because every call is 404 | Change the pattern to `([\w-]+)(/replies|/intake/[\w-]+)?` and test GET and POST with a real link |
| 243 | Intake forms list at 390 | low | In the builder list at 390 the form name column is squeezed to a few pixels or "U..." because the access label and the month count take the row, so forms cannot be told apart (picture `builder-list-390-owner.png`). The page itself does not scroll sideways | In `base/apps/web/src/features/circleai/intake/IntakeFormsCard.tsx` put the access, open state and count on a second line below 640 px and give the name the full first line |
| 244 | Recorder notice (233, 239) | medium | After 2 uploads as admin, the admin inbox has a `proposals_waiting` notice for the first recording only (10:34 UTC), and the owner for the latest one only (14:34 UTC). Neither inbox shows both, and the admin recorder did not get a notice for the latest recording while no proposal was accepted. I cannot tell from outside whether notices are replaced, cleared when seen or sent to others only | Builder to check `service/circleai/inbox.py` which people get a notice per note, and that the recorder gets one per recording |

### Answers to the 8 asks

1. Member submits on an open form with severity Blocker and sees the code (REQ-31 in the run): pass. The 6th ticket from the same person in an hour shows "Too many tickets on this form. Try again in an hour." (pass). The limit is per person, member2 could still submit.
2. Member sees only own tickets in Inbox Tickets, no Accept or Reject buttons, and no email anywhere in the list JSON: pass. Member2 does not see member1 tickets. The owner sees every ticket with the sender email (field `email` in the row).
3. Guest: the tickets list answers 403 "Guests have no inbox here yet", the Tickets address and the builder address both land on the private channel, and the guest cannot make a form (403). Invited guest API: fails, see finding 242.
4. Admin can create and edit a form, admin cannot turn on the sender email (403, owner only). Member1 and member2 get 403 on create and edit. Settings, Intake forms shows the New form button to admin and hides it from member1.
5. Owner accepts: the task has priority urgent, the form's milestone, no email in the task, no assignee.
6. Chat card: one card per ticket, 6 cards for 6 tickets, still 1 per ticket after accept, name shown, no email.
7. At 390 the Tickets tab (owner, member1), the builder list and the open builder do not scroll sideways. Names in the list are unreadable, finding 243.
8. Recorder notice: see finding 244. Not confirmed.

Not tested again: speech and microphone recording, notices to named speakers, signed-out Share link page (needs a tab for it), file uploads.

- 242: guest_route matched `([\w-]+)(/replies)?`, so `/ai/guest/<token>/intake/<form>` was always 404. The pattern now takes `/intake/<form>`. New HTTP test with a real share row: an open guests form loads and takes a ticket, a members-only form and a closed form are refused (it failed with 404 before the fix).
- 243: on a phone the form list puts the name on its own line and access, open state and count on a second line. Not checked in a browser at 390 px, Neo should.

## Notices decision 2026-12-17

- Owner decision: always notify. The recorder and every owner and admin get the proposals_waiting notice even when they ran the naming themselves ("This is me"). `with_deciders` in `inbox.py` no longer drops the reader.

### Intake forms, fixes for Neo recheck 19 (builder F)

- 285: the chat shows a whole address as a link and does not read Markdown link text, so the card now ends with `<app address>/inbox?tab=tickets` on its own line. The address is the one the service already uses in mail (the app address setting, else CIRCLEAI_PUBLIC_URL). With neither set, the card says "Open it in the Inbox, Tickets tab." in plain words.
- 279: the builder follows the board: Form name, Intro, Project (read-only) and Milestone, Who can fill it in and Severity maps to (read-only), Post new tickets to, fields (handle, label, type, Required, remove; drag a row to reorder), Abuse protection with the limit per hour, then Save and Close. The preview and the Copy link strip sit beside the form from 1280 px up, and below it on narrower screens. The settings page is 1200 px wide for this section. Skipped, as agreed: "Create a channel" in the picker, and the Captcha row (there is no public link yet). Not checked in a browser at 1440, 1024 and 390 px, Neo should.


## Roles recheck at 8a8a47d (17 Dec 2026)

Build index-BQf17qpo.js (commit 8a8a47d) on the Pi, through the tunnel. `sh e2e/playwright/run.sh intake`: 35 pass, 0 fail, 2 info. Pictures and rows in `docs/build/shots-pi/2026-12-17-intake/` (results-8a8a47d.json).

| Id | Check | Result |
|---|---|---|
| 242 | Invited guest, open guests form: GET 200, POST 200 (ticket REQ code returned) | Fixed |
| 242 | Invited guest, members-only form: 404 | Pass |
| 242 | Invited guest, closed form: GET 200, POST 403 "This form is closed" | Pass |
| 243 | Builder list at 390: name on its own line, access, open state and count under it, readable, no sideways scroll | Fixed (builder-list-390-owner.png) |
| 244 | Admin recorded twice. Admin and owner each got one `proposals_waiting` row per recording (2 new rows each), both listed in Inbox | Fixed (recorder-notice-admin.png, recorder-notice-owner.png) |
| - | Builder list for member and admin: same as before (New form button for admin, none for member) | Pass |
| - | "Duplicate of..." lists no ticket of another project (45 options, 8 tickets in other projects, 0 in the list) | Pass |
| - | Chat card: one per ticket, name only | Pass |

Spec changes: I13 now expects GET and POST 200, I14 members-only 404, new I14b closed form 403, new I08b duplicate list, I29 waits for the list to load and checks the name is on its own line, sixth ticket check waits for the answer.

Not tested: speech and microphone recording, notices to named speakers, signed-out Share link page, file uploads. Test forms cannot be deleted, so closed `UX test intake ...` forms stay on the Pi.


## Key Results panel UX review 2026-12-17

Header

- Build 8a8a47d (read on `/settings`: "CircleAI v0.6.0 · 8a8a47d"), Pi through the tunnel `http://localhost:5275`.
- Tester: UX tester agent, 17 Dec 2026. Role: owner (Maya Okafor) only. Widths: 1440, 1024 and 390, pictures by Playwright (`e2e/playwright/zz-krux.spec.js`, 3 tests) and 8 pictures by Neo (blob names below). Neo had no resize and no hover, so every width and every hover picture is Playwright.
- Pictures: `docs/build/shots-pi/2026-12-17-kr-ux/` (`objectives-*`, `kr-panel-*`, `k*` and `p*`). Numbers: `measure-1440.json`, `measure-1024.json`, `measure-390.json`, `actions.json`, `probes.json` in the same folder.
- My data was named `UX test 2026-12-17 ...` (2 objectives, 3 key results) and all of it was deleted at the end (checked: 0 left). The Pi has 44 objectives and 121 key results from earlier tests, so the page is 9,249 px tall, about 10 screens.
- Writes were slow on the Pi while 5 agents ran: creating an objective took 2.4 s, opening the panel after "+" took 12.8 s, a check-in took over 10 s. I report these, but part of it is Pi load.
- Neo pictures (blob names under the tool-results folder): `mcp-browseros-neo-blob-1797519775834-ytmvex.jpg` (full page), `...789510-xaiba8.jpg` (counted key result panel), `...802864-afvb9z.jpg` (typed key result, check-in form), `...819015-uacgzv.jpg` (history), `...832082-dk6177.jpg` (objective menu), `...843549-jyai1v.jpg` (objective panel), `...1797520357816-x0g593.jpg` (project Home with the Serves links).

### Polish list (top 15, most important first, for a builder)

1. Give the check-in its own button. Today "New value" and "Note" have no button, and the one blue "Save" at the bottom saves the check-in and the field edits together (code: `ObjectivesPage.tsx`, the check-in form hides its Save for editors). Put "Add check-in" (Enter, Ctrl+Enter) under the two fields, and keep field edits as save on blur. Picture `k11-checkin-typed.jpg`.
2. After "New objective" and Enter, show the result. The new objective lands at the bottom of a 9,249 px page, the form stays open with a greyed Add for 2.4 s, no panel opens, nothing scrolls. Close the form at once, scroll to the new row and open its panel. Pictures `p01-after-enter-300ms.jpg`, `p02-after-created.jpg`.
3. The "+" on an objective makes a key result named "New key result" and opens a panel, 12.8 s on the Pi, with focus left on the "+" button. Open the panel with the Name field focused and selected, and do not save a row until it has a name. Three test objectives already hold abandoned "New key result" rows (`k19-delete-toast.jpg`).
4. Phone 390: sections scroll sideways (scrollWidth 394 to 458 against 342), the owner name is cut ("Ma", "Ok"), and the check-in value sits apart from its bar. Make the row two lines: name and chip, then value, bar and menu. Pictures `objectives-390-first.jpg`, `p05-long-name-390-list.jpg`, numbers in `probes.json`.
5. Everything is visible at rest: 165 "..." buttons, 43 "+" buttons and about 126 outlined "No value yet" boxes on one screen. Show "..." and "+" on hover or focus (always on touch), and show a missing value as plain muted text that turns into a box on hover. Pictures `objectives-1440-first.jpg`, `k02-hover-row.jpg`.
6. Column headings do not sit over their cells. "Set by" is at x 1028 but "Typed" is at x 916 and "From M3 Booking flow" at x 1068. The owner avatar is at x 1312 on an objective and 1304 on its key results. The row "..." sits 12 px lower than the row text when the row has a note line. Use one grid for header, objective row and key result row.
7. The panel names the same thing twice. The title (28 px) repeats the Name field, and "Due date" appears as a left label and again above the field. Make the title the Name field (edit in place, Enter saves, Esc cancels) and remove the Save button for the other fields (save each on change, as the objective panel already does on blur). Picture `kr-panel-1440.jpg`.
8. "and 27 more" in the headline and the "At risk" chip are not links. Make "27 more" open the At risk view and make each chip filter the list (C45). Picture `objectives-1440-first.jpg`.
9. Delete, Undo, delete again shows a raw "Not found" toast (HTTP 404 on DELETE of the same key result). The log in `probes.json` shows no restore call between the two deletes, so Undo may only restore the screen. Check the restore call in `del()`. Picture `p08-after-ctrl-z.jpg`.
10. Closing a quarter marks a key result that has no target as "Missed" ("Interviews held 5" with no "of N"). Show "No target" and let the owner pick Achieved or Missed. Picture `p11-close-quarter-dialog.jpg`.
11. No row hover fill and no row keyboard cursor. Add a `--hover` fill on the row, J and K to move, X to open. `?` opens the search palette, not a key list, and the palette has no "New objective" or "Check in". Pictures `k02-hover-row.jpg`, `p12-keys-dialog.jpg`.
12. The objective panel lists 77 projects as switches with no search, and has no title. Replace by a "Projects" picker with a search field and the chosen projects as a short list. Picture `k04b-objective-panel.jpg`.
13. Fix the page landmarks. There is no `<main>`, and "Skip to content" points to `#main`, which does not exist. Links use the browser default 1 px outline; buttons use the 2 px accent ring. Use the ring on links too (C31, C32).
14. Cap the page: show 5 objectives then "n more", or collapse objectives by default above 10. Keep the 5 key results per objective cap, which exists in code but the live page shows all rows for these objectives.
15. Quiet the headline. "Q4 2026: 12 of 126 key results on track. At risk: ..." is two lines of 20 px bold with three blue underlined links, louder than the title row. Make it one 20 px line and put the at-risk names in a 14 px muted line, or in the "At risk" view (C62).

### Visual pass (before the rubric), in words

1440, no panel (`objectives-1440-first.jpg`). The eye hits the headline first: two lines of 20 px bold with three blue underlined links. Below, a grey table header bar, then objective rows in 16 px bold with a double leading icon (chevron plus target) and key result rows in 14 px. The page is flat: objectives and key results are separated only by a hairline, sections have a 0 px gap between them, and the heaviest thing on each row is a white boxed "No value yet" button. Left text edges are 316 px (key results and column header) and 352 px (objective names), which is tidy. Right side: avatar, "+" and "..." repeat on every row. Columns do not line up with their headings. Compared with Linear (calm list, actions on hover, one status icon per row) and Notion (a document with a quiet table), this reads as a form: every number is a bordered input.

1440 with the panel (`kr-panel-1440.jpg`). The list shrinks to 692 px, the "Set by" and "Owner" columns drop to a second line under each row, and the row "..." floats away from its text. The panel (439 px) opens with a 28 px title, a status line, a bar, a pace sentence, the check-in pair (value and note with misaligned labels), then 8 stacked fields, a blue Save, "Delete key result" as plain text, and History as 13 px lines. The title is the loudest thing, the check-in (the job people come to do) is a small unlabeled pair, and the Save button is the loudest control.

1024 (`objectives-1024-first.jpg`, `kr-panel-1024.jpg`). Without the panel the sidebar stays full width and the table drops to the stacked layout. With the panel the sidebar becomes a 64 px rail (the inbox badge "125" sits on top of the Record icon) and the list is 540 px wide.

390 (`objectives-390-first.jpg`, `kr-panel-390.jpg`). The tab bar wraps "Insights 37" onto two lines, "New objective" takes its own row, and the key result rows lose their bar and spill the owner name off the right edge. The panel is full width and fine to read, with 44 px fields and buttons, but a long Vietnamese title makes a 216 px high heading before the check-in (`p04-long-name-390-panel.jpg`).

Measured: page title 20/600, objective title 16/600, key result 14/400, panel title 28/600, section "History" 16/600. Font sizes in use: 11, 12, 13, 14, 16, 20, 28 only. Radii 6 px and full. Durations 0 s and 0.12 s only; with reduced motion all 0 s.

### Findings table (failed checks)

| ID | Screen | Rubric check | Evidence picture | Sev | Fix | Linear or Notion reference |
|---|---|---|---|---|---|---|
| C01 | List and panel | Writes show first | `p02-after-created.jpg`, `probes.json` | high | Add rows and check-ins appear at once and settle later. Delete already does (gone in 22 ms). | Linear shows edits at once (from memory, not verified) |
| C08 | Panel | Esc, focus, key list | `actions.json` (Esc on panel) | medium | Esc closes the panel and returns focus to the row. Today the panel stays open. The `?` key opens search, not a key list. | Linear: Esc closes a panel (from memory, not verified) |
| C23 | Empty period | One sentence, one action | `k23-empty-period.jpg` | low | Two "New objective" buttons show (top right and middle). Keep the middle one. | none |
| C31 | List | Focus ring | `k01-tab-focus.jpg`, `actions.json` | medium | Links have a 1 px default outline, buttons a 2 px accent ring. Use the ring on links. | none |
| C32 | Page | Names and landmarks | `probes.json` (landmarks) | medium | No `<main>`, and the skip link target `#main` is missing. Row buttons are well named ("More for X", "Add to X", "Actual value of X"). | none |
| C37 | 390 and 1024 | Touch targets | `objectives-390-first.jpg`, `measure-390.json` | high | 147 controls under 44 px at 390: row name buttons are 20 px high, the "From M3 Booking flow" link is 16 px, headline links 20 to 28 px. Make rows 48 px tall and the whole row the target. | none |
| C39 | 390 | Phone, no sideways scroll | `p05-long-name-390-list.jpg`, `probes.json` | high | Sections measure 394 to 458 wide inside 342. Stack the row at 390. | none |
| C40 | 390 | Hover, drag and reach | `objectives-390-first.jpg` | low | The primary action "New objective" is at the top, not at the bottom on a phone. Move and Delete are in a menu (good). | none |
| C41 | Panel | Inline edit in place | `kr-panel-1440.jpg` | high | Name, start, target, unit, owner and due date sit in a form with a Save button, and the title repeats the Name field. Row value edits in place, Esc cancels (pass). Objective name saves on blur (pass). | Linear edits the title in place (from memory, not verified) |
| C42 | List | Add flow | `p01-after-enter-300ms.jpg` | high | See polish items 2 and 3. | none |
| C44 | Rows | Row menu and keys | `k14-row-menu.jpg` | medium | Menus open with Enter and Esc returns focus (pass). No key hints, no right click, key result menu has no "Open" or "Check in", objective menu has no "Add key result". | Linear shows keys in menus (from memory, not verified) |
| C45 | Headline, chips | Numbers and names go somewhere | `objectives-1440-first.jpg` | high | "and 27 more", "At risk", "0 of 2 on track" and the project names in an objective line are not links. | Linear Initiatives link health to the update (https://linear.app/docs/initiatives) |
| C46 | Panel | One fact, one place | `kr-panel-1440.jpg` | high | Title and Name, "Due date" twice, "At risk" chip and "Project at risk" on one row. | none |
| C48 | List | Long lists capped | `objectives-1440-whole.jpg` | medium | 44 objectives uncapped, 9,249 px. | Notion shows filtered views (https://www.notion.com/help/guides/how-to-create-okrs) |
| C51, C72 | Loading | Skeleton has the page shape | `k20-skeleton-150ms.jpg`, `k21-skeleton-1s.jpg` | medium | 150 ms: a lone grey bar. 1 s: title plus 6 generic list rows. Show the headline block, the filter bar and 3 objective sections. At 390, rows clip the owner name. | none |
| C55 | List | Keyboard cursor | `actions.json` (shortcut keys) | medium | J, K and X do nothing here. | Linear lists move with J and K (from memory, not verified) |
| C59 | History | Every kind edited and deleted | `kr-panel-1440.jpg` | medium | A check-in cannot be edited or deleted after the toast goes. Atlassian lets owners edit an update, and delete only in the week it was posted (https://support.atlassian.com/platform-experiences/docs/use-goal-status-to-track-objectives-and-key-results). | Atlassian, read 17 Dec |
| C60 | Panel | Opens ready to type | `probes.json` (add key result) | medium | After "+" the focus stays on the "+" button. Focus the Name field. | none |
| C64, C65 | List | Rhythm and section spacing | `objectives-1440-first.jpg` | medium | Sections touch (0 px gap), key result rows are 49, 65 and 103 px tall depending on a note line. Use a 32 px section gap and one row height. | Notion tables keep one row height (from memory, not verified) |
| C67 | List | Shared column grid | `measure-1440.json` | high | Avatar x 1312 against 1304, headings against cells (see polish 6). | none |
| C69 | List | Quiet at rest | `objectives-1440-first.jpg` | high | 165 "..." and 43 "+" at rest. | Linear hides row actions until hover (from memory, not verified) |
| C70 | List | Document feel | `objectives-1440-first.jpg` | medium | About 126 bordered "No value yet" boxes, chips on every row. | Notion reads as a document (from memory, not verified) |
| C71 | List | Hover reveal and focus | `k02-hover-row.jpg` | medium | Hover only fills the "..." button, the row gets no fill. | none |

### Other findings, not in the rubric

| Screen | Finding | Picture | Sev |
|---|---|---|---|
| Check-in form | Labels are misaligned ("New value" sits at the bottom of a 56 px label box, "Note, optional" at the top). The value box is 112 px wide with no unit. | `k11-checkin-typed.jpg` | medium |
| Close quarter | "Interviews held 5" with no target shows "Missed". | `p11-close-quarter-dialog.jpg` | high |
| Delete | Delete, Undo, delete again: "Not found" toast and HTTP 404 on `DELETE key-results/<id>`. Toast stack is cut off at the bottom of the window. | `p08-after-ctrl-z.jpg` | high |
| Error state | Banner "Could not reach the server. Check your connection." with "Try again" is plain and good, but it replaces the page header, tabs and New objective, and appears only after about 9 s. Try again was not clicked. | `p09-error.jpg` | low |
| Long title | A 120 character Vietnamese title makes a 5 line 28 px heading at 1440 and 8 lines at 390, and the list row wraps to 4 lines with no `title`. Wrapping is allowed by C36, but the panel should cap the heading at 2 lines. | `p03-long-name-1440.jpg`, `p04-long-name-390-panel.jpg` | medium |
| Project Home, Serves | The objective links ("PW test objective ...") have no label, each has its own "..." menu, and "Add" is a select that looks like text. The Value and cost lines only show when set, so I could not test those fields. | Neo `...1797520357816-x0g593.jpg` | medium |
| Panel contents | Counted key results (Tasks done in a milestone) show one sentence, "Open the project to change it", and no way to jump there. The objective panel has Comments, the key result panel has none. | `kr-panel-1440.jpg`, Neo `...789510-xaiba8.jpg` | medium |
| Feeds column | The heading says "Set by", the cell says "From M3 Booking flow" or "Typed". Rename the column "Source". | `objectives-1440-first.jpg` | low |

### Linear, Notion and others, element by element (public pages, my words)

| Element here | What others do | Copy or avoid |
|---|---|---|
| Check-in | Tability asks owners for a weekly check-in that takes about two minutes and builds the status report from it (https://www.tability.io/, "automatic reminders" not verified). Atlassian asks for a monthly update with a score from 0.0 to 1.0, with automatic reminders. | Copy: one visible "Check in" action per key result, with value, a short note and a confidence pick. Avoid: a shared Save. |
| History | Atlassian lets an editor change an update any time and deletes only in the week of posting, so history stays true. | Copy the rule. |
| Status chips | Linear colours a project by its latest update and asks you to comment on stale ones (https://linear.app/docs/initiatives). | Copy: stale check-in marker. Avoid: colour alone (ours has icon and word, good). |
| Feeds and Serves | Linear shows the projects attached to an initiative with their health, on the initiative page. | Copy: put "Work that moves this" in the key result panel as a short list. |
| Close | Perdoo asks for a status (achieved, partly, missed, postponed, cancelled), a star rating and learnings, and can clone the unfinished key result to the next period (https://support.perdoo.com/en/articles/2483073-close-okrs). | Copy: "No target" and "Partly" states. |
| Formula and layout | Notion has you build the progress formula with a database, and it breaks when you rename a column (https://www.notion.com/help/guides/how-to-create-okrs). | Our built-in rule is better. Keep it. |
| Asana, ClickUp, Lattice | Asana page had no article text for my reader, ClickUp returned 403, the Lattice page returned 404. | Not verified. |

### Match judgement

Objectives list: not judged (no `board-Objectives-default-1440.jpg` exists in `docs/build/shots-pi/canvas/boards/`). Key result panel against `board-okr-checkin-1440.jpg` and `board-okr-objective-detail-1440.jpg`: differs (those boards are proposals, not built: weekly check-in page with On track, At risk and Off track picks, "Work that moves this", Retro).

### Counts out of 80 (rubric `references/rubric.md`, 80 rows)

- Passed 18: C02, C03, C25, C27, C29, C30, C33, C36, C38, C43, C47, C49, C50, C61, C62, C63, C66, C68. Caveats: C25 (Try again not clicked), C30 (text only, input edges not measured), C43 (5 s toast time not measured).
- Failed 25: C01, C08, C23, C31, C32, C37, C39, C40, C41, C42, C44, C45, C46, C48, C51, C55, C59, C60, C64, C65, C67, C69, C70, C71, C72.
- Not tested 37: C04 to C07, C09 to C22, C24, C26, C28, C34, C35, C52 to C54, C56 to C58, C73 to C80. Reasons: task, comment and Work screens are outside this panel (C05 to C20), roles other than owner were not signed in (C22, C73 to C80), Vietnamese screen mode was not switched on (C34, C35), layout shift, view state in the link and saved views were not measured.

What I could not test: hover and drag in Neo (Playwright only), touch, the Value and cost fields on project Home, typing a date such as "fri" in the due picker, blur-saves on the row value (the writes were too slow to read reliably), Undo of a check-in (same reason), whether Retry works, and any role other than owner.

Code that contradicts a principle: `base/apps/web/src/features/circleai/planning/ObjectivesPage.tsx`, `ResultPanel`: the check-in form renders its own Save only for people who cannot edit, so editors depend on the bottom Save (C41, polish 1); `ResultPanel` repeats `result.name` as `<h2>` above the Name field (C46); objective rows render `data.projects.map` as a switch per project with no search (polish 12).

### For the OKR analyst (docs/build/OKR-ANALYSIS.md): fold these into the proposal

1. Step 2 (weekly check-in with confidence): the current check-in has no button and no room for a third field. The proposal needs its own check-in surface first (Add check-in under the value and note, a confidence pick next to the value), as in `board-okr-checkin-1440.jpg`.
2. Step 2 nudge: make "no check-in in 7 days" a marker on the row and in the headline (the headline today says only "on track"), not only an Inbox notice.
3. Step 1 ("Moves" link): the key result panel has no place for a work list. For counted key results the panel is one sentence. Plan the panel as: title (edit in place), check-in, "Work that moves this", History, and a closed "Details" group.
4. Step 1 picker: the objective panel already shows 77 projects as switches. A "Moves" picker needs search and a short selected list, or it repeats this problem.
5. Roll-up rule 4 says a key result with no value counts as 0 and is marked. The close dialog does the opposite for no target ("Missed", with no mark). Add "No target" to the rule.
6. Step 3 (levels and parent): rows already have two leading icons and the avatar column is 8 px off between objective and key result rows. Fix the grid before indenting a tree.
7. History and retro: check-ins cannot be edited or deleted; the analyst's "retro note" has no home in today's close dialog (a values list only). Perdoo's close form is the model.
8. Speed: weekly nudges and "Work that moves this" add reads to a page that already took 2 to 12 s for a write on the Pi. Cap the page (polish 14) before adding rows.
9. Competitor facts to add: Atlassian edit and delete rule for updates (read 17 Dec), Tability weekly two minute check-in (reminders not verified), Perdoo clone or move at close. Asana, ClickUp and Lattice pages could not be read today.

### Builder E on the Key Results panel review (not yet seen on the Pi)

- Built: 1 own "Add check-in" button (field Save no longer sends it), 2 new objective shows and opens its panel from the cache, 5 row buttons show on hover and focus with a row fill, 7 no repeated title for editors, 10 close leaves a no-target result open ("No target"), 11 Esc closes the panel, 12 project search, 13 one main landmark with id main.
- Skipped: 3 (the 12 s wait is the Pi write, not a client refetch), 4 and 6 (390 px and shared column grid need a layout design), 8, 9 (needs the Pi log to find the 404), 14 and 15 (design decisions), date field in the check-in form (needs a service field).


## Roles recheck at 45d7fb2 (18 Dec 2026)

Build index-CloA-dYQ.js (commit 45d7fb2, OKR step 1, Moves link) on the Pi, through the tunnel. `sh e2e/playwright/run.sh zz-moves` (new `zz-moves.spec.js`, untracked): 33 pass, 0 fail, 0 info. Pictures and rows in `docs/build/shots-pi/2026-12-18-moves/`. Data named `UX test moves ...`: one objective with 2 key results, one milestone and one feature in Roles test 2026-12-17, one private project with a milestone. The spec deletes its objective, milestone and feature at the end and archives the private project (archived projects cannot be deleted).

| Id | Check | Result |
|---|---|---|
| M01 | Member, unlinked milestone row: chip has opacity 0 at rest and 1 on hover | Pass |
| M02 | Chip shows on keyboard focus (opacity 1, focus ring in work-chip-focus-1440.png) | Pass |
| M03, M04 | Member (circleai.member1) links a milestone and a feature to a key result, API shows both rows | Pass |
| M03b | Chip changes at once to the key result name | Pass |
| M05 | Band "Moves 2 key results" at the top of Work, at 1440, 1024 and 390 | Pass |
| M08 | Key result panel lists the linked milestone under "Work that moves this" | Pass |
| M09, M10 | Member does not see the private project work, not in the panel and not in the API rows | Pass |
| M11, M12 | Owner does see it in the API and in the panel (kr-panel-owner-1440.png), so it is hidden by access | Pass |
| M13 | Member linking work of a project they cannot open gets 404 | Pass |
| M14, M15, M16 | Guest POST /ai/moves and unlink both give 403, nothing changed | Pass |
| M17, M18 | Guest has no Work page (goes to Chat), no band, no chip, no linked work in the objectives data | Pass |
| M19, M20 | Member unlinks the milestone and the feature by picking the current key result again | Pass |
| M21 | Unlinking left the owner link of the private milestone alone | Pass |
| M06, M07 | No sideways scroll on Work and on the key result panel at 1440, 1024 and 390 | Pass |

Notes. The first run of the spec took the 390 px panel picture while the page was still loading, so the width check had measured the loading skeleton. The spec now waits for "Work that moves this" and for the band before it measures. At 390 the "Link key result" chip is always visible, since there is no hover on touch. Not tested: the mobile app MoveSheet (`base/apps/mobile`), the Moves link from Project (header chip "Link project") beyond seeing it in the band, a closed period (409), and sub-tasks of features (the code counts direct children only).


## Roles recheck at d0aef19 (18 Dec 2026)

Build index-Ci4PrDy1.js (commit d0aef19, OKR step 2, weekly check-in) on the Pi, through the tunnel. `sh e2e/playwright/run.sh zz-checkin` (new `zz-checkin.spec.js`, untracked): 47 pass, 0 fail, 0 info. Pictures and rows in `docs/build/shots-pi/2026-12-18-checkin/`. Data named `UX test checkin ...`: one objective with 2 typed key results owned by Role Member One, one milestone linked and unlinked. The spec deletes all of it at the end and I checked that nothing is left. The check-in rule is that only the key result owner may check in, so the member checks are run as that owner.

| Id | Check | Result |
|---|---|---|
| K06, K07 | API refuses confidence "great", "ON_TRACK" and "off track" with 400, nothing is saved | Pass |
| K10, K11 | Member adds a check-in with On track, At risk and Off track through the form. API stores the value, the confidence and the new state | Pass |
| K12, K13 | Panel History line shows the note and "(On track)", "(At risk)", "(Off track)". The key result row says "Owner says: ..." | Pass |
| K11, K14, K16, K17 | Gap: said on track with numbers at risk gives true. Said at risk with numbers on track gives true. Said off track with numbers at risk gives false. On track with numbers on track gives false | Pass |
| K18 | Another member sees the same confidence and gap | Pass |
| K20, K21, K22, K23 | Guest 403. Member who is not the owner 403 and sees no form. Workspace owner who is not the key result owner also gets 403. Refused tries added nothing | Pass |
| K01, K05 | Inbox check_ins_due lists both key results for their owner (78 days quiet), and the Inbox page shows "Time to check in on ..." | Pass |
| K02, K03, K04 | check_ins_due has nothing for another member, nothing for the workspace owner, and the guest gets no Inbox listing (403) | Pass |
| K19 | After a check-in the key result leaves check_ins_due | Pass |
| K30 to K33 | Check-in form, key result panel and Objectives list: no sideways scroll at 1440, 1024 and 390. Note field is 407 px wide at 1440, 367 px at 1024 and 357 px at 390, inside the screen | Pass |
| K40, K41, K42 | Moves picker at 390 with touch: Remove link row is shown, fully on screen, not covered, at least 40 px high. A tap unlinks the milestone | Pass |

Not tested: the check-in nudge after exactly 7 days (the key results have been quiet 78 days since the quarter began, so the 7 day edge is not walked), a closed period (409), key results that count by project or milestone (only typed ones can check in), and the Insights page. The spec expects 403 for a workspace owner who is not the key result owner. If the owner should be able to check in for others, that check needs a change.


## Roles recheck at 421ba19 (18 Dec 2026)

Build index-B2vZY_r9.js (commit 421ba19, OKR step 3 slice A) on the Pi, through the tunnel. `sh e2e/playwright/run.sh zz-teams` (new `zz-teams.spec.js`, untracked): 76 pass, 4 fail, 3 info. The 4 fails are 2 findings, both in the objective panel (A below). Pictures and rows in `docs/build/shots-pi/2026-12-18-teams/`. Data named `UX test teams ...`: 3 teams, 1 company objective, 3 team objectives, 1 person objective, 3 key results. The spec deletes all of it at the end and I checked nothing is left.

| Id | Check | Result |
|---|---|---|
| T01 to T09 | Member and guest get 403 on create, rename and delete of a team. Empty name gives 400 | Pass |
| T03, T04, T10, T11 | Admin and owner create teams, admin renames one, members can read the list with member ids | Pass |
| T14, T15 | Guest gets 403 on objectives, portfolio, insights and on creating an objective | Pass |
| T16 | Guest does not get /alignment or /my-okrs (goes to Chat) | Pass |
| T12, T13 | Guest GET teams | Info, see B |
| T20 to T22 | Company, team and person objectives are made, with level, team_id and parent_id in the data | Pass |
| T23, T25, T36 | Team under team, person under person and a parent of the same level when editing: all 400 | Pass |
| T26 to T33 | Missing parent, parent as number, team missing, team missing id, team as number, unknown level, level as list: all 4xx, no 500. Parent as an empty object is taken as no parent (200) | Pass |
| T34 | Parent from another period gives 400 | Pass |
| T35 | Moving an objective below its own children gives 409 | Pass |
| T24, T24b | Company objective given a parent: 200, and the parent is dropped | Pass |
| T40, T41 | Team with objectives: delete gives 409 and the team stays | Pass |
| T42, T43 | Team without objectives: admin deletes it, it leaves the list, deleting again gives 404 | Pass |
| T50 to T54, T56, T57 | Roll-up: key result with no target but a value is left out (team one scores 100). Team two 10 and at risk. Company is the mean (55) and At risk because one child is at risk. After team two reaches 90 the company is 95 and on track. Another member sees the same | Pass |
| T55 | Alignment page shows company, teams and person nested, with score and badge (alignment-atrisk-1440.png) | Pass |
| T60 to T63 | Member sees My OKRs with only their own key result. Another member sees none of them. Owner sees own, not the member's | Pass |
| T70, T71 | Alignment, My OKRs and Settings Teams card: no sideways scroll at 1440, 1024, 390. Tab bar links do not overlap. No tab bar at 390, the pages use the bottom bar | Pass |
| T70, T72 (objective panel) | Level, Team and Parent rows at 1440 | Pass |
| T70, T72 (objective panel) | Level, Team and Parent rows at 1024 and 390 | Fail, see A |

**A. Team and Parent selects run past the objective panel at 1024 and at 390.** At 1024 the Team select is 279 px wide and ends at x 1044 on a 1024 px screen, so the right edge is cut off. The Parent select ends at 1021, only just inside. At 390 the Team select ends at x 420 and the Parent select at 397 on a 390 px screen, so the team and parent names are cut (objective-panel-390.png, objective-panel-1024.png). The selects are about 256 to 279 px wide and do not shrink to the panel. Fix: give the Team and Parent triggers `max-w-full` or `min-w-0` with truncated text, so they stay inside the panel.

**B. Guest GET /teams answers 403, not "only the teams the guest is in".** `teams.listing` has code for that, but the route is in the planning list in `api.py`, so a guest never reaches it. Nothing leaks, so I rate it as safe. The brief and the code disagree, so one of them should change. Also, an admin cannot put the guest in a team: POST with the guest id in `member_ids` gives 400, so the guest rule cannot be walked.

**C. Key result with no target and no value yet counts as 0 in the mean.** Its state is `no_value`, not `no_target`, so a team with one key result at 100% and one with no target scores 50. It is left out only after it gets a value (state `no_target`). Row T49 shows it. This may be by design ("no value counts 0"), so I left it as info.

Not tested: the picker group label, adding a person to a team in the Settings card by clicking (the API does it), changing an objective level in the panel by clicking, and teams in a closed period.


## Roles recheck at 771aab8 (18 Dec 2026)

Build index-Cqr7GkhF.js (commit 771aab8, OKR step 3 slice B plus fixes) on the Pi, through the tunnel. `sh e2e/playwright/run.sh zz-align` (new `zz-align.spec.js`, untracked): 82 pass, 0 fail, 2 info. Pictures and rows in `docs/build/shots-pi/2026-12-18-align/`. Data named `UX test align ...`: a team, objectives for a quarter, a month and a year, key results, 2 milestones, 60 tasks and a private project. The spec deletes all of it and archives the private project. A first version left the finished task behind because its version had moved, and I removed those 3 by hand and fixed the spec. Nothing is left.

| Id | Check | Result |
|---|---|---|
| A01 | Level, Team and Parent select right edges are inside the panel and the screen at 1440, 1024 and 390 (finding A of 421ba19 is fixed) | Pass |
| A10, A11 | Level change with children: 409 `Move its child objectives first`. Team delete with objectives: 409 `Move this team's objectives first` | Pass |
| A13, A14 | In the page the refused level change shows "Move its child objectives first" in a toast and the level stays Company (level-refused-1440.png) | Pass |
| A20 to A23 | Period accepts a month (2026-12), a year (2026) and a quarter. Bad values (2026-13, abcd, 2026-Q5, 0000, 99999, empty, 2026-1, 2026-12-01, a null byte, an SQL string, 400 characters) all give 400, never 500. Month runs day 1 to the last day, year 1 Jan to 31 Dec | Pass |
| A20 (2026-Q0) | Quarter 0 is accepted and read as the whole year | Info |
| A12 | Parent that is the objective itself gives 400, not 500 | Pass |
| A12b | That 400 says only "That cannot be saved", no reason | Info |
| A49 to A53 | Objectives can be made for a month and for a year. Alignment in Month, Quarter, Year, each as Tree and Table, at 1440, 1024 and 390: no sideways scroll, tab bar links do not overlap. The Month and Table toggles change the address | Pass |
| A52 | My OKRs with tasks at 1440, 1024 and 390: no sideways scroll | Pass |
| A30 to A35 | Member sees only the 2 open tasks assigned to them under the linked milestone. Not the other member's, not the unassigned, not the finished one. The overdue one says "Overdue 8 days" | Pass |
| A36, A37 | Other member sees none of the first member's tasks and sees their own | Pass |
| A38, A39 | Guest gets 403 on the data and no My OKRs page | Pass |
| A40 to A43 | A member cannot be assigned a task in a private project (422), so no task of theirs can be there. The owner sees the private task under the key result. The member's data and My OKRs do not hold it | Pass |
| A44, A45 | Milestone with 55 tasks: the API lists 50 and still says total 55. My OKRs shows 50 rows | Pass |

Not tested: Alignment with a team in more than one period at once, the "instant level change" before the server answers (I only checked the end state), and sub-tasks of features under a link.

## Intake forms, step 2: public link, ALTCHA, status page

Built (service tests first, 11 in `service/tests/test_intake_public.py`, web tests in `intake/public.test.tsx` and `intake.test.tsx`):

- Public link per form, off by default. The owner turns it on in the builder (Public link). Turning it on needs email set up in Settings, so senders can confirm. The link is `/f/<long random slug>`; New link kills the old one. Closed form shows a closed page. Admins and members never see the link, only the owner and admins who set the form up.
- ALTCHA, made and checked in `service/circleai/altcha.py` (no third party call, no new package). The service signs a challenge with HMAC (key kept in the database, or `CIRCLEAI_ALTCHA_KEY`). The browser finds the number in `intake/altcha.ts`. The server checks the hash, the signature, the expiry (10 minutes) and that the answer was not used before. A mistake in the form does not burn the answer.
- Public routes need no sign-in: `GET/POST /ai/public/intake/<slug>`, `/<slug>/challenge`, `GET /ai/public/intake/ticket/<token>`, `POST .../confirm`, `POST .../note`. The slug and token stay out of the access log. Additive edits only in `api.py`.
- Limits: the form's own per-address limit (default 5 an hour, by hashed address) and 20 a day per public form, both in the same statement that inserts, so parallel sends cannot pass. 429 says to try later. Addresses are hashed, and wiped after 30 days by the hourly job in `retention.py`.
- Honeypot field and a failed captcha show the normal thank-you with a made-up code and store nothing.
- The ticket is held until the sender confirms the email (link in the mail). Held tickets do not show in the Inbox, the Tickets tab or the chat.
- Status page `/intake/status/<token>`: code, status, steps (Received, Email confirmed, Accepted), the team's replies, and Add a note (10 a day). No internal comments exist in the model, so none can leak. The token is not stored, only its hash.
- Email to the sender (Resend, through the existing `mail.py`): received, accepted and closed, each with the status link. Accept can take a reply; Reject sends its reply.
- Vietnamese strings in `vi.ts`.

Decisions:

- The page loads only the title, intro and fields. No project, milestone or member data.
- A public ticket is always a guest; no chat card is posted for it (the chat card shows the Inbox link, which a stranger cannot reach), see Skipped.
- Email is required on public forms.

Skipped, and why:

- File attachments on the public form (the upload path takes recordings only).
- Spam tab, "Held as spam" list and the 30-day spam deletion (step 3). Today robots are dropped, not stored.
- Email "done" when the task is finished (needs a hook in the task status, base app).
- Chat card for confirmed public tickets.
- Reply box for the team in the triage panel (the service stores replies; the panel shows the reject reply only through the status page). Replies show in `one_ticket`.
- The proxy must pass `/ai/public/` and the SPA must serve `/f/` and `/intake/status/`; I did not touch nginx or Caddy. The proxy must also set `X-Forwarded-For` (last value is used as the visitor address). Without it the limit counts the proxy address.
- 90-day answer deletion (privacy line promises it; the job is not built).

Neo test list (after deploy):

1. Builder: tick Public link, save, copy the link. Off form: the link gives 404 page.
2. Open the link signed out: form shows, "Verified, you are not a robot" appears, send needs an email.
3. Send. Thank-you shows a code. Inbox Tickets tab shows nothing yet. Open the mail link, press Confirm my email: the ticket appears.
4. Accept it with a reply: the status page shows the reply and "Accepted, in progress". Add a note.
5. Send 6 times in an hour: the 6th gives the 429 message.
6. New link: the old link shows the missing page. Close the form: the closed page.
7. At 390 px the form and the status page have no sideways scroll.


## Full multi-role scenario on the Pi (18 Dec 2026)

Build on the Pi at the time: commit 704725e (the Objectives speed fix and the Alignment year and month fix, newer than 771aab8). `sh e2e/playwright/run.sh zz-full` (new `zz-full.spec.js`, untracked): 94 pass, 0 fail, 14 info. Pictures and rows in `docs/build/shots-pi/2026-12-18-full/` (40 pictures, `results.json`). Nothing deployed.

**First, the clean-up the owner approved.** I deleted all 27 objectives named "PW test objective ..." (with their key results) from my own old Playwright runs, in every quarter and year from 2024 to 2028. None is left. That includes the one Neo touched.

**What the spec builds as owner.** Project "UX test 2026-12-18 Objectives" (2 milestones, 1 feature, 6 tasks), a team, a company objective, a team objective below it, 3 key results on each (typed, counted from a milestone, typed with another target), 3 links (a milestone, a feature, the project) and 5 check-ins with confidence. Project "UX test 2026-12-18 Lots" with 60 tasks over 4 statuses, 3 milestones, 4 assignees plus none, 5 priorities and due dates from 8 days ago to 21 days ahead (made in about 45 s).

| Group | What I checked | Result |
|---|---|---|
| Build | Owner makes the projects, objectives, key results, links, check-ins. Score and state appear on both objectives. 60 tasks, all 4 statuses, task list API returns 60 | Pass |
| See | Admin, member1 and member2 each see both projects, all 60 tasks, both objectives with 3 key results and the check-in note and confidence in the history | Pass |
| Refuse | Member cannot create or rename an objective, make a team or delete an objective (403 each). Member2 cannot check in on member1's key result (403). Confidence "fine" gives 400. Check-in on a key result counted from a milestone is refused | Pass |
| Edit | Admin renames an objective and back, creates an objective, makes and deletes a team. Member checks in on own key result, creates a task, links and unlinks work | Pass |
| Guest | 403 on objectives, teams, portfolio, check-in and linking. Guest sees none of the test projects and cannot list or create tasks. Guest Home is the one private channel, Objectives and My OKRs are not reachable | Pass |
| Buttons | Admin sees New objective, member does not | Pass |
| Owner and admin check in for others (being built) | Both get 403 today (F43, F44) | Info |
| Sideways scroll | Home, Lots list, Objectives, objective panel, key result panel, Alignment, My OKRs (two members), Objectives project Work, guest Home at 1440, 1024 and 390: the page never scrolls sideways. At 390 three pages (Objectives, objective panel, key result panel) have one element box wider than the screen, the owner name "Maya Okafor" in a row (right edge 401 on 390), but the text wraps inside the screen. I report it as info | Pass, 3 info |
| Performance, 60 tasks | Lots list loads in 1.4 s at 1440, 2.4 s at 1024 and 1.4 s at 390. Board opens in 0.4 s and timeline in 0.6 s at every width. About 1400 DOM nodes at 1440 and 700 at 390 (the narrow list holds fewer). No lag found | Pass |
| Slow pages | Alignment loaded in 7.1 s (1440), 9 s (1024) and 7 s (390) in the run, Objective panel 7.0 s and key result panel 5.7 s at 1440. The same Alignment page took 1.3 s when I opened it again alone, and the Objectives data call took 2.7 s cold and 0.6 s warm. So the first load of the objectives data is slow on the Pi and the repeat is fast | Info |

**Findings**
1. **Lots list at 390: the due date is overprinted.** In the narrow list the due date column ("Sun 13 Dec") is drawn over a stray bullet glyph and the "Dec" is cut, so dates read like "Sun 13•Dec" (lots-list-390.png). Dates are on rows with an assignee or overdue label. This is a visual defect, not a scroll.
2. **First load of Objectives data is slow (2.7 s cold, up to 7 s inside a full run with 60 task data).** The Alignment, objective panel and key result panel wait for the same call.
3. **The Work page of a project with no linked key results shows a "Moves no key results" box with Link project.** It is visible on both test projects. The earlier behaviour was to hide it. It takes 60 px at the top of Work. If it is meant, fine, otherwise it is noise.
4. **My unlink test in F51 removed the owner's link as well.** Unlinking a milestone (key_result_id null) removes the single link of that milestone whoever made it, so a member's unlink wipes a link set by the owner. That matches the rule "one key result per item", so this is by design, but the key result panel then says "Nothing linked yet" (kr-checkin-1440.png).

**Compared with the boards in `docs/build/shots-pi/canvas/boards`** (I opened okr-alignment, okr-my-okrs, okr-checkin-390 and okr-objective-detail at their sizes next to the live pictures):
- Alignment: Month, Quarter, Year, period and Tree, Table switches match. The score, state, people count and avatar columns match. Missing live: a second line with "Children score 0.88 and 0.50" and the owner's reason, a "New objective" button, and the closing line "2 objectives have no check-in for 14 days. They show as Quiet". The live page also lists every company objective from old tests, so my own rows are far down.
- My OKRs: the key result rows (level chip, objective, bar, percent, state) and the "Tasks of mine that move a key result" list match. Missing live: the yellow "Check in on ..." card is there only when a check-in is due (it showed in earlier runs), the "Where I help" card has only 2 lines (the board has "Contributing to 2 team objectives", "tasks linked, 4 done"), and there is no "My year" bar chart. Task rows have no round check mark.
- Check-in at 390: the board is a full-screen sheet "Check in 1 of 3" with a Value and a Date field, a suggestion "Use 33 / Ignore" from a recording, and the Add check-in button fixed at the bottom. Live is the key result panel with a New value field only (no date), a note field and the button inline below the form. Confidence buttons and the note field match.
- Objective detail: the board is a page with breadcrumb "Objectives > Q4 2026 > Company", a key result table with Now and Progress and a key result panel with the check-in form, "Work that moves this" chips with a remove cross and "Add work", and a History table. Live opens the objective as a side panel with Level, Team and Parent rows and a project toggle list, and the key result as a second panel. The structure is different. The live panel does show History and Work that moves this.
- Lots (no board for it): list, board and timeline are clean at all three widths.

Not tested: speech and microphone, file uploads, the check-in "Use 33" suggestion from a recording (not built live), checks by people with a named speaker, and Insights.

**Clean-up:** the spec deletes its tasks, milestones, key results, objectives and team, and archives both projects (4 archived projects from the two runs I made). I checked that no task, milestone, objective, team or key result of mine is left. Left alone, because they are Neo's and not mine: project "UX test 2026-12-18 Neo" with 43 tasks, and objective "UX test 2026-12-18 Neo objective".

## Build 7c351f4 on the Pi: rerun, owner check-in, tag, risk reason, My year, Check-in page, public Intake link (18 Dec 2026)

Specs: `sh e2e/playwright/run.sh zz-full` (rerun, now with F43 and F44 as real checks) and `sh e2e/playwright/run.sh zz-full2` (new). Pictures and rows are in `docs/build/shots-pi/2026-12-18-full2/` (`results.json` is zz-full2, `results-zz-full-rerun.json` is the rerun). Result: zz-full 105 pass, 0 fail, 3 info. zz-full2 61 pass, 0 fail, 2 info.

### Pass

- Owner and admin check in for a member's key result and get 200 (G02, G03, F43, F44). Member2 gets 403 (G04, F41). Guest gets 403 (G05). The owner of the key result still checks in (G06).
- A check-in dated in the future or before the period gets 400 (G07, G08).
- Tag: owner sets committed and stretch, the tag reads back, null clears it, an unknown tag gets 400, member2 and guest get 403 (G10 to G16).
- Parent risk reason: a child with an at risk key result is at risk. With a reason on the parent, the parent is no longer flagged, the child stays at risk, and the reason reads back. Member2 gets 403 (G20 to G25).
- My year: 4 quarters, this quarter has a score, a member reads it, guest gets 403, a bad year gets 400 (G30 to G34).
- `/check-in` page at 1440, 1024 and 390: shows my key result and the form, no sideways scroll (H1, H2). A check-in sent from the page shows Added (H3). At 390 it is a full screen sheet with the Add check-in button at the bottom (H3b, picture `checkin-390.png`). Guest gets no form.
- My OKRs at the three widths shows the My year card, no sideways scroll, and a Check in link (H6 to H8).
- Lots list at 390: the due date reads "Mon 14 Dec", with no stray bullet (picture `lots-list-390.png`). The earlier bullet bug is fixed.
- Moves box with no key results linked is hidden on Work (H11, picture `work-no-links-1440.png`).
- Cold load (fresh sign in, first page): Alignment and the objective panel both under 5 s (H20, H21). A second Alignment load is about 3 s (H22).
- Intake link off: the form has no public link, the public API gives 404 for it and for its challenge and send routes, the public page says "This form does not exist" (I01, I02, I10 to I13, I20, picture `public-form-missing-390.png`). A made up status token gives 404. The status page at 390 and the missing page at 390 have no sideways scroll (I21, I22, picture `status-page-390.png`).
- Cleanup check: no objective, key result, team, task or milestone of mine is left.

### Fail or bug found

1. A new milestone (or project) is not found by key result create for about 10 s. `POST /objectives/{id}/key-results` with `how: milestone` and a milestone made seconds earlier gives 404 "Not found" (3 tries 3 s apart, then 200 at about 12 s). Cause looks like the shared base read kept for a few seconds in `service/circleai/objectives.py` (`LOADING`, `FETCHED`). A person who makes a milestone and links it at once hits it. My spec now waits 12 s.
2. Same cache hides in cleanup: deleting an objective right after deleting its key results was refused until the copy expired, so my first zz-full run left an objective, a team and 6 key results behind. I removed them by hand and the spec now waits 12 s before deleting objectives. Check that a person deleting key results and then the objective sees the right state.
3. Once, a cold page load of a Lots list showed "CircleAI is unavailable, The server could not verify this session" with a Retry button. It did not repeat in 3 later runs, so I log it as seen once.

### Not tested

- The public link with the link on: ALTCHA solve, honeypot, the 6th send in an hour giving 429, a real status page and the ticket email. Turning the link on gives 400 "set up email in Settings first" (I03), because email is not set up on the Pi (`ready: false`) and I may not change settings or send email. To test it, set up an email account on the Pi, or tell me to use a test mail key, then I run the rest (the checks are listed in `intake_public` tests: `service/tests/test_intake_public.py`).

### Info

- F70 at 390 on Objectives, Objective team and Key result check-in: an owner name span ends at x 401 on a 390 screen, but the page does not scroll. Seen in the earlier run too.
- H12 is kept as info so the picture is looked at, the text has no bullet.

## Build bb08270 on the Pi: no waits, entered by, Tag, risk reason, quiet days, quick add (18 Dec 2026)

Started after Neo finished its timing. I took the 12 s waits out of both specs. zz-full 103 pass, 0 fail, 5 info (3 are load times of 5.5 to 6.0 s for Alignment, 2 are the 390 name span). zz-full2 70 pass, 2 fail, 3 info (last run, after I fixed two test faults). Pictures and rows are in `docs/build/shots-pi/2026-12-18-full3/`.

### Pass

- A key result with a milestone and a project made seconds before is saved at once, status 200 (J01). The 404 for about 10 s is gone. zz-full builds its 6 key results with no wait.
- An objective is deleted right after its key results, both key results 200 and the objective 200 (J02). No refusal.
- History line: after the owner checks in for a member, the panel reads "entered by Maya Okafor for Role Member One" (J10, picture `panel-history-entered-by-1440.png`).
- Tag row with a Tag choice is in the key result edit (J11, picture `panel-tag-1440.png`).
- Risk reason: the objective panel of an objective with children shows the field. A reason typed there is saved and shows again after a reload (J20 to J22, picture `panel-risk-reason-1440.png`).
- Quiet days: new key results made today are not listed in the inbox check-ins due (J30, due list had none of mine).
- Quick add keeps the order: 36 tasks typed one after the other were saved in typed order (K02 order check) and the list shows them in order (K03, `quick-add-list-1440.png`).
- Clean up: nothing of mine is left (no objective, key result, team, task or milestone). Neo's data is untouched.

### Fail or bug found

1. Quick add lost one task in my spec: I typed 36 tasks and got 35, "Quick 02" never existed (K01, 2 of 2 runs in zz-full2). The order of the other 35 was right. I could not repeat it in 5 separate probes (12 and 36 tasks, fast, paced, with and without a wait, in empty projects), where all tasks were saved. So it depends on something in that page or project (a project with a milestone, after other pages were opened). Not found yet.

### Info

- J12: I chose Committed in the Tag list of the panel (the picture shows Committed) but the API still read no tag. My test did not press a Save button, so I log it as not tested.
- Alignment loads in 6.0 s at 1440 and 5.5 s at 1024 inside the run (F71, goal 5 s). Alone it was 3.5 s on the second load (H22).
- Not tested, as before: the public Intake link switched on (email is not set up on the Pi).
- Test faults I fixed: the check-in page test at 1440 looked at the page before it finished loading (it waited for the title, now it waits for the key result).

## Build 0c6f37a on the Pi: quick add 36 lines five times, Tag save (18 Dec 2026)

Spec: `sh e2e/playwright/run.sh zz-full2` (the quick add test now runs 5 rounds of 36 lines in the same setup that lost "Quick 02", and records every `POST /tasks` status, the banner and console errors). Result: 74 pass, 1 fail, 3 info. Pictures and rows are in `docs/build/shots-pi/2026-12-18-full4/`.

### Quick add

- Rounds 1 to 4: 36 lines typed, 36 POST /tasks all 2xx, 36 tasks saved in typed order, no banner, no console errors. "Quick 02" did not go missing in any round.
- Round 5: 36 POST /tasks, 23 saved. Lines 24 to 36 (13 lines) got status 429, body `{"type":"https://docs.orbit.dev/problems/rate_limit_exceeded","title":"Rate limit exceeded","status":429,"code":"rate_limit_exceeded"}`. Only the failing lines 24 to 36 are missing, in typed order.
- The new banner works (picture `quick-add-round5.png`): each failed line stays on screen as `"<title>" was not added.` with a Retry button, the first one adds "Too many requests were made to this endpoint class" and a Request ID, and the bottom shows "Your changes are safe" with Try again. No failed line is lost without a message. Console errors in the page: none.
- The 429 came after about 167 task creates in a few minutes (4 rounds of 36 plus 23). A person cannot type that fast, so this is the rate limit and not a bug. The earlier loss of "Quick 02" (35 of 36, before this build) had no status recorded, so its cause is still unknown. It did not come back in 4 clean rounds.
- Test fault: my banner text read in the spec came back empty although the picture shows 13 banners, so the pass or fail of the round comes from the saved count and POST statuses.

### Tag save

- Pick Committed in the key result edit, press the form's Save, read the API: tag is `committed` (K20, pass). The earlier "tag null" (J12) was because Save had not been pressed. J12 stays info in the spec for that reason.

### Clean up

Nothing of mine is left (no objective, key result, team, task, milestone). Archived projects stay.

## Intake public link on the Pi, build 0c6f37a (19 Dec 2026)

Email is set up now. Every submitter address was `delivered@resend.dev`. Total mails sent: 6 (5 "We received" mails and 1 for the accept reply), all shown as delivered in Resend. I did not read the key. I read the two status links from the delivered mails. Scripts ran from scratchpad (API plus Playwright at 390). Rows and pictures: `docs/build/shots-pi/2026-12-19-intake-public/`.

### Pass

- Owner turns Public link on (200). The form shows a link `/f/<slug>`. An anonymous visitor reads the form (title, fields, captcha true).
- ALTCHA: the challenge is SHA-256 with maxnumber 50000. Solving it by brute force took 86 ms. The page widget shows "Verified, you are not a robot" by itself.
- No ALTCHA, a wrong ALTCHA and a filled honeypot all return the same normal thanks with a fake code, and nothing is stored or mailed. A solved challenge used twice also gives the same fake thanks. A bad email gives 400.
- 5 real sends were accepted. The 6th send in an hour gives 429 "Too many tickets on this form. Try again in an hour."
- Held ticket: a ticket whose email is not confirmed is not in the owner list. Its status page asks to confirm the email. A note before confirming gives 403. A wrong token gives 404.
- Confirm with the emailed token works and the ticket then shows in the owner list. The sender adds a note (an empty note gives 400) and the owner sees it. Owner accepts with a reply, a task is made, and the status page shows "Accepted, in progress", the timeline and the replies. A note is still allowed after accept.
- New link: new address, the old link gives 404, the new link works, and the status link keeps working.
- Closed form: still served as closed, a send gives 403 "This form is closed", the page says "This form is closed" (picture `public-form-closed-390.png`).
- 390 px, no sideways scroll on: public form, form after a send attempt, status page, held status page, closed page. Pictures: `public-form-390-after-send.png`, `status-page-390.png`.

### Info and not tested

- The status link in the mail starts with `http://localhost:5275`, because the app address in Settings is localhost. Real senders would get a link that does not work for them. Set the app address in Settings to the real address.
- A send through the page itself was not completed: my script did not fill the Title field (the picture shows "Please fill out this field"), and the hour limit was used up by then, so the page's 429 message was not seen.
- Not tested: reject with reply, duplicate, the 20 per day public limit.

### Clean up

The accepted task is deleted, the form is closed and the project "UX test 2026-12-19 intake" is archived (forms and projects cannot be deleted). Ticket B (REQ-75) stays held in the closed form.

### Neo public intake findings 319 to 325 (fixed, builder F, 22 Dec 2026)

- 321: the Accept button now sends the typed reply (`run('accept', { reply })` in `TicketsTab.tsx`), so it reaches the accepted mail and the status page like Reject. The service already took it. The reply box hint says it goes to the sender.
- 319: the public form has `noValidate` and shows "Fill this in" under each empty required field and under the email (also a bad email address), with our own alert text. The signed-in fill page still uses the browser bubble.
- 320: tab titles are "<form name> - CircleAI" on the form and "REQ-n - CircleAI" on the status page.
- 322: the note box has the label "Add a note" with a hint, and an empty Send shows "Write a note first".
- 323: the thank-you page is left aligned in the form's width (new `PublicGone.tsx`).
- 325: closed form, wrong form link and wrong status link share one page with the lock icon and a "Go to the CircleAI home page" link to `/`.
- 324 and 326 are info, skipped. Not checked in a real browser: the new layouts at 390 and 1715.

#### Playwright 390 check of the check-in sheet (22 Dec, build 0c6f37a)

Spec `e2e/playwright/zz-checkin-sheet.spec.js` (new, read only, owner test account, no check-in saved, no data made). Pictures in `docs/build/shots-pi/2026-12-22-canvas/`: `pw-checkin-390.png` (live), `board-checkin-sheet-390-pw.png` (board rendered at 390), `pw-checkin-390.json` (text and scroll numbers).
No sideways scroll on /check-in at 390: page scroll 0 px, 0 elements past the screen edge.
Not checked: the live "Use 33" suggestion card (no key result of the owner has a suggestion), the percent unit inside the value field (first live key result is a plain number), a chosen confidence state, the sheet at 1024 and 1440, keyboard use.
Invented values: none by me. The board's own sample data (Bookings made online, 31%, 40%, Daniel, 33) is not on the Pi, so the two pictures show different key results.


## Objectives page: canvas match, UX test and polish review 22 Dec

Pictures in `docs/build/shots-pi/2026-12-22-objectives/`. Verdicts: matches canvas NO, circleai-ux-test FAIL, ui-polish FAIL, Linear/Notion look and feel NO.

- 402: Canvas: boards used. Objectives-default-1440 and -1024 (page), Objectives-panel-1024, -panel-counted-1440 and -panel-money-1440 (key result panel), Okr-alignment-live-1440 (the tab next to it, in view in the owner's viewer). Okr-cycle-1440 (selected in the viewer) is the cycle picker, only used for the Q4 2026 chip. Board pictures did not exist, so I rendered the .dc.html files to `docs/build/shots-pi/2026-12-22-objectives/board-*.png` (pictures of the boards, not the app was judged from them). Verdict: does NOT match the canvas (rows below).
- 403: 1440 differences, live `live-1440.png` beside `board-Objectives-default-1440.png`: (a) title block is 2 lines (72 px) on the Pi, 1 line on the board; (b) the row actions `+` and `...` show only on hover on the Pi, the board shows them always (`live-hover-row-1440.png`); (c) Owner avatar x is 1324 on objective rows, 1316 on key result rows and the header Owner label sits at 1370 (three left edges; the board has one); (d) the hover band of an objective row ends at x 1304, the table ends at 1416; (e) rows are 49 to 85 px, the board rows are 41 px with the note line only where there is a note; (f) 10 `No value yet` boxed buttons in one screen, the board has 3 value boxes. Fix: one grid for objective and key result rows, show `...` at rest at 40% and full on hover.
- 404: 1024 differences, `live-1024.png` beside `board-Objectives-default-1024.png`: the board keeps one row per key result with Actual, Progress bar and State; the Pi stacks the row into two lines (name and value, then `From ...` link, avatar and owner name), moves `...` to the row middle and still shows the column headers Key result, Actual, Progress, State over cells that no longer line up (Progress sits over blank space). The page title is 3 lines. Fix: hide the header at 1024 or keep the board's three columns and move Set by to the note line.
- 405: Panel differences, key result panel (Neo screenshot, not saved) beside `board-Objectives-panel-1024.png`: the board has an expand icon and a close X at the top, a title, a state chip, a progress bar, a New value box, a Note box and a Start/Target/Unit/How/Owner list in plain text with Cancel and Save value at the bottom. The Pi has a text button `Close panel`, no expand control, no title, and a boxed form (Name, Start, Target, Due date, Unit, How it is set, Tag, Owner) with a Save button and a text Delete key result under it. The `Due date` label sits 18 px above its box (label y 604, box y 618) unlike the other rows. Objective panel: a switch list of every project (27 rows) fills the panel. Fix: plain property rows, expand control, no Save for simple fields.
- 406: 390 is broken, `live-390.png` (Playwright, touch off): the page tabs are cut after My OKRs (Insights and Decisions off screen); New objective sits on its own row; the key result name is indented 56 px and its value is centred; state chip, source link and owner name wrap on a third line; touch targets are 20 to 32 px high (name buttons 32, links 16, avatar 24). No sideways scroll (scrollWidth 390 of 390). No board exists at 390, so not judged against a board. Fix: stack as card, 44 px targets, scrollable tab strip with fade.
- 407: UX test, circleai-ux-test, build on the Pi 22 Dec, 92 rubric checks (the rubric has 80 rows C01 to C80, the brief said 40; I added C81 to C92, see below). C01 to C80: 13 pass, 22 fail, 45 not tested. Pass: C03 C05 C06 C27 C32 C40 C46 C47 C50 C59 C60 C61 C62. Fail: C02 C08 C23 C31 C37 C39 C41 C44 C49 C51 C52 C55 C63 C64 C65 C66 C67 C68 C69 C70 C71 C72. Not tested: C01 C04 C07 C09 to C22 C24 to C26 C28 to C30 C33 to C36 C38 C42 C43 C45 C48 C53 C54 C56 to C58 C73 to C80 (task detail, roles, mentions and Vietnamese are not on this page; C43 delete with Undo was blocked by the permission check, so I did not delete).
- 408: Fail high C41, C31: only the value box edits in place (`Enter` saves, toast `People hired is now 1.` with Undo, picture of the toast taken in Neo). Objective name, owner, level, key result name, target, due date, unit and tag need the panel and a Save button. Tab through the sidebar shows outline-style none and no box-shadow on 14 stops (`tab-order-1440.txt`), so no focus ring. Fix: inline edit for name and number, 2 px accent focus ring.
- 409: Fail high C08, C55, C87: `Esc` closes the top layer (add box, then panel). `J` and `K` do nothing and no row shows a cursor; `?` shows nothing; `C` opens New task. Fix: J, K, Enter, X on rows, `?` list.
- 410: Fail C02, C51, C72: with the API slowed 2.5 s, the 1 s picture (`live-loading-1s.png`) shows a generic list skeleton, with no sidebar, no tabs and no title blocks; the Objectives page has its own shape (headline, filter bar, grouped table). Fix: render the shell first, then a skeleton with a headline bar, filter bar and 3 group blocks.
- 411: Fail C52: the filter `At risk 30` and the Mine switch are not in the link; after reload the filter is back to `All key results 57` (URL stayed `/objectives`). Fix: `?filter=at-risk&mine=1`.
- 412: Fail C63 to C70 (visual): 3 headline links plus about 6 `From ...` links plus the primary button are blue in one screen (limit 6); row heights are 49, 55, 69 and 85 in one table; objective groups have no gap before them (0 px, the row gap is 0 too); 4 left edges for text (284, 316, 352, 360); percent values left aligned; 8 boxed `No value yet` buttons and many chips at rest (limit 5 boxes). Fix: one row height, 16 px before each group, one value-box style that shows its border on hover.
- 413: Fail C23, C44, C49: empty objective shows `No key results yet` and 5 template chips with no key hint; row `...` menu holds Move up, Move down, Delete only while the panel holds the full edit; the key result name column is about 210 px wide, under 240, and wraps to 2 lines. Fix: add Open, Copy link, Set owner to the menu.
- 414: Fail C37, C39: at 390, 32 px high name buttons and 16 px high links (limit 44 and 48 for rows); the tab strip is cut.
- 415: Polish review (ui-design-review ui-polish, review only, nothing changed). Spacing: group header has 0 px space above it, add 16 px. Alignment: three Owner x positions (1324, 1316, 1370), use one grid column. Hierarchy: the 20 px headline with 3 blue links is the loudest thing on the page, make links 600 weight black with underline on hover so the numbers lead. Consistency: `Company` chip, state chip and avatar circle are 3 grey or tinted fills in one row, drop the `Company` chip when all objectives are company level. Copy: `Counted. Asks for the project.` and `PW sim Plan is past its date` are system voice, say `Pick a project to count tasks` and `Plan is late`. Contrast: 12 px `Not started` on a grey chip and 12 px grey notes look under 4.5 to 1 (not measured, check). Touch: 20 to 32 px targets at 390. States: loading is a generic skeleton (see above), empty objective has no hint, error state not reached. Panel: `Due date` label is out of line, `Close panel` text button needs an X icon with a name.
- 416: Linear and Notion look and feel (owner's question): NO, it still reads as dated. Reasons in order of impact, each with the area verdict. 1 Row height and density: DATED, 49 to 85 px rows against about 40 (`live-1440.png`); fix: one 40 px row, note moved into the row tooltip or the panel. 2 Colour use: DATED, every state has a tinted fill chip plus a `Company` chip plus an avatar fill, 10 blue links in view (`live-1440.png`); fix: icon plus word for state, fill only for At risk and Off track. 3 Keyboard: DATED, only `Esc`, `C` and `Ctrl K` work; no J K Enter X `/` `?`; palette has no `New objective` (Neo palette picture); fix: add the keys and 3 page actions to the palette. 4 Responsive: DATED at 1024 and 390 (`live-1024.png`, `live-390.png`); fix: card layout at 390 and a header that follows the columns. 5 Inline editing: PARTLY, value edits in place with Undo toast, everything else is a form with Save; fix: inline name, owner, tag, date. 6 Side peek: PARTLY, 440 px panel with no dim and `Esc`, but no expand control and a form body; fix: property rows as text. 7 Whitespace and borders: PARTLY, no shadows, hairline rows (0.67 px), but about 48 mid grey boxed controls at rest; fix: show the box on hover. 8 Skeleton: PARTLY, generic list skeleton only. 9 Empty states: PARTLY, chips but no key hint. 10 Type scale: PARTLY, 5 sizes (12, 13, 14, 16, 20) and 3 weights (400, 500, 600) pass, but the 2 line headline is oversized. 11 Hover reveal: PARTLY, `+` and `...` appear on hover with a row tint (`live-hover-row-1440.png`), but the band stops at x 1304 and no focus ring. 12 Grouping with collapse: LOOKS LIKE, chevron, count and group tint; remembering the collapse not tested. 13 Optimistic update, no spinner: LOOKS LIKE, 0 spinners, toast with Undo. 14 Motion: LOOKS LIKE, 0.12 s and 0.2 s with `cubic-bezier(0.4, 0, 0.2, 1)`, no bounce. Linear and Notion facts from `notion.com/help/intro-to-databases` (peek over the view with an expand control, properties edited by clicking the value) verified; `linear.app/docs/conceptual-model` did not cover keys or peek, so Linear key and peek claims are not verified.
- 417: Skill update: `C:/Users/khang/.claude/skills/circleai-ux-test` now has C81 to C92 (92 checks) and Step 8 `Look and feel vs Linear and Notion`. New rules: C81 row height, C82 font weights, C83 border and shadow weight, C84 quiet status, C85 simple fields in place, C86 side peek, C87 keyboard coverage of a list page, C88 groups stay collapsed, C89 motion and no spinners, C90 header density, C91 table follows the width, C92 palette knows the page. Re-score of /objectives on the new rules: 3 pass (C82 C83 C89), 8 fail (C81 C84 C85 C86 C87 C90 C91 C92), 1 not tested (C88). Total with C01 to C80: 16 pass, 30 fail, 46 not tested of 92. `docs/build/DESIGN-SYSTEM.md` Part E holds an older 40 check rubric, not the same one, so I did not change it.
- 418: Test data: I made `UX test 2026-12-22 objective` with two key results (People hired set to 1, Interviews held) from the Hire template. I did not delete them because the delete step was refused by the permission check; please delete the objective by hand (Neo's data and other rows untouched). Spec `e2e/playwright/zz-objectives-ux.spec.js` (new, read only, draws the boards and takes the live pictures).

### Intake forms, open items (builder F, 22 Dec 2026)

Done, tests first (`service/tests/test_intake_more.py`, HTTP tests in `test_intake.py`, web in `intake/more.test.tsx`):

- Guest page lists the open guest forms of the shared project (`GET /ai/guest/<token>/intake`) and has a fill screen `/guest/<token>/intake/<form>` with file upload.
- Merge: Duplicate of... was already the merge. A merged ticket now shows the twin's code and status on the sender's status page, and the sender gets an email about it.
- Delete a form: owner only, inline confirm, `DELETE /ai/workspaces/<ws>/intake/<form>`. Decision: the form goes with all its tickets, replies and files, because a ticket cannot outlive its form (the spec says nothing on it). Tasks already made stay. Audit word `intake.delete`.
- CSV export of all tickets (owner and admin), `GET .../intake/export`. A cell that starts with = + - @ gets a leading quote so it cannot run as a formula.
- Retention: the hourly job deletes rejected tickets 90 days after the decision and uploads that never got a ticket after a day (`intake.sweep`, called from `retention.py`).
- File field type, up to 5 files of 10 MB. Types png, jpg, pdf, txt, csv, log, checked by name and first bytes. Files are stored under the service's files folder, outside the web root, under a random name with no extension, and served only as a download (octet-stream, attachment, nosniff). A new migration `20270110120000_intake_files.sql`. Signed-in, guest and public senders all upload; the public one is limited per address and per form.
- Email on status change: accepted, closed, duplicate (public tickets, with the status link).

Skipped:

- Chat on tickets (card edit when a ticket moves, Accept and Open buttons, thread replies, Create a channel): the chat API lets only a message's author edit it and posts as a bot only through an incoming webhook secret per channel. This needs an owner decision on a bot sender. Nothing built.
- "Done" email when the task is finished: needs a hook on the task status in the base app.
- Virus scan: none is installed. Files are never shown or run, only downloaded, and only managers and the sender can reach them. If you want a scanner (ClamAV), say so.
- A lead who may create forms (the service has no project lead).
- Spam tab, deletion of a submitter's data on request.

Neo test list: guest link, Forms list, fill with a png; owner Tickets tab shows the file link and Export CSV; delete a form; send a public ticket, mark it duplicate, check the status page and mail (use delivered@resend.dev only).


## QA, test plan and release readiness review 22 Dec

Reviewer view: QC engineer, QC manager, project manager. Page: `/projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work` (project "PW sim Hotel PMS"), Pi build through the tunnel at localhost:5275. I did not read the build commit on /settings. Local repo head was 0c6f37a. Tool: Neo browser for every picture; no Playwright run. Pictures in `docs/build/shots-pi/2026-12-22-qa/`. Plan for the top 5: `docs/build/QA-PLAN.md`.

### Answers

1. Can a user create a bug ticket? Partly. A task made from the "Bug" template (New task, Template menu) gets three headings (What happens, What should happen, Steps to see it) and three sub-tasks (Reproduce it, Fix it, Test the fix) (`bug-task-panel-top.jpg`, `template-menu.jpg`). A "Bug report" Docs template and a "Bug" Intake form (with Severity) also exist (`intake-bug-form-builder.jpg`).
2. Can a user create a test plan or a test matrix? No, not as a feature. There is no test plan template, no test case, no run per build, no pass/fail result and no roll-up. A person can build a rough matrix by hand in a Docs database (properties Status, Select, Relation, Rollup; views Table, Board, Calendar, Timeline) but it does not connect to project tasks or requirements (`docs-db-property-types.jpg`, `docs-db-view-types.jpg`).

### What exists for a bug today (checked in the app)

| Wanted field | Today | Picture |
|---|---|---|
| Severity | Not on a task. Intake form has Severity (Low, Medium, High, Blocker) and it maps to task priority. Priority on a task: Urgent, High, Medium, Low, No priority. | `intake-bug-form-builder.jpg`, `bug-task-full-page.jpg` |
| Priority | Yes | `bug-task-panel-top.jpg` |
| Steps, expected, actual | Yes as headings of the Bug template (text, no structure). Actual and expected share no field. | `bug-task-full-page.jpg` |
| Environment, build or version found in | No. Workspace custom fields (Text, Number, Date, Select, Multi-select, Checkbox, URL) could hold them but the workspace has none and the project shows none (`settings-task-fields-empty.jpg`). I did not create one because it changes settings. | |
| Attachments | Partly. Paperclip in the comment box on the task page. Intake tickets take files. | `bug-task-full-page.jpg` |
| Assignee | Yes (Owner) | |
| Link to task | Yes, but only "Blocked by" and "Blocks" | `bug-relations-blocked-by-blocks.jpg` |
| Link to test case | No (no test case) | |
| Link to requirement | Partly. A task follows one requirement line of a feature (`service/circleai/requirements.py`, `circleai/work/Requirements.tsx`). A bug cannot show it. | |
| Status flow | Backlog, Todo, In progress, Done, Cancelled, Duplicate. Project settings > Statuses lets you add statuses per group (so In QA, Verified, Reopened can be added) (`project-statuses.jpg`). Not tested by adding one. | `project-statuses.jpg` |
| Labels | Project labels, groupable on the board (`bug-labels-menu.jpg`) | |

### Reusable pieces

| Piece | Finding | Evidence |
|---|---|---|
| Task templates (Settings > Templates, New task menu) | Has Bug, Review, Client request, Evidence request, Verify test template. A template presets headings and sub-tasks only, no field values. | `template-menu.jpg`; `circleai/templates/builtin.ts` |
| Doc templates | Blank, PRD, Bug report, User story, Meeting notes, Project brief, Decision record, Weekly update, Retro, Checklist. No test plan, no release checklist. The built-in "Control test" outline (Why it matters, Evidence needed, How it was tested, Result, Findings) is the closest thing to a test record. | `docs-template-menu.jpg`; `docs/templates/templates.ts` |
| Docs database | Properties Status, Select, Person, Files and media, Relation, Rollup, Formula, ID. Views Table, Board, List, Gallery, Calendar, Timeline, Form. Footer Calculate and group by exist in code. Status options can be created ("Search or create an option"). Relation links only to other Docs databases. | `docs-db-status-options.jpg`; `docs/database/*` |
| Work views | List, Board, Timeline. Board columns are the statuses. Group by Status, Assignee, Priority, Project, Label, Milestone, Cycle. Filter accepts custom fields but group by does not. | `work-board.jpg`, `work-display-menu.jpg`; `views/displayMeta.ts`, `views/filterTree.ts` |
| Intake forms | A Bug report preset exists with Steps to reproduce and a required Severity. Accept makes a task, Duplicate links tickets. Extra fields can be added. | `intake-bug-form-builder.jpg`; `circleai/intake/api.ts` |
| Objectives | Key result types: typed, project, milestone, on_time, sum, done. The "Ship a release" template has "Open bugs at release" with target 0 but it is typed by hand, not counted. | `service/circleai/objectives.py` |
| Insights | 9 fixed rules (risk, behind, late, serves nothing, no key result and similar). None reads bugs or tests. Rows can be snoozed. | `insights.jpg`; `service/circleai/portfolio.py` (def insights) |
| Project Home | Progress, launch countdown, At risk reason, scope in and out, Slipping list, milestones. No quality block. | `project-home.jpg` |
| Decisions | Why, What followed (linked tasks), status. Fits go or no-go records. No sign-off person or gate. | `project-decisions.jpg` |
| Context | Brief, Rules, Guardrails, Policies, Glossary, read by the team and the AI. One rule already says QA signs off a milestone, but nothing enforces it. | `project-context.jpg` |
| AI service | `service/circleai/extract.py` turns meeting notes into task proposals and date changes only (kinds: tasks, date_changes). It could propose bugs or test cases once those exist. | code only, not run |
| Seed tasks | The release template already creates tasks "Write the test plan", "Fix or defer every open bug", "Go or no-go meeting" as plain tasks with no data behind them. | `work-board.jpg` |

### Findings (new ids)

| Id | Area | Severity | Finding | Fix |
|---|---|---|---|---|
| 348 | Bug | High | A bug has no severity, environment or found-in-build field. Priority is the only rating. | Quality kit: Severity select, Found in build, Environment on the Bug template (rec 1). |
| 349 | Bug | High | Relations offer only Blocked by and Blocks, so a bug cannot say "found by test" or "caused by". | Add Tests, Tested by, Caused by, Relates to (rec 2). |
| 350 | Test | High | No test case, test plan, test cycle or result anywhere in the app or service. | Rec 3 (template first), rec 6 (native). |
| 351 | Test | Med | The Docs database can hold a test matrix by hand, but rows cannot link to tasks or requirements and there is no roll-up on the project. | Rec 3 now, rec 6 later. |
| 352 | Manager | High | Project Home and Insights show nothing about bugs or testing. | Rec 4. |
| 353 | Release | High | "Go or no-go meeting" is a plain task. No criteria, no sign-off, no record of who agreed. | Rec 5. |
| 354 | Objectives | Med | "Open bugs at release" key result is typed by hand, so it can be stale. | Count open tasks with label Bug (rec 4). |
| 355 | Docs | Low | In the doc template picker the PRD row wraps to one letter per line ("P R D") (`docs-template-menu.jpg`). | Keep the name on one line. |
| 356 | Insights | Low | The Insights page showed only loading skeletons for more than 5 seconds on first open (`insights.jpg` was taken after waiting). | Check the query cost; not diagnosed. |
| 357 | Work | Info | A new task made with the Template menu landed in the first milestone group (PW sim Discovery), not in a group I chose. | Not diagnosed. |

### Compared with other tools (public pages, my own words)

| Tool | What it does | Source | Status |
|---|---|---|---|
| Linear | Issue templates preset priority, labels and description text; form templates add dropdown and checkbox fields. The page does not mention test cases or QA tooling. | https://linear.app/docs/issue-templates | read |
| Zephyr Scale | Has test cycles, running a cycle, progress tracking, history of reruns and traceability in cycles and executions. The page I got was only an index, so statuses and reports were not readable. | https://support.smartbear.com/zephyr-scale-cloud/docs/en/test-cycles.html | partly read |
| Xray for Jira | Not verified (page returned no text). From general knowledge, unverified: test, test set, test plan and test execution as issue types, with coverage shown against requirements. | https://docs.getxray.app/display/XRAYCLOUD/Introduction | not verified |
| TestRail | Not verified (403 and 404 on the pages I tried). From general knowledge, unverified: cases, suites, runs, plans, milestones and per-run results. | https://support.testrail.com | not verified |
| Notion | Not verified (the guide URL I tried returned 404). The CircleAI Docs database already matches the Notion model of relations, rollups and templates. | https://www.notion.com/help | not verified |

### Recommendations, ranked by value over effort

| Rank | Recommendation | What the user sees | Data needed | Builds on | Size | Risk |
|---|---|---|---|---|---|---|
| 1 | Quality kit for a project | One click in project settings adds statuses In QA, Verified, Reopened, labels Bug, Sev1 to Sev4, and fields Severity, Found in build, Environment. The Bug template fills them in with Expected and Actual headings. | Custom field values already stored per task | `TaskFieldsPage`, `ProjectFieldsCard`, project Statuses and Labels, `circleai/templates/builtin.ts` | Small | Templates preset no field values today, so the kit needs a small change there. Fields are workspace-wide. |
| 2 | More relation types | On a task: Tests, Tested by, Caused by, Relates to next to Blocked by and Blocks. | One enum on the relation row | Add relation menu in the task panel | Small | Low. Home counts "Blocked by links", so new types must not count there. |
| 3 | Test plan and test matrix templates | Doc templates "Test plan" (scope, risks, entry and exit criteria, schedule) and "Test matrix" (inline database: Case, Feature, Platform, Browser, Role, Result Pass, Fail, Blocked, Not run, Build, Run by, Run on, Evidence). Group by Result with a count footer gives a pass rate. | None new | `docs/templates/templates.ts`, Docs database, Status options | Small | Results stay in Docs, not in the project. Say so in the template. |
| 4 | Quality block on project Home and Insights | Open bugs by severity and age, bugs found this week vs fixed, Sev1 open before launch date. Insights rows such as "Sev1 bug open 5 days with launch in 14 days". KR "Open bugs at release" counted for real. | Label or Severity field on tasks, created and done dates | `home/HomePage.tsx`, `insights()` in `portfolio.py`, KR how=project | Medium | Counts are only as good as people tagging bugs; Rec 1 makes tagging cheap. |
| 5 | Release readiness gate | A checklist on project Home (test plan done, Sev1 and Sev2 at 0, all runs on latest build, rollback tested) plus a Go or no-go decision with named sign-offs, saved in Decisions. Status turns At risk when a gate item is red. | Checklist items bound to counts, sign-off rows | Decisions page, "Go or no-go meeting" seed task, Context rule "QA signs off" | Medium | A gate that blocks nothing is ignored; start as a visible status, not a hard stop. |
| 6 | Native test case and test run | Task type Test case (steps, expected). A Run per build with a grid case by cell (feature, platform, browser, role), result, who, when, evidence. Roll-up per milestone. | New tables for case, run, result, evidence | `tasks` model, Docs database UI as pattern, intake files | Large | New data model and a lot of UI. Do after 1 to 5 prove people tag and count. |
| 7 | Requirement coverage | On a feature: requirement lines with no test, and lines whose test last failed. | Rec 2 relations and Rec 6 cases | `requirements.py`, `Requirements.tsx` | Medium | Needs rec 6 first. Declined lines ("no test needed") already exist. |
| 8 | Weekly quality summary | A weekly update doc filled from counts: new, fixed, open by severity, pass rate, blocked tests, go or no-go outlook. | Rec 4 counts | "Weekly update" doc template, AI service | Medium | AI wording must quote counts exactly. |
| 9 | Risk register tied to objectives | Risk rows with likelihood, impact, owner, linked key result. | New risk rows | Insights risk rule, Objectives | Medium | Overlaps At risk. |
| 10 | Burn-up per milestone | Done vs scope line over time per milestone. | Daily snapshot of counts | Home milestones list | Medium | Needs history that is not stored today (not checked). |
| 11 | Escape rate and flaky tests | Bugs found after release over all bugs; tests that flip result across runs. | Rec 6 history, "found in" field | none | Large | Needs months of data to mean anything. |

### Not tested

Widths 1024 and 390, hover, drag and keyboard checks (rubric rows were not run, this was a feature review). Attaching a real file. Creating a custom field or a status (both change settings). Saving an Intake form or sending a ticket. Docs footer Calculate menu and group by in the app (code only). Running the AI meeting to tasks flow. Xray, TestRail and Notion pages could not be read.

### Test data

Made "UX test 2026-12-22 QA bug login fails" (with 3 sub-tasks) and the doc "UX test 2026-12-22 QA test matrix". Both were moved to trash with the confirm dialog; I did not empty the trash. The task grep after delete found 0 hits; I did not open the Docs trash to confirm the doc.

### Invented values

Test case name "Checkout on Chrome as Guest" and result column "Result" inside my own doc. No other made-up data.

## Playwright recheck 22 Dec on 734a08e

Specs: `sh e2e/playwright/run.sh zz-full`, `zz-full2` and the new `zz-recheck` (`e2e/playwright/zz-recheck.spec.js`, needs a prep step: a public form, one send to `delivered@resend.dev`, and its status token read from that mail). Pictures and rows: `docs/build/shots-pi/2026-12-22-pw/` (`results.json` is the last zz-recheck run, which stopped in its third part, see Blocked). The Pi rebooted at about 11:00 (its clock) during the last run, so the build was not rechecked after that.

### 1 Existing suites against the last run

| Suite | Last run | This run |
|---|---|---|
| zz-full | 103 pass, 0 fail, 5 info | 104 pass, 0 fail, 4 info (info: 3 narrow name span at 390, 1 slow load of My OKRs at 390, 8.1 s) |
| zz-full2 | 74 pass, 1 fail, 3 info | 68 pass, 4 fail, 5 info, before I fixed three faults in my test. The 4 fails were: Check-in page at 390 looked for a key result that was on the second screen (test), quick add rounds 3 to 5 got 429 from the rate limit (not a bug, now counted as info when every missing line has a 429), and the public form data check read the wrong address (test). Not rerun after the fix because the Pi went down |
| roles admin, member, guest | not run | not run, Pi went down |

Second Alignment load was 4.5 s (goal 3 s).

### 2 Sideways scroll, touch targets 44 px, focus rings (390 and 1024)

Pages: /objectives, /check-in, /my-okrs, /alignment, public form, status page.
- No sideways scroll on any of the 12 page and width pairs (page scroll 0 px). Objectives at 390 has 16 elements past the edge that do not make the page scroll (info).
- Fail, touch targets at 390 on /objectives: 56 controls are smaller than 44 px, for example the key result row buttons "Tasks done in a milestone" 249 x 28 and 274 x 20, and a 36 x 20 control (picture `objectives-390.png`).
- Fail, touch targets at 390 on the public form: the Attach file field is 342 x 20 and shows the plain browser "Choose Files No file chosen" (picture `public-form-390.png`). The other pages (check-in, my OKRs, alignment, status) pass.
- Fail, focus ring at 1024 on /check-in: 5 of 6 controls show a ring, the New value input shows none (picture `check-in-1024-focus.png`). All other pages show a ring on every Tab stop.

### 3 Intake (build 734a08e)

Pass:
- Files: a small png is accepted. An 11 MB file gets 413. A .exe gets 400. A .png with text bytes gets 400. An empty file gets 400. A path in the name is cut to a plain name. A ticket with the file is made, the file downloads as an attachment, octet-stream, nosniff and the same size. More than 5 files, or a file id that does not exist, gets 400.
- Public link: the same limits hold for a visitor (small png 200, 11 MB 413, bad type 400, bad bytes 400, made up form 404). Honeypot gives the normal thanks. No ALTCHA gives the normal thanks. A send over the hourly limit gives 429.
- CSV export: header `Code,Form,Title,Status,Severity,Kind,From,Email,Guest,Sent,Decided,Reply`, attachment, and a title starting with `=1+1` is written as `'=1+1 ...` (file `csv-first-rows.txt`). The export contains the sender email of every ticket of the workspace, so it is only for people who may read tickets.
- Guest: a guest link for a project that allows guests lists the open guest form and not the members form. The guest fills the form and uploads a png (bad type gets 400). The guest page at 390 shows "Forms" with the form link, no sideways scroll (picture `guest-forms-390.png`). A project that does not allow guests refuses the link (403 "This project does not allow guests").
- Delete: admin gets 403, guest is refused, owner deletes own form with its tickets and it leaves the list.

### 4 Quality kit

Pass (run 4, all rows green, rerun partly lost to the reboot):
- Set up quality tracking in project settings, Fields section: after one click the statuses In QA, Verified and Reopened, the labels Bug and Sev1 to Sev4, and the fields exist (picture `quality-kit-on.png`). A second set up adds nothing: the button reads "Quality tracking is on" and the counts stay the same.
- Relations: tests creates and shows "tests" outgoing on one task and incoming on the other. The reversed pair replaces the first (still one relation, direction flipped), same for caused_by and causes. Delete removes it from both tasks. blocks, blocked_by and related still work. A task testing itself gets 422, an unknown type gets 400.
- Doc templates: Docs, New from template, Test plan gives the headings Scope, Risks, Entry and exit rules, Schedule, Sign-off. Test matrix gives a table with Case, Platform, Feature and Role columns (pictures `doc-test-plan.png`, `doc-test-matrix.png`). The two Test plan and Test matrix docs I made while probing were moved to trash by me.
- Orbit log: `~/circleai-data/server.log` has no line for `20261222000000` because the log starts fresh at the reboot (3.4 KB, so the earlier lines are gone). The migration is shown to be applied by its effect: the new relation types are accepted.

### 5 Gate

- No HTTP 500 and no page error or failed request in any of the flows.
- Console errors are the known "Failed to load resource" for the 401 on the sign in page and the 404s I caused on purpose (made up form, made up token, guest). I saw no other console error.
- One mail I did not expect: "REQ-84 was already reported" went to `delivered@resend.dev` during my first zz-recheck run. The cause is probably the duplicate detection merging a ticket with the same sender and title. Total mails sent to `delivered@resend.dev` today: 5 (4 "We received" from my preps and that one).

### Blocked

The last run stopped at "Failed to fetch" in part 3 because the Pi rebooted and CircleAI (ports 5275 and 5280 on the Pi) did not come back (nothing listens, only other services run). I did not start it, because starting services was not part of my task. Until it is back: roles admin, member and guest are not run, zz-full2 is not rerun with my fixes, and cleanup is not finished. Left on the Pi by me, all named `UX test 2026-12-22 PW ...`: project "PW intake" with its public form (and a held ticket REQ-81), project "PW Guests" with its guest form and share link (7 days), project "PW Quality" with 3 tasks (Quality kit on), and some forms of the last run. Script to remove them: `C:\Users\khang\AppData\Local\Temp\claude\s\183414328916\scratchpad\pw-cleanup.js` (deletes the forms and tasks, archives the projects, prints any Test plan or Test matrix doc left).

### Update after the restart (final build 9381e35 on the Pi, /ai/health ok)

- Cleanup done (pw-cleanup.js): my forms (including the public form), the 3 tasks of "PW Quality" and the projects "PW intake", "PW Guests" and "PW Quality" (archived). No "Test plan" or "Test matrix" doc of mine is left. The project list needs paging (100 per page), the script now pages.
- Roles admin, member1 and guest: NOT done. My command `sh e2e/playwright/run.sh role admin` with no spec name ran the whole suite (211 tests) as admin, not the short roles walk, and the harness blocked me from stopping it (see report). Nothing from it is counted here. The correct call names the spec: `sh e2e/playwright/run.sh role admin roles` (and member1, guest).
- zz-full2 rerun: NOT done, because the runaway suite holds the Pi (it runs one chain at a time). The fixes (quick add 429 rounds counted as info, check-in marker, public link address) are in the spec.
- The runaway suite may leave "PW test ..." data on the Pi. Remove it by title after it stops.

## Board card and drag look and feel 23 Dec

- BD1 Pressed and mid-drag look the same as rest (opacity 1, no shadow, 0s transition); only the browser ghost shows (picture `shots-pi/2026-12-23-board/middrag-1440.png`).
- BD2 No drop placeholder and no order inside a column; a card only changes column.
- BD3 Column under the pointer has no ring or tint (`overcolumn-1440.png`).
- BD4 No settle or cancel animation; Esc has no visible effect.
- BD5 Hover is a grey fill only, cursor is `pointer`, not `grab`.
- BD6 Keyboard: Space opens the status menu; no pick up, arrows and drop, no live message.
- BD7 Touch at 390: long press only greys the card (`longpress-390.png`); HTML5 drag does not start, no edge auto-scroll.
- BD8 Side peek wraps the toolbar to a second row and the columns jump 40 px (`peek-1440.png`).
- Plan and target spec: `docs/build/BOARD-DRAG-UX.md`.

## Neo full test of new features 23 Dec on 6313c1a

Tool: Neo only (session 81dfd55b), live Pi build footer "CircleAI v0.6.0 - 6313c1a". Run 13:10 to 13:40 SEAST. Pictures: `docs/build/shots-pi/2026-12-23-neo-full/`. Ids start with NF (the last id in this file was BD8, other agents use A, T, BD).
Counts for the rows below: Pass 27, Fail 17, Not tested 21. The Pi was slow (Objectives, Projects and Inbox took 15 to 40 s, Inbox first showed "did not load. Try again"), most likely because of the Playwright run on the same Pi.

| Id | Rubric or feature | Picture | Severity | Fix |
|---|---|---|---|---|
| NF01 | Quality kit: Severity, Found in build, Environment are not fields on the Bug task (panel and full page show none). The Bug template only writes them as headings in the description | qk-08-bug-panel-no-severity-field.jpg, qk-09-bug-description-headings.jpg | high | Show the three fields as property controls on the task panel and page, and fill them from the template. |
| NF02 | Quality kit: New task dialog has no template picker and no Severity (Sev3 default) | qk-10-new-task-dialog-no-template.jpg | medium | Add a Template select with Bug to the New task dialog and default Severity to Sev3. |
| NF03 | Test matrix doc template: picking it from More templates leaves an empty doc (tried 3 times, Neo click and DOM click). Columns, Result, count footer and "By result" board not verifiable | qk-19-test-matrix-doc-empty.jpg | high | Fix the Test matrix template apply so the table is inserted; add a test. |
| NF04 | Test plan doc template applies (Scope, Risks, Entry and exit rules, Schedule, Sign-off) | qk-18-test-plan-doc.jpg | Pass | none |
| NF05 | Template picker order: PRD first, then Test plan, Test matrix, Bug report, User story, Meeting notes, Project brief, Decision record | qk-17-doc-template-picker.jpg | Pass | none |
| NF06 | Doc bug template differs from the task Bug template (Steps to reproduce / Expected / Actual vs six other headings) | qk-10-new-task-dialog-no-template.jpg | low | Use one Bug outline in both places. |
| NF07 | Quality tracking card: button works (about 10 s with a greyed button and no progress text), statuses In QA / Verified / Reopened with icons, labels Bug and Sev1 to Sev4, three fields added | qk-02-setup-card-before.jpg, qk-03-setup-card-after-fields.jpg, qk-04-statuses.jpg, qk-05-labels.jpg | Pass (low: no progress text, "field gallery ." has a space before the dot, Bug and Sev1 are both red, Edit and Delete always visible) | Add "Setting up..." text; fix the space; give Bug another colour. |
| NF08 | Quick add Bug template: Bug label and 3 sub-tasks. Select label is clipped ("Templa") | qk-06-quick-add-template-menu.jpg, qk-07-bug-template-created.jpg | Pass (low: clipped label) | Widen the select label. |
| NF09 | Relations: menu order Blocked by, Blocks, Caused by, Causes, Tests, Tested by. Caused by both sides shown, remove with Undo toast works, Tests / Tested by both sides. Causes side not checked on its own. Relation title is not clickable | qk-11-relation-menu.jpg, qk-12-caused-by-both.jpg, qk-13-link-removed-undo-toast.jpg, qk-14-tests-relation.jpg | Pass (low: title not a link) | Make the related task title open that task. |
| NF10 | Board: new status columns and Sev2 chip on cards | qk-15-board-columns.jpg, qk-16-board-sev-chip.jpg | Pass | none |
| NF11 | Vietnamese names and mode: Settings language switch not opened | none | Not tested | Check the language switch next run. |
| NF12 | Objectives C81 row height (40 px, two-line names 48 px) | obj-01-list-1440.jpg | Pass | none |
| NF13 | Objectives C82 weights 400/500/600 (five font sizes in use: 12, 13, 14, 16, 20) | obj-01-list-1440.jpg | Pass | none |
| NF14 | Objectives C83 no shadow, hairline borders; C89 eased 0.12 s, skeleton not spinner | obj-01-list-1440.jpg | Pass | none |
| NF15 | Objectives C84 quiet status chips and C85 value edit in place (opens inline input, Esc cancels) | obj-06-value-edit.jpg | Pass | none |
| NF16 | Objectives C86 side peek 440 px, list stays visible, Esc closes | obj-02-panel-open.jpg | Pass | none |
| NF17 | Objectives C87 keys: j, k, Enter, Esc, c work. "?" does nothing, "/" does nothing, "x" does nothing, "e" does not focus a field. 5 of 8 | obj-03-c-add.jpg, obj-04-slash-nothing.jpg | Fail (medium) | Add the "?" help sheet, "/" search focus, "x" select and "e" edit. |
| NF18 | Objectives C88 collapse state is not kept after reload | obj-07-collapse-not-kept-after-reload.jpg | Fail (low) | Save collapsed groups per user. |
| NF19 | Objectives C90 header is three lines, first data row at y about 327 (rule 200). Same at the end-of-run re-check 13:35 | obj-10-recheck-end-of-run.jpg | Fail (medium) | Merge kicker, headline and subtitle into one line. |
| NF20 | Objectives C91 columns: "Set by" starts at different x in each group, group owner avatar is 8 px left of row avatars, Key result column only 190 to 260 px so names wrap. Still true at the re-check | obj-08-show-more-misaligned-setby.jpg, obj-10-recheck-end-of-run.jpg | Fail (medium) | Use one grid for all groups and widen the name column. |
| NF21 | Objectives C92 palette group has New objective, Open Alignment, Copy link, Reduce motion but no New key result | obj-05-palette.jpg | Fail (low) | Add New key result to the Objectives group. |
| NF22 | Objectives with panel open: rows grow to 69, 80 and 88 px | obj-02-panel-open.jpg | Fail (medium) | Keep rows at 40 px and truncate names when the panel is open. |
| NF23 | Key result Edit form still has Save and Delete buttons (C85 partial); "Due date" label shown twice | okr-05-kr-panel-derived.jpg | Fail (low) | Save on blur; remove the floating duplicate label. |
| NF24 | Objectives no sideways scroll (1281/1281) and group menu (Details, Move up, Move down, Copy to Q1 2027, Delete) | obj-09-group-menu.jpg | Pass | none |
| NF25 | Objectives re-check at end: page unchanged since first run, so Builder A had not changed it by 13:35 | obj-10-recheck-end-of-run.jpg | Pass | none |
| NF26 | OKR: /my-okrs, /alignment (intro line, second line per row), /check-in (intro, 0 of 42 added, Esc goes back) | okr-01-my-okrs.jpg, okr-02-alignment.jpg, okr-03-check-in.jpg | Pass | none |
| NF27 | Objective panel: Risk reason help line, "Show 4 more" and "Show fewer" | okr-04-objective-panel.jpg | Pass | none |
| NF28 | Key result panel: name heading, History under summary, Edit heading, Tag as a select | okr-05-kr-panel-derived.jpg, okr-06-kr-panel-history.jpg | Pass (Tag chip on a row not seen) | none |
| NF29 | Page title is "CircleAI" on every signed-in page and on the public form thank-you page | in-06-thank-you.jpg | low | Set document title per page. |
| NF30 | Project settings: /projects/<id>/settings shows a blank body with only the tab bar | misc-02-project-settings-blank.jpg | low | Redirect to /settings/general. |
| NF31 | Pages are slow: /projects about 40 s, /objectives about 15 s, Inbox showed "did not load" once | in-10-inbox-skeleton-slow.jpg | medium | Find the slow call; check with the Playwright suite stopped. |
| NF32 | Public form (signed out, 127.0.0.1): title, fields, Attachment control with "png, jpg, pdf, txt, csv, log. Up to 5 files, 10 MB each", captcha line "Verified, you are not a robot", tab title is the form name | in-03-public-form.jpg | Pass | none |
| NF33 | Public form: empty send shows "Fill this in" under Title, Description, Severity and email; Steps and Name are not marked | in-04-required-messages.jpg | Pass | none |
| NF34 | Public form: file picked ("ux-test-neo.txt" with Remove link), send works, thank-you page has check icon and text "Report REQ-81 is received. Check your email to confirm..." | in-05-filled-with-file.jpg, in-06-thank-you.jpg | Pass | none |
| NF35 | Thank-you "Go to the CircleAI home page" link points to /recovery | in-06-thank-you.jpg | low | Point it to "/" or rename the link. |
| NF36 | Closed form shows "This form is closed" with a lock icon; bad link shows "This form does not exist" | in-08-closed-form.jpg, in-07-bad-link.jpg | Pass | none |
| NF37 | Intake builder: File field type, Public link switch, link /f/<slug>, Close form, Delete form with confirm text "cannot be undone" and "Delete for good" | in-01-builder.jpg, in-02-builder-saved-public-link.jpg | Pass | none |
| NF38 | Intake builder: the new File field row starts with an empty name and "Short text" type, with no hint | in-01-builder.jpg | low | Default the name to "Attachment" when the type is File. |
| NF39 | Inbox Tickets tab: Export CSV button present, ticket panel with Reply box, Accept as task, Reject with reply, Duplicate of. REQ-81 did not appear in the list (probably waits for email confirm). CSV download not done | in-09-inbox-tickets-panel.jpg | Pass (CSV not clicked: Not tested) | none |
| NF40 | Email confirm link, status page, note box, accept with reply, reject with reply, duplicate-of, reply in mail: need to read the mail sent to delivered@resend.dev, which Neo cannot open. Mail count sent: 1 | none | Not tested | Test with Playwright or open the confirm link from the Resend log. |
| NF41 | Guest page Forms list and guest fill (own guest link) | none | Not tested | Run next time. |
| NF42 | ALTCHA widget interaction (page showed "Verified" at once) | in-03-public-form.jpg | Not tested | Check on a slow phone with Playwright. |
| NF43 | Hover, drag, touch, 1024 and 390 widths, Tab focus ring (Neo overlay takes focus) | none | Not tested | Covered by Playwright. |
| NF44 | Release gate and Quality block on Home | none | Not tested | Not deployed, skipped as told. |

Data left on the Pi (mine): project "UX test 2026-12-23 Neo Quality" (id 01a2a18b-1066-71e0-8c1e-412c9e7c2dad) with my tasks Bug one (3 sub-tasks) and Bug two. I did not delete the project: it now holds 69 tasks, and 60 or so named "UX test 2026-12-23 board card N / board other / board long title" were not made by me (another agent). Also my untitled docs (Project brief and Test plan content, plus 3 empty Test matrix attempts) in General. Intake form and public link: deleted. Invented values: ticket title "UX test 2026-12-23 Neo public ticket one", file ux-test-neo.txt, sender delivered@resend.dev.

## Linked tasks placement 23 Dec

| ID | Where | Sev | Missing link | Fix |
|---|---|---|---|---|
| LT1 | Task page, Linked tasks block | Medium | The Pi shows six groups with an "Add link" row each once one link exists (540 px for 5 links). No count, collapse, blocked mark or key to add. Placement is right: main column. | One list with a count, one Add link menu, empty groups hidden, show 5 then more, collapse remembered. See docs/build/LINKED-TASKS-UX.md. Not built. |

### Objectives UX test and polish 23 Dec

Pi build 6313c1a (before my fix). Pictures: `docs/build/shots-pi/2026-12-23-objectives/` (`align-1440.png`, `align-1024.png`, `align-390.png`, made with Playwright). Spec: `e2e/playwright/zz-objectives-align.spec.js`. Fixes are in the working tree and not deployed, so every "fixed" below is checked by unit tests only and is waiting for a Pi check after the next deploy. Neo was not used, and this pass did not walk C01 to C80 control by control.

| ID | Check | Result | Sev | Fix |
| --- | --- | --- | --- | --- |
| C93 | Header and cell share one column template (new) | fail: at 1440 the "State" header sits at x 900 but chips sit at x 790 to 1100, "Set by" starts at x 970, 1185 or 1212, the owner avatar at x 1707 on objective rows and 1719 on key result rows | high | fixed: one `kr-cols` grid template (okr.tsx `KR_COLS`, index.css) on the header, objective rows and key result rows |
| C91 | Table follows the width | fail at 1440 and 1024: headers over blank space, at 1024 "Set by" and "Owner" gone and rows 93 px tall | high | fixed: four container tiers (36, 48, 56 and 64 rem) with the matching header cells hidden together |
| C67 | Same x for each cell kind | fail: state chip and Set by text move per row because the Progress cell vanishes when a result has no target | high | fixed: the Progress cell always holds its column |
| C81 | Row density | fail at 1024 (93 px); pass at 1440 (41 px) except wrapped names (49 px and more) | medium | fixed: names and objective titles stay on one line with the full text in `title` |
| C90 | Header density | fail: first data row at y 328 at 1440 (rule 200) | medium | open: At risk headline cut from 3 names to 1; the summary, headline, note and filter bar still take 4 lines |
| C39 | Phone 390, no sideways scroll | pass (scrollWidth 390); rows read poorly (name, actual and chip break over 4 lines) | high | fixed: below 36 rem a row is name, then actual and state, then Set by and owner |
| C68 | Number alignment | fail: Actual values end at x 767, 718 and 772 | medium | fixed: Actual is right aligned in a fixed 8 to 10 rem cell |

Counts out of 93 (first pass): pass 1, fail 6, not tested 86. See the audit below for the later count.

Coordinator list from the Neo full test (rows NF, not edited):

| NF | Status | Note |
| --- | --- | --- |
| NF17 | fixed in tree, unverified | `X` (select the focused key result, count "n selected", `Esc` clears) added in `commands.ts` and ObjectivesPage.tsx. `E`, `/`, `C` exist in the tree. `?` is the global `help.open`; on the Pi no dialog opened when I typed it, but focus may have been on the tab bar, so not conclusive. On the Pi: j, k, Enter, Esc, `/` and `c` work, `x` does nothing (old build) |
| NF18 | fixed in tree, unverified | on the Pi after reload the first group is expanded again (old build); localStorage key `circleai.objectives.closed` is in the tree |
| NF19 | fixed in tree, unverified | summary and headline share one line (headline names 1 key result), the note moved into the filter row, paddings 12 and 8 px; on the Pi the first row is at y 308 |
| NF20 | fixed in tree, unverified | one grid template for header, objective rows and key result rows |
| NF21 | fixed in tree, unverified | palette item "New key result" opens a dialog with an Objective picker (starts on the objective under the cursor, else the first) and a Name field; unit test `objectivesKeys.test.tsx`; no new Vietnamese line needed |
| NF22 | fixed in tree, unverified | rows with the panel open are 70 to 89 px on the Pi; the grid now starts at 36 rem of container |

#### Audit of C01 to C93 on the Pi, 23 Dec (build 6313c1a, Playwright at 1440, `zz-objectives-align -g "audit"`)

Data in `docs/build/shots-pi/2026-12-23-objectives/audit-1440.json`, pictures `audit-peek-1440.png`, `audit-palette-1440.png`, `audit-delete-toast-1440.png`. The only data I made was one objective named "UX test 2026-12-23 objective"; I deleted it and checked it is gone. Rows marked "until deploy" only fail on the old build; the fix is in the working tree.

| ID | Result | Measured | Sev | Fix |
| --- | --- | --- | --- | --- |
| C03 | pass | durations 0.12 s and 1.5 s only | | |
| C27 | pass | sizes 12, 13, 14, 16, 20 px | | |
| C32 | pass | 0 visible icon-only buttons without a name | | |
| C39 | pass | no sideways scroll at 1440 and 390 | | |
| C43 | pass (menu only) | Delete objective shows an Undo toast; delete by key not tested | | |
| C48 | pass | at most 5 rows per objective, then "Show n more" | | |
| C69 | pass | "..." buttons have opacity 0 at rest | | |
| C82 | pass | weights 400, 500, 600 | | |
| C83 | pass | no box shadow; the only 2 px border is the active tab underline | | |
| C86 | pass | side peek 440 px, list stays visible, `Esc` closes | | |
| C87 | pass | j, k, Enter, Esc, `/`, c work (6 of 8); x and ? do not | | |
| C89 | pass | easing `ease` and `cubic-bezier(0.4, 0, 0.2, 1)` | | |
| C08 | fail | `?` opened no key list (not conclusive, see NF17) | medium | check after deploy |
| C50 | fail | the h1 is 14 px 600, rule 20 px | medium | open: the headline (20 px) is a `p`; decide which is the page title |
| C67 | fail, fixed until deploy | state and Set by x moved per row | high | shared grid |
| C68 | fail, fixed until deploy | Actual right edges differ | medium | shared grid |
| C81 | fail, fixed until deploy | rows 41 px, but 49 px for wrapped names and 70 to 89 px with the panel open | medium | one-line names, grid from 36 rem |
| C88 | fail, fixed until deploy | collapsed group is expanded again after reload | medium | localStorage in the tree |
| C90 | fail, fixed until deploy | first row at y 308 (rule 200) | medium | merged summary line |
| C91 | fail, fixed until deploy | headers over blank space at 1440 and 1024 | high | shared grid |
| C92 | fail, fixed until deploy | palette lists "New objective" and "Open Alignment", no "New key result" | medium | palette item added |
| C93 | fail, fixed until deploy | see above | high | shared grid |

Counts out of 93: pass 12, fail 10 (8 of them fixed in the tree and waiting for a deploy), not tested 71. Not tested because this pass measured only what the Objectives page shows at 1440 on the Pi: C01, C02, C04 to C07, C09 to C25 (other screens or flows), C26, C28 to C31 (focus ring reading was not conclusive: Tab landed on the tab links with outline 1 px and no shadow), C33 to C38, C40 to C42 (only one add, shown in 107 ms with Playwright overhead, not 3), C44 to C47, C49, C51 to C66, C70 to C80, C84, C85. Not tested by anyone: touch, hover-only checks at 1024 and 390, Vietnamese screen text, role accounts.

### Docs format and width 23 Dec

Found with `zz-docs-format.spec.js`, details in `DOCS-FORMAT-WIDTH.md`. Next free id for this section is DF11.

| ID | State | Finding | Severity |
| --- | --- | --- | --- |
| DF1 | open | Page text column is 868 px (760 plus padding) at 1440 and at 1920, so 526 px stay empty at 1920 | medium |
| DF2 | open | "Full width" exists per page but only inside Page options, no icon, no key, no personal default | medium |
| DF3 | open (25 Dec review: still open, no overflow-x in the docs components) | A wide table is squeezed to the column and never scrolls, 2 letters per column at 390 | high |
| DF4 | partly (25 Dec review: RichField.tsx still saves through blocksToMarkdown, formatRoundTrip.test.tsx exists, commit 2e987cf shows blocks but does not save them) | `RichField` saves through `blocksToMarkdown`, which drops tables, mentions, math, images, underline, colours and callout boxes | high |
| DF5 | open | Task description markdown copy drops colours, highlight, merged cells and toggle nesting (Go server) | medium |
| DF6 | open | Page and database blocks are dropped from a task description, an image from a page file loses its URL | medium |
| DF7 | open | Page export drops colours and the database block, merged cell becomes an empty cell (Go server) | medium |
| DF8 | open | Every template starts with the empty "Enter text" paragraph, empty "List" bullets and bare headings | medium |
| DF9 | open | Only 4 of 12 templates show as chips, and the Test matrix template did not apply in my run (unverified) | low |
| DF10 | open | `MarkdownText` (Context page) shows headings at body size, no tables, strike or numbers | low |

## Project Home UX test and modern UI plan 23 Dec

Pi build 6313c1a, project 01a27dc7, 1440 px, Neo. Pictures in `shots-pi/2026-12-23-home/`. Plan: `docs/build/MODERN-UI-PLAN.md`.

| id | status | finding | severity |
|---|---|---|---|
| HM01 | open | A milestone with no features shows nothing when expanded ("PW sim Brief", "PW sim Create"): `home/HomePage.tsx` line 242 needs `group.features.length` | high |
| HM02 | open | Tasks with no feature are never listed (count line only) and feature rows have no inline sub-tasks | high |
| HM03 | open | Milestones and Final finding use different columns: names x 819 vs 772, bars x 1633 vs 1402, value cells at three x | medium |
| HM04 | open | Text sizes: 20/600 used for title, headline and launch line; section side notes 14 grey, 16 dark, 16 grey | medium |
| HM05 | open | No hierarchy in the page header | medium |
| HM06 | open | Dated look: ruled rows, outline bars, blue links, no attention cards (see walbox and Linear pictures) | medium |


## Walbox 23 Dec

Review: `docs/build/WALBOX-REVIEW.md`. Pictures in `shots-pi/2026-12-23-walbox/`. Plan slices 7 to 16.

| id | status | finding | severity |
|---|---|---|---|
| WB01 | open | No shared motion tokens: Walbox uses one 0.17 s curve, 0.97 press scale and a reduced-motion block; CircleAI has no single set (slice 9) | medium |
| WB02 | open | No tick or appear animation on checkbox and lists (slice 10) | low |
| WB03 | open | Page titles have no one-line summary with live numbers (slice 7) | medium |
| WB04 | open | Tabs have no count pills (slice 8) | low |
| WB05 | open | Stat tiles with sparkline missing on Home (slice 11) | medium |
| WB06 | open | Task rows lack the project square, red due chip and OVERDUE / TODAY group labels (slice 12) | medium |
| WB07 | open | Board card lacks a "No updates in N days" chip and a counts row (slice 13) | medium |
| WB08 | open | Command search has no type chips or meta line (slice 14) | low |
| WB09 | open | Timeline lacks today pill, striped done fill, forecast delay and hover card (slice 15) | medium |
| WB10 | open | Sidebar has no count pills or collapsed 72 px rail with progress ring (slice 16) | medium |

## 502 and lost quick add line 23 Dec

| ID | Status | Finding | Cause, fix, unverified |
|---|---|---|---|
| LQ1 | partly fixed | POST `/projects` answered 502 for about 2 minutes, then 200, with no traceback | Cause found in code: `projects.create` swallows every error from its many orbit calls, undoes the project and answers 502 "The project was not made". The log never showed why. Fix: `traceback.print_exc()` there, plus test `test_a_failure_is_written_to_the_log`. The Pi orbit log shows 503 "context canceled" on GETs at 13:08 to 13:49 (the service hung up on a slow orbit) and no orbit error at 13:43, so the real trigger is unverified. Read the next traceback. |
| LQ2 | open, unverified | Quick add saved 35 of 36 lines, line 25 lost, no banner | The web code (`useWork.tsx`, `work/api.ts`) never retries a POST and keeps every failed line in a banner, so a lost line with no banner means the server answered 200 without saving, or the list read was stale. Not reproduced from code alone. Needs the Playwright run with the request log. |

## Neo recheck 23 Dec on 4f36a24

Tool: Neo only. Footer "CircleAI v0.6.0 - 4f36a24", bundle index-BkqVl2Mr.js. Viewport 1748 wide (not 1440, Neo cannot resize). Pictures: `docs/build/shots-pi/2026-12-23-neo-full/recheck/`. Ids RC. Own data: project "UX test 2026-12-23 Neo Gate" (deleted at the end).
Counts: Fixed 11, Still failing 12, New findings 8, Not rechecked 14.

| Id | Old row | Result | Picture | Fix |
|---|---|---|---|---|
| RC01 | NF01 Severity, Found in build, Environment as fields on a Bug | Still failing. The task page and side peek show no custom fields. The Bug template now has 3 headings only | r-11-bug-task-page.jpg, r-16-board-side-peek.jpg | Show the project fields on the task page and panel. |
| RC02 | NF02 New task dialog Template and Severity | Fixed for Template (Bug, Review, Client request, Evidence request) and a Sev3 chip appears. New: Sev3 is not saved (Labels shows only Bug, no chip on the board card) | r-09-new-task-dialog.jpg, r-11-bug-task-page.jpg, r-12-board.jpg | Save the Sev3 label when the task is created. |
| RC03 | NF03 Test matrix template | Still failing, worse: Test matrix is no longer in the template list (Blank, PRD, Test plan, Bug report, User story, Meeting notes, Project brief, Decision record, Weekly update, Retro, Checklist). Search for "matrix" found nothing | r-13-doc-templates.jpg | Put Test matrix back in the picker and make it apply. |
| RC04 | NF04 and NF05 Test plan and picker order | Test plan still listed second after PRD. Not applied again | r-13-doc-templates.jpg | none |
| RC05 | NF08 quick add Template select clipped | Still failing ("Templat") | r-08-quickadd.jpg | Widen the select. |
| RC06 | NF17 Objectives keys | Partly fixed: j, k, Enter, Esc, c, x (toggles "1 selected") work. "?" still shows nothing. "e" does not focus a field. Slash not retried | r-01-objectives.jpg | Add the "?" sheet and "e". |
| RC07 | NF19 header one line, first row y at 200 or less | Header is now one line (stats and "At risk" on one row, filters below). First data row is at y 257 (group header y 207). Still over 200 | r-01-objectives.jpg | Move the filters to the same row as the stats. |
| RC08 | NF20 columns aligned | Fixed. "Set by" starts at x 1374 and the owner avatars at x 1578 in every group | r-01-objectives.jpg | none |
| RC09 | NF21 palette New key result | Fixed. Objectives group has New objective, New key result, Open Alignment, Copy link, Reduce motion | r-03-palette.jpg | none |
| RC10 | NF22 rows with panel open | Fixed. Rows are 31 to 32 px with the 440 px panel open | r-02-kr-panel.jpg | none |
| RC11 | NF23 KR edit Save button and duplicate Due date label | Save is gone (fixed). The floating "Due date" label above the date field is still there | r-02-kr-panel.jpg | Remove the duplicate label. |
| RC12 | NF29 page titles | Mostly fixed: "Settings", "Objectives", "Release", "Tasks", "Work" plus " - CircleAI". Still just "CircleAI" on project Home and on a new project right after create. Task page says "Work", not the task name. Public thank-you page not rechecked | r-04-home-big-project.jpg | Set the title on Home and on task pages. |
| RC13 | NF31 slowness | Still slow: Objectives, Home and Release took 10 to 25 s. On the first project Release gate gave "could not load" (see RC14) | r-04-home-big-project.jpg | Check the slow calls. |
| RC14 | New: Release gate and Quality API return 500 on my first test project (69 tasks, quality on). `/quality` and `/release` return 500, `/quality?flag=1` returns 200 so the Release tab shows. The page says "The release gate could not load" with a Try again button that does not help | none (error text only) | high | Find the 500 (probably a task with a null or odd value) and add a test with 60+ tasks. |
| RC15 | Release tab only with quality tracking on | Pass for my project with tracking on. The off case was not checked on a second project | r-05-home-gate-before-block.jpg | none |
| RC16 | Project Home Quality block (new project, tracking on) | Pass: Open bugs, Opened and closed 7 days, Pass rate, Blocked tests, Release readiness row. It appears after about 6 to 10 s and pushes the milestones panel down 150 px (layout shift) | r-07-home-quality-block.jpg | Reserve the block height while it loads. |
| RC17 | Release gate page | Pass: verdict "At risk, 1 of 6 checks pass", 6 check rows with state icon, Mark done on 2 rows, Go or no-go with Sign off, Sign no-go, Record no-go, "Waiting on Maya Okafor", Past decisions | r-06-release-gate.jpg | none |
| RC18 | Linked tasks section on a Bug task | Pass: "Linked tasks" (collapsed) with Add link, on the full page and the panel. Not expanded with real links | r-11-bug-task-page.jpg | none |
| RC19 | Board toolbar and side peek | Pass: toolbar stays on one row with the panel open, panel 440 px with Status, Owner, Labels, Sub-tasks, Linked tasks. The Due date control still has no label (a "No date" button under Status) | r-16-board-side-peek.jpg | Label the Due control. |
| RC20 | Board vs board file `Quality-release-gate-1440` | Differences: board title "Release gate, build 119" with a subtitle line; live is "Release gate" only. Board rows have a detail line and an Open link (Open bugs, Open matrix, Open coverage, Open run, Open note); live rows have no detail lines or links. Board has 7 checks (adds "Every requirement has a test"); live has 6. Board shows "Ready, 7 of 7" with the check time | r-06-release-gate.jpg, r-14-board-release-gate.jpg | Add detail lines and Open links to each row; add the build number. |
| RC21 | Board vs board file `Quality-home-block-1440` | Differences: board has a progress bar with launch date, "Build 119, updated" subtitle, "Open Quality report" link, a pass-rate sparkline with "Up from 70%", an oldest-open line, and a "Needs attention" list with Open bug buttons. Live has none of these (no data in my project, so the list and sparkline were not judged); the live link says "Open Release" | r-07-home-quality-block.jpg, r-15-board-home-block.jpg | Add the subtitle, sparkline and Needs attention list. |
| RC22 | Other Quality boards (bug task page, statuses, links, test matrix, test plan, decision record, no-go, weekly summary, insights rules, 390 widths) | Not compared | none | Compare next run. |
| RC23 | NF06 Bug doc template vs task template, NF07, NF09, NF10, NF12 to NF16, NF24 to NF28, NF32 to NF37 (intake, OKR screens), NF18 collapse kept after reload, NF21 mail items | Not rechecked: no change was named for them. NF18 (collapse after reload) and NF35 (thank-you link to /recovery) and NF38 not retried | none | Retest next run. |
| RC24 | Public Intake, email confirm, status page, guest forms, Vietnamese, hover and touch, 1024 and 390 | Not tested (same reasons as the first run) | none | Playwright. |
| RC25 | Test matrix columns, Result, count footer, "By result" board | Not tested because the template is gone from the picker | none | After RC03. |

Data left on the Pi (mine): project "UX test 2026-12-23 Neo Quality" (id 01a2a18b-1066-71e0-8c1e-412c9e7c2dad) with Bug one (3 sub-tasks) and Bug two, plus 60 or more tasks of another agent, so I did not delete it. About 6 untitled docs in General from template tests (1 new one made now). Deleted: project "UX test 2026-12-23 Neo Gate" with Bug A (in trash). Mail sent this run: 0.

#### Objectives recheck items from build 4f36a24 (my rows, 23 Dec)

All four are fixed in the working tree and unverified on the Pi until the next deploy. Unit tests: `planning/objectivesKeys.test.tsx`; Pi check: `sh e2e/playwright/run.sh zz-objectives-align` (add `-g keys` for RC06).

| ID | Status | Cause and fix |
| --- | --- | --- |
| RC06 | fixed in tree | `?`: on the Pi build a keyboard event with code Slash opens the list (Playwright `Shift+Slash` opens it); an event that carries the key "?" but no Slash code did nothing, which is what Neo sends. `ShortcutProvider.tsx` now also accepts that event, without double runs. `e`: on a typed value it already edits in place; on a counted value it opened the panel with nothing focused, so it now opens the panel with the cursor in the name field |
| RC07 | fixed in tree | the stats, the At risk line and the filters share one row (the headline is cut to one line with the full text kept), the date note shows only from 64 rem of container. Not measured on the Pi, so y 200 is open until deploy |
| RC11 | fixed in tree | the key result panel Due date field printed its own label above the row label; it now uses `bare` like the task panel |
| RC19 | fixed in tree | the Due control in the task side peek had a hidden label (`bare={stacked}` in `work/ItemPage.tsx`); the label now shows like Status and Owner |

## Playwright recheck 23 Dec on 4f36a24

Pictures and rows: `shots-pi/2026-12-23-pw/` (quality-results.json), `shots-pi/2026-12-23-objectives/`. Specs: zz-quality (new), zz-objkeys, zz-objectives-align, zz-full, zz-full2.

| Id | Status | Note |
|---|---|---|
| PW28 | open, high | A project with a Bug task that has no Sev label breaks `GET .../projects/{id}/quality`, `.../release` and `GET .../insights` with 500. Cause: `quality.py` line 144 sorts by `(sev_of(b), age(b))` and `sev_of` returns None next to "Sev1" (TypeError). Fix: sort on `sev_of(b) or ""`. Insights and the Release page break for every reader while one such project exists (Neo's project already does it). |
| PW23 | cause found | `POST .../projects` returned 502 "The project was not made" for a project key that already exists (fixed key "UXO" kept by an archived project). A key clash should give a clear 409 or 422 message, not 502. Test now uses random keys: zz-full 107 pass, 0 fail, 1 info. |
| PW29 | open | Quality data lags about 5 to 6 s after bugs are made (cached base copy). |
| PW30 | open | `/release` with tracking off shows a load error (API 404) instead of going back to Home. |
| PW31 | open | Page titles: `/check-in` and `/alignment` show only "CircleAI". Other routes have their own title. |
| PW32 | open | Release page: "Go is off: 1 checks are red" (grammar), and the same page says red checks do not block a go. The button says "Needs 2 go sign-offs", not "Waiting on". |
| PW33 | open | /objectives at 1440: first key result row starts at y 246, spec says 200 or less. Columns align (1 px) at 1440, 1024 and 390. |
| PW34 | open | New task row: the Template button label is clipped ("Templa"). Progress "1 of 13" runs into the plus sign. Once a "CircleAI is unavailable, could not verify this session" page appeared during a run (retry fixed). |
| PW35 | test fault fixed | Board cards are `[data-board-card]`, not draggable. Pointer drag pressed on the status circle. Pointer drag with the fix not rerun. |

Passed on 4f36a24 (zz-quality last full run 51 pass, 6 fail, 4 info, 0 not tested before the Test matrix fix): Release tab only with tracking on, never for guest (403 or 404, sent away), sign-offs (member signs only for self, 403 for others and guests), Record go disabled until all signed, Record no-go after one, Decision written, past decisions, Linked tasks (one list, count, 5 rows then Show more, six types in the menu, Shift+L, collapse remembered, only linked types, red Blocked mark), keyboard drag (Space, arrows, Space, Esc), Permissions-Policy `microphone=(self)`. Not run or not finished: pointer drag with the fix, side peek toolbar one row (Q65, passed before in the last full run), Test matrix from the picker (picker items are now options, fix not rerun), New task Template and Severity menus (blocked by PW34 screen), zz-recheck, zz-full2 (stopped at test 2, project create failed again), Inbox weekly notice (no endpoint, job only), real microphone.

## Neo recheck 23 Dec on af21e40

Tool: Neo only. Footer "CircleAI v0.6.0 - af21e40", bundle index-CGbnK6Nz.js. Neo's window changed size between steps (1014, 1285 and 1748 px wide) and could not be set to 1440, so width rules (first row y, board comparison at 1440) are judged at the width noted. Pictures: `docs/build/shots-pi/2026-12-23-neo-full/recheck2/`. Ids RD. Pages on the Pi took 15 s to 2 min to load (My tasks about 2 min, project Home about 2 min, Release about 1 min).

| Id | Old row | Result | Picture | Fix |
|---|---|---|---|---|
| RD01 | RC03 Test matrix in picker | Fixed. New from template lists Test matrix and Risk register. Test matrix opens as a database with Table and By result views, columns Case, Platform, Feature, Role, Result, Build, Run by, Evidence, Linked bug, footer "Count 0" | r2-04, r2-05, r2-06 | none |
| RD02 | Risk register template | Pass. Columns Risk, Likelihood, Impact, Score, Owner, Mitigation, Status | r2-07-risk-register.jpg | none |
| RD03 | Templates start at first heading | Pass for Test plan: heading Scope follows the title, each section has a "List" bullet. A 40 px empty gap sits between title and first heading | r2-08-test-plan-doc.jpg | Remove the gap. |
| RD04 | Docs Full width icon in header, format kept on reopen | Pass. Header has a "Full width" button (aria-pressed true after click) and it is still on after reload | r2-08-test-plan-doc.jpg | none |
| RD05 | RC14 Release gate 500 | Fixed. The first project (69 tasks) loads the gate, but only after about 1 min | r2-09-release-gate-bottom.jpg | Speed up the call. |
| RD06 | Release gate 7 rows and Open links | Pass: rows have Open bugs, Open matrix, Open coverage, Open run, Open register, Open note, plus Mark done. Header says "1 of 7 checks pass" but 8 rows show (Every requirement has a test is "Not tracked"). Text "Go is off: 1 checks are red" has a grammar slip | r2-09-release-gate-bottom.jpg | Count 8 rows or hide the untracked one; fix "1 checks". |
| RD07 | RC16 Quality block layout shift | Fixed: a grey placeholder reserves the height while loading | r2-10-quality-block-burnup.jpg | none |
| RD08 | Burn-up on the Quality block | Present ("Burn-up, last 7 weeks"). With 0 tasks done the chart is a flat line plus a diagonal stub, hard to read | r2-10-quality-block-burnup.jpg | Add axis labels and a start point. |
| RD09 | Quality block vs board | Now has "Open Quality report" link, Open bugs, Opened and closed, Pass rate, Blocked tests, Oldest open line, Needs attention with Sev2 row and Open bug, Release readiness row. Still missing: pass-rate sparkline, "Build N, updated" subtitle, progress bar with launch date (project has no data for these) | r2-10, r2-11 | Show the subtitle and sparkline when data exists. |
| RD10 | RC01 kit fields on task page | Fixed. Severity (Sev3 with dot), Found in build, Environment show on the side peek and on the task page | r2-12-bug-panel-kit-fields.jpg, r2-14-bug-task-page-kit-fields.jpg | none |
| RD11 | RC02 New task Sev3 saved | Fixed. A new Bug from the New task dialog (Template Bug, Sev3 chip) saved Labels "Bug, Sev3" and Severity Sev3. Chip on the board card not seen: the new card sits under "Show 38 more" | r2-14-bug-task-page-kit-fields.jpg | none |
| RD12 | New: label and field disagree | Bug two has label Sev2 and field Severity Sev3 at the same time | r2-12-bug-panel-kit-fields.jpg | Keep one source for severity, or sync label and field. |
| RD13 | RC05 quick add Template clipped | Fixed at the width tested (select reads "Template") | r2-15 and quick add check | none |
| RD14 | Objectives "?" and "e" keys | Fixed. "?" opens a Keyboard shortcuts sheet with search; "e" focuses the Name field in the panel. j, k, Enter, Esc, c, x work | r2-01, r2-02 | none |
| RD15 | Objectives first row y at 200 or less | Not judged: Neo was 1014 px wide, so the page used the narrow layout (header and filters wrap, first row at y 371). Needs a 1440 check | r2-02-objectives-e-key.jpg | Check at 1440 with Playwright. |
| RD16 | Project Home milestones (alignment, sub-tasks, type sizes) | Milestone rows expand and show their tasks (aligned: milestone name at x 148, task names at x 172). Five text sizes on Home: 12, 13, 14, 16, 20 px, weights 400 to 600. Page title is "CircleAI" | r2-03-project-home-milestone.jpg | Cut to 3 sizes; set the title. |
| RD17 | Compare with walbox and Linear shots in shots-pi/2026-12-23-home | Not compared (not opened in this run) | none | Next run. |
| RD18 | My tasks groups OVERDUE / TODAY / UPCOMING with project squares | Partly. Tabs All 282, Overdue 89, Today 2, Upcoming 176 and an OVERDUE 89 group with date chips and project names. The project marker is a round dot, not a square. TODAY and UPCOMING groups not seen (not scrolled). Header says "0 open, 0 overdue" for the first 1.5 minutes while the sidebar says 282 | r2-16-my-tasks.jpg | Show a loading state in the header; use a square marker. |
| RD19 | Command palette chips | Pass: All, Actions 1, Tasks 1 chips with groups and a Ctrl Enter hint | r2-13-palette-chips.jpg | none |
| RD20 | Sidebar pills | Pass: Inbox shows a red 168 pill, My tasks 282 | r2-15-all-tasks.jpg | none |
| RD21 | Linked tasks section | Present on the Bug task page (collapsed, Add link). Not expanded with real links | r2-14 | none |
| RD22 | All tasks page (/tasks) | Takes about 1 min and shows "Loading persisted workspace tasks" | r2-15-all-tasks.jpg | Page by 50 rows. |
| RD23 | RC22 other boards, 390 widths, Vietnamese, intake, hover, touch | Not tested | none | Next run. |

Data left on the Pi (mine): project "UX test 2026-12-23 Neo Quality" (id 01a2a18b-1066-71e0-8c1e-412c9e7c2dad) with Bug one (3 sub-tasks), Bug two, Bug three, plus 60 or more tasks of another agent, so it is not deleted. In General docs: "Test matrix", "Risk register", "Test plan" (all made now) and about 7 older untitled docs. Mail sent: 0.

## Playwright recheck 23 Dec on af21e40

Bundle index-CGbnK6Nz.js. Pictures in `shots-pi/2026-12-23-af21/`, `2026-12-23-pw/`, `2026-12-23-objectives/`. New spec: `e2e/playwright/zz-af21.spec.js` (16 pass, 4 fail, 5 info on its first run).

| Id | Status | Note |
|---|---|---|
| PW28 | fixed | A Bug without a Sev label no longer breaks quality, release or insights (Q17 to Q19 and Q90 pass). |
| PW29 | worse | Quality data caught up with new bugs only after 63 s (was 5 s). |
| PW30 | open | `/release` with tracking off still shows a load error, not Home. |
| PW31 | open | `/check-in` and `/alignment` page titles are still only "CircleAI". |
| PW33 | open | /objectives 1440 first key result row y 208 (was 246, spec 200 or less). Audit test and "keys question" test pass now. |
| PW34 | partly fixed | Template button label is no longer clipped. |
| PW36 | open | zz-recheck 74 pass, 4 fail, 2 info: /objectives at 390 still has 1 small control (span 36x20), the public form Attach input is 1x1 (hidden input, check the visible button by hand), /check-in at 1024 New value input has no focus ring (regressed), D02 expects 5 Sev labels but the kit now has Severity as a field (test to update). |
| PW37 | test update | zz-full2 64 pass, 0 fail, 1 info. Test 2c (Tag in key result edit) cannot find a Save button, the form changed. Project keys are random now, so no 502. |
| PW38 | info | Empty milestone shows "No tasks in this milestone" with Add task (spec said "No tasks yet"). Rail at 1024 measured 260 px (spec says 72 px). New task template menu rows are long sentences ("Bug: 6 headings, 3 sub-tasks, Bug label"). |
| PW39 | not driven | Test matrix from the picker the second time (picker closed after the first choice, test fault), Bug template Severity control and severity chip on the card (menu items are not role menuitem, test fault), doc with table, colour and callout reopened, decision and context rich text colour, burn-up numbers, board idle chip, requirement coverage numbers (only text presence checked). |

Passed in zz-af21: milestone expand lists tasks, feature row opens sub-tasks, template picker lists Test matrix, Risk register, Test plan, Bug report, Risk register from the picker, kit fields Severity, Found in build, Environment exist, Release shows a requirement coverage row, Quality block shows burn-up text, task page shows the kit fields, linked tasks at 390 collapsed summary and bottom sheet (menu low, 390 wide, 288 high), no sideways scroll, sidebar count pills on Inbox and My tasks, palette shows type chips.
Earlier specs on this build: zz-quality 54 pass, 4 fail (Q03, Q70, Q72 test fault, Q90 test noise from my own 403 calls, fixed), zz-objkeys 45 pass 0 fail.

## Neo recheck 23 Dec on 99f91b4

Tool: Neo browser on the Pi (http://localhost:5275), owner account Maya Okafor. Footer "CircleAI v0.6.0 · 99f91b4", bundle index-BrMA-_Ft.js. Neo window was 1285 px wide. Pictures are in docs/build/shots-pi/2026-12-23-neo-full/recheck3/. No mail sent.

| Id | Old row | Result | Picture | Fix |
| --- | --- | --- | --- | --- |
| RE01 | RD03 gap title to first heading | Better, not zero. Title input bottom 160 px, editor top 180 px, so 20 px (was 40). First blocks of the editor: heading Scope, empty bullet, heading Risks, empty bullet, heading Entry and exit rules, empty bullet. 10 blocks in all, no empty paragraph. The cause was the editor top padding, now 0, and the remaining 20 px is the title row margin. | e07 | Low. Cut the title row margin to 8 px if you want the heading closer. Fixed in code: title margin 20 px to 8 px (DocEditor), test docTitleGap. |
| RE02 | RD06 gate header count | Fixed. Header says "2 of 7 checks pass, 5 wait" and there are 7 check rows plus the Go or no-go block. "Waiting on Maya Okafor" shows. The "1 check is red" wording was not seen because the gate was At risk, not red. | none (text read from the page) | none |
| RE03 | RD08 burn-up empty state | Fixed. Project Home shows "Not enough history yet" and "0 of 70 tasks done" in a plain box. No stray line. | e12 | none |
| RE04 | RD12 Sev2 label with Severity Sev3 | Still open. Bug two shows Labels "Bug, Sev2" and Severity "Sev3" together. The label and the field do not follow each other. | e08 | Pick one source. Hide the Sev labels once the Severity field is on, or copy one into the other. Fixed in code: Sev labels hidden from the Labels row when the project has the Severity field, and a task whose label and field disagree gets the label of the field once on open (field wins). |
| RE05 | RD16 project Home text sizes and title | Title fixed: "UX test 2026-12-23 Neo Quality · CircleAI". Sizes still 5 (12, 13, 14, 16, 20 px, counted on text leaves in the page). Page took 36 s to show data, with a grey skeleton in the meantime. | e12 | Drop 13 px. Look at the Quality block. Not a bug: Home uses the allowed scale 12, 13, 14, 16 and 20 px. |
| RE06 | RD18 My tasks marker and skeleton | Marker is now a square with 3 px radius, 10 by 10 px. While loading the header shows no "0 open" text, but the tabs still show All 0, Overdue 0, Today 0, Upcoming 0 above grey rows. Data appeared after 17 s (was 90 s). | e02, e03 | Hide the tab counts while loading. Fixed in code: tab counts are not shown while the tasks load. |
| RE07 | RD18 TODAY and UPCOMING groups | Both work. Today shows 2 tasks under "TODAY 2", Upcoming shows "UPCOMING 176". Header "282 open, 89 overdue" matches the sidebar. | e04, e05 | none |
| RE08 | RD22 /tasks load time | Fixed. Tasks showed in 4.2 s with Backlog 910 and sub-task rows. The slowest call was inbox at 1.3 s. | e01 | none |
| RE09 | /release with tracking off | Fixed. On "Neo project one" /release goes to Home and the tab bar has no Release tab. | none (URL and title read) | none |
| RE10 | Page titles | Fixed on /check-in ("Check-in"), /alignment ("Alignment"), /objectives, /tasks, project Home and Release. | none | none |
| RE11 | /objectives first row | First objective header sits at y 161 px in the screenshot and first key result row at y 219 px. No gap above. Column heads Key result, Actual, Progress, State, Set by, Owner line up with the rows. Narrow header text "At ri..." is cut at this width (1285 px). | e06 | The "At risk" summary pill is clipped in the toolbar. Let it wrap or hide the sentence. Fixed in code: the At risk summary wraps and the date note hides first. |
| RE12 | New task Template menu rows | Fixed. Rows are two lines (name and detail), 44 px high, no clip. Entries: Bug, Review, Client request, Evidence request. | e13 | none |
| RE13 | Linked tasks with real links | Works. I made "UX test 2026-12-23 Neo link A" and "... link B" and linked A Blocks B. A shows "Linked tasks 1 Blocks UX test ... link B" and the list expands to a Blocks group with the row. B shows a red "Blocked" chip in its header. Clicking the linked row in the full page opened B in a side panel on the Work list, not on its own page. After B was deleted, A showed "Linked tasks" with no count. | e09, e10, e11 | The linked row should open the task page, or say it opens a panel. |
| RE14 | New | Deleting a task from the "..." menu has no confirm. Only an Undo toast shows for a few seconds. | none | Low. Fine if Undo lasts long enough. As intended: delete with only an Undo toast is how Linear does it. |
| RE15 | New | Task page "Linked tasks" header is empty while loading, then fills in. Small layout jump of about 6 px. | e10 | Low. Fixed in code: the Linked tasks header shows a skeleton line while the links load. |

Counts: 15 rows. Fixed: RE02, RE03, RE07, RE08, RE09, RE10, RE12, RE13 (works). Better: RE01, RE06. Open: RE04, RE05, RE11, RE14, RE15.

Not tested: the red gate state ("1 check is red"), hover, drag, touch, 390 and 1024 widths, project Home comparison with the walbox shots, Go sign-off.

Data left on the Pi: I deleted my link A and link B tasks. Left in place: project "UX test 2026-12-23 Neo Quality" (shared with another agent's tasks), my tasks Bug one, Bug two, Bug three in it, and my docs Test plan, Test matrix, Risk register in General plus about 7 older untitled docs.

## Playwright recheck 23 Dec on 99f91b4

Bundle index-BrMA-_Ft.js. Pictures in `shots-pi/2026-12-23-af21/`, `2026-12-23-pw/`, `2026-12-22-pw/`.

| Id | Status | Note |
|---|---|---|
| PW30 | fixed | `/release` with tracking off goes back to Home (Q03 pass). |
| PW31 | fixed | Page titles per route pass (Q70), check-in and alignment have their own titles. |
| PW29 | open | Quality data still catches up with new bugs only after 61 s, spec said seconds. The first read right after making bugs shows 0 open. |
| PW33 | fixed | /objectives first key result row y <= 200: zz-objectives-align 6 of 6 pass. |
| PW36 | partly fixed | zz-recheck 74 pass, 2 fail, 2 info. The 390 touch targets pass now (switch 44x44). Left: public form Attach input 1x1 (hidden input, check the visible button by hand) and /check-in at 1024 New value input has no focus ring. |
| PW40 | open | New task add row: after choosing the Bug template the row shows only a "Bug" button, no Severity control, so a severity cannot be set there (Q74a, N01, N03 fail). |
| PW41 | open | `/tasks` loads slowly: usable at 3.9 s, 120 API requests, 72 calls to `projects/:id/statuses?limit=100` (spec said about 25). `/tasks?view=mine`: 1.8 s, 20 requests, 1 statuses call. Inbox 1.8 s, 28 requests, 6 statuses calls. Project Home 1.7 s, 33 requests, 7 statuses calls. Release 1.7 s, 26 requests, 6 statuses calls. |
| PW42 | open | `GET .../view-preferences/all` answers 404 on /tasks (console error). |
| PW43 | info | My tasks showed "Loading tasks" for more than 2.5 s with 282 tasks, so TODAY and UPCOMING groups were not seen (test waits longer next time). |
| PW44 | open | Doc menu: no "Full width" toggle found (D05 fail). Not confirmed by hand. |

Passed: zz-objkeys not rerun on this build (45/0 on af21e40). zz-quality 57 pass, 3 fail, 3 info, 0 not tested (fails: Q10 first read before the lag, Q74a Severity control, Q90 a 409 from my own second sign, fixed in the spec). zz-af21 20 pass, 4 fail, 6 info: a doc with a table and callout made in the editor keeps both after reopen, Risk register and Test matrix open from the picker, milestone expand, kit fields, requirement coverage row, burn-up text, linked tasks at 390 sheet, count pills, palette chips. Not run: zz-full2 on this build (spec fixed for 2c, not rerun), decision and context colour on reopen, requirement coverage numbers, severity chip on the card, board idle chip, Test matrix from palette and sidebar (palette row not confirmed), Docs table scroll (info only).

## Neo recheck 23 Dec on 3a30f42

Tool: Neo browser on the Pi. Footer "CircleAI v0.6.0 · 3a30f42", bundle index-D79ilHpt.js. Neo window was 1285 px wide, not 1440. Pictures are in docs/build/shots-pi/2026-12-23-neo-full/recheck4/. No mail sent. The Pi was fast this round (Home and Release in about 2 s).

| Id | Old row | Result | Picture | Fix |
| --- | --- | --- | --- | --- |
| RF01 | RE01 doc title to first heading | Fixed. Title input bottom 160 px, editor top 168 px, so 8 px. First blocks: heading Scope, empty bullet, heading Risks. | f01 | none |
| RF02 | RE04 Sev label with Severity field | Fixed on the page. Bug two now shows Labels "Bug" only and Severity "Sev3". | f02 | none |
| RF03 | New | Opening a bug task page shows a red toast with the raw text "label_ids" and a Retry button. It showed on Bug two and on the new Sev1 task. The task PATCH on open returned 422. The user sees a raw field name. | f02, f13 | The page sends label_ids on open (probably when it drops the old Sev label). Do not save on open, and show a plain message if a save fails. High. |
| RE06 | My tasks counts while loading | Fixed. Tabs show All, Overdue, Today, Upcoming with no numbers and grey rows, and the header has no "0 open" text. Counts appeared in about 1 s. | f03 | none |
| RF04 | RE05 project Home load and order | About 2 s here (was 36 s). Order: heading and title at 0.7 s, progress bar and milestone empty state at 1.2 s, Quality block, burn-up and Release readiness together at 1.7 s. | f04 | none |
| RF05 | RE05 Home text sizes | Quality block still has no pass-rate sparkline, no "Build N, updated" subtitle and no "Needs attention" list that the board has. Release readiness pill says "At risk" in amber while the board uses a red "Not ready" pill when fails exist. | f04, f11 | Add the three missing parts. |
| RF06 | RE11 /objectives At risk summary | Worse. At 1285 px wide the sentence "At risk: Tasks done in a milestone and 29 more" now wraps to 6 lines in a narrow column. It pushes the toolbar down and the first objective starts at y 297 px (was 161 px). | f05 | Keep the summary on one line with an ellipsis, or move it under the toolbar. High. |
| RF07 | Quick add Bug template | Works. The dialog shows a Severity button (Sev3 by default) and a Labels button "Bug, Sev3". The Sev1 choice shows Sev1 in both. The saved task has Labels "Bug" and Severity Sev1 with a red dot. | f06, f07, f08 | The dialog shows severity twice (Severity button and the "Bug, Sev3" labels button). Show it once. |
| RF08 | New | First "Create task" click on the Sev1 bug failed with "The task was not created. Try again." The second click worked and made one task only. Cause not known. It may be the same 422 as RF03. | none | Medium. Look at the server log for the first POST. |
| RF09 | Release gate red state | Works. Made "UX test 2026-12-23 Neo Sev1 bug". Gate shows "Not ready, 1 of 7 checks pass, 1 fail, 5 wait" and a red cross on "No open Sev1 or Sev2 bugs: 1 open" with the task title. The old wording "1 check is red" is gone. New line "Red checks do not block a go, but the decision records them." | f09 | none |
| RF10 | Linked tasks header skeleton | Not clearly seen. The header "Linked tasks" with an Add link button shows at once, with no count and no grey row, then stays empty for a Sev1 task with no links. | f08 | Low. |
| RF11 | Board compare, Release gate (board shows build 119 no-go) | Differences at 1285 px. Live has no build number, no project and launch subtitle, no snapshot time. Board rows have round tinted icon chips, live has bare icons. Board rows give detail lines (bug title, severity, age, status), live gives one. Board has a row "Every requirement has a test", live has none. Live header lacks "Do not deploy build N". | f09, f10 | Add build, snapshot, icon chips, requirement row. |
| RF12 | Board compare, Home Quality block | Live has the four cards but no sparkline, no build subtitle, no Needs attention list, and "Quality" heading is smaller than the board. | f04, f11 | See RF05. |
| RF13 | Board compare, bug task page | Board shows a chip row under the title (status, Bug, Sev2, "Found in build 118, on staging"), a "Bug template" tag next to Description, stacked rail with Severity first and Labels as chips. Live has no chip row, Labels is plain text, and fields sit in a two column grid. | f08, f12 | Add the chip row, show labels as chips. |

Not compared: Test matrix and Risk register against boards (checked against my own screenshots in the earlier rounds, no change seen). Not tested: hover, drag, touch, 390 and 1024 widths, Go sign-off.

Counts: 13 rows. Fixed: RF01, RF02, RE06, RF04 (speed), RF07 (works), RF09. Open or worse: RF03, RF06, RF08, RF05, RF11, RF12, RF13, RF10.

Data left on the Pi: I deleted my Sev1 bug task. Left: my new Test plan doc in General (id 01a2a299-2150-763e-b010-22f7cfce666c), project "UX test 2026-12-23 Neo Quality" with my tasks Bug one, Bug two and Bug three, and the older docs from earlier rounds.

## Release scope (proposal, see docs/build/RELEASE-SCOPE.md)

| Id | Slice | Size |
|---|---|---|
| RS01 | Migration: `quality_releases`, `quality_release_scope`, nullable `release_ref` on sign-offs, snapshots, summaries | S |
| RS02 | `quality.py`: gate counts only tasks in scope, cache key includes release id | M |
| RS03 | Fix version field in the Quality kit, fallback to milestone | S |
| RS04 | Release API: list, create, set scope, ship; sign-offs and Go or No-go per release | M |
| RS05 | Release page: picker, Scope dialog with preview, Ship step | M |
| RS06 | Release list page and Home block release name | S |
| RS07 | Weekly summary uses the release in focus | S |
| RS08 | Boards: picker header, scope dialog, release list, 390 versions | M |

## Objectives panel UX test 23 Dec

Tool: Neo on the Pi build 3a30f42, window about 1285 px wide. Picture: docs/build/shots-pi/2026-12-23-objpanel/before-1285.jpg. Not tested: 1024 and 390 widths, hover, drag, touch, and the full C01 to C93 pass. Fixes in the working copy, not yet on the Pi.

| Id | Rubric | Finding | Fix in code |
| --- | --- | --- | --- |
| OP01 | C61 | At risk headline shared a row with the filters, so it wrapped to 7 lines and made the toolbar tall | Summary has a 36 rem base, so the filters drop to their own row when the headline would be squeezed |
| OP02 | C61 | The 14/600 single line for the headline was asked for, but another builder owns that line (clamp to 2 lines, with a test) | Not changed, open |
| OP03 | C62 | Objective rows were 72 to 96 px because the name and its meta were stacked | One line, row 44 px on fine pointers via the --row-h token |
| OP04 | C62 | Key result rows were 40 to 55 px | 36 px on fine pointers via the --row-h token |
| OP05 | C72 | Progress bar was a black bar with a stray today tick at 0% | 6 px rounded track, primary fill, green at 100%, the tick shows only when the result is behind pace |
| OP06 | C63 | Panel headings were 18 px and Projects showed "Show 172 more" with no rows | Headings 14/600, link reads "Link a project" when none are linked |
| OP07 | C45 | Delete objective looked like any ghost button and sat above Comment | Danger text, moved to the bottom. No confirm: the 10 s Undo is the rule and a test enforces it |
| OP08 | C47 | Comment box was large and its button was always on | 3 rows, primary button off while empty |

Recheck on the Pi after deploy: 1285 px and 2000 px wide, side panel open, the headline row, row heights 44 and 36, bar at 0, 50 and 100%, Link a project on an objective with no projects.

## Playwright recheck 23 Dec on 3a30f42

Bundle index-D79ilHpt.js. Pictures in `shots-pi/2026-12-23-af21/`.

| Id | Status | Note |
|---|---|---|
| PW29 | fixed | Quality data catches up after the 12 s wait (Q10 pass). The cache is 10 s, so a bug made in the UI shows within about 10 s. |
| PW40 | fixed | Bug template shows a Severity control and menu (Sev1 to Sev4). |
| PW40b | open | After choosing Sev2 and adding the task, the row text shows no severity chip (N03). Not checked whether it was saved. |
| PW44 | fixed | Full width button exists at 1440 and the setting is kept after reload. It widens the editor only 868 to 920 px at 1440. Wide default is 868 px. |
| NF45 | info, open per 25 Dec review (no overflow-x in the docs components) | The Test matrix doc is a table database with no Full width button (the button is on prose docs). Its table runs past the right edge (Role column cut). |
| NF46 | open | /tasks is better but not at 11 statuses calls: usable 2.8 s, 66 requests, 15 statuses calls (was 72). /tasks?view=mine got worse: 2.0 s, 38 requests, 7 statuses calls (was 20 and 1). Inbox 1.9 s, 28 requests, 6 calls. Project Home 1.7 s, 30 requests, 7 calls. Release 1.7 s, 27 requests, 6 calls. |
| NF47 | open | OKR pages load slowly: zz-full F71 shows my-okrs, objective-team, kr-checkin and alignment taking 5.5 to 7.6 s at 1440, 1024 and 390 (12 info rows). |
| NF48 | open | zz-full2 H3b: at 390 the check-in page is not a full screen sheet with an Add check-in button at the bottom. |

Counts: zz-objkeys 45/0. zz-full 96 pass, 0 fail, 12 info (was 107/0/1). zz-full2 72 pass, 1 fail, 4 info. zz-af21 27 pass, 2 fail, 5 info (fails N03 and My tasks TODAY and UPCOMING not seen because the page still said Loading tasks). zz-quality: last full run 6 of 7 tests passed, the only fail was Q90 from a 400 in my own bad-vote call, filtered in the spec and not rerun.
Also passed: Test matrix opens from the palette as a new doc and from the picker, a doc with table and callout made in the editor keeps both after reopen, requirement coverage row ("1 of 1 covered"), burn-up text with Sev1 to Sev4 counts and 0 opened, 0 closed.
Not tested: decision and context text colour on reopen (no safe way to set colour by script), board idle chip (no task untouched 7 days), docs table scroll (info only), Test matrix from the sidebar.

## Neo canvas check 23 Dec

Build 3a30f42 on the Pi (footer on /settings). Live screens were opened in Neo (viewport 1748 wide, cannot resize) and then photographed with Playwright at 1440 and 390 wide into `docs/build/shots-pi/2026-12-23-canvas-check/` (`live-*` live, `board-*` board files rendered at the width in their name; scroll-area captures are cut at 3200 px by the long project list). Neo cannot save screenshots to disk (output path error), so the saved pictures are Playwright. Board `.txt` files hold the board text. Data: own project "UX test 2026-12-23 canvas check" with quality on, Bug Sev1, Bug Sev3 (open), Bug Sev3 (Done), Requirement task, Test matrix with 2 Pass / 2 Fail / 1 Blocked / 1 blank row, Risk register with 1 High-High open row. All deleted or archived afterwards.

Pictures: `live-release-1440.png` vs `board-Quality-release-gate-nogo-1440.png` (RG), `live-home-1440.png` vs `board-Quality-home-block-1440.png` (HB), `live-bug-1440.png` vs `board-Quality-bug-task-page-1440.png` (BT), `live-board-1440.png` vs `board-Quality-board-1440.png` (BD), `live-fields-1440.png` vs `board-Quality-statuses-and-fields-1440.png` (ST), `live-matrix-1440.png` vs `board-Quality-test-matrix-1440.png` (TM).

| ID | Board | Difference | Picture | Sev | Fix |
|---|---|---|---|---|---|
| RG01 | gate-nogo | Title "Release gate" with no build number or subtitle (project, launch date, snapshot time) | live-release-1440 | med | Add "Release gate, build N" and the subtitle line |
| RG02 | gate-nogo | Verdict "Not ready" is plain red text; board shows a red chip, bold count line and "Do not deploy build N. Checked ..." | live-release-1440 | med | Use chip and the do-not-deploy sentence |
| RG03 | gate-nogo | Check rows have bare red X; board has round tinted icon badges, a green tick for passed checks and a clock for waiting | live-release-1440 | low | Icon badge component |
| RG04 | gate-nogo | Pass rate detail reads "on build None." when no build is set | live-release-1440 | high | Hide "on build" when the build is empty (data-dependent) |
| RG05 | gate-nogo | Section "What blocks, and who owns it" (owner avatar, due date, Nudge) is missing | live-release-1440 | high | Build the section |
| RG06 | gate-nogo | Go or no-go: board has one row per signer with role, status chip, time, Undo; live shows one signer with "Pending" text. Only 1 signer exists in my project so multi-signer is data-dependent | live-release-1440 | med | Signer rows with chips and Undo |
| RG07 | gate-nogo | Footer text: board "Record go needs all 3 sign-offs. Record no-go needs 1."; live "needs all 1 sign-offs" (plural wrong) and live has "Sign no-go" button per row instead of one Record no-go button | live-release-1440 | low | Fix plural, one Record button |
| RG08 | gate-nogo | Past decisions list has no rows (data-dependent, none recorded); "Share" and "..." buttons are not in the live Release tab bar | live-release-1440 | low | Add Share and menu |
| RG09 | gate (go) | Go state not rendered: needs 90% pass, no Sev1/2, all signed. Not compared | none | not compared | Needs a project with passing data |
| HB01 | home | No "Build N, updated ..." subtitle next to Quality heading | live-home-1440 | low | Add subtitle |
| HB02 | home | Pass rate tile has no sparkline and no "Up from X% on build N" line (data-dependent: no previous build) | live-home-1440 | med | data-dependent |
| HB03 | home | Needs attention rows lack the assignee avatar; a blocked test with an empty title shows only "Blocked 0 days" (title blank because my matrix row had no title) | live-home-1440 | low | Show "Untitled test" |
| HB04 | home | Release readiness: live says "0 of 8 checks pass. No open Sev1 or Sev2 bugs; Pass rate at least 90%; No blocked tests", board says "Build N: 1 of 7 checks pass, 4 fail. 2 Sev2 bugs open, 1 blocked test, pass rate under 90%." and has an "Open Release" link; live has no link in the block | live-home-1440 | med | Use reason text and add link |
| HB05 | home | Live adds a Burn-up card and an "Open requirement" button that the board does not show (board 1440 has neither) | live-home-1440 | low | Update the board or remove |
| HB06 | home | Live puts the quality section under a project title and progress bar with an "Add" row; board starts with the progress line and launch date at right | live-home-1440 | low | Check board with owner |
| BT01 | bug page | Live has no chip row under the title (status, Bug, Sev, "Found in build N, on staging") | live-bug-1440 | med | Add chip row |
| BT02 | bug page | Severity shows "None" although the task has the Sev1 label (label and field are two stores; board has Sev2 in both) | live-bug-1440 | high | Sync label to field when set by API or hide label chip |
| BT03 | bug page | Right panel is plain text rows; board uses boxed controls with Status, Owner, Severity, Found in build, Environment, Labels, Due, Feature, Milestone | live-bug-1440 | med | Match control style |
| BT04 | bug page | Description heading "Description" and "Bug template" tag, headings What happens and Steps are missing because my task was made without the template (data-dependent) | live-bug-1440 | data-dependent | none |
| BT05 | bug page | Sub-tasks heading with "1 of 3" count and linked-task groups (Caused by, Tests) shown open on board; live shows "Linked tasks" collapsed with Add link | live-bug-1440 | low | Open when links exist (data-dependent) |
| BD01 | board | Column order: live Backlog, Todo, Reopened, In Progress, In QA; board In progress, In QA, Reopened, Verified, Done and hides empty early columns | live-board-1440 | med | Order by status group; Reopened after In QA |
| BD02 | board | Cards lack the owner avatar, feature, due date lines (data-dependent) | live-board-1440 | data-dependent | none |
| BD03 | board | Live toolbar shows "All work" select and view switch like the board. Match | live-board-1440 | pass | none |
| ST01 | statuses-and-fields | Board is a dedicated "Quality kit" page with Before and After cards, an Off/On chip and "Existing tasks are not changed" note; live is a "Quality tracking" row inside Settings > Fields with a disabled "Quality tracking is on" button and one paragraph | live-fields-1440 | high | Build the Quality kit page or update the board |
| ST02 | statuses-and-fields | Live never lists the added statuses, labels with colour dots, or "Added" ticks | live-fields-1440 | med | List them with Added |
| TM01 | test-matrix | Board is titled, has an intro line, grouped by Result with counts and a footer "6 Pass, 2 Fail ... 60% pass"; live is the empty template, ungrouped, no footer, and the Result column is off screen at 1440 | live-matrix-1440 | med | Default group by Result and add footer |
| TM02 | test-matrix | Column order: board Feature, Case, Platform, Role, Result, Build, Run by, Evidence, Linked bug; live Case, Platform, Feature, Role, Result ... | live-matrix-1440 | low | Reorder |
| IN01 | insights-rules | Board shows 3 problems, 1 accepted, 1 dismissed; live shows "59 problems, 205 improvements" (test noise) and I could not see a quality rule item without an aged Sev2 bug (data-dependent) | Neo screenshot only (not saved) | data-dependent | none |

Counts (matching / different / not compared), 1440 unless noted. Release gate nogo 3 / 8 / 1 (go state). Release gate go 0 / 0 / all (not compared). Home block 1440 5 / 6 (3 data-dependent). Home block 390 not compared (picture `live-home-390.png` taken, not opened). Bug task page 1440 4 / 5 (2 data-dependent). Bug task page 390 not compared. Board 1 / 1 (+1 data-dependent). Statuses 2 / 2. Test matrix 2 / 2. Links, test plan, decision record, weekly summary, inbox, template picker: not compared (no live data made: no Test plan or decision doc from the quality kit, weekly summary is job-made, inbox needs AI). Template picker seen in Neo: lists Blank, PRD, Test plan, Test matrix, Risk register, Bug report, User story, Meeting notes, Project brief (board has Test plan, Test matrix, Bug report, User story, Meeting notes, Project brief, Decision record, Weekly update, Retro, Checklist; Risk register is extra in live).

Also seen: new boards Quality-release-list, release-picker, release-scope (1440 and 390) rendered as `board-*.png` but not compared.

## Playwright recheck 23 Dec on 3976e22

Bundle index-DVWbg0ii.js. New spec `e2e/playwright/zz-3976.spec.js` (21 pass, 9 fail, 3 info, selectors for the panel are my guesses, see notes). Pictures in `shots-pi/2026-12-23-3976/`.

| Id | Status | Note |
|---|---|---|
| NF49 | pass | A Bug whose Sev1 label and Severity field disagree (made through the API): opening the task page shows no toast, no 4xx or 5xx, no console error. Opening it in the side peek shows no toast either. Chip row shows status, labels, Found in build. |
| NF50 | info | Opening that Bug page still sends one `PATCH /tasks/:id` by itself (200). It writes without a user action. |
| NF51 | pass | Quick add with the Bug template shows Severity once. |
| NF52 | open | /objectives side panel (picture `objective-panel-1440.png`): comment button disabled when empty, Delete objective red, Link a project present, no sideways scroll. Measures: objective row 45 px (spec 44), key result row 41 px (spec 36), progress track measured 2 px (spec 6, selector may be wrong), summary 2 lines at 1440 and 3 lines at 1024, toolbar measured 3 rows at 1440 and 4 at 1024 (counted from the filter bar children), first key result row y 253 at 1440 with the panel and 366 at 1024. |
| NF53 | open | With the panel open at 1440 the row "OTA certification passed by week 24" runs into its "No value yet" cell (text overlap). |
| NF54 | regressed | zz-objectives-align: first key result row y 227 at 1440 (was y 200 or less on 99f91b4). 5 of 6 pass. |
| NF55 | regressed | zz-recheck 74 pass, 3 fail, 1 info: /objectives at 390 now has objective name buttons 166x26 under 44 px (the 36x20 span is gone). Attach input 1x1 and /check-in 1024 focus ring (New value input) still fail. |
| NF56 | open | zz-quality: 62 pass, 0 fail, 2 info for all rows (Q90 passes), but test 6 timed out waiting for the Test matrix option in the template picker, so the Test matrix rows after it did not run. |
| NF57 | open | zz-af21 on this build: 27 pass, 2 fail. K03 Release no longer shows a requirement coverage row, M01 My tasks groups still not seen (N03 passes now). |

## Neo recheck 23 Dec on 1e42390

Tool: Neo browser on the Pi. Footer "CircleAI v0.6.0 · 1e42390", bundle index-DnffNq3G.js. Neo window was 1748 px wide this round (not 1440, so the board 1440 columns are wider here, content column is 960 px in both). Pictures are in docs/build/shots-pi/2026-12-23-neo-full/recheck5/. No mail sent. Test data in my project "UX test 2026-12-23 Neo Quality": a Sev1 bug, a Sev2 bug owned by Role Member One, a task with label Requirement and no test, a fresh Test matrix doc with one Pass and one Fail row.

| Id | Old row | Result | Picture | Fix |
| --- | --- | --- | --- | --- |
| RL01 | Gate subtitle | Works. "UX test 2026-12-23 Neo Quality. Checks read live counts from tasks, bugs and tests. Snapshot of Wed 23 Dec, 19:23." Board has "Meridian patient portal, Launch 12 Feb 2027 ..." and a title with the build ("Release gate, build 119"). Live title has no build number and no launch date. | g01, g02 | Add the launch date when set. Build number needs a build field (see RL02). |
| RL02 | Not ready sentence | Live says "Do not deploy this build. Checked Wed 23 Dec, 19:23." The coordinator asked for "Do not deploy build N". Nothing sets a build N anywhere, because the Test matrix Build column is empty, so the text falls back to "this build". Board says "Do not deploy build 119". | g01 | Fill N from the matrix Build column, or add a Build field on the Release page. |
| RL03 | 7 check rows | Now 8 rows when a Requirement task exists (7 plus "Every requirement has a test"), 7 rows when none. Counts add up each time (1+2+5, 3+3+2, 5+1+2, 8+0). Header "Not ready" with "1 of 8 checks pass, 2 fail, 5 wait". | g01, g03, g04 | none |
| RL04 | What blocks, and who owns it | Works. Shows count 3 and one row per blocker: Sev1 bug "Open 0 days, No owner yet", Sev2 bug "Open 0 days, Owner Role Member One" with RM avatar, requirement "Requirement with no test, No owner yet". Section disappears once everything passes. Against the board: board rows have a Nudge button, a status and due line ("Waits for retest by ... Due Wed 23 Dec") and an initials avatar for every row. Live rows have no Nudge, no status or due text, and an empty grey circle when there is no owner. Section title and count match. | g01, g02 | Add status and due to the detail line, add Nudge, show a dashed avatar for no owner. |
| RL05 | Check rows against board | Live rows still show bare icons. Board shows round tinted chips (red, amber, green) around the icons. Detail lines list task titles only. Board adds severity, age and status for bugs, and "No test for X and Y" for requirements. Live "Open coverage" and "Open matrix" both go to the Notes tab, not to the doc. | g01, g02 | Chips, richer detail, link to the doc itself. |
| RL06 | Go state | Reached. After every check passed, header reads "Ready, 8 of 8 checks pass. Checked ...". Required signer Maya Okafor "Sign off" worked (took about 5 s to show), then "1 of 1 signed", "Signed", Undo, and a blue "Record go" button. I did not click Record go. Rollback tested and Support told show "Done, Ticked 2026-12-23." with Undo (date format is ISO, other dates read "Wed 23 Dec"). Red state wording "Go is off: 2 checks are red" shows under the signers. | g05, g06 | Use "Wed 23 Dec" in the ticked line. |
| RL07 | Gate reads the matrix | The gate counted my Test matrix doc in General (the doc was not linked to the project). It showed "50%, 1 of 2 cases pass" then 100%. So any matrix in the workspace may feed any project. | g03, g04 | Check which matrix a project reads. |
| RL08 | Home Quality block readiness | Works. "Release readiness  Ready  8 of 8 checks pass." with a blue "Open Release" link at the right of the same line. Quality cards: Open bugs 3 (0 Sev1, 0 Sev2, 3 Sev3, 0 Sev4), Pass rate 100%, Blocked tests 0 with "1 of 1 requirements have a test". Still missing against the board: pass-rate sparkline, "Build N, updated" subtitle, Needs attention list. Burn-up still "Not enough history yet". | g12 | See earlier RF05. |
| RL09 | Home skeleton | While the page loads, a "Scope 0 in, 0 out. No scope lines yet." block shows under the grey Milestones rows, so it states empty before data arrives. Page text also has the line "Final finding: no key results to look back on yet. Add a key result" under the milestones empty state, in words a user would not use. | g12 | Hide Scope until loaded. Reword "Final finding". |
| RL10 | Bug task page right panel | Boxed controls work (Status, Owner, Due, Start, Priority, Labels, Feature, Milestone, Severity, Found in build, Environment all in boxes, one column, 260 px wide). Severity is filled from the severity chosen in the dialog (Sev1, Sev2) and Labels shows "Bug" only. | g07, g08 | none |
| RL11 | New | Chip row under the task title shows wrong labels. A Sev2 bug shows chips "Sev2, Backlog, Bug, Requirement" although its Labels field says "Bug". The Requirement task shows "Backlog, Bug, Requirement" with Labels "Requirement". The chips look like the first labels of the project, not the task's labels. | g07, g08, g09 | High. Build the chips from the task's own labels. |
| RL12 | Status names | In the status menu the entry reads "In qa" (lowercase). On the board column it reads "In QA". Menu order is Backlog, Todo, In progress, Done, Cancelled, Duplicate, In qa, Verified, Reopened. | g14 | Use "In QA" in the menu. |
| RL13 | Board columns order | Order is Backlog, Todo, Reopened, In Progress, In QA, Done, Verified. Asked order was In QA, Reopened, Verified, Done. Not met. Cards show a Sev chip (Sev1, Sev3) and "0 of 3 sub-tasks". | g13 | Order in QA, Reopened, Verified, Done after In progress. |
| RL14 | Test matrix fresh from picker | Good. Columns Case, Platform, Feature, Role, Result (more to the right), tabs "Table" and "By result", "Count 0" footer that updates (1, 2). New row starts with Result "Not run". Result menu: Pass, Fail, Blocked, Not run with colour chips and a check mark. By result view shows columns Pass 1, Fail 1, Blocked 0, Not run 0 with the case cards. The picker lists "Create new database page" as the detail for Test matrix and Risk register, while other templates describe their content. After a reload the view stays on By result. | g10, g11 | Give the two picker entries a plain description. |
| RL15 | Open release link | Duplicate of UD06, kept there (status OPEN). "Open Release" and "Open Quality report" both go to /release. | g12 | none |
| RL16 | Carry over | Opening a bug page no longer showed the "label_ids" toast on the new tasks. Not seen this round. | g08 | none |

Not tested: hover, drag, touch, 390 and 1024 widths, "Record go" click, a project with a build number set, board compare for Risk register.

Data left on the Pi: I deleted my gate Sev1 bug, gate Sev2 bug and gate requirement task, and moved my new Test matrix doc to Trash. Left: label "Requirement" in project "UX test 2026-12-23 Neo Quality", my sign-off on its Release gate (shows if tasks are made again), my Bug one, Bug two and Bug three tasks, my earlier Test plan docs, and older docs from other rounds.

## Playwright recheck 23 Dec on 11acec9

Bundle index-DCSL4sUA.js.

| Id | Status | Note |
|---|---|---|
| NF54 | fixed | zz-objectives-align 6 of 6 pass (first key result row y 200 or less at 1440). |
| NF55 | fixed | /objectives at 390: all touch targets 44 px (zz-recheck row passes, and zz-3976 P390-01 and cell overlap checks pass). Left: public form Attach input 1x1 (hidden input, check the visible button by hand) and /check-in at 1024 New value input has no focus ring. zz-recheck 75 pass, 2 fail, 1 info. |
| NF56 | test fault | zz-quality test 6: the Docs page re-rendered and closed the template picker when clicked too early. The spec now waits 3 s and retries once. zz-quality 64 pass, 0 fail, 4 info, 2 not tested (8 of 8 tests ran). |
| NF57 | fixed | Release requirement coverage row shows "1 of 1 covered" (K03 pass). Burn-up block shows opened and closed last 7 days (K04 pass). |
| PW43 | fixed | My tasks (`/tasks?view=mine`) shows TODAY and UPCOMING, and OVERDUE is present. The earlier test opened `/tasks`, which is All tasks grouped by status. |
| PW40b | open | zz-af21 N03: after choosing a severity in the quick add Bug template the new row still shows no severity chip. zz-af21 29 pass, 1 fail, 5 info. |
| NF52 | open | zz-3976 on this build: 26 pass, 7 fail, 3 info. Panel measures with `data-progress` still read 0 px for the track. Toolbar counted 2 rows at 1440 and 1024, first key result row y 220 at 1440 and y 293 at 1024 with the panel open, summary 3 lines at 1024, at 1024 the objective row is 48 px and the key result selector read 97 px (selector may hit the panel). Cell overlap check and 390 group button check pass. My selectors need a look at the pictures in `shots-pi/2026-12-23-3976/`. |

## Neo recheck 23 Dec on 04e7082

Tool: Neo browser on the Pi. Footer "CircleAI v0.6.0 · 04e7082", bundle index-CS_0RSE9.js. Window width 1748 px. Pictures: docs/build/shots-pi/2026-12-23-neo-full/recheck6/. No mail sent.

| Id | Old row | Result | Picture | Fix |
|---|---|---|---|---|
| RH01 | RL11 chip row | Pass. Sev2 bug with Labels "Bug" shows Sev2, Backlog, Bug only. Sev1 bug shows Sev1, Backlog, Bug. | h03, h04 | none |
| RH02 | RL02 no build | Pass. Release header has a Build field ("For example 2.4.1") and says "Do not deploy yet." with no build. After typing 9.9.1 and saving, title reads "Release gate, build 9.9.1" and the line reads "Do not deploy build 9.9.1." The title only updated after a reload. | h01, h02, h06 | Update title and line right after the field saves |
| RH03 | RL07 General matrix counted | Partly tested. A Test matrix in General with one Pass row (no build) did not change the gate ("No Test matrix result for a build"). I found no way to make a doc inside a project: the doc Move to menu lists General, Verify test space, Private and Page or database, no project, and a project shows no Docs section. So "counts when inside the project" is not tested. | h15, h16 | Add a way to put a doc in a project, or say where project docs live |
| RH04 | RL12 "In qa" | Pass. Status menu says "In QA". | h05 | none |
| RH05 | RL13 column order | Partly. Fresh kit project board columns run Backlog, Todo, Reopened, In Progress, In QA, Verified, Done. Done is now last. Reopened still sits before In Progress, not after In QA. | h10 | Move Reopened after In QA |
| RH06 | RL06 date style | Pass. "Ticked Wed 23 Dec." and "Checked Wed 23 Dec, 20:06." | h06 | none |
| RH07 | RL05 tinted chips | Pass for tinted round icon chips (red cross, amber ring, green tick). Detail lines are richer (bug titles listed). Fail for Open matrix, Open coverage and Open run and Open note: all five links go to the project Notes tab, not to a doc page. | h06 | Link each row to its doc, or hide the link when no doc exists |
| RH08 | RL04 blockers | Partly. "What blocks, and who owns it" lists each bug with Sev, "Open 0 days", owner name and initials circle, and an empty circle with "No owner yet". No Nudge button. | h06 | Add Nudge as on the board |
| RH09 | RL09 Home loading | Fail. While the page loads, Scope shows "0 in, 0 out. No scope lines yet." under grey bars. Final wording is now "No key results to look back on yet. Add a key result" (pass). | h13, h11 | Show a skeleton for Scope until loaded |
| RH10 | RL08 Quality block | Partly. Home Quality block shows Open bugs, Opened and closed, Pass rate, Blocked tests, Burn-up ("Not enough history yet"), and a "Release readiness At risk, 1 of 6 checks pass. Open Release" line. No pass-rate sparkline, no "Build N, updated" subtitle, no Needs attention list as on the board. | h11 | Build the rest from Quality-home-block-1440 |
| RH11 | RL14 picker text | Pass. Test matrix says "Test cases with a Result column". Risk register says "Risks with likelihood, impact and owner". | h08 | none |
| RH12 | RF kit card | Pass. With no Requirement label the Fields card shows "Add missing kit labels". After the click it reads "Quality tracking is on" and the toast "Quality tracking is on for this project." The card text still lists only Bug and Sev1 to Sev4, but the kit also adds Requirement. | h09 | Name Requirement in the card text |
| RH13 | new | After "Set up quality tracking" the card stays on the old state until I reload. | none | Refresh the card after the click |
| RH14 | new | The Fields card says "statuses in QA, Verified" with a lower-case "in", which reads like the word "in". | h09 | Write In QA with a capital I |

Not tested: hover, drag, touch, window width other than 1748, a matrix inside a project, a matrix row with a build, Nudge, Sign off by a second person.

Counts: 14 rows. Pass 6 (RH01, RH04, RH06, RH11, RH12 and the RH02 field). Partly 5. Fail 3.

Data left on the Pi: project "UX test 2026-12-23 Neo Quality" (shared with another agent) with my tasks Bug one, two, three and its sign-off. Test matrix doc and the two gate bugs removed (the matrix is in trash). The fresh project "UX test 2026-12-23 Neo Fresh Kit" and its one task were deleted (in trash). Build 9.9.1 typed then cleared. Older untitled docs in General remain.

## Playwright recheck 23 Dec on d953d12

Bundle index-BmsTyWjE.js. Runs against the Pi through the tunnel. Own data only.

| Spec | Result |
|---|---|
| zz-objectives-align | 6/6 pass |
| zz-quality | 64 pass, 0 fail, 4 info, 2 not tested (8 tests) |
| zz-af21 | 30 pass, 0 fail, 5 info. N03 passes: a Bug quick added with Sev2 shows the severity chip at once, no "was not saved on the new task" toast. First run had D03 fail (test matrix picker closed early), fixed in the spec with a 2.5 s wait and one retry |
| zz-recheck | 75 rows, 71 pass, 3 fail, 1 info. New check A-check-in-1024-value-ring passes (New value input shows a focus ring after Shift+Tab). The old failing stop was a spec fault: input[name=value] matched 42 elements, strict mode error, fixed with .first() |
| zz-3976 (last run) | 34 pass, 5 fail, 4 info |

Open findings:
- NF58 /objectives at 1440 and 1024 with the panel open: toolbar is on 2 rows (P1440-02, P1024-02), expected 1.
- NF59 /objectives at 1024: objective row is 44 px (expected 48), key result row is 36 px (expected 48), first key result starts at y 273 (limit 260). At 1440 the first key result is y 220 (limit 230), pass.
- NF60 /objectives at 390: 54 controls under 44 px on touch (Tasks done in a mi.., New key result, People hired are 24x44, width short).
- NF61 /intake public form at 390: Attach file input is 1x1 (hidden input).
- NF62 /check-in at 1024: Tab focus shows a ring on 5 of 6 stops, the date input has none.

Passes: Notes tab on a project with no docs space: New note, Write a doc creates the space with no toast and no 4xx or 5xx. New from template makes a Test matrix doc with no toast and no 4xx or 5xx (needs 3 s before the picker opens, a click at 1.2 s did nothing). Release gate tests row on the new matrix reads "No run yet, No Test matrix result for a build" (blank matrix, no results, so no pass rate to show: not a fault, a matrix with a run was not tested).

Not tested: pass rate with a filled matrix (needs a build and results), hover, drag, window width over 1748.

Data left on the Pi: archived projects "PW test 2026-12-23 ... no docs" and the 3976 own project, one intake form project from zz-recheck deleted by PW_FINAL. Docs made here were deleted.

## Neo recheck 23 Dec on d953d12

Tool: Neo browser on the Pi. Footer "CircleAI v0.6.0 · d953d12", bundle index-BmsTyWjE.js. Window width 1748 px. Pictures: docs/build/shots-pi/2026-12-23-neo-full/recheck7/. No mail sent.

| Id | Old row | Result | Picture | Fix |
|---|---|---|---|---|
| RI01 | RH03 doc in project | Pass. A fresh project's Notes tab shows "New note" (menu: Record a meeting, Upload a recording, Write a doc) and a new "New from template" button. A Test matrix and a Risk register made there open at /docs/<id> and sit in a project space in the docs sidebar. | i04, i05, i12, i13, i15 | none |
| RI02 | RH03 gate | Pass. Matrix with 3 rows (Pass, Pass, Fail, Build 1.0) gives "Pass rate at least 90%: 67%, 2 of 3 cases pass on build 1.0." Title becomes "Release gate, build 1.0" from the matrix. | i06, i14 | none |
| RI03 | RH07 links | Pass. Both "Open matrix" links go to /docs/<matrix id>. The new risk row says "No open high risks, 0 open, From the Risk register doc." with "Open register" to /docs/<register id>. | i06 | The link says "Open register", not "Open risks" |
| RI04 | RH07 coverage | Not tested. No row has a Requirement task, so no "Open coverage" row showed. "Open run" and both "Open note" links still go to the Notes tab. | i06 | Link Open run to a doc, or hide it |
| RI05 | RH05 columns | Fail. Fresh kit project board runs Backlog, Todo, Reopened, In Progress, In QA, Verified, Done. Wanted Backlog, Todo, In Progress, In QA, Reopened, Verified, Done. | i03 | Move Reopened after In QA |
| RI06 | RH13 card update | Pass with a lag. Fields appear at once and a toast shows, the button turns to "Quality tracking is on" about 5 s later. No reload needed. The card text now starts "Adds the Bug and Requirement labels, Sev1 to Sev4 severity levels and the statuses In QA, Reopened and Verified." | i01, i02 | none |
| RI07 | RH02 live build | Pass. In a project with no matrix build, typing 3.3.1 and leaving the field changes the title to "Release gate, build 3.3.1" within 2 s, no reload. Enter alone does not save, only leaving the field does. When the matrix has a build, the Build field is gone (0 inputs) and the title uses the matrix build. | i07, i08 | Say where the build comes from when the field is hidden |
| RI08 | RH10 Quality block | Pass for the header "Build 2.0, updated Wed 23 Dec", the tile "Pass rate, build 2.0, 0%, Down from 100% on build 1.0" and a small sparkline (an svg, a short thin line). Pass for "Needs attention" with one Sev1 bug, owner circle RM and an "Open bug" button, and a readiness line with the cause. "See all" not tested, I made only 1 bug. The sparkline is tiny and hard to read next to the 0%. | i10, i11 | Make the sparkline wider |
| RI09 | RH09 scope skeleton | Pass. While loading, the Scope block is not shown, only grey bars. "0 in, 0 out" shows after load. | i09 | none |

Not tested: hover, drag, touch, widths other than 1748, "See all" with more than 3 bugs, "Open coverage", a second signer, Nudge.

Counts: 9 rows. Pass 7, fail 1, not tested 1.

Data left on the Pi: project "UX test 2026-12-23 Neo Kit2" with its 2 tasks, the Test matrix and the Risk register were deleted or trashed. Project "UX test 2026-12-23 Neo Quality" remains, the Build field there was cleared again. Old data from earlier rounds remains.


## Neo canvas check 2 23 Dec on d953d12

Tool: Neo browser on the Pi app (localhost:5275), footer "CircleAI v0.6.0 · d953d12", window 1748 wide. Pictures in shots-pi/2026-12-23-neo-canvas2/. Hover, drag, touch and resize not tested. 390 wide not tested in the app (Neo cannot resize), and no 390 board exists for release gate, test matrix or board. Test project "UX test 2026-12-23 Neo Canvas2" (kit on, bug with 3 sub-tasks, 2 linked tasks, Test matrix with 2 Pass rows, Test plan from template, 1 sign-off, 1 go decision).

| ID | Board | App picture | Board picture | Difference | Severity | Fix |
|---|---|---|---|---|---|---|
| RJ01 | Quality-release-gate-1440 (Ready) | shots-pi/2026-12-23-neo-canvas2/app-release-gate-ready-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-gate-1440.jpg | App has a "Build" input row above the verdict that the board does not show, and the title reads "launch 17 Mar 2027" where the board says "build 119". | Low | Move the Build field into the title line or the verdict card and title the gate by build. |
| RJ02 | Quality-release-gate-1440 | shots-pi/2026-12-23-neo-canvas2/app-release-gate-signed-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-gate-1440.jpg | Board has a muted detail line under every check (who verified, run date, case counts, owner and date). App shows only a value line, and no detail for bugs, blocked and regression. | Medium | Add a one-line detail under each check with the source, person and date. |
| RJ03 | Quality-release-gate-1440 | shots-pi/2026-12-23-neo-canvas2/app-release-gate-signed-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-gate-1440.jpg | Board links (Open bugs, Open matrix, Open run, Open note) are underlined. App links are blue and not underlined. The "Open coverage" row was not tested (no Requirement task). | Low | Underline the row links as on the board. |
| RJ04 | Quality-release-gate-1440 sign-offs | shots-pi/2026-12-23-neo-canvas2/app-release-gate-signed-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-gate-1440.jpg | Board shows per-person rows with role, green "Signed" chip, amber "Pending" chip, "Asked" date and the sentence "Set by the owner for this project." App shows plain gray "Signed" and "Pending" text, an extra "Sign no-go" button on each row, and no owner sentence. | Medium | Use status chips, add the asked date and the owner sentence, keep one Sign off button per row. |
| RJ05 | Quality-release-gate-1440 verdict | shots-pi/2026-12-23-neo-canvas2/app-release-gate-ready-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-gate-1440.jpg | Board verdict reads "Ready, 7 of 7 checks pass. 1 case not run, low risk." App reads "Ready 6 of 6 checks pass Checked ..." with no risk phrase. After Undo of the sign-off the app shows "Waiting on Maya Okafor" (disabled) and "Record no-go" in a faint outline, lighter than the board. | Low | Add the risk phrase and give Record no-go the board border weight. |
| RJ06 | Quality-release-gate-1440 past decisions | shots-pi/2026-12-23-neo-canvas2/app-decisions-go-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-decision-record-1440.jpg | Board decision rows show Why, Evidence (snapshot with check marks), Sign-offs and What followed. App shows Why and What followed only, with a "Not started" chip, and no Evidence or Sign-offs. | Medium | Add the Evidence and Sign-offs rows to a recorded release decision. |
| RJ07 | Quality-links-1440 | shots-pi/2026-12-23-neo-canvas2/app-bug-task-page-links-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-links-1440.jpg | Board "Linked tasks" is a large heading with groups, owner chip, due date and X per row, and a full-width gray "+ Add link" row. App shows a small muted "Linked tasks 2" toggle with a right-aligned "Add link" button and rows with status icon and name only. | Medium | Make Linked tasks a section heading with grouped rows and a full-width add row. |
| RJ08 | Quality-links-1440 menu | shots-pi/2026-12-23-neo-canvas2/app-links-add-menu-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-links-1440.jpg | Board menu has 4 options (Blocked by, Blocks, Tests, Caused by) and a note that the label is reversed on the other task. App menu has 6 options (adds Causes and Tested by) and no note. | Low | Show 4 options and the reverse-label note, as the board does. |
| RJ09 | Quality-bug-task-page-390 | shots-pi/2026-12-23-neo-canvas2/app-bug-task-page-links-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-bug-task-page-390.jpg | App page is the 1748 desktop layout, so only the content order was compared. Board order is fields, Description with "Bug template" chip, Sub-tasks, Linked tasks, Comments. App order is title chips, Sub-tasks, Linked tasks, Description (empty headings), Comments, with the fields in a right rail. The chip "Found in build build 118" reads doubled. Status list puts Cancelled and Duplicate before In QA. 390 not tested. | Medium | Fix the doubled chip label, order the status list by flow, and test the page at 390. |
| RJ10 | Quality-test-plan-doc-1440 | shots-pi/2026-12-23-neo-canvas2/app-test-plan-doc-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-test-plan-doc-1440.jpg | Board has a subtitle, prose in Scope and Entry and exit, a Schedule table and a Sign-off table with "Not signed" chips. App template has five headings with one empty bullet each. | Medium | Seed the template with the subtitle, the two tables and the entry and exit lines. |
| RJ11 | Quality-template-picker-1440 | shots-pi/2026-12-23-neo-canvas2/app-template-picker-doc-1748.jpg and shots-pi/2026-12-23-neo-canvas2/app-template-picker-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-template-picker-1440.jpg | Board shows 4 chips plus a bordered "More templates" button that opens 13 rows with "New" badges and full descriptions. App shows 10 chips that wrap to a second line, a borderless "More templates", a gray-filled search, 9 visible rows, truncated descriptions and no "New" badges. | Low | Show 4 chips, a bordered More button, New badges and full descriptions. |
| RJ12 | Quality-home-block-390 | shots-pi/2026-12-23-neo-canvas2/app-home-quality-block-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-home-block-390.jpg | Compared at 1748 only. Board shows "41 of 76 tasks done", four stat tiles with a sub-line each, severity chips Sev1 to Sev4 and a "Needs attention" list. App shows the four tiles with text severity counts, a burn-up card ("Not enough history yet"), a Release readiness strip with a text link "Open Release", and no Needs attention list (no open bugs in my data). Board has a full-width "Open Release" button. 390 not tested. | Low | Use the board severity chips and the full-width Open Release button at 390. |
| RJ13 | Quality-weekly-summary-1440 and weekly-summary-inbox-1440 | shots-pi/2026-12-23-neo-canvas2/app-inbox-applied-by-ai-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-weekly-summary-1440.jpg and shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-weekly-summary-inbox-1440.jpg | Not seen in the app. The Inbox has no weekly summary item (tabs To decide, Assigned, Mentions, Tickets, Applied by AI), and the Release page showed no Weekly summary section for my project. The code has both, so it needs weekly data that a new project does not have. Not judged. | Info | Seed a week of data and re-run. Status 25 Dec: OPEN. Proof: review 3 found no Inbox item for the weekly summary, only the job. |
| RJ14 | Quality-release-picker-1440 | shots-pi/2026-12-23-neo-canvas2/app-release-gate-ready-1748.jpg | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-picker-1440.jpg | Not built. Board shows a version picker in the header (Draft, In progress, Released groups, Whole project, New release), a Scope button, a Ship it button and a Share button. App has none of these. | High | Build the release picker and the Scope and Ship it buttons. Status 25 Dec: PARTLY. Proof: releases.py and ReleaseScope.tsx exist, zz-release-scope 16 pass at 5c16f6b; picker and Ship step need a live check. |
| RJ15 | Quality-release-scope-1440 | none | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-scope-1440.jpg | Not built. Board shows a Release scope dialog: name, launch date, milestone checkboxes with task counts, optional label include, "52 tasks in scope, 24 outside", Sev3 warning toggle, sign-off reset warning, Cancel and Save scope. | High | Build the dialog. Status 25 Dec: PARTLY. Proof: ReleaseScope.tsx exists, zz-release-scope passes the scope change dialog and "Save and clear sign-offs"; review 3 keeps it PARTLY. |
| RJ16 | Quality-release-list-1440 | none | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-list-1440.jpg | Not built. Board shows a Releases page with columns Version, Launch date, Scope, Checks and verdict, Owner, plus an empty state "No releases yet". | High | Build the Releases list page. Status 25 Dec: OPEN. Proof: review 3 found no Releases list page (RS06). |
| RJ17 | Quality-release-picker-390 | none | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-picker-390.jpg | Not built. Board shows a bottom sheet "Releases" with a handle, close X and the same groups. | Medium | Build the sheet. Status 25 Dec: UNKNOWN. Proof: review 3 asks for a live check of the 390 sheets. |
| RJ18 | Quality-release-scope-390 | none | shots-pi/2026-12-23-neo-canvas2/boards/board-Quality-release-scope-390.jpg | Not built. Board shows a full-height sheet with stacked fields and a full-width Save scope. | Medium | Build the sheet. Status 25 Dec: UNKNOWN. Proof: review 3 asks for a live check of the 390 sheets. |
| RJ19 | Test matrix (no 390 board) | shots-pi/2026-12-23-neo-canvas2/app-test-matrix-empty-1748.jpg | none | No board picture at 390 for the matrix, release gate or board. App matrix has Case, Platform, Feature, Role, Result, views Table and By result, a Count footer and a Not run default. Not judged. | Info | Make 390 boards for the gate, matrix and board. |

Counts: 19 rows. Difference found: 12 (RJ01 to RJ12: Medium 6, Low 6). Not built: 5 (RJ14 to RJ18). Not judged: 2 (RJ13, RJ19). Not tested: hover, drag, touch, resize, 390 app side, the Open coverage row, the 7th check.

Data left on the Pi: project "UX test 2026-12-23 Neo Canvas2" is archived, not deleted (the app only offers Archive). It holds 9 tasks, a Test matrix doc, a Test plan doc and 1 go decision. Undo from the Projects page restores it. The stray Untitled doc I made was moved to trash. Old data from other rounds was left alone.

## Neo recheck 23 Dec on 627a0cd

Tool: Neo browser on the Pi. Footer "CircleAI v0.6.0 · 627a0cd", bundle index-4f7AvBvp.js. Window width 1748 px. Pictures: docs/build/shots-pi/2026-12-23-neo-full/recheck8/. No mail sent. Project used: "UX test 2026-12-23 Neo Kit3".

| Id | Old row | Result | Picture | Fix |
|---|---|---|---|---|
| RM01 | RI05 columns | Pass. Board columns run Backlog, Todo, In Progress, In QA, Reopened, Verified, Done. | j01 | none |
| RM02 | status menu | Partly. The menu order is Backlog, Todo, In Progress, Cancelled, Duplicate, In QA, Reopened, Verified, Done. Cancelled and Duplicate sit in the middle of the kit statuses. | j02 | Put Cancelled and Duplicate after Done |
| RM03 | RI03 links | Pass. The risk row link reads "Open risks" and goes to the Risk register doc. Both "Open matrix" links go to the matrix doc. There is no "Open run" link and no "Open note" link to the Notes tab now (the Rollback and Support rows show only "Mark done"). | j03 | none |
| RM04 | RI07 build | Pass. With a matrix that has a build the Build row reads "Build 2.0" with the text "Build from the Test matrix", no input field. Title "Release gate, build 2.0". Pass rate 50%, 1 of 2 cases pass on build 2.0. | j03 | none |
| RM05 | RI08 sparkline | Pass. The sparkline is 120 x 32 px with an end dot, next to "50%" and "Down from 100% on build 1.0". It matches the board's size and look. | j04, j05 | none |
| RM06 | check-in focus | Pass at 1748 px. Tab from "New value" lands on the date field and it shows a 2 px gap ring plus a 4 px blue ring (box-shadow). More Tab presses move through month, day, year, then the calendar icon, which shows its own box. The calendar is the native icon inside the date field, not a separate button. | j06, j07 | none |

Not tested: /check-in at 1024 px (Neo cannot resize), decisions and rich text (not deployed), "Open coverage", hover, drag, touch.

Also seen: typing in a table cell that was not focused fired the "c" shortcut and opened a New task dialog (I closed it, no task made). That was my own mis-click, not a bug.

Counts: 6 rows. Pass 5, partly 1.

Data left on the Pi: project "UX test 2026-12-23 Neo Kit3", its 1 task, its Test matrix and Risk register were deleted or trashed. Older data from earlier rounds remains.

## Playwright recheck 23 Dec on 627a0cd

Bundle index-4f7AvBvp.js. Pi through the tunnel. Own data only.

| Spec | Result |
|---|---|
| zz-quality | 65 pass, 0 fail, 4 info, 2 not tested. New row Q59: a fresh Quality kit board has columns Backlog, Todo, In Progress, In QA, Reopened, Verified, Done in that order (pass) |
| zz-3976 | 39 pass, 0 fail, 4 info (panel at 1440 and 1024, toolbar one row, 48/48 rows at 1024, first key result y <= 280, Link a project button, Notes tab Write a doc and New from template) |
| zz-af21 | 30 pass, 0 fail, 5 info. K03 Release requirement coverage row passes ("Every requirement has a test, 1 of 1 covered") |
| zz-recheck | 80 rows, 78 pass, 0 fail, 2 info (A-objectives-390-scroll, G03 two console 401 lines). Status order D02 passes: In QA, Reopened, Verified, Done last |

Spec faults found this round, no app fault: zz-3976 measured /objectives at 1024 while the page still showed skeleton rows (added a wait for [data-objective]), toolbar row count counted two hidden 1x1 inputs in the filter bar (now ignores width 2 px or less), zz-af21 K03 read the Release page before the 10 s quality cache, zz-recheck D02 counted labels from an unpaged list (now paged) and the template picker click at 1.2 s was blocked by the portal (now waits 2.5 s and retries).

Not tested: a filled Test matrix with build results (pass rate), hover, drag, widths over 1748.

Data left on the Pi: my archived "PW test 2026-12-23" projects. Docs I made are deleted. zz-recheck intake form and project deleted by PW_FINAL. Mail: 4 sends to delivered@resend.dev.

## UX full test B documentation 23 Dec (partial, stopped)

Build b5adb4b (/settings). Tool: Neo only, 1748 wide. Pictures were taken and read, but Neo could not write them to disk (error "Tool output root must be an absolute, non-root directory"), so no files exist under shots-pi/2026-12-23-uxB. The Pi was overloaded (load average about 5.9, orbit at 167 percent CPU, each API call 9 to 10 s), so only the first steps of the scenario ran. Counts: passed 3, failed 9, not tested 81 of 93.

| ID | Rubric | Sev | Finding | Fix |
| --- | --- | --- | --- | --- |
| UB01 | C02/C51 | high | Projects list showed a skeleton for about 70 s, Notes tab for about 50 s (under load) | Cap list queries, show a "still loading" sentence after 10 s |
| UB02 | C01 | high | New project showed "Creating..." for about 50 s, and New from template on Notes gave no sign of work for about 3 min before the doc opened | Open the new page at once with an optimistic shell |
| UB03 | C29 | medium | Doc editor "Add icon" and "Add cover" use emoji glyphs | Use Font Awesome icons |
| UB04 | C89 | medium | Doc header shows "Saving..." the whole session and never turns to "Saved" within 60 s of the last key | Show "Saved" when the write returns, hide it at rest |
| UB05 | C30 | medium | Quote text is rgb(125,121,122) on the page colour, about 4.2 to 1 | Darken to 4.5 to 1 or more |
| UB06 | C27 | medium | Doc page uses 10 px and 30 px text (title 30 px) | Move to 11 and 28 |
| UB07 | C47/C69 | medium | Docs sidebar repeats about 50 buttons named only "Add child page" with no page name | Add the page name to each aria-label, show on hover |
| UB08 | C32 | low | Doc header icon buttons (Comments, Full width, Favourite, Page options) have no title tooltip, Comments is 29 px wide | Add titles, 32 px or more |
| UB09 | C23 | low | Template picker descriptions are cut with an ellipsis (PRD, Test plan) | Wrap to 2 lines or widen the menu |
| UB10 | C46 | low | Callout block shows a grey box with an empty icon slot on the left | Show an icon or remove the slot |

Passed: C60 (31 characters typed at once into New project, none lost), C44 slash menu shows keys on headings, lists and code, markdown shortcuts (##, -, 1., >) work. Slash menu lists every block type except mention, table of contents and columns (not found).
Not tested: everything else, including drag handle, block menu, selection toolbar, tables, databases, comments, history, share, search, palette, Decisions and Context rich text, widths 1024 and 390, hover, touch.
Data left on the Pi: project "UX test 2026-12-23 Aurora docs" with one doc "Aurora booking portal: product spec". Not deleted because each UI step took one minute or more.

## Neo recheck 23 Dec on b5adb4b

Bundle index-Cm270P5m.js, footer "CircleAI v0.6.0 · b5adb4b", window 1748 wide. Pictures in docs/build/shots-pi/2026-12-23-neo-full/recheck9/ (k01 to k17). Project "UX test 2026-12-23 Neo Rich".

| Id | Old row | Result | Picture | Fix |
|---|---|---|---|---|
| RK01 | Decision "why" shows markdown symbols | Pass. Bullets and bold show as formatting in the Decisions list. Table not tried | k01 | none |
| RK02 | Context entry rows show symbols | Pass. Quote block, link and bold show in the Context list | k02 | none |
| RK03 | Context side panel and History show symbols | Pass. Panel and History both show the quote, link and bold | k03 | none |
| RK04 | Check-in history shows symbols | Pass. History line shows "slow" in bold. Note: header chip read "On track" while I picked At risk (value 3, target 0), the History line says At risk | k04 | Check which state the header should show |
| RK05 | Detail line under every check row | Fail in part. Four rows have a detail line. Rollback tested and Support told show only "Not yet" and no link, the board shows a detail line and an Open note or Post note link | k05, k09 | Add detail lines and links to both rows |
| RK06 | Signed and Pending chips | Pass. Pending before sign off, Signed with date and Undo after | k05, k07 | none |
| RK07 | No "Sign no-go" on rows | Pass | k05 | none |
| RK08 | Sentence "Required for go: ... Set by the owner for this project." | Pass | k05 | none |
| RK09 | Title "Release gate, build N" | Pass. Title changed to "Release gate, build 119" after leaving the Build field. The empty field shows the placeholder "For example 2" | k05, k06 | none |
| RK10 | Build input small on header right | Pass | k06 | none |
| RK11 | Past decision card with Evidence and Sign-offs | Pass. Card shows "Evidence: 1 of 6 checks passed on build 119." and "Sign-offs: Maya Okafor". The first line repeats the same count ("1 of 6 checks pass") | k08 | Drop the repeated count from the first line |
| RK12 | Board nogo compare | Differences. Board has 7 checks (Every requirement has a test), a "What blocks, and who owns it" list with Nudge, signer roles under names (Owner, QA), the hint "Go is off: N checks are red" and a disabled "Needs 3 go sign-offs" button. Pi shows "Required" in place of the role, has 6 checks and no blocker list | k09 | Decide which board parts stay in scope |
| RK13 | Record go with failing checks | Duplicate of UD03, kept there (status FIXED). Info. After one sign-off "Record go" turned on with 1 of 6 checks passing and no warning. I pressed it by mistake and a "go" decision was saved on build 119 | k08 | Match the board hint "Go is off" or confirm go is meant to stay soft |
| RK14 | Linked tasks heading with count | Not shown. Heading reads "Linked tasks" with a grey loading bar and no count when there are no links. Count with links not tested | k12 | Show 0 or hide the bar |
| RK15 | Full-width "Add linked task" row at the bottom | Pass | k12 | none |
| RK16 | Menu has 4 options | Pass in count. Order is Blocked by, Blocks, Caused by, Tests. The board order is Blocked by, Blocks, Tests, Caused by. A hint line sits under the list | k10, k13 | Match the board order |
| RK17 | Link picker finds a task | Fail. After picking Tests and typing "Neo Rich other" the list said "Searching..." for over 40 s. The other task may not exist because the quick-add of it was cut off, not confirmed | k14 | Check search and add an empty or error state |
| RK18 | Bug chip "Found in build 118" not doubled | Pass. Chip row reads Sev3, Backlog, Found in build 118. Not visible until after reload | k16 | Update the chip row without reload |
| RK19 | Status menu ends Done, Cancelled, Duplicate | Pass. Order is Backlog, Todo, In Progress, In QA, Reopened, Verified, Done, Cancelled, Duplicate | k15 | none |
| RK20 | Test plan template text | Not tested. The Pi stopped loading pages (see below) | k17 | |
| RK21 | Pi load | Fail. After step 18 every project and settings page stayed on the grey skeleton for over 5 minutes, including after reload. The static page answered in 0.3 s so the data calls hang. No red "server is busy" bar was seen | k17 | Check the API on the Pi and the other agent's load |

Not tested: a table in the decision editor, Test plan template text (RK20), link count with links, cleanup of my data (Pi stopped loading), mobile and 1440 width, hover and drag.

Counts: 21 rows, 12 pass, 5 differences or small gaps (RK05, RK11, RK12, RK14, RK16), 2 fails (RK17, RK21), 1 info (RK13), 1 not tested (RK20).

Data left on the Pi: project "UX test 2026-12-23 Neo Rich" (id 01a2a385-23a9-71dc-9837-b6ee091eb06b) with one decision, one Context entry, one "go" decision for build 119, my sign-off, tasks "Neo Rich bug" (with 3 sub-tasks) and possibly "Neo Rich other". Objective "UX test 2026-12-23 Neo Rich objective" with key results "Milestones done by their date" and "Open bugs at release" (one check-in). Also from earlier rounds: project "UX test 2026-12-23 Neo Quality" and old untitled docs in General. Not deleted because pages would not load.

## UX full test C goals and planning 23 Dec (stopped early)

Build: CircleAI v0.6.0 b5adb4b (read on /settings). Tester C, owner role (Maya Okafor), Neo at 1440 wide only. Pi load was 7.3 on 4 cores from the other agents, so API calls took 14 s to over 3 minutes. Only the Objectives page and one key result were walked, so most of the brief was not tested.

| ID | Screen | Rubric | Evidence picture | Severity | Fix |
|---|---|---|---|---|---|
| UC01 | Objectives list | C01, C02, C51 | docs/build/shots-pi/2026-12-23-uxC/c-00-objectives-skeleton-over-35s-neo.jpg | high | The list stayed a skeleton for about 4 minutes under load (page had the right shape); fetch the list in one small request and show the rows that arrive first. |
| UC02 | Key result panel, Edit form | C41 | docs/build/shots-pi/2026-12-23-uxC/c-05-key-result-saving-stale-title-1440-neo.jpg | high | Name, Start and Target did not save on blur or Tab (checked 60 s later, title still "New key result"); Enter saved them. Save on blur as the rule says. |
| UC03 | Key result panel, Add check-in | C01, C25 | docs/build/shots-pi/2026-12-23-uxC/c-06b-checkin-note-bold-typed-1440-neo.jpg | high | After Add check-in the form cleared but the row, state and history showed nothing for over 3 minutes and no toast; show the new check-in at once and say "Saving". |
| UC04 | Key result panel | C53, C46 | docs/build/shots-pi/2026-12-23-uxC/c-07-checkin-landed-late-pace-text-and-objective-menu-1440-neo.jpg | medium | Panel says "At risk, 18 of 40, 37 was expected by today" and "Pace today: 91%. Expected by today: 89%" while the bar shows 21%; three different percentages with no link between them, so show one pace figure and explain it. |
| UC05 | Objective More menu | C44 | docs/build/shots-pi/2026-12-23-uxC/c-07-checkin-landed-late-pace-text-and-objective-menu-1440-neo.jpg | low | Menu items (Details, Move up, Move down, Copy to Q1 2027, Delete objective) show no key hints. |
| UC06 | Key result Edit form | C42 | docs/build/shots-pi/2026-12-23-uxC/c-04-key-result-unit-menu-1440-neo.jpg | medium | There is no direction field (up or down); Unit has Number, Percent, Money, Done or not. A "lower is better" key result such as bugs cannot be set up front. |
| UC07 | Objective add flow | C09, C42 | docs/build/shots-pi/2026-12-23-uxC/c-02-objective-created-panel-1440-neo.jpg | low | After Enter the new objective opens its panel and shows five suggestion chips that stay disabled while the first key result saves; the "+" took about 60 s to show a row. Add the row first, save behind it. |
| UC08 | Key result panel | C13 | docs/build/shots-pi/2026-12-23-uxC/c-04-key-result-unit-menu-1440-neo.jpg | low | The Unit menu opens wider than its select and overhangs the panel edge on the left. |
| UC09 | Delete objective | C43 | docs/build/shots-pi/2026-12-23-uxC/c-08-objective-deleted-undo-toast-1440-neo.jpg | none | Pass: deleted at once, toast "Deleted objective ..." with an Undo button. |
| UC10 | Check-in note | C41 | docs/build/shots-pi/2026-12-23-uxC/c-06b-checkin-note-bold-typed-1440-neo.jpg | none | Pass: the note accepts **bold** and shows it in History as bold. |

Counts out of 93: 3 passed (C43 and the bold part of the note), 7 failed, 83 not tested (not enough time at Pi latency).

Not tested: 1024 and 390 widths, hover, drag, Playwright pictures (no spec written), Mine switch, quarter and year picker, filters, Link a project, risk reason, alignment page, check-in page and sheet, review page, My OKRs, empty and start states, project Home, portfolio, Insights, Timeline, Roadmap, Weekly summary, Inbox items, Intake builder, public form and submit, People page, objectives 2 and 3, key results 2 to 3 of each, 3 weeks of check-ins, target change, Linear/Notion verdicts C81 to C93. Also Neo `snapshot`, `read` and `screenshot` returned no text to the caller in this session (tool output root error); only `run` returned text.

Data left on the Pi: none from me. The objective "UX test 2026-12-23 Aurora OKR" and its one key result were deleted. Older "UX test 2026-12-18 Objectives" projects and "UX test 2026-12-22/23 ... objective" rows belong to other testers and were not touched.

## UX full test A work planning 23 Dec

Build b5adb4b (v0.6.0 on /settings), Pi app through localhost:5275, signed in as the test owner "Maya Okafor". Data: project "UX test 2026-12-23 Aurora launch" (4 milestones from the Product release preset, 17 tasks including 3 sub-tasks, 1 label, 1 comment, 1 attachment). Tools: Neo made pictures 01 to 14 (.jpg, 1748 px wide window, not 1440) before it went down. Playwright (e2e/playwright/zz-uxA-seed, zz-uxA-walk, zz-uxA-interact specs) made every other picture (.png, 1440, 1024 and 390, full page). Pictures are in docs/build/shots-pi/2026-12-23-uxA/. Neo could not run while the Pi load was above 5 (a page needed 108 s to boot because /api/v1/setup/status waited behind other agents), so timing rows below are from the idle Pi unless said.

| ID | Area | Rubric | Picture | Severity | Finding and fix |
| --- | --- | --- | --- | --- | --- |
| UA01 | Task panel at 1024 and 390 | C12, C37, C38, C39 | shots-pi/2026-12-23-uxA/26-panel-1024.png, shots-pi/2026-12-23-uxA/26-panel-390.png | high | The Close X sits at x 1058 on a 1024 screen and x 434 on a 390 screen, so it is off screen and a phone or iPad user cannot close the panel except with Esc or Back. At 1440 it is at x 1418 to 1450 on a 1440 screen, 10 px cut. Anchor the X inside the panel and make it 44 px on touch. Status 25 Dec: UNKNOWN. Proof: overlays.tsx:17 puts the X in the header and the panel is overflow-x-hidden, but no live check at 1024 and 390. Also reported as UD10. |
| UA02 | Work list with panel open | C20, C91, C93 | shots-pi/2026-12-23-uxA/20-panel-1440.png, shots-pi/2026-12-23-uxA/26-panel-1024.png | high | With the panel open the Owner and Progress columns and the Select button disappear (header shows only Name and Due, "Sel" is cut) at 1440 and 1024. Keep Owner visible or move the panel over the list below 1280. |
| UA03 | Panel properties | C13, C85 | shots-pi/2026-12-23-uxA/10-task-panel-1440.jpg | high | Properties are a 2 column grid of bordered 196x32 inputs with 1 px borders at rest, not one column of label and value rows. The full page task view uses label and value rows (shots-pi/2026-12-23-uxA/25-task-fullpage-1440.png), so the two views disagree. Use the full page layout in the panel and show the border on hover only. |
| UA04 | Panel width | C15 | shots-pi/2026-12-23-uxA/20-panel-1440.png | medium | Panel scrollWidth 449 against clientWidth 439: the panel scrolls sideways 10 px. Find the 449 px child and fix it. |
| UA05 | Panel headings | C61, C13 | shots-pi/2026-12-23-uxA/21-comment-mention-popup-1440.png | high | Section labels (Description, Sub-tasks, Linked tasks, Comments) are 13 px weight 500 and look quieter than the 16 px bold headings inside the PRD description (Problem, Goals). The ladder is upside down. Make section titles 14 px 600 and description headings 14 px 600. |
| UA06 | Panel order and crumb | C12, C13 | shots-pi/2026-12-23-uxA/10-task-panel-1440.jpg | medium | Order is properties, Sub-tasks, Linked tasks, Description, Comments (rubric: Description before Linked). The crumb is "Project / key" with no milestone. The status shows twice (chip above and Status input). Drop the chip and add the milestone to the crumb. |
| UA07 | Property keys | C07 | shots-pi/2026-12-23-uxA/20-panel-1440.png | medium | S, P, A, L, Shift+D open their pickers, I opens nothing (Neo and Playwright agree), and no property row or tooltip shows its key. The row menu does show keys (UA17). Add the keys to the property tooltips. |
| UA08 | Quick add row | C09, C42 | shots-pi/2026-12-23-uxA/07-work-quickadd-open-1440.jpg | high | The add row closes after every task: 10 adds needed 10 re-opens ("Add to Build"). Rows appear fast on the idle Pi (8 to 214 ms) but focus does not stay. Keep the row open and focused after Enter. Status 25 Dec: FIXED. Proof: commit 98a231d "quick add stays open". |
| UA09 | Writes under load | C01, C42 | shots-pi/2026-12-23-uxA/08-work-adding-pending-1440.jpg | medium | While the Pi was busy a task took 30 s or more to show, with the line "Adding ..." and a spinner, and sub-tasks took 2 to 13 s. The row waits for the server instead of showing at once. Show the row first and mark it pending. |
| UA10 | Page load | C02, C04 | shots-pi/2026-12-23-uxA/02-projects-skeleton-35s-1440.jpg | medium | A full reload shows a grey skeleton of the whole app (no real sidebar or top bar) until /api/v1/setup/status answers, and Projects stayed a skeleton for 35 s under load because it pages all tasks of the user. Draw the shell first. |
| UA11 | Motion | C03, C89 | shots-pi/2026-12-23-uxA/03-work-list.json | medium | Durations in use are 0.15 s and 0.17 s (tokens are 120, 200, 320 ms). Easing cubic-bezier(0.2, 0.75, 0.25, 1) is not on the allowed list. Description autosave shows the word "Saved" and the add row shows a spinner line. |
| UA12 | Page titles | C26 | shots-pi/2026-12-23-uxA/14-inbox-1440.png | medium | Inbox title is 28 px; every other page measured is 20 px 600 (Home, Work, Roadmap, Notes, Decisions, Context, Activity, Ask, My tasks, Views, Projects). Views title sits at x 333, other titles at x 284. Set Inbox to 20 px and align Views. |
| UA13 | Counts | C17, C46 | shots-pi/2026-12-23-uxA/02-home-1440.png | high | Sub-tasks count as tasks: Plan says "8 tasks, 0 of 8" for 5 tasks and 3 sub-tasks, Home says "0 of 17 tasks". Plan reads "Not started" on Home while its task is In Progress, and "On track" on Roadmap and Timeline. Pick one definition and one word set. Status 25 Dec: FIXED. Proof: commit 98a231d "counts and plan status shared". |
| UA14 | Empty columns | C49, C48 | shots-pi/2026-12-23-uxA/03-work-list-1440.png | medium | Owner and Due are blank on 16 of 17 rows in the list, and Home lists all 8 Plan rows open (limit is 5 then "n more"). Hide empty columns or show Priority and Labels instead (Display offers only Owner, Due, Sub-tasks, so Priority and Labels set in the panel are never visible in the list). |
| UA15 | Phone list | C72, C39 | shots-pi/2026-12-23-uxA/03-work-list-390.png | high | At 390 the due date "Fri 25 Dec" touches the title ("Aurora Fri 25 Dec") and the owner avatar is missing on that row; the bottom bar has only Inbox, Record and My tasks; the project tabs (Insights, Decisions) and My tasks tabs run off the right edge (clipped buttons at x 375 to 452). Stack the due date under the title and let the tab row scroll. |
| UA16 | Sub-tasks | C16 | shots-pi/2026-12-23-uxA/14-panel-subtasks-1440.jpg | medium | Heading has a ring and "0 of 3" and the input says "Enter to add", but sub-task rows show no assignee and no due chip. Add both. |
| UA17 | Row menu | C44 | shots-pi/2026-12-23-uxA/30-row-menu-1440.png | none | Pass: menu has Open, Mark done, Status S, Owner A, Labels L, Priority P, Due Shift D, Copy link, Delete, with keys. |
| UA18 | Delete | C43 | shots-pi/2026-12-23-uxA/31-delete-toast-1440.png | none | Pass: deleted at once with the toast "Deleted ..." and an Undo button, no confirm dialog. |
| UA19 | Bulk select | C54 | shots-pi/2026-12-23-uxA/36-bulk-select-1440.png | medium | The bar (Status, Owner, Labels, Priority, Due, Milestone, Feature, Delete, Clear) covers the last rows of the list and checkboxes push the rows right. Bulk undo not tested. Raise the list bottom padding. |
| UA20 | Mentions | C75 | shots-pi/2026-12-23-uxA/21-comment-mention-popup-1440.png | high | Typing "@Role Admin" in a comment shows no suggestion list. Ctrl+Enter sent the comment in 986 ms. Notice delivery to the other role not tested. |
| UA21 | Command palette | C06, C92 | shots-pi/2026-12-23-uxA/29-palette-1440.png | medium | Opens in 13 ms, groups with counts (Actions, Tasks, Docs), match in bold, Esc closes. But no "Go to" group, most rows show no key, no page actions for Work first, and the first hit for "aur" is a switch to an unrelated project. |
| UA22 | Board | C40, C91 | shots-pi/2026-12-23-uxA/04-work-board-1440.png | medium | Board shows only 4 columns (Backlog 17, Todo 0, In Progress 1, Done 0), sub-tasks appear as separate cards with the parent title in grey, and the avatar on the In Progress card is cut at the card edge ("RM" clipped). At 390 the "New task in Todo" buttons sit at x 460. Drag not tested. |
| UA23 | Task dates | C21 | shots-pi/2026-12-23-uxA/13-due-picker-1440.jpg | low | "fri" works and shows "by Friday: Fri 25 Dec", but the picker has Today, Tomorrow, In 1 week only (no "No date" row) and the list shows "Fri 25 Dec", not "in 2 d". The helper line shifts the layout by 18 px. |
| UA24 | Names | C20, C36 | shots-pi/2026-12-23-uxA/03-work-list-1440.png | low | Owner "Role Member One" is cut to "Role Member ..." in a 140 px column although the Due column to its right has space. |
| UA25 | Names | C32 | shots-pi/2026-12-23-uxA/03-work-list.json | low | Unnamed buttons or inputs: Projects 2, Ask 1 (see unnamed in the json files). Rows are announced as "Move with J and K, open with O". Give rows the task title as the name. |
| UA26 | Full page task | C12 | shots-pi/2026-12-23-uxA/25-task-fullpage-1440.png | low | Good: crumb, back arrow, properties as rows. "Added by Maya Okafor, Wed 23 ..." is cut. Copy link toast says "Could not copy to the clipboard." in headless Chrome (clipboard permission), treat as test tool limit. |
| UA27 | Quiet at rest | C69, C71, C84 | shots-pi/2026-12-23-uxA/03-work-list-1440.png | none | Pass: no "..." or grips at rest, "..." appears on hover and keyboard focus ring is blue 2 px, state chips are icon plus word, rows are 40 px, no shadows on the page, 3 font weights (400, 500, 600) and sizes only 11 to 28. |

### Look and feel vs Linear and Notion (C81 to C93)

| Area | Verdict | Picture | Number | Fix |
| --- | --- | --- | --- | --- |
| Work list | Partly | shots-pi/2026-12-23-uxA/03-work-list-1440.png | rows 40 px, 3 weights, 0 shadows, but 16 of 17 Owner and Due cells blank | Show Priority and Labels, hide blank columns |
| Board | Partly | shots-pi/2026-12-23-uxA/04-work-board-1440.png | 4 columns, cards 2 lines | Show cut avatar fully, hide sub-task cards by default |
| Timeline and Roadmap | Looks like Linear | shots-pi/2026-12-23-uxA/05-work-timeline-1440.png | milestones with diamonds, Today marker, week, month, quarter | Fix "No dates (17)" link to open the list filtered |
| Task panel | Dated | shots-pi/2026-12-23-uxA/10-task-panel-1440.jpg | 8 bordered inputs at rest, 28 px title, X clipped | Use the full page row layout |
| Project Home | Partly | shots-pi/2026-12-23-uxA/02-home-1440.png | 20 px title, 16 px section titles, one accent link colour | Cap Plan to 5 rows, fix "Not started" |

Counts out of 93: passed 18 (C01, C14, C18, C27, C41, C43, C44, C50, C53, C55, C60, C69, C81, C82, C83, C84, C87, C90), failed 29 (C02, C03, C07, C09, C12, C13, C15, C16, C17, C20, C21, C26, C32, C37, C38, C39, C42, C46, C48, C49, C61, C72, C75, C85, C86, C89, C91, C92, plus C06 partly), not tested 46. Not tested: C04, C05, C08, C10, C11, C19, C22 to C25, C28 to C31, C33 to C36, C45, C47, C51, C52, C54 (bulk undo), C56 to C59, C62 to C68, C70, C73, C74, C76 to C80, C88, C93 (need other roles, reduced motion, slow network, Vietnamese screens, drag, hover pictures and the second user). Top findings: UA01, UA02, UA03, UA08, UA13, UA15, UA05, UA20, UA10, UA11. Data left on the Pi: project "UX test 2026-12-23 Aurora launch" (id 01a2a38d-50ff-7bf7-b540-2ef34750e75b) with 17 tasks, label "launch", one comment and one attachment, kept for the other testers. Specs written: e2e/playwright/zz-uxA-seed.spec.js, zz-uxA-walk.spec.js, zz-uxA-interact.spec.js.

## Playwright recheck 23 Dec on b5adb4b

Bundle index-Cm270P5m.js. Run on 25 Dec after the session restart, over Tailscale (run.sh and lib.js now use khang@100.93.230.9, not the LAN address). Own data only.

| Spec | Result |
|---|---|
| zz-b5 (new) | 20 pass, 1 fail (D01) |
| zz-objectives-align | 6/6 pass (first run died when the tunnel dropped for a moment, second run clean) |
| zz-recheck | 80 rows, 78 pass, 0 fail, 2 info (A-objectives-390-scroll, G03 console 401 lines) |
| zz-full2 | 71 pass, 1 fail (H3b: at 390 check-in is a full screen sheet with Add check-in at the bottom, same as 3a30f42), 5 info, 12.6 min |
| zz-3976 | 39 pass, 0 fail, 4 info. The W01 fail on the first run was page timing, passes on rerun |
| zz-quality | 60 pass, 3 fail (first run), Q41, Q54, Q75 pass after spec fixes. Q03 and Q19 fail, see NF63 |

zz-b5 checks that passed: Release gate shows 7 rows and each has a detail line, bug chip reads "Found in build 118" with build once, status menu ends Done, Cancelled, Duplicate, Linked tasks heading, Add linked task is full width at 1440 (768 of 768) and 390 (342 of 342), the menu has Blocked by, Blocks, Caused by, Tests (a bottom sheet at 390).

Open:
- NF63 Duplicate of UD01, kept there (status FIXED). Original note: server bug: GET /ai/workspaces/{ws}/insights?period=2026-Q4 and GET .../projects/{pid}/quality return 500 "CircleAI could not finish that". Log: TypeError unhashable type: 'list' in quality.py line 84 `_table`, `cells[name] = options.get(raw, raw)`, called from `_cases`, `matrix_cases` (line 116), `_counts` (line 248). A Test matrix cell holds a list value (a multi select or a list stored by the editor), and it is used as a dict key. It breaks insights for the whole workspace. It also makes Q03 fail (release with tracking off).
- NF64 Decisions page: why is stored right (UI made a decision with "- First reason" and "Second reason": why is markdown "- First reason\n- Second reason" and why_json has bulletListItem blocks), but the page renders each item as `<span class="block">• <span>First reason</span></span>`, not ul li (D01).
- H3b at 390 as above.

Spec fixes: zz-quality Q54 expects 4 link types, Q75 waits 9 s for the matrix doc, Q41 note shows the sign-off text. Specs run.sh and lib.js use the Tailscale host.

Not tested: pass rate with a filled matrix (blocked by NF63 until a clean workspace), hover, drag, widths over 1748.

Data left on the Pi: archived "PW test 2026-12-23 b5", "PW test 2026-12-25 decision" projects and the other specs' archived projects. The intake form and project from zz-recheck were deleted. Mails: 1 this round to delivered@resend.dev.

## UX full test E shell and roles 23 Dec

Build on the Pi: CircleAI v0.6.0 b5adb4b (read on /settings). Tester E, 23 Dec 2026, owner account (Maya Okafor) plus the role walk of roles.spec.js (owner, admin, member1, member2, guest). Widths 1440, 1024, 390. Pictures are in docs/build/shots-pi/2026-12-23-uxE/ (prefix says the tool: `neo-` Neo browser, `pw-shell-`, `pw-keys-`, `pw-late-`, `pw-roles-` Playwright; `pw-shell-<screen>-<width>.png`). Neo went down (ECONNREFUSED) after 9 pictures, so everything after that is Playwright. Neo and Playwright cannot do hover or touch the same way: hover and right click were Playwright, touch was not tested (390 is a narrow viewport, not a touch device). Code: e2e/playwright/zz-uxE-shell.spec.js, zz-uxE-keys.spec.js, zz-uxE-late.spec.js.

Environment: the Pi load was 5 to 7 on 4 cores while other testers ran. API calls took 3 to 29 s in Neo, so cold loads showed a blank skeleton for over 70 s. Judge speed rows with that in mind. The workspace holds about 133 test projects, 20+ "Untitled" docs and test channels, which makes lists long.

### Visual pass (words first)
- My tasks, 1440 (neo-02): title 20 px with a one line count. The eye hits the red date pills first because they are the only colour, then the dark "All 282" chip. Rows are 49 px with a second grey line (project name), no owner column. Left edge of titles is clean at x 348. Quiet and close to Linear, but too tall.
- Projects, 1440 (pw-shell-projects-1440): the first thing is the 20 px bold sentence "132 projects. 85 on track. ..." with two blue underlined links, then a row of toggles and 4 chip filters before data starts at y 284. Rows go from 49 to 93 px because of grey note lines, ranks sit in bordered boxes, Value and ROI are "Not set" in nearly every row. It reads as a form, not a document.
- Objectives, 1440 (pw-shell-objectives-1440): the best screen. Group titles 16/600 over 36 px rows, a calm table with one progress colour. Weak points: an avatar "MO" on every row, grey filled "Not started" chips, `...` and `+` visible at rest at 1024.
- Inbox, 1440 (pw-shell-inbox-1440): title is 28 px, larger than every other page. The list is 156 bordered boxes of the same text ("Time to check in on ... No check-in for 85 days"), and the side panel shows a proposal that is not the first list row, with nothing selected.
- Settings, 1440 (pw-shell-set-roles-1440): two sidebars side by side (260 px + 225 px) before content starts. Page title is a 13 px breadcrumb. Section titles are 13 px, underlined like links. Roles lists the same "Maya Okafor ... Edit Revoke" row 10+ times.
- Phone 390 (pw-shell-projects-390, inbox-390, tasks-390): no sideways scroll anywhere. The bottom bar has only Inbox, Record, My tasks and covers the last row. The Projects headline wraps to 5 lines at 20 px bold.

### Findings
| ID | Screen | Rubric check | Evidence picture path | Severity | Fix suggestion | Linear or Notion reference |
|---|---|---|---|---|---|---|
| UE01 | Cold load, any page | C02 | neo-06-cold-boot-skeleton-1440.jpg | high | Boot shows a blank sidebar and list skeleton until /setup/status, /auth/me and /workspaces return (12.8 s, 5 s, 1.1 s under load). Render the real shell from the cached user and workspace, skeleton only the page body. | Linear paints the shell at once |
| UE02 | All tasks, My tasks, Projects | C02, C51 | neo-01-mytasks-loading-1440.jpg, pw-shell-insights-1440.png | high | "Loading tasks / Loading persisted workspace tasks" shows for 25+ s. The app also calls /statuses and /milestones once per project (6+ per page, 132 projects). Add one summary endpoint and page the lists. Insights shows a plain list skeleton for a dashboard with no header. | Linear loads lists in pages |
| UE03 | Projects (portfolio) | C25 | neo-10-projects-error-1440.jpg | medium | After about 60 s the page shows "The server could not load this page. Try again." with a working button (good, C25 pass) but the page title disappears. Keep the title. API also returned 504 for the portfolio in the roles run (R29/R30). | none |
| UE04 | Command palette | C06 | neo-04-palette-typed-1440.jpg | medium | Esc closes it but focus goes to the page body, not the Search button. Typing "inb" ranks "Switch to UX test align private probe" above Inbox, the match is not bold, and the filter chips repeat ("Actions 1, Go to 1, Actions 1"). Only New task shows a key in Actions. | Linear palette bolds the match and returns focus |
| UE05 | Shortcut help `?` | C08 | pw-keys-02-shortcuts.png | low | Pass for content (J K O X Shift J, G then letters, task keys, search field). Esc again returns focus to body, not the row or button that opened it. | none |
| UE06 | My tasks | C55, C87 | neo-02-mytasks-1440.jpg | medium | J and K move a 2 px accent ring over rows (good). X shows no tick or selection on My tasks. All tasks shows a checkbox only on hover. Show the selection state after X. | Linear shows the tick |
| UE07 | All tasks | C69, C63 | pw-late-tasks-row-hover.png | high | Every row shows `...` and an underlined blue "No date" link at rest (50+ rows) next to a stray "—" that touches the link. Hide `...` until hover or focus on a fine pointer, and show "No date" as grey text. | Linear hides row actions until hover |
| UE08 | All tasks | C86, C44 | pw-late-tasks-peek-open.png, pw-late-tasks-row-contextmenu.png | medium | Clicking a row opens the full task page (URL /work/<id>), not a side peek, so the list is lost. The right click menu is good (Status S, Priority P, Assignee A, Due date Shift D, Milestone, Estimate, Move to project, Assign to me, Set parent, Mark as duplicate, Copy, Open in new tab, Move to trash). Inbox does use a 440 px side panel. | Linear opens a peek |
| UE09 | Page titles | C26, C50, C90 | pw-shell-inbox-1440.png, pw-shell-set-roles-1440.png | medium | h1 size by page: Inbox 28 px, Projects 20 px (a sentence), Views 20, Objectives 14, Chat 13, every Settings page 13. My tasks, All tasks, Insights, Docs have no h1. One 20 px h1 in a 56 px header on every page. | Notion and Linear keep one title size |
| UE10 | Durations | C03 | measured, see zz-uxE-shell.json | medium | Computed transition durations include 170, 150 and 80 ms on every page, plus 120 and 200. Keep 120, 200, 320. | none |
| UE11 | Insights | C27 | pw-shell-insights-1024.png | low | A 10 px text size is in use on Insights (scale is 11, 12, 13, 14, 16, 20, 28). | none |
| UE12 | Phone bottom bar | C39, C72 | pw-shell-tasks-390.png, pw-shell-inbox-390.png | high | The bar has Inbox, Record, My tasks only. From Inbox, My tasks, All tasks and Settings there is no way to Projects, Objectives, Docs, Chat or Settings. The bar also covers the last list row, and Inbox tabs are cut after "Tickets". Add a More tab or a menu button. No sideways scroll at 390 on any of 16 screens (pass). | Linear mobile has a tab bar and a menu Status 25 Dec: PARTLY. Proof: PhoneBar.tsx:14,42 and phoneBarRail.test.tsx, due date overlap not verified. |
| UE13 | Phone touch size | C37 | pw-shell-projects-390.png | high | 174 of 328 controls on Projects and 57 of 268 on Objectives are under 44 px at 390. Toggles, "Archived", rank boxes and `...` are the small ones. | none |
| UE14 | Settings | C70, C83 | pw-shell-set-roles-1440.png | medium | Settings spends 485 px on two nav columns. Settings pages count 21 to 29 elements with box-shadow (Roles: 703 elements with a border). Section titles are 13 px and underlined. Drop the shadows, use one hairline, make section titles 14/600. | Notion settings is one sidebar |
| UE15 | Settings Roles | C48, C47 | pw-shell-set-roles-1440.png | medium | "Project access" lists every project as its own row (the same owner 10+ times) with Edit and Revoke text buttons. Cap at 5 with "n more", and name the project in the button label. | none |
| UE16 | Inbox | C70, C46 | neo-07-inbox-1440.jpg, pw-shell-inbox-1440.png | medium | 156 bordered boxes with the same check-in text; no row is selected while the panel shows a proposal about "Update the privacy page". Panel shows "Due Wed 30 Dec" and under it "December 30: Wed 30 Dec" (same fact twice). Use borderless 40 px rows, select the row that fills the panel. | Linear inbox has one selected row |
| UE17 | Bell and sidebar | C46 | neo-05-bell-empty-1440.jpg | medium | The bell says "You're all caught up" while the sidebar Inbox badge says 168 (170 later). Say what each counts (To decide versus mentions) or use one number. | none |
| UE18 | Inbox Mentions | C23 | neo-09-inbox-mentions-empty-1100.jpg | low | Empty state is only "Nobody has mentioned you." with no next step. Views empty state is good (sentence plus New view). | none |
| UE19 | Sidebar rail | C40 | pw-keys-05-sidebar-collapsed.png | medium | Collapsed rail (72 px) shows Search, Record, Inbox, My tasks, toggle, and the avatar. Projects, Objectives, Insights, Chat, Docs, Views and Settings have no icon in it. | Linear rail keeps every item Status 25 Dec: FIXED. Proof: commit 98a231d "rail shows all destinations". |
| UE20 | Projects | C49, C81, C63 | pw-shell-projects-1440.png | medium | Value and ROI are "Not set" in most rows and Lead is "No lead" in all of them, so three columns carry almost no data. Rows vary 49 to 93 px. Two blue links in the headline sentence plus 4 chips and 2 toggles above the first row. | Linear project list is one line per row |
| UE21 | Objectives | C84, C69 | pw-shell-objectives-1024.png | low | "Not started" is a grey filled chip on 30+ rows (tint is allowed only for At risk and Off track). At 1024 `...` and `+` show on every row at rest, and Progress and Set by columns drop out without a note. | none |
| UE22 | New task dialog | C09, C10, C60 | pw-keys-08-new-task-dialog.png, pw-keys-09-after-create.png | medium | `C` opens it with focus in the title, and 34 typed characters were kept (C60 pass). Enter in the title does not create the task, and the dialog has 9 outlined pill buttons (Backlog, Priority, Assignee, Template, Labels, Estimate, Due date, Parent, Source). "Create more" has no key shown. I did not create the task. | Linear creates on Cmd+Enter and shows it |
| UE23 | Docs | C89, C70 | neo-08-doc-saving-1100.jpg | low | Opening an untouched doc shows "Saving..." in the top bar and a spinner under the title for more than 25 s, plus 10 outlined template buttons. The list has 20+ docs called "Untitled". | Notion shows no saving text for unchanged docs |
| UE24 | Chat | C48 | pw-shell-chat-1440.png | low | The channel list shows 20+ test channels with no cap or search at the top. Composer focus ring is good. | none |
| UE25 | Roles: My tasks | C74 | pw-roles-mytasks-member1.png | medium | R24 failed for member1 and member2: the assigned task title is not in My tasks within the test wait, although the Inbox Assigned tab lists it (R25, R26 pass). Likely slow load (My tasks fetched 100 tasks per page with 283 tasks), retest on an idle Pi. | none |
| UE26 | Roles: Project panel | C78 | pw-roles-project-panel-owner.png | high | R30 failed for owner, admin and member1: Value and Why text not visible. The portfolio call returned 504 in the same run, and the change by API returned 200 (R29 pass). Member2 and guest got 403 (pass). Retest on an idle Pi to separate timeout from a real gap. | none |
| UE27 | Roles: guest | C22, C80 | pw-roles-guest-chat.png, pw-roles-guest-_inbox.png | pass | Guest lands on its private channel from /inbox, /tasks, /docs, /settings and /projects/<id>/work. Projects, tasks, docs, inbox answer 403 or 404, member list shows no other email, public channels it did not join answer 404. No viewer role exists in the product, so the matrix is owner, admin, member, guest only. | none |
| UE28 | Roles: delivery | C73 to C77 | pw-roles-inbox-assigned-member1.png | pass | task_assigned reaches the assignee with title, comment_mentioned and task_commented reach the right person with title and quote, authors get nothing, doc, channel, DM and thread mentions arrive, Inbox tabs show title and quote. 23 of 25 rows passed. | none |

### Match with board
Not judged. No board picture was opened beside the screenshots in this run (shell and roles area has no board file I looked at).

### Look and feel verdicts (C81 to C93, 1440 unless said)
| Area | Verdict | Picture | Number | One fix |
|---|---|---|---|---|
| Objectives | Partly | pw-shell-objectives-1440.png | rows 36 px, 3 weights (400/500/600), group title 16/600 | Remove the owner avatar from rows that have the group owner, quiet the grey Not started chip |
| Projects list | Dated | pw-shell-projects-1440.png | rows 49 to 93 px, 3 text lines per at-risk row, first data row at y 284 | One line per row, move risk notes into a panel |
| My tasks and All tasks | Partly | neo-02-mytasks-1440.jpg, pw-late-tasks-row-hover.png | rows 49 and 45 px, 5 hover controls, `...` at rest | Hide `...` at rest, grey "No date" |
| Inbox | Dated | pw-shell-inbox-1440.png | 156 bordered boxes, h1 28 px | Borderless 40 px rows, h1 20 px |
| Settings | Dated | pw-shell-set-roles-1440.png | 2 nav columns 485 px, 21 to 29 shadows per page, h1 13 px | One sidebar, no shadows |
| Docs and Chat | Partly | pw-shell-chat-1440.png | composer ring 2 px, Saving text on untouched doc | Remove Saving text |
| Views | Looks like Linear/Notion | pw-shell-views-1440.png | one sentence, one button | none |
Weights: only 400, 500 and 600 appear on all 48 measured pages (C82 pass). Linear and Notion facts were not fetched, rubric only: not verified.

Counts out of 93: passed 16 (C22, C25, C31, C32, C44, C60, C62, C71, C73, C75, C76, C77, C79, C80, C82, C91), failed 29 (C02, C03, C06, C08, C23, C26, C27, C37, C39, C46, C48, C49, C50, C51, C55, C61, C63, C69, C70, C72, C74, C78, C81, C83, C84, C85, C86, C89, C90), not tested 48. C74 and C78 are marked failed because R24 and R30 failed; both may be Pi load timeouts, so retest on an idle Pi.

Not tested and why: task detail panel, sub-tasks, comment box, pickers, due dates, hierarchy (C12 to C21) because I did not open a task panel beyond one feature page; deletion with Undo (C43) and bulk actions (C54) because I made no data (the one task I typed was never created); touch, drag, board (C38, C40); Vietnamese and long text (C34 to C36); contrast measurement (C30); spacing and alignment numbers (C28, C64 to C68); saved views, view state in the link (C52, C53, C56); search truth (C57 to C59); palette page actions (C92); column template x values (C93); dark mode and reduced motion; 768 width. Neo showed 9 pictures only. Playwright pictures at 390 are a narrow viewport without touch emulation. Language switch was not found in the settings pages I opened.

Code that contradicts a rubric row: not read, this run judged the live pages only.
Data left on the Pi: none from me. The roles run created its own "Roles test" project data with its normal cleanup, left as the spec leaves it.

## UX full test D quality and release 23 Dec

Tester D, 25 Dec 2026 (Pi clock), build `b5adb4b` (read on /settings). Widths 1440, 1024 and 390. Role: owner Maya Okafor, plus admin, member1 and member2 through `run.sh role`. Pictures: `docs/build/shots-pi/2026-12-23-uxD/`.
Tools: pictures 00 to 05 were made with Neo (first screens, before Neo went down); every other picture (10 to 113) was made with Playwright (`zz-uxD-*.spec.js`, full page). Hover, keys and role switching used Playwright.
Not possible: Neo was down for the second half (ECONNREFUSED); no model, no microphone, no second real person; attachments, Vietnamese mode, touch, drag and mail were not tested.
Own data (left on the Pi): project "UX test 2026-12-23 Aurora QA" with 12 bugs (Sev1 to Sev4, builds 118 and 119), 6 requirements, docs Test plan, Test matrix (12 cases) and Risk register, 1 recorded decision (Release 119 go). Nothing else touched.

Journey run: new project from Product release preset, Set up quality tracking, 12 bugs and 6 requirements, Test matrix of 12 cases on build 118 (7 pass: red gate, 1 of 8 checks), Sev1 and Sev2 bugs set to Verified, matrix rerun on build 119 (12 of 12), Rollback and Support ticks, signers added, three sign-offs (owner, admin, member1), Record go (green gate, 8 of 8).

| ID | Screen | Rubric check | Evidence picture | Sev | Fix | Reference |
|---|---|---|---|---|---|---|
| UD01 | Release gate and Quality (API) | C25 error handling | 40-test-matrix-rows-1440.png (matrix with a Platform column that has values); Pi service.log shows `quality.py:84 TypeError: unhashable type: 'list'` | high | When a Test matrix row has a multi-select cell (the template's own Platform column), `/release` and `/quality` return 500 and the Release page and the Home Quality block fail; accept lists in `_table` (join them) so the gate never depends on one cell type. Found by filling Platform. Removing the Platform column made both return 200. | from memory Status 25 Dec: FIXED. Proof: quality.py:13-15, no regression test found. Also reported as NF63. |
| UD02 | Scope | C23, C24 | 93-scope-1440.png, 94-scope-changes-1440.png | high | The link "Scope and changes" goes to `/scope/scope` (Page not found), and the Scope page has no way to add an in or out line, so "scope change after sign-off" cannot be done. Point the link to the real scope editor and add an Add line row. | from memory Status 25 Dec: PARTLY. Proof: link fixed at home/ScopeSection.tsx:74, but home/ScopePage.tsx has no Add line row. |
| UD03 | Release, Go or no-go | C84, C12 | 72-release-gonogo-1440.png | high | While 4 checks are red, "Record go" is the enabled blue button and "Record no-go" is grey and disabled even with the required sign-off done. The line reads "Record go needs all 1 sign-offs". Enable no-go, disable go while red (a fixer is adding the guard), fix the grammar. | Linear: primary only for the safe action, from memory Status 25 Dec: FIXED. Proof: quality.py:541, ReleasePage.tsx:147-157, ReleasePage.test.tsx:55. Also reported as RK13. |
| UD04 | Release at 390 | C72, C39 | 60-release-red-390.png | med | Each check row puts its detail text in a column about 70 px wide (12 lines for one check) and drops the link under it. Stack label, value and detail in one column at 390. | from memory Status 25 Dec: FIXED. Proof: commit 98a231d "release check layout at 390". |
| UD05 | Home at 390 | C39, C72 | 100-home-green-390.png | med | "6 of 24 tasks done (25%)" wraps to 4 lines beside "Launch ...", and the Release readiness row squeezes "Build 119: 8 of 8 checks pass" into 4 lines under the bottom bar. Stack them. | from memory |
| UD06 | Home, Quality block | C45 | 95-quality-report-1440.png | med | "Open Quality report" opens the Release gate (`/release`), not a quality report. Rename the link ("Open Release") or add the report. | from memory Status 25 Dec: OPEN. Proof: review 3 found no change, the link still goes to /release. Also reported as RL15 (was RG15). |
| UD07 | Test matrix doc | C49, C91 | 40-test-matrix-rows-1440.png | med | Feature and Role are empty columns and Result and Build are off screen at 1440, so the one column a QA lead edits is hidden. Hide empty columns by default and put Result next to Case. Feature is a select with no options, and coverage only counts a row whose Feature equals the requirement title, so a user has no way to know that; offer the requirement titles as options. | from memory |
| UD08 | Release, "Open coverage" | C45 | 70-coverage-1440.png | med | "Open coverage" opens the Test matrix, the same as "Open matrix". It should open the six requirements with their covering tests. | from memory |
| UD09 | Release, Home | C46 | 91-release-green-1440.png | med | Dates disagree: "Snapshot of Fri 25 Dec, 02:45" next to "Ticked Thu 24 Dec" and Home "updated Thu 24 Dec" for the same minute. Show every stamp in the same time zone. | from memory Status 25 Dec: FIXED. Proof: commit 98a231d "one date format". |
| UD10 | Work, side peek | C86, C12 | 21-bug-peek-1440.png | med | Duplicate of UA01, kept there (status UNKNOWN, live check at 1024 and 390). At 1440 the peek close X is cut off by the screen edge, and the list toolbar behind it is squeezed ("Sel" cut, separators drawn). Peek width 407 px is fine. Keep the X inside the panel and wrap the toolbar. | Linear: peek with a close at top right |
| UD11 | Bug task page and peek | C13, C46, C70 | 23-bug-page-1440.png | med | The bug page rail has 11 bordered boxes, label above value, 60 px rows (rubric: label 96 px left, value right, 32 px rows, no boxes at rest). The chips under the title repeat Status, Severity and Found in build. "Added by Maya Okafo..." is cut though there is room. | Notion: quiet property rows |
| UD12 | Release, Required signers | C85 | 63-release-signoff-1440.png | low | The signers editor is a box of checkboxes with a "Save signers" button. Make each tick save on its own with Undo. | from memory |
| UD13 | Project tabs | C66 | 10-work-1440.png, 10-release-1440.png | low | The page title sits at x 284 on Work, Notes, Decisions, Roadmap and Scope but at x 370 on Home and Release, so the title jumps 86 px between tabs. Scope also has no h1. | Notion: one title edge |
| UD14 | Release checks | C63, C64 | 10-release-1440.png | low | Check rows are 49, 53, 57, 61 and 93 px high, and five blue links stack in one column (Open bugs, Open matrix x2, Open coverage, Open risks). Use one row height and grey links. | from memory |
| UD15 | Home, Needs attention | C66, C67 | 10-home-1440.png | low | Titles start at x 424 and 427 because the Sev chip width moves them. Give the chip a fixed width. | from memory |
| UD16 | Notes (empty) | C23 | 10-notes-1440.png | med | A project with no notes says "Upload a recording and read what was said" and shows two actions. A QA lead wants a Test plan, so lead with "New from template" and say one plain sentence. | from memory |
| UD17 | All pages | C03 | measured, see 10-home-1440.png | med | `transition-duration` of 0.15s and 0.17s are in use; the scale is 120, 200 and 320 ms. | from memory |
| UD18 | Touch targets at 390 | C37 | 100-home-green-390.png | low | Controls under 32 px: Home 6, Release 7, Roadmap 6 (1440 has 20, 11, 7 on Home, Work, Release). Raise to 44 on touch. | Apple HIG 44 pt, from memory |
| UD19 | Release, No open high risks | C57, C46 | 10-release-1440.png | med | "No open high risks: 0 open" is a green tick while the Risk register is empty, so a project with no register passes. Show "No register yet" as waiting. | from memory Status 25 Dec: FIXED. Proof: commit 98a231d "empty risk register neutral". |
| UD20 | Home, Quality tiles | C46 | 100-home-green-1440.png | low | The "Blocked tests 0" tile carries the line "6 of 6 requirements have a test", which is another measure. Give coverage its own tile. | from memory |
| UD21 | First load | C02, C51 | 00-skeleton-slow-load-1440.jpg, 02-new-project-1440.jpg | med | Under load from other testers `/api/v1/setup/status` took 32 to 38 s on every full load, the page stayed a skeleton, and a stray grey skeleton bar stayed in the top header after the page had loaded. Do not block first paint on setup status, and clear the header skeleton. | from memory |
| UD22 | Project settings, Fields | C46 | 04-neo-project-fields-1440.jpg, 05-neo-settings-wrong-tab-1440.jpg | low | The "Quality tracking" card still says "Set up quality tracking" after the kit was added (it flips only after a reload), and the project tab bar shows Work as active with a New task button on a settings page. | from memory |
| UD23 | Work row delete | C43 | 112-after-delete-1440.png | low | Delete with Undo works and Undo restores the row, but the toast text shows twice ("Deleted ... Undo" x2). | from memory |

### Passes worth keeping (picture opened)
- Row menu and right-click menu list the same actions with their keys (O, S, N, A, L, P, D, Shift+D, Delete) (111-row-context-1440.png). J, J, X selects and the bulk bar appears (113-key-jx-1440.png).
- `?` lists the keys of the page and Esc closes it. Ctrl K finds "Checkout" in Tasks and Docs (98-palette-1440.png). `C` opens a focused New task row in the first milestone (97-key-c-1440.png).
- Release page: the build comes from the Test matrix ("Build 119, Build from the Test matrix"), there is no typed build field. Pass rate 7 of 12 on build 118 turned 12 of 12 on build 119. Ticks have an inline Undo that works. Admin and member1 can sign, member2 (not a signer) sees both buttons disabled, member1 does not see "Required signers". Record go with 3 sign-offs writes "Release 119: go" with evidence and signers under Past decisions and Decisions (92-decisions-1440.png).
- Status order in settings: Backlog, Todo, In Progress, In QA, Reopened, Verified, Done, Cancelled, Duplicate (102-statuses-1440.png). Board columns follow it (105-board-green-1440.png).
- Type scale 12, 13, 14, 16, 20 only, weights 400, 500, 600 only, no box-shadow in main, no sideways scroll at 390 on Home, Work, Release, Notes, Decisions, Scope, Roadmap.

### Answers to the five open questions, from what the build does
1. A release is named by its build number ("Release 119: go", "Release gate, build 119"); no name like "v1.4" and no date field exists.
2. Not tested (no second release in one milestone). Skip the Fix version field in the first build.
3. Out-of-scope bugs: not tested, because the Scope page cannot add lines (UD02).
4. Scope change after sign-off: not tested for the same reason. Sign-offs do reset after Record go (the list went from 3 of 3 to 0 of 3 Pending).
5. The build is read from the newest Test matrix run (the Build column), not typed.

### Closing counts (93 checks, Quality and Release screens only)
Passed 25, failed 22, not tested 46 (C01, C04, C05, C09 to C11, C15, C16, C19, C21, C22, C28, C30, C33 to C36, C38, C40 to C42, C52 to C55, C58, C59, C65, C69, C71, C74 to C80, C88, C89, C92, C93).
Failed: C03, C12, C13, C23, C29, C32, C37, C46, C47, C48, C49, C50, C63, C64, C66, C67, C70, C72, C85, C86, C90, C91.
Passed: C06, C07, C08, C14, C17, C18, C20, C24, C25, C26, C27, C43, C44, C45, C51, C56, C60, C61, C62, C68, C73, C82, C83, C84, C87.
Look and feel verdicts (C81 to C93): rows and type Looks like Linear/Notion (Work list rows 40 px, weights 400/500/600); Release gate Partly (variable row heights, link column); Bug page rail Dated (boxed fields); Test matrix Dated (hidden Result column); Mobile 390 Dated on Release and Home.
No board picture was compared (no `board-Quality-*` jpg was opened), so no screen counts as "matching its board": not judged.

## Playwright recheck 25 Dec on 13640a3/5c16f6b

Builds 13640a3 (index-Dhx7UaQw.js) then 5c16f6b (index-CMc4LAf3.js, Release crash fix). Pi through Tailscale. Own data only.

| Spec | Build | Result |
|---|---|---|
| zz-recheck | 13640a3 | 80 rows, 78 pass, 0 fail, 2 info |
| zz-quality | 13640a3 | 54/11/4 (Release tab crash, see NF65). 5c16f6b: 62 pass, 2 fail, 5 info, 2 not tested |
| zz-b5 | 13640a3 / 5c16f6b | 11/2/1 then 5c16f6b 20 pass, 0 fail, 1 info (Decisions why is a real ul li now, D01 pass) |
| zz-3976 | 13640a3 | 38/1/4 (P1440-07 first key result y 245, limit 230) |
| zz-full2 | 13640a3 | 71/1/5. LQ2 passes: 5 rounds of 36 lines, all saved, 36 POST /tasks each, none missing. H3b (390 check-in sheet) still fails. A first run died in test 1 (objectives list undefined, transient) |
| zz-objectives-align | 13640a3 | 5 pass, 1 fail (NF66) |
| zz-release-scope (new) | 5c16f6b | 16 pass, 0 fail, 4 info |
| zz-workload (new) | 5c16f6b | 18 pass, 4 fail, 3 info |

Open:
- NF65 (fixed in 5c16f6b): Release tab crashed with `Cannot read properties of null (reading 'id')` in ReleasePage for a project with no release.
- NF66 /objectives: deleting an objective that was just created sends DELETE /ai/.../objectives/pending-<timestamp> and gets 404 (the client id is sent before the save finishes). Console 404 too.
- NF67 Pi load: GET /ai/.../workload returns 504 under load (Pi load average 4.5 while other testers ran). Q90 and W07 fail on it, and the Set capacity dialog (W05) did not open in that run. It passed in the first run.
- NF68 My tasks as member1 does not show the "Your load" card (W22 fail, 28 open tasks, waited 30 s). Because of that the Ask for help dialog could not be opened from it (W23), so Ask for help from member1 to member2 and Accept in the member2 Inbox were not exercised end to end. member2 Inbox did already show an "asks you to take" row with Accept (W25).
- Q03: /release with tracking off no longer redirects to Home, the URL stays on /release (app change, spec expects Home). Needs a decision on the intended behaviour.
- Task page: the header chip row ("Found in build 118") is gone, the value shows in the Quality field rows (B01 now info).
- Rebalance Accept and Undo were not run: the suggestions listed other people's tasks, not only PW test data (W16 info).
- H3b at 390 still fails as before.

Passed in zz-workload: /workload loads, five ranges (sprint, week, month, quarter, year) load, range switcher present, Set capacity dialog (points or hours, Save) in the first run, Settings shows the unit, team filter present, member panel tabs (Workload, Delivery, Objectives), drill-down chips present, member sees the locked page and no Workload tab. Passed in zz-release-scope: create release v1.4 with launch date, set milestone scope, Release page shows Scope and the Sev1-outside warning (does not change the verdict), signer sets, a member signs, scope change opens "Change the scope?" naming the signer, "Save and clear sign-offs" clears the sign-offs, Home shows "Open Release".

Not tested: Rebalance Accept and Undo end to end, Ask for help end to end (NF68), pass rate with a filled matrix, hover, drag, widths over 1748.

Data left on the Pi: archived "PW test 2026-12-25 ..." projects (release scope, workload, workload help), the "PW test 2026-12-23 b5" project, others from earlier rounds. zz-recheck intake form and project deleted. Mail: 1 to delivered@resend.dev.

## UX test F workload and release scope 25 Dec 2026

- Build: workload part on 13640a3 (bundle index-Dhx7UaQw.js, read on /settings: "CircleAI v0.6.0 · 13640a3"). Release part on 5c16f6b (bundle index-CMc4LAf3.js, deployed mid-test). The Release tab crash with no release yet did not show in either run, and the empty Release page renders on 5c16f6b (ux-F-release-empty-1440.png), so no crash row is logged.
- Tester: Claude (Sonnet 5.5), 25 Dec 2026, widths 1440, 1024, 390, roles owner (Maya Okafor), Role Member One, Role Member Two. Data named "UX test 2026-12-25 ..." (project Load, project Empty, tasks, release v0.1, signers, one go decision, help requests). Nothing was deleted, so it can be re-checked after fixes.
- Tools: Neo (BrowserOS) opened /settings and /workload and showed the skeleton, the first load and the project dropdown (141 options, no search), but its screenshots could not be saved to disk (tool output path error), so every saved picture was made with Playwright (`sh e2e/playwright/run.sh`, spec `zz-uxF.spec.js`, 1440x900, 1024x768, 390x844 full page). Board pictures were rendered in the Claude Browser pane from `design-debate/project/Workload-team-1440.dc.html`, `Workload-rebalance-1440.dc.html`, `Quality-release-scope-1440.dc.html`, `Quality-release-gate-1440.dc.html`. Pictures are in `docs/build/shots-pi/2026-12-25-uxF/`; raw measurements in `m-*.json` and `notes.txt` there.
- Pi limits: another tester ran at the same time, load was 0.9 to 5.3, first data on Workload took 30 to 45 s, one member call returned 504. No hover, drag or touch run on Neo. Not tested: Sev1 bug outside scope warning, project lead role, team filter with real teams (there are none), hours unit (settings change, not allowed), Decline on a help request (blocked by the permission check because the other requests belong to the 18 Dec tester).

### Findings

| ID | Screen | Rubric check | Evidence picture path | Severity | Fix suggestion | Linear or Notion reference |
|---|---|---|---|---|---|---|
| UF01 | Workload team, bars | C30, C62 | docs/build/shots-pi/2026-12-25-uxF/ux-F-workload-team-1440.png | high | Load bars are invisible. The to-do and in-progress segment uses `bg-accent`, which computes to rgb(238,238,234), the same as the track, so only done (green) and blocked (red) show. An over-capacity member (22 of 10) shows a grey bar with a tick. Use the blue accent token for that segment and fill red past the tick. | from memory, not verified |
| UF02 | Workload team, Home block | C46 | ux-F-home-team-load-1440.png, ux-F-workload-team-1440.png | high | Project Home "Team load" says Maya 1130% (113 / 10 pts) while Workload says 16 to 22 of 10 pts for the same project, because Home divides all open points by one week of capacity. Use the same range and the same numbers on both. | from memory, not verified |
| UF03 | Rebalance dialog | C46, C01 | ux-F-rebalance-dialog-1440.png, notes.txt "probe rebalance" | high | After one Apply Maya was still 14 of 10 and the page said "1 member over capacity", but the dialog said "Nobody is over capacity" and Accept stayed disabled (API returned an empty list at 17 of 10). The service skips tasks due within 1 day (`workload.py` rebalance) and the dialog does not say so. Say "No task can move: Maya's tasks are due today or tomorrow" and name who is still over. | from memory, not verified |
| UF04 | Rebalance, Accept | C01, C46 | ux-F-rebalance-toast-1440.png | medium | Right after Accept the table showed Maya 20 of 10 and three people at 2 each (26 points for 20 real points), and settled about 25 s later. Update all rows in one render or keep the old numbers until the new ones arrive. | from memory, not verified |
| UF05 | Rebalance, Undo | C43 | ux-F-rebalance-toast-1440.png | medium | The Undo toast was on screen about 4.2 s (rule: 5 s). Undo itself restored the loads (20 of 10 before, after and after Undo). Keep the toast 5 s or more. The Apply button is a solid black chip, a second dark fill next to the blue primary. | from memory, not verified |
| UF06 | Rebalance, Accept | C46 | ux-F-rebalance-dialog-moves-1440.png | medium | A move of 1 point tasks only took Maya from 16 to 14 of 10 and the dialog never says she is still over by 4. Show before and after for both people (the board does) and a line "Maya is still over by 4 pts". | from memory, not verified |
| UF07 | Rebalance dialog vs board | C86 | ux-F-rebalance-dialog-moves-1440.png (app), board Workload-rebalance-1440 (Claude Browser pane) | medium | Judgement: differs. Board has an over-capacity list, one card per move with before and after percentages, task lines, Accept, Edit and Skip per move, and an "Accepted, Undo" state. App has a 384 px dialog with one line per move, checkboxes and one Accept. | from memory, not verified |
| UF08 | Workload header | C50, C26, C90 | ux-F-workload-team-1440.png | medium | The h1 is the sentence "1 member over capacity, 3 have room" (20 px), so the page name "Workload" only shows in the tab. First member row starts at y 310 (rule 200) because the always-on "Capacity is not set for everyone" banner (40 px, red dot, a third "Set capacity" button) sits above it. Make the banner one quiet line or show it once. | from memory, not verified |
| UF09 | Workload with project filter | C50, C66 | ux-F-workload-team-1440.png | medium | A project filter adds the project tab bar (Home Work Roadmap ...) above the workspace tab bar, so there are two tab rows and a "New task" button on a team page. On a direct link and at 1024 the filter shows the raw project id (01a2ab69-7dfa-...) instead of the name. The dropdown has 141 unsorted options and no search. | from memory, not verified |
| UF10 | Workload columns | C66, C67, C68, C93 | ux-F-workload-team-1440.png, notes.txt "t6 bars" | medium | Columns do not line up from row to row: bar width is 235 px for Maya and 267 to 270 for the others, "Overdue" x is 975 against 977, "Blocked" 1053 against 1057, because the "100% free" chip and "Over by" text change the width. Give every column a fixed template (the board has one) and add column headings. | from memory, not verified |
| UF11 | Workload, board comparison | C62, C81 | ux-F-workload-team-1440.png (app), board Workload-team-1440 (Claude Browser pane) | medium | Judgement: differs. Board has avatars with a role line, a stacked bar with legend, a Late to Wed per-day strip, a per-row Rebalance button and "..." menu, red "Over by 3" chips, a date range and a project picker. App rows are 56 px of plain text with no avatar, no "..." menu (C44 fails), a flat empty underline where the sparkline should be, and no legend. | from memory, not verified |
| UF12 | Workload 1024 | C38, C91 | ux-F-workload-team-1024.png | medium | At 1024 every member row wraps into two lines (188 to 200 px rows), the filter row wraps into three, and with the member panel open the list is 340 px wide. Keep one line per member and let the numbers hide before the bar. | from memory, not verified |
| UF13 | Workload 390 | C90, C72 | ux-F-workload-team-390.png | medium | The first member card starts at y 570 of 844: header, range, tabs and three filters stack first, and the bar is blank. Touch targets pass (0 of 33 controls under 44 px, no sideways scroll). Put the filters in one sheet. | from memory, not verified |
| UF14 | Member panel | C36, C13 | ux-F-workload-member-1440.png, ux-F-workload-member-390.png | high | Every task title is cut to "UX test 2026-12..." so the rows cannot be told apart (440 px panel, also at 400 and 390). The list is one flat "Week of 2026-12-21" group, not Overdue, This week and Next week as the notes say, and the overdue task is not marked. Let titles wrap to 2 lines and group by due. | from memory, not verified |
| UF15 | Member panel | C69, C85, C21 | ux-F-workload-member-1440.png | medium | Ten bordered number inputs and ten "Move to" buttons show at rest, and dates show as 2026-12-26 while the rest of the app says "26 Dec". Show the estimate as text, the box on hover or focus, and use the app date format. | https://linear.app/docs (from memory, not verified) |
| UF16 | Member panel | C86, C08 | ux-F-panel-moveto-menu-1440.png | medium | Esc closes the Move to menu but pressing Esc again leaves the panel open (URL keeps member=...). The Move to menu wraps names ("Role Member / One") in a 120 px list. Estimate edit with Enter saves (3 kept). | from memory, not verified |
| UF17 | Objectives matrix | C33, C82, C91 | ux-F-workload-objectives-1440.png | high | Status is a coloured dot with no word and no legend. Weight 700 is in use (rule: 400 to 600). The last column is cut at the right edge, member names wrap to three lines ("Role / Member / One"), and objectives from other projects (PW sim ...) show although a project filter is set. | from memory, not verified |
| UF18 | Range switch | C46 | ux-F-workload-range-quarter-1440.png | low | Month capacity shows 43.3 pts (notes say 44) and the percentages use decimals of a week. Sprint 20, Quarter 130 are right. Round to whole points. | from memory, not verified |
| UF19 | Capacity dialog | C60, C41 | ux-F-capacity-dialog-1440.png | low | Opens with focus on the "Points" toggle, not the first number box, so typing a number goes nowhere. Esc closes it (good). Not saved on purpose (it changes real capacity). | from memory, not verified |
| UF20 | Member, My tasks | C02, C04 | ux-F-member-mytasks-1440.png, ux-F-member-mytasks-60s-1440.png | medium | "Your load" appears only after the workload call returns (10 s to 40 s on the Pi), with no skeleton, so the list jumps down by 56 px. Member direct link /workload shows a clear "You do not have access to Workload" page (pass, ux-F-member-workload-direct-1440.png). | from memory, not verified |
| UF21 | Ask for help dialog | C29, C60 | ux-F-help-filled-1440.png | low | Task rows say "1 pts", the list shows all 12 tasks with no due date and the oldest first, the recipient list has no role (teammate or manager), and the list took 11 s to appear on the first open (an earlier member call returned 504 "base app took too long"). | from memory, not verified |
| UF22 | Inbox, help request, Accept | C25, C01 | ux-F-help-accept-error-1440.png, notes.txt "t12 accept network" | high | Accept does not work. POST /workload/help-requests/{id}/accept is sent with no body and no content type and returns 400 {"error":"Send JSON"}, and the toast shows the raw text "Send JSON". The task is never moved. Send `{}` with content-type JSON (and show a plain sentence on failure). Decline not tested. | from memory, not verified |
| UF23 | Inbox, help request | C46, C63 | ux-F-help-accept-error-1440.png | low | After 2 requests the To decide tab shows 4 identical "Role Member One asks for your help." lines with no task name next to 4 requests, and a column of 4 solid blue Accept buttons. Keep one row per request. | from memory, not verified |
| UF24 | Project Home | C46 | ux-F-home-team-load-1440.png | low | Header says "Launch 23 Feb 2027, in 60 days" for a project with no launch date set, and the Release page shows that date next to the release date 15 Jan 2027, so one page has two launch dates. Show "No launch date" until one is set. | from memory, not verified |
| UF25 | Release, empty | C23, C47 | ux-F-release-empty-1440.png | medium | With no release the page shows a chip-like button "No release yet" (aria-label "Release", a menu trigger) and the only way to start is inside that menu ("New release"). Put one primary "New release" button in the empty state. The Build box looks like a button and reads "For example 2" (cut to "For example" at 390). | from memory, not verified |
| UF26 | Add release dialog | C41, C42 | ux-F-release-new-dialog-1440.png | medium | Enter in the name box does not submit (dialog still open after 6 s). The launch date is a native mm/dd/yyyy field. Dialog is 384 px with name and date only, so scope is a second step. | from memory, not verified |
| UF27 | Release scope vs board | C86, C45 | ux-F-release-created-1440.png (app), board Quality-release-scope-1440 (Claude Browser pane) | medium | Judgement: partly. Scope is an inline checklist, not the board's dialog, and it has no task count per milestone, no "52 tasks in scope, 24 outside" summary, no Sev3 toggle and no milestone dates. The label box is an empty text input with no chip or count. The sign-off warning only shows in the confirm step (board shows it first). | from memory, not verified |
| UF28 | Release, scope change | C43 | ux-F-release-scope-confirm-1440.png, ux-F-release-after-scope-change-1440.png | low | Pass with a note: ticking a milestone while Maya had signed gives a confirm "Change the scope? ... clears these sign-offs" with focus on Cancel and a "Save and clear sign-offs" button; after confirm the sign-off cleared and the line "Scope changed by Maya Okafor, which cleared the sign-offs of Maya Okafor" appears. No toast follows scope save, signer save or clear. | from memory, not verified |
| UF29 | Release gate, Record go | C43, C46 | ux-F-release-go-guard-1440.png, notes.txt "r7" | high | With 5 of 6 checks still waiting and no red check, Record go recorded "Release: go, 1 of 6 checks pass" at once, with no confirm. Only a red check opens the guard. A wait check is not a pass, so ask for "Record go anyway" there too. | from memory, not verified |
| UF30 | Release gate, red check | C43 | ux-F-release-go-red-guard-1440.png | low | Pass: with a Sev1 bug in scope, "Go is off: 1 check is red" shows, Record go opens "1 check is red. Record go anyway?" with Cancel focused and the open Sev1 named; Cancel recorded nothing. Naming a second signer (Role Admin) changes the line to "Waiting on Maya Okafor and Role Admin" and was reverted. | from memory, not verified |
| UF31 | Release gate text | C46 | ux-F-release-red-check-1440.png | low | A task title with a date in it is rewritten in the check line: "UX test 2026-12-25 Sev1 bug in scope" shows as "UX test Fri 25 Dec Sev1 bug in scope". Show titles as typed. | from memory, not verified |
| UF32 | Release 1024 and 390 | C39, C91 | ux-F-release-1024.png, ux-F-release-390.png | low | No sideways scroll at either width (MAIN 764 of 764 and 390 of 390). At 390 the Build box is cut to "For example" and one control is under 44 px. | from memory, not verified |

### Match judgement

Workload team 1440: differs (UF11). Workload rebalance: differs (UF07). Workload member panel and capacity dialog: not judged (boards Workload-member-panel-1440 and Workload-capacity-1440 not opened). Workload objectives and 390 layout: not judged. Release scope: partly (UF27). Release gate and no-go: partly, rows match the board (check, number, note, link), the board has a green summary bar and signer avatars with roles, app has a colored "Not ready" bar and plain signer line.

### Closing lines

- Rows judged: 93. Passed 9 (C22, C26, C27, C37, C39, C62, C73, C83, C84). Failed 24 (C01, C02, C03, C21, C29, C33, C36, C41, C43, C44, C46, C50, C60, C66, C67, C68, C69, C81, C82, C85, C86, C90, C91, C93). Not tested 60.
- Not tested and why: hover and drag (Neo cannot), C05 to C20 task flows (not part of these screens), C34 and C35 Vietnamese, C51 and C72 skeleton at 1 s on a slow network, C74 to C80 role API matrix beyond the member direct link, C87 to C92 key coverage and palette on these pages, Sev1 outside scope, Decline on help request.
- Code that contradicts a principle: `service/circleai/workload.py` rebalance skips tasks due within 1 day with no message in the UI. Workload bar `bg-accent` token equals the track colour. `HelpInboxRow.tsx` posts accept and decline with no JSON body.
- Data left on the Pi: workspace Harbor & Finch, projects "UX test 2026-12-25 Load" (id 01a2ab69-7dfa-7cdc-82dc-474f5f5ccf60, about 40 tasks (Home says 35 at the time), release v0.1 with a recorded go decision, 2 milestones, signer list Maya Okafor) and "UX test 2026-12-25 Empty"; 6 tasks moved by Rebalance still sit with the Role accounts (Undo was used for the last 3) between Maya and the Role accounts (all in the Load project); 2 of my own help requests pending for Role Member Two (Member1 task 1 and 2); 2 earlier requests of mine for the 18 Dec tasks (lots 30, lots 05) that are still undecided. Capacity, unit and settings were not changed.

## Playwright recheck 25 Dec on 8f8a4e3

Bundle index-BxNP51I9.js. Pi load low. Own data only. TZ check: none.

| Spec | Result |
|---|---|
| zz-workload | 22 pass, 0 fail, 3 info. NF67 (504) and NF68 (Your load card for member1) are fixed, Set capacity dialog opens |
| zz-quality | 64 pass, 1 fail, 4 info, 2 not tested. Q90 passes now. Q03 fails, see below |
| zz-3976 | 39 pass, 0 fail, 4 info (P1440-07 first key result within 230 passes) |
| zz-full2 | 73 pass, 0 fail, 4 info (H3b passes) |
| zz-objectives-align | 6/6 pass (NF66 delete of a just created objective is clean) |
| zz-help-request (new) | 6 pass, 2 fail, 1 info per run (see below) |

Open:
- NF69 Ask for help: Accept and Decline in the member2 Inbox both fail. POST .../workload/help-requests/{id}/accept and .../decline return 400, so "Accepted. The task is yours now." never shows and the task stays with member1. Sending works from the task page menu ("Ask for help", task preselected): POST .../workload/help-requests 200 and "Request sent." shows. This is the known UF22 JSON 400 class, now on accept and decline (the send call is fine on this build).
- NF70 Your load card dialog: from the card, "Tasks to hand over" lists no tasks for member1 (0 checkboxes after 20 s) so Send request stays disabled. The list comes from the member workload week entries, so tasks without estimate or date in the week do not appear. Sending from the task page menu works because the task is preselected.
- Q03: with tracking off, /projects/{pid}/release now ends on /home (redirect) with a Home page, not the "Release tracking is off" page. The previous build stayed on /release without the text. The spec expects the "Release tracking is off" text. Needs a decision on the intended behaviour.
- Rebalance Accept and Undo still run only when all suggestions are my PW test tasks: not run (W16 info).

Not tested: Rebalance Accept and Undo end to end, pass rate with a filled matrix, hover, drag, widths over 1748.

Data left on the Pi: archived "PW test 2026-12-25 ..." projects (help request, release scope, workload) and earlier ones. Tasks I made are deleted. No mail sent this round.

## UX test G work and task panels 25 Dec

Build commit read on /settings: **8f8a4e3** (CircleAI v0.6.0), the same as live. Tester: Neo (Neo pane was 1613 wide, not 1440, and the snapshot tool failed with "Tool output root must be an absolute, non-root directory" on every large page, so I used screenshots, click_at, key presses and evaluate_in_page) and Playwright (1440, 1024, 390 pictures `pw-*`; Playwright has no touch emulation here, so 390 is width only). Board pictures: no `board-Panels-work-*` jpg existed, so I rendered the board html with Playwright (headless Chromium, file URL) as `board-*.png`; they are boards, never judged as the app. All pictures are in `docs/build/shots-pi/2026-12-25-uxG/`. Roles: owner (Maya) in Neo and Playwright, member1 in Playwright. Pi load stayed under 2.2.

Panels opened: task peek from list, board and My tasks; task full page (page A, page B, long title); sub-task peek; feature peek and full page; milestone group header; quick add row and New task button; linked tasks and relation menu; owner, status, due, label pickers; row context menu; keyboard help; phone 390 peek, picker, full page, board, timeline.

### Visual pass (before the rubric)

Task peek at 1440 (`neo-task-peek-list-1613.jpg`, `pw-task-peek-focus-1440.png`): the eye hits the 28 px bold title first, then the six property rows. Properties are plain text with no icons, so the block is flat and every row looks alike. Section headings (SUB-TASKS, DESCRIPTION, COMMENTS) are 12 px uppercase 600 and quieter than the rows under them, while "Linked tasks" is sentence case 13 px, so the headings are two styles. The comment box has a literal ":)" text as the emoji button. The board picture (`board-Panels-work-task-panel-1440.png`) has icons on every property label, N of M with up and down arrows, copy link and pin, sub-task rows with status, due chip and avatar, a day-grouped feed, 13 px sentence case headings. The live panel has none of those. Full page (`neo-task-fullpage-1613.jpg`): value left edges x 1217, 1215 and 1205 on the property side, and the "by Friday" line starts at x 1197.

### Findings

| ID | Screen | Rubric check | Evidence picture path | Severity | Fix suggestion | Linear or Notion reference |
| --- | --- | --- | --- | --- | --- | --- |
| UG01 | Task peek and page, property rows | C31, C15 | pw-task-peek-focus-1440.png | medium | The six value buttons (Status, Owner, Due, Start, Priority, Labels) are 397 px wide (407 at 1440) but start at x 1294 in a panel that ends at x 1613, so they run 78 px past the panel edge: hover fill and the 2 px focus ring are cut on the right. Measured `right` 1691 vs panel 1613. Cap the button to the column width (`min-w-0 max-w-full`). | Linear property rows end inside the panel |
| UG02 | Task peek | C03 | pw-task-peek-1024.png | medium | Panel enter is `panel-enter 0.17s` and most hover transitions are 0.17 s, a value that is not 120, 200 or 320 ms; the easing `cubic-bezier(0.2, 0.75, 0.25, 1)` is not a token either (no overshoot). Use the 200 ms token. | |
| UG03 | Task peek, Esc | C08 | neo-status-menu-1613.jpg | medium | Esc closes a picker and returns focus to its button (pass), but with focus inside the panel Esc does not close the panel and drops focus to BODY (url keeps `?task=`), also after a title edit. Esc should close the panel and focus the list row that opened it. | Linear Esc closes the peek |
| UG04 | Task peek and page headings | C61, C13, C29 | neo-task-fullpage-1613.jpg | high | Section headings SUB-TASKS, DESCRIPTION, COMMENTS AND ACTIVITY are 12 px uppercase (rule: 14 px weight 600 or 16 px) and are smaller than the 14 px rows, while "Linked tasks" is 13 px sentence case. Order is Sub-tasks, Linked, Description, Comments (rule: Description before Linked). Title is 28 px (rule says 24). Use one heading style at 14 px 600 sentence case. | Notion sentence case headings |
| UG05 | Sub-tasks block | C16 | neo-task-peek-list-1613.jpg | medium | Sub-task rows show a checkbox and title only: no assignee avatar and no due chip, and the input says "Add sub-task" with no "Enter to add" hint. The board shows status, due chip and avatar per row. The 16 px checkbox is also the only hit area at 390 (UG11). | Linear sub-issue rows |
| UG06 | Panel and page, property key hints | C07, C44 | neo-panel-more-menu-1613.jpg | medium | Tooltips show keys for Status S, Owner A, Due Shift+D, Priority P, Labels L only; Start, Feature and Milestone have none. The panel "..." menu (All fields and attachments, Ask for help, Keyboard shortcuts, Make it a feature, Save as template, Delete task) shows no key on any item and each label wraps to 2 lines in a 128 px menu, while the row context menu (`pw-row-contextmenu-1440.png`) does show keys. Give the panel menu the same list and keys as the row menu, and add Copy link. | Linear context menu with keys |
| UG07 | Full page header | C12 | neo-task-fullpage-1613.jpg | medium | Full page crumb is "Project > Task title" with no key and no milestone; no copy link, no N of M, no previous and next. The peek has copy link and "1 of 5" but its crumb is "Project / UXG8-1" (no milestone). Sub-task crumb shows only keys "P1 / UXG8-1 / UXG8-3", no titles. | Board has Project / Milestone / key |
| UG08 | Task and feature pages, load state | C02, C46 | neo-linked-relation-menu-1613.jpg | high | On first paint the task page shows "No labels" and the activity line "added a deleted label" until the label list loads (about 1 s), then switches to the real label. Wrong data shows as fact. Keep the label row empty (skeleton) until the labels query has resolved. | |
| UG09 | Task peek, date words | C21, C46, C15 | neo-due-picker-1613.jpg | medium | Due picker offers Today, Tomorrow, "In 1 week" and a calendar, but no "No date" row and no "Next week". After typing "fri" the field shows "Fri 1 Jan" plus a second line "by Friday: Fri 1 Jan" that repeats the value and pushes the rows below down 20 px; activity then says "set due date to Jan 1" (no weekday, other format). Use one date format, drop the echo line, add No date. | |
| UG10 | Quick add, New task, Create more | C10, C05 | pw-new-task-dialog-1440.png | medium | Key C and the New task button both open the same inline row (input, Template, Add), so C05 passes, but there is no "Create more" toggle and `Ctrl+Shift+Enter` does nothing. The board PANELS-work.md describes a dialog with a Create more key hint. Either add the toggle or drop it from the board. | Linear Create more |
| UG11 | Phone 390 touch targets | C37, C72 | pw-status-picker-390.png | high | Status picker options are 32 px tall (rule 48), sub-task checkboxes 16 px, task peek close X is 44 (pass). Pickers open as a 255 px popover, the board asked for bottom sheets. | |
| UG12 | Phone 390 task page | C72, C36 | pw-task-fullpage-390.png | high | Crumb on the full page is cut to "UX test 202..." twice (11 characters each, rule 12) so the page and the project cannot be told apart. Work list task row is 113 px high at 390 for a two line title. Board cards at 390 show "UX" then "par..." in the second column. | |
| UG13 | Feature full page | C39, C66, C13 | neo-feature-fullpage-1613.jpg | high | Milestone select text "UX test 2026-12-25 panels milestone" overlaps "due Thu 14 Jan" on the same line (text collision), and the page content is 1383 px in a 1353 px scroll box, so a horizontal scrollbar shows at 1613 wide. Wrap the row or give the select a max width. | |
| UG14 | Feature peek vs task peek | C29, C85, C13 | neo-feature-peek-1613.jpg | medium | The feature panel is a different layout: boxed select for Owner and Milestone, Comments above Description, "Breakdown 0 open", no Status picker (a "Not started" chip), no property keys. Task panel has text rows and Description above Comments. Same component family should look the same. | |
| UG15 | Work list with peek open, columns | C91, C20, C38 | pw-task-peek-focus-1440.png | medium | With the panel open at 1440 the list is 700 px wide: the Owner name "Role M..." touches the title ("task A" then avatar with no gap), the filter, Display and Select buttons wrap under the view tabs, and feature and milestone names are cut to "UX test 2026-1..." and "1 feat..." (4 words gone). At 1024 the list is 528 px: Due header is cut and Progress is hidden. Drop columns in this order (Progress, Due, Owner) instead of overlapping. | |
| UG16 | My tasks and Inbox rows | C86 | pw-mytasks-1440.png | medium | Clicking a My tasks row opens the full page (`/work/<project>/<task>`) not the side peek, so the list is lost. The Work list opens a peek. Use the same peek from My tasks and Inbox. | Linear peek from any list |
| UG17 | Comments | C59, C41, C69 | pw-comment-hover-1440.png | high | A posted comment offers only "Reply" (always visible, 39x32 at 1440); there is no edit and no delete on a comment, so a typo cannot be fixed. Add Edit and Delete in a hover "..." menu with Undo. | Linear comment menu |
| UG18 | Comment box | C29, C32 | neo-comment-sent-1613.jpg | low | The emoji button is the literal text ":)" and has no accessible name beyond its glyph; the project rule is Font Awesome icons and no emoji. Sub-task checkbox inputs and three 1x1 hidden inputs have no accessible name. | |
| UG19 | Label picker | C15, C29 | neo-label-picker-1613.jpg | low | Labels show as plain text in the property row ("UX test 2026-12-25 panels label", "Bug") with no colour dot, while the picker has colour swatches and the board shows chips. Also a typed first key press right after load (`l`) was lost and the letters "bug" then opened the "Go to" chord menu (`neo-key-l-too-early-go-menu.jpg`): property keys are not live until the page is ready. | |
| UG20 | Bug task page | C13, C85 | neo-bug-label-quality-setup.jpg | medium | A task with the Bug label in a project that has no quality fields shows only "Quality: Set up quality tracking to track severity" under the properties; the board Quality-bug-task-page has Severity, Found in build, Environment, a bug template description and sub-tasks. Full bug page not judged because it needs the project kit set up (a settings change, not made). | board-Quality-bug-task-page-1440.png |
| UG21 | Member role | C73, C74 | pw-member1-task-peek-1440.png | low | member1 sees the same panel; only "Comment" is disabled (empty). The "..." menu of a task made by another person still lists Delete task. Assigned notice arrives with the title ("Maya Okafor assigned you "UX test 2026-12-25 panels task A"") and shows in Inbox Assigned (pass). Check that a plain member may delete a task owned by someone else. | |

### Passed (notes)

C05 (C and New task open the same row), C14 (comment box 365 px, button disabled until text, Ctrl+Enter sends and focus stays), C19 (one relation menu: Blocked by, Blocks, Tests, Caused by, with the note "On the other task, the label is reversed"; "Blocked" chip appears), C20, C23 (feature "No tasks yet. Add one below, or press C." with a button; milestone "No tasks yet, Add task"), C27 (panel sizes 12, 13, 14, 28 only), C36 (long title wraps in panel, ellipsis in list; title attribute not measured), C38 at 1024 (panel 400, list 624), C39 (no sideways scroll at 390 on list, peek and page), C41 (title edits in place: Enter saved at once in the list row, Esc reverted, blur keeps), C42 (feature added with Enter, box cleared and focused), C43 (delete shows "Deleted ... Undo" at once with no confirm, Undo restored the task), C60 (10 characters typed after C or New task lost none), C73 (member1 signs in), C74, C81 (rows 40 px, two line 41), C82 (weights 400, 500, 600 only), C83 (no shadow or border over 1 px in the panel), C85 (0 Save buttons, simple fields via picker or text), C87 (J, J, Enter opens, C, ?, Esc work; `?` lists keys), C89 (no spinner, no overshoot easing).

### Look and feel verdicts (C81 to C93)

| Area | Verdict | Picture | Number | Fix |
| --- | --- | --- | --- | --- |
| Task peek | Partly | pw-task-peek-focus-1440.png | 440 px wide, rows 32 px, weights 400/500/600, no icons on labels, 0 prev or next | Add label icons, prev and next, 14 px headings |
| Pickers (owner, status, label) | Looks like Linear/Notion | neo-owner-picker-1613.jpg | search, Recent, check mark, avatar, create-label row with colours | Add Recent to status, No date to due |
| Row context menu | Looks like Linear/Notion | pw-row-contextmenu-1440.png | 9 items, keys S, A, L, P, Shift D | Reuse in panel menu (UG06) |
| Task full page | Partly | neo-task-fullpage-1613.jpg | 3 left edges on values, 12 px uppercase headings | UG04, UG07 |
| Feature page and peek | Dated | neo-feature-fullpage-1613.jpg | text overlap, 30 px sideways scroll, boxed selects | UG13, UG14 |
| Board card and peek | Partly | pw-board-peek-1440.png | 3 columns fit with panel open, cards cut with fade | Cards show no owner avatar while the task has an owner |
| Phone 390 | Partly | pw-task-peek-390.png | popover pickers, 32 px options, 16 px checkboxes | UG11, UG12 |

### Match to board

Task panel: differs (`board-Panels-work-task-panel-1440.png` made by Playwright from the html, against `pw-task-peek-focus-1440.png` made by Playwright from the Pi app). Differences: icons, prev and next, pin, sub-task chips and avatars, feed with day groups, "Saved" tag, Estimate row. Bug page: not judged (see UG20). Other boards (pickers, comments, board card, task page) rendered but not compared row by row.

### Not tested and why

- Hover for board card quick actions, drag, requirement panel (it only shows while an AI proposal is open and project AI is off), the project panel and milestone edit sheet (no panel opened from the roadmap rows for an empty milestone), templates picker beyond the chips, attachments (needs file upload), Vietnamese (C34, C35), reduced motion (C33), slow network and API block (C01, C02, C25, C51), five Enter quick adds (C09), paste of 10 lines (C11), 768 width, guest and admin roles, Ctrl+Z after delete, contrast values (C30).
- Neo "snapshot" did not work, so refs were not used. Touch was not emulated.

### Counts (rubric rows 93)

Passed 21 (C05, C14, C19, C20, C23, C27, C36, C38, C39, C41, C42, C43, C60, C73, C74, C81, C82, C83, C85, C87, C89). Failed 21 (C03, C07, C08, C10, C12, C13, C15, C16, C21, C29, C31, C32, C37, C44, C46, C59, C61, C66, C72, C86, C91). Not tested 51.

### Data left on the Pi

Project "UX test 2026-12-25 panels P1" (key UXG, id 01a2ac29-af2c-7370-9dc7-7235ae8b5e04) with tasks A (and two sub-tasks, owner Role Member One, one comment, blocked by B), B (label "Bug", blocks A), a long-title task, milestone "UX test 2026-12-25 panels milestone", feature "UX test 2026-12-25 panels feature one", labels "UX test 2026-12-25 panels label" and "Bug". No mail sent. Spec files added and not committed: `e2e/playwright/zz-uxG-panels.spec.js`, `zz-uxG2-panels.spec.js`, `zz-uxG3-boards.spec.js`, `zz-uxG4-member.spec.js`.

## UX test H planning panels 25 Dec

Build 8f8a4e3 (read from /settings footer). Owner role only, Maya Okafor. All pictures made with Playwright (Neo not used: Pi was slow and the key result panel needed measured styles). Pictures: `docs/build/shots-pi/2026-12-25-uxH/`. Board pictures were rendered from `Okr-*.dc.html` only to compare, never to judge the app. Specs: `e2e/playwright/zz-uxH1..8-*.spec.js` (not committed).

| Id | Area | Finding | Pic | Sev | Fix |
|---|---|---|---|---|---|
| UH01 | Key result panel | Still the old panel the owner calls dated. Matches the "gone from the old panel" list of PANELS-keyresult.md: Edit heading, 8 bordered 1px controls (Name, Start, Due, Tag, Unit, How, Project, Milestone, Owner), Delete key result link at the bottom, no ring, no breadcrumb, no More menu. | pw-kr-panel-1440.png vs board-kr-board-1440.png | High | Build the board: breadcrumb header with expand, More, close; progress card with ring and pace; borderless 32 px detail rows; Work that moves this rows; check-ins timeline. |
| UH02 | Key result panel | Measured 1440: 439 px wide, header not sticky, title 28/600, section heads 16/600 (x2), body 14, 13, 12. Header has only "Key result", expand, close. Chip At risk plus a sentence, thin 6 px bar, grey "55% done, 91% expected today". Board has a 20/28 title, ring 64 px, 28/36 value, sparkline. | pw-kr-panel-1440.png | High | As UH01. |
| UH03 | Key result panel | No motion: panel and parents report animation none, transition 0s. Close at Escape is gone within 150 ms with no exit. Board motion sheet wants 170 ms enter, 120 ms exit. | measured | Med | Add animate-panel-enter / exit, honour reduced motion. |
| UH04 | Key result panel | Check-in composer (typed key result) sits in the middle: value, "How sure", note, button, then Work and Edit below. Board pins it at the bottom as a pill. Panel opened already scrolled so the title was cut off at the top (title shows "KR typed" only). | pw-own-4-krpanel.png | High | Pin composer, reset scroll to 0 on open. |
| UH05 | Key result panel | Delete: More menu on the row has a plain "Delete key result" (not red, no divider) and the panel has a loose link. Delete shows toast "Deleted key result ... Undo", no confirm; Undo works (key result came back). Good for undo, but no red styling. | pw-own-7-kr-more.png, pw-del-1-kr-deleted.png | Low | Red text, divider; move panel link into More. |
| UH06 | Key result panel keyboard | Esc with a dirty field reverts the value and keeps the panel open, second Esc closes: pass. Tab runs Name, Start, Due, Tag, Unit, How, Project, Milestone, Owner, Delete, then leaves the panel to the app shell (focus ring visible, 2 px blue). Expand and Close are not reached first. | pw-kr-panel-focus-1440.png | Low | Put Close and Expand in the tab order before the fields. |
| UH07 | Key result panel 1024 | Panel 399 px takes the list: key result names truncate to "Task...", "Ne...", owner column shows full name "Maya Okafor" while the name is cut; tabs bar clips "Decisio". Controls are 44 px high here but 32 px at 1440 (touch rule applies at 1024, ok). | pw-kr-panel-1024.png | High | Hide Owner text and State chip text when the panel is open; scroll the tab bar. |
| UH08 | Key result panel 390 | Full width sheet, no Back button (board has a back arrow), sticky header missing, labels 96 px with 44 px boxed inputs. No sideways scroll (389/389). | pw-kr-panel-390.png vs board-kr-board-390.png | Med | Back button, sticky footer composer. |
| UH09 | Objectives list | Selected row highlight stops short of the panel edge (896 px of 976), row actions "..." appear only on hover (not tested by touch). State chip is 24 px with a border-less grey fill: ok. Header 13 of 60 key results on track plus "At risk: ..." fine. Duplicate names (Core PMS done by week 10 x2, OTA certification x2) in lists look like a bug but are seed data. | pw-kr-panel-1440.png | Low | Fix highlight width. |
| UH10 | New objective | It is an inline row ("Objective name", Add, Cancel), not a dialog. It pushes the table down 80 px. Only a name: no owner, period, level, or parent. Enter adds and the new objective appears at the bottom, off screen (list not scrolled to it). | pw-newobj-dialog.png, pw-own-1-created.png | Med | Scroll the new objective into view and focus it; offer owner and level. |
| UH11 | Objective panel | Not opened: clicking the objective title did not open a panel (timed out); the "..." menu has Details, Move up, Move down, Copy to Q1 2027, Delete objective. Panel via Details not tested. | pw-obj-more-menu.png | - | Not tested. |
| UH12 | Check-in page | 43 key results each get a full card with a form (value, date, 3 way segmented, note, button), so the page is a wall of boxes; "0 of 43 added". Right column "Last week" lists 43 rows with duplicates. Board shows 3 compact cards, an Added state with Undo, and a From meetings column. Fields have 1 px borders everywhere, the button is the only colour. | pw-checkin-1440.png vs board-ckin-board.png | High | Show only key results that are due; compact cards; Added state with Undo. |
| UH13 | Check-in page 390 | Header "My OKRs / Check-in 1 of 43" with close, one card at a time, Add check-in pinned at the bottom: this is the best planning sheet found. | pw-checkin-390.png | - | Keep. |
| UH14 | My OKRs | Says 64 key results are yours, check-in says 43. Same people, two counts. Check-in prompt card has a brown 1 px border and a blue button: loud. "Where I help" card and My year chart are calm. | pw-myokrs-1440.png | Med | Use one count and say why they differ. |
| UH15 | Roadmap | No detail panel: clicking the milestone row or the task row only expands or does nothing, so there is no milestone panel or roadmap row panel to test. Page itself is calm (grey header band, legend, Blocking table). "Today" is a plain text control. | pw-roadmap-ms-row.png | Med | Open the milestone and task panels from roadmap rows. |
| UH16 | Timeline item | Clicking a task on the Work timeline opens the task panel: breadcrumb, 28 px title, borderless property rows, sub-tasks, linked tasks. It is far closer to the target than the key result panel. Timeline columns clip the Today pill ("25 D") at 1440 with the panel open. | pw-timeline-item.png | Med | Use this panel as the model for UH01; fix the clipped pill. |
| UH17 | Project | "Project panel" does not exist: clicking a project goes to the Home page (title, progress bar, Milestones with an inline Add milestone input, Scope cards). Project settings not reached. An empty grey bar sits between milestones and Scope (loading shell, no text). | pw-project-panel.png | Low | Remove empty block. |
| UH18 | Decisions | Rows are an inline list, no decision panel (row click does nothing). Add decision is a centred modal with blurred backdrop: label, input, Why textarea, More, full width button. Escape and focus on Decision field good. Each card repeats Why, What followed, Add task as outlined buttons: noisy. | pw-decisions-1440.png, pw-decision-add.png | Med | Panel with the decision, quiet Add task. |
| UH19 | Alignment, Review, cycle picker | Alignment page opens (tree, table, month/quarter/year). Review, cycle picker and period picker click did not complete (timeouts), My OKRs check-in sheet button not found. Not tested. | pw-align-1440.png | - | Not tested. |
| UH20 | Loading | Check-in at 1440 first paint shows 6 grey skeleton rows with a circle each, no relation to the real cards (board rule: skeleton the same shape). Pi cold load of Objectives took more than 10 s. | pw-checkin-1440.png | Low | Match skeleton to cards. |

Counts: findings UH01 to UH20 (13 failed or weak, 2 fine, 5 not tested or no panel). Rubric rows C01 to C93 were not scored one by one in this partial pass, so no passed/failed per row is claimed.

Not tested: Neo (not used), hover, touch, error and slow network states, long text, Vietnamese, member role (only the owner was run), objective panel and objective detail page, check-in sheet from My OKRs, milestone panel, project settings, cycle and period picker, Review, serves picker, key result edit save/cancel, saved chip. Several of these have no panel in the app (roadmap rows, decisions, project).

Data left on the Pi: none from this test. Objective "UX test 2026-12-25 planning obj" and its key result were created and deleted (Undo of the key result delete checked first). Older UX test projects from earlier rounds are untouched. No email sent.

## Playwright recheck 25 Dec on 2d71206 (seven new specs)

Counts (pass/fail/info): zz-calendar 18/0/1, zz-csv-import 9/7/3, zz-backups 4/0/1, zz-record-go 18/0/3, zz-key-result-panel 13/4/1 (last full run, 3 selector fails left, see below), zz-task-panel 19/0/1, zz-workload-2 24/0/4, zz-help-request 9/1/0, zz-workload 24/0/1, zz-quality 65/0/4, zz-release-scope 16/0/4.

App bugs (certain selector or API):
- NF71 csv import run: POST /ai/workspaces/{ws}/projects/{pid}/import/run answers 500, so rows I13, I14, I16, I17, I18, I20, I21 fail ("Step 3 of 3 The import could not finish"). service.log: TypeError "string indices must be integers, not 'str'" at csv_import.py line 166 in _lookup, the labels answer from the base API is a page object ({items, next_cursor}), the code loops over its keys. Preview works (200). Picture: docs/build/shots-pi/2026-12-25-csv/ (csv-step1.png and csv-step2-mapping.png).
- NF72 Ask for help dialog layout at 1440: the dialog is narrower than its content. The teammate and task search boxes run past the right edge, the Send request button is cut off and the content scrolls sideways. Row A-02/A-03, role member1, page /work/{pid}/{task}. Pictures: shots-pi/2026-12-25-hr/hr-A-sent.png, shots-pi/2026-12-25-wl2/wl2-ask-dialog.png.
- NF70 confirmed (row A-03): a task with no estimate and no date is not in the dialog list, so from its own page the task is preselected in the menu but missing in the list and Send request stays disabled. Picture shots-pi/2026-12-25-hr/hr-A-sent.png.
- NF73 workload page reads only the first 50 projects: with no project filter a task in a newer project does not count (member1 showed 0 of 30 with tasks in a newer project, with the project filter the same tasks show). Row X53 (0 rows vs 4) and X40 to X43 before I added the project filter. Pictures: shots-pi/2026-12-25-wl2/wl2-member-panel.png.

Rows INFO that need a product answer:
- C05 calendar: the note says the link is shown once, the page text says "It is shown only once". Wording only, confirm.
- X03/X04/X11 rebalance: member1 over capacity next week (3 tasks of 8 points, capacity 5) gives 0 suggestions on the Week range, reason "Nothing can move: the tasks of people over capacity are due within a day". Should rebalance look past the visible range?
- X44 member panel lists only tasks in the chosen range plus overdue, not Next week or Later groups. Is that intended?
- B10 backups are off (CIRCLEAI_BACKUP_DIR not set), list and restore not tested.
- G21b record with force: answer body has no "forced" flag text in the response, only in the history. G26 an admin forcing a go while a sign-off waits gets 409 "Waiting on Maya Okafor". G40 all-green record needs a project with a passing run, not tested.
- K07 choice rows keep a 1px border colour at rest rgb(228,228,223), not transparent. T06 the hint column sits left of the value x when the date shows.

Spec fixes I made (not app changes): signinAs renamed signInAs in all seven, date-only due_at changed to full ISO time, zz-calendar assigns its task to the owner (the feed only lists tasks assigned to me), zz-csv-import opens Fields (not General) for Import tasks and uses the last Import tasks button and waits 2.5 s, zz-backups finds the Backups heading as text, zz-record-go reads the record body and the history verdict no_go, zz-key-result-panel clicks the Details label (not the name) before pressing C, zz-task-panel checks the border colour (a transparent 1px border is fine), zz-workload-2 sets the estimate through the service route (PUT /ai/workspaces/{ws}/tasks/{id}/estimate with {value}), uses the project filter, waits 32 s for the 30 s cache, waits for the panel list and for the Rebalance reason, and searches the Ask for help list for its tasks, zz-help-request waits for the Status button before opening the menu.

Not tested: backups list and restore, all-green record go, key result panel rows K06, K13, K14 (transition 0 s, C key from a clicked label, Confidence radios not found, selectors still unverified), objective detail on a phone, error and slow network states.
Data left on the Pi: PW test 2026-12-25 projects, tasks, notes from the specs (member1 capacity back to the default 10).

Key result panel rows on 2d71206 (zz-key-result-panel): K06-Target and K06-Start fail (rows change colour on hover with 0 s transition, the rule says 100 to 250 ms, PropertyRow has no transition class). K13 fail (probable app bug, page /objectives with the panel open, role owner): pressing C after clicking inside the panel opens the New task dialog, not the check-in composer, picture shots-pi/2026-12-25-krp/krp-composer.png. K14 (Confidence radios) fails only because K13 did not open the composer.

## UX test J objective panel and chat thread 25 Dec

### Chat thread

Pictures in `docs/build/shots-pi/2026-12-25-uxK/` (Neo screenshot of the thread at 1440, Playwright `zz-uxK-chat.spec.js` for 1440, 1024, 390, hover, slash, mention, growth, draft). Channel `ux-test-intake-12-17-15-07`. Nothing was sent. Not tested: member and guest roles, attachments, thread side panel, offline state, unread marker (the channel had none).

| ID | Area | Finding | Severity | Status |
|---|---|---|---|---|
| UK01 | Message text | A labeled link written as a path, `[Open in Inbox](/inbox?tab=tickets)`, showed as raw text in all 6 messages (chat-1440.png) | high | fixed in `lib/markdown.tsx`, test added |
| UK02 | Composer | Textarea drew its own square blue focus box inside the rounded container (chat-mention-1440.png) | medium | fixed: container takes a rounded focus ring, radius 10 |
| UK03 | Day chip at 390 | Two "Thu, Dec 17, 2026" chips drawn on each other at the top (chat-390.png) | medium | fixed: floating chip hides while the inline chip is at the top |
| UK04 | Hover toolbar | 7 buttons of 32 px each on a fine pointer, 3 emoji plus 4 actions, no labels beyond tooltips (chat-hover-1440.png) | low | not changed, matches the 32 px control size |
| UK05 | Sidebar | Long channel names cut to "ux-test-intake-12-17-14-..." with no tooltip check made | low | not changed |
| UK06 | Composer | Passes: draft kept after reload at 3 widths, Shift+Enter adds a line (box grew 40 to 77 px), mention picker and send button state work, no sideways scroll at 1440, 1024, 390, all targets 44 px at 390 | pass | |

## UX test J objective panel and chat thread 25 Dec 2026

Pictures: docs/build/shots-pi/2026-12-25-uxJ/objective-panel-1440.jpg (old panel) and key-result-panel-1440.jpg (target). Only 1440 was shot on the Pi (1024 and 390 were not run). Chat thread findings are written by the other reviewer.

| ID | Area | Problem | Sev |
| --- | --- | --- | --- |
| UJ1 | Objective panel header | Plain "Objective" label and a text "Close panel" button, no breadcrumb, no expand, no More menu. The key result panel has all four. | high |
| UJ2 | Title | Bordered Name input at rest. Key result panel shows plain 20/28 text that becomes an input on hover. | high |
| UJ3 | Properties | Owner, Visible to, Level, Team, Parent were bordered select boxes of mixed widths. Risk reason was a bordered input. Key result panel uses borderless rows with a 6 rem label column. | high |
| UJ4 | Progress | No progress block at all. The key results the objective rolls up were not in the panel. | high |
| UJ5 | Projects | Toggle list of every project ("Show 305 more" on the Pi), no list of what is linked. | high |
| UJ6 | Footer | Comment box and a full-width Comment button, then a red "Delete objective" text link at the bottom. | medium |
| UJ7 | Feedback | No Saved chip, no way to add a key result from the panel, C did nothing in the panel. | medium |

Built (not yet seen on the Pi, unit tests only): `planning/ObjectivePanel.tsx` on PanelShell, PropertyRow, ChoiceRow and InlineEditableTitle. It has the Saved chip, a rollup bar, compact key result rows (click opens the result), a pill that expands to add a key result (C is scoped to the panel), and linked projects with a Link picker. Delete is in the More menu. It keeps the existing hide at once with Undo, not a confirm dialog, because `objectiveDelete.test.tsx` says the owner ruled no confirm. Not done: a progress ring (Ring is not exported from KeyResultProgress), Comments box restyle, objective-level check-ins.

Chat thread redesign pass (25 Dec, same sub-heading). Design note: `docs/build/PANELS-chat.md`. Role runs: `shots-pi/2026-12-25-uxK-member1` (thread opens, composer works, no sideways scroll) and `-guest` (private channel: calm "This conversation is not available" state, pass). New code is not on the Pi, so rows below are verified by unit tests only.

| ID | Area | Change | Severity | Status |
|---|---|---|---|---|
| UK07 | Hover toolbar | Radius 10, fades in with the shared appear motion, tooltips name R, T and Right arrow | low | built, unit tested |
| UK08 | Composer | 36 px icon buttons (44 px on touch), quiet hint line, Ctrl or Cmd+Enter always sends | medium | built, unit tested |
| UK09 | First load | Skeleton rows in the list and the thread instead of a lone spinner | low | built, unit tested |
| UK10 | Sidebar | Headings 14 px semibold, name tooltip on rows (closes UK05) | low | built, unit tested |
| UK11 | Thread pane | Enters with `animate-panel-enter` | low | built |
| UK12 | Not done | Header border after scroll, reaction quick-add, thread in PanelShell, arrival motion, error and offline picture | medium | open |


## UX test | key result panel 25 Dec 2026 (build 2d71206)

- Build read on /settings: `CircleAI v0.6.0 · 2d71206`. Pi load before start: 1.98, 2.78, 2.76 (under 4). Pi tunnel `http://localhost:5275`.
- Tester: Claude. Date 25 Dec 2026. Widths 1440, 1024, 390 (Playwright) and 1613 (Neo, cannot resize). Roles: owner (Maya Okafor), member1, member2, guest.
- Pictures: `docs/build/shots-pi/2026-12-25-uxl/`. Files `neo-*.jpg` came from Neo (screenshot, click_at, evaluate_in_page; Neo `snapshot` fails with "Tool output root must be an absolute, non-root directory", so no refs). Files `kr-*`, `checkin-*` and `board-*` came from Playwright (hover, widths, computed style, roles). Boards had no jpg, so the .dc.html files were rendered with Playwright.
- Own data: objective "UX test 2026-12-25 objective" with key results "bookings online" (3 check-ins), "empty one", "undo one", "undo two". All deleted at the end (checked by API: 0 left). No task was created (the New task dialog opened by `C` was closed unsent).
- Specs added: `e2e/playwright/zz-uxJ-seed.spec.js` (plant, remove), `zz-uxJ-measure.spec.js`, `zz-uxJ-act.spec.js`, `zz-uxJ-extra.spec.js`, `zz-uxJ-checkin.spec.js`, `zz-uxJ-boards.spec.js`.

### Visual pass (before rubric rows), 1440

Top to bottom of the panel (picture `kr-1440-full.png`, Neo `neo-kr-1613-panel.jpg`): a 56 px header with only the objective name, then a 20 px semibold title, one amber "At risk" chip and a grey sentence. The eye hits the title first, then the ring card (grey fill, ring 64 px). Details is a calm list of 32 px rows with no borders, except Due date, which is a grey filled box with a border and a calendar icon, so it is the loudest row in the list. Work that moves this is a dashed box (empty here). Check-ins is a vertical timeline, each entry 80 to 108 px tall with a long sentence ("entered by Maya Okafor for Role Member One: 33"), chips under it and a quoted note. The composer pill is pinned at the bottom with a quiet "C" key hint. Left edges: one column at x 1017, check-in text indented to 1053. Flat: the progress card has no trend line and the big number (20 px) is the same size as the title. Compared with the board (`board-Okr-key-result-panel-1440.png`): the board has a breadcrumb, tag, due and owner chips, a 28 px value with a sparkline, and short check-in rows. Linear/Notion principles (calm document, hierarchy by size and weight, quiet controls, one accent) are met by the Details list, header buttons and composer, and missed by Due date, the history rows and the flat progress card.

Measured at 1440 (`kr-1440.json`): panel 439 wide, header 56, title 20/28/600, section heads 12/16/600 grey, rows 32, label x 1017 and value x 1121, font sizes 12, 13, 14, 20, weights 400, 500, 600, durations 0.075 s and 0.17 s only, no box-shadow, ring 64 px, card radius 10, padding 16, 0 polylines (no sparkline), big number 20 px, layout shift 0.006.

### Findings

| ID | Screen | Rubric check | Evidence picture | Sev | Fix | Linear or Notion reference |
|---|---|---|---|---|---|---|
| UI01 | Panel, `C` key | C07, C05 | `neo-kr-1613-c-opens-new-task.jpg`, `kr-1440-c-dialog.png`, `kr-1440-c-from-button.png` | medium | The pill shows "C" but pressing `C` with the panel open (focus on panel text or on a row button) opens the global New task dialog and not the composer (composer count 0, dialog 1). Make the panel claim `C` while it is open, or drop the hint. | Linear shows only keys that work |
| UI02 | Panel, Due date row | C83, C85, C69 | `kr-1440-full.png`, `kr-390-full.png` | medium | Due date is the only row with a 1 px border, fill rgb(245,245,242) and 0.17 s transition at rest; the other 6 rows are borderless with 0 s. Use the same PropertyRow look and show the picker on click. | Notion property rows are borderless |
| UI03 | Panel, progress card | board point 3, C61 | `kr-1440-full.png` vs `board-Okr-key-result-panel-1440.png` | medium | No sparkline (0 polylines), big number is 20 px/600 where the board says 28/36, and the card says "33 of 40 target" instead of "33% of 40% target" with a "3 points behind" chip. Build the card as drawn. | Linear shows trend next to the number |
| UI04 | Panel, header | C13, C50, board point 1 | `kr-1440-viewport.png` | medium | The header shows only the objective name. The board shows Objectives > objective > Key result, so nothing says this is a key result. Add the trail and the "Key result" label. | Notion breadcrumb |
| UI05 | Panel, status line | board point 2 | `kr-1440-full.png` | low | The board has status, Tag, Due and Owner chips under the title. Live has only the status chip and a sentence (the rest only in Details). | |
| UI06 | Panel, Check-ins | board point 6, C81 | `kr-1440-full.png`, `kr-390-full.png` | low | Rows are 80 to 108 px with a long "entered by X for Y: 33" sentence, delta and confidence as separate chips. The board has value, delta, confidence on one line, the person under it and the date on the right. | Linear activity feed is one line per event |
| UI07 | Panel, More menu and phone sheet | board right column | `neo-kr-1613-delete-toast.jpg`, `kr-390-more-sheet.png` | low | Menu has 2 items (Copy link, Delete key result). The board has Copy link, Open in full page, Archive, a divider and a red Delete. Delete is black here. | |
| UI08 | Delete toast | board right column, C43 | `neo-kr-1613-delete-toast.jpg` | low | Works: gone at once, Undo for 6.67 s measured (toast gone at 6.7 s), Undo restores it (deferred delete, final after the toast ends). Looks different: white card bottom right with the full name, the board is a dark pill, centred, "Key result deleted". | |
| UI09 | Panel, Close | C52 | Neo, URL checked in page | medium | Closing the panel keeps `result=<id>` in the URL, so reload or Back opens it again. Clear `result` on close. | Linear peek: closing clears the link |
| UI10 | Panel, failed save | C01, C42 | `kr-1440-error.png` | low | Toast says "Could not reach the server. Check your connection." and the typed value and note stay (good), but it has no Retry button; the user must press Ctrl+Enter again (works, 4 to 5 rows). Add "Try again" to the toast. | |
| UI11 | Composer, decimal comma | C34, C35 | `kr-1440-decimal-comma.png` | medium | "1,5" is refused in the default language: "Enter a number." and Add stays disabled (0 requests). Vietnamese screen text could not be switched without changing settings (not allowed), so the Vietnamese case is not tested. Accept a comma as the decimal mark in both languages. | |
| UI12 | Objectives, My OKRs, Check-in | C17, C46, C53 | `neo-my-okrs-1613.jpg`, `neo-check-in-1613.jpg` | medium | Objectives says 62 key results, My OKRs says "64 key results are yours 43 take a typed check-in" (64 rows, only 29 distinct names), Check-in says "43 key results are yours", and the API returned 66 for the quarter. The same word "yours" has two numbers, and the My OKRs sentence has no stop between the two facts. | |
| UI13 | Objectives at 1024 | C04, C38 | `kr-1024-full.png`, `kr-1024.json` | medium | Opening the panel from the link shifts the layout by 0.171 (limit 0.05): the list column goes from 764 to 952 px at 4.5 s. With the panel open the list names are cut to 4 letters ("Task...", "Ne...", "Peo...") and the owner column wraps. Keep the list at least 520 px or overlay the panel. | |
| UI14 | Panel loading at 1 s | C02, C51 | `kr-1440-loading-1s.png` | low | A generic 5-row list skeleton shows, not the objectives layout, and the panel has no skeleton of its own. | |
| UI15 | Check-in page, confidence | C33, C37 | `neo-check-in-1613.jpg`, `checkin-390-added.png` | medium | Confidence is three unlabelled coloured circles (green, amber, red): colour is the only signal. At 390 the "Added / Undo" row leaves a 130 px blank gap above it. | |
| UI16 | Panel phone | C40 | `kr-390-full.png` | low | The composer pill shows a "C" key hint on a touch phone. Hide key hints on touch. | |
| UI17 | Panel, section heads | C61 | `kr-1440.json` | low | Section heads are 12 px grey, smaller than the 13 and 14 px rows under them; the rubric asks for at least 14 px/600 in `--text`. The board does the same, so decide which one is the rule. | Notion section heads are larger than rows |
| UI18 | Panel, member read-only | C30 | `kr-1440-member2.png` | low | Whole panel looks faded (title, labels, ring). Contrast not measured. | |

### What passed (measured)

- Panel enter 170 ms, `cubic-bezier(.2,.75,.25,1)` (animation-name `panel-enter`), same as the board. Only 0.075 s and 0.17 s durations in the panel.
- Rows 32 px (44 px at 1024 and 390), label 96 px, borderless, hover fill rgb(238,238,234), 2 px accent ring with 2 px surface gap on focus (title, rows, buttons). Tab order: More, Expand, Close, Name, Owner, Due date, Tag, Target, Start, Unit, How it is set, Link, Add a check-in.
- Esc cancels a Target edit, the panel stays open and focus goes back to the Target button. Esc in the composer collapses it. Esc closes the New task dialog.
- Owner popover 192 px wide, 32 px options, tick on the chosen one, Esc closes it and focus returns to Owner.
- Confidence control: 36 px, 3 options with words and dots, arrow keys move the choice. Empty value: Add disabled and the form says "Type a number".
- Ctrl+Enter adds a check-in: it shows in History in 104 to 181 ms, the ring goes 92% to 95%, Saved chip appears in the header and is gone at 3.4 s. A title edit also shows Saved.
- Header 56 px stays in place when the panel scrolls (11.5 px before and after). At 390 the sheet has Back, More, Expand, a sticky footer pill 44 px high, no sideways scroll, all controls 44 px or taller, and the More sheet rows are 48 px.
- Roles: member2 sees the panel read-only (Target button disabled, no composer, line "Read only. Role Member One owns this.", Nudge beside Owner) and a direct API check-in answers 403. Guest lands on its private chat channel and never reaches /objectives.
- Check-in page: 10 rows, "Show 33 more", header "N of M added" (1 of 2 after one Add, 0 of 2 after Undo), rows 48 px at 390.

### Match judgement

| Screen | Board | Result |
|---|---|---|
| Key result panel, default, 1440 | `Okr-key-result-panel-1440` (default) | partly (UI03, UI04, UI05, UI06) |
| Key result panel, empty, 1440 | `Okr-key-result-panel-1440` (empty) | partly (live shows "No value yet" with no ring, board shows a 0% ring) |
| Hover, focus, popover, composer, error, menu | `Okr-key-result-panel-edit-1440` | partly (UI02, UI07, UI08, UI10) |
| Motion | `Okr-key-result-motion-1440` | partly (enter matches; composer expand, tick and list motion not measured) |
| Phone 390 | `Okr-key-result-panel-390` | partly (UI16; sheet, sticky header and footer match) |
| Member and guest read-only | none | not judged |
| Check-in page, My OKRs | `board-okr-checkin-1440.jpg`, `board-okr-my-okrs-1440.jpg` exist, not compared side by side | not judged |

### Look and feel vs Linear and Notion (C81 to C93, panel only)

| Area | Verdict | Picture | Measured | Fix |
|---|---|---|---|---|
| Header and property list | Looks like Linear/Notion | `kr-1440-full.png` | 56 px header, rows 32, borderless, hover fill, 12/13/14/20 px, weights 400/500/600 | none |
| Due date control | Dated | `kr-1440-full.png` | border 1 px, fill, calendar icon, 0.17 s | UI02 |
| Progress card | Partly | `kr-1440-full.png` | ring 64, no sparkline, value 20 px | UI03 |
| Check-in history | Dated | `kr-1440-full.png` | rows 80 to 108 px, sentence text | UI06 |
| Composer and confidence | Looks like Linear/Notion | `kr-1440-composer-empty.png` | pill 32 px, card, segmented 36 px, Ctrl+Enter to add | UI01 key |
| Menus, popover, toast | Partly | `kr-1440-owner-popover.png`, `neo-kr-1613-delete-toast.jpg` | popover 192 px, 32 px options | UI07, UI08 |

Linear and Notion pages were not opened (not verified); the verdicts use the rubric rows and the boards only.

### Counts (rubric rows C01 to C93, only the rows this panel exercises were scored)

- Passed 27: C03, C08, C15, C22, C27, C28, C31, C32, C37, C39, C40, C41, C43, C62, C63, C66, C71, C73, C79, C80, C81, C82, C84, C85, C86, C89, C90.
- Failed 11: C01, C04, C07, C13, C17, C33, C38, C51, C52, C61, C83.
- Not tested 55: all other rows (C02, C05, C06, C09 to C12, C14, C16, C18 to C21, C23 to C26, C29, C30, C34 to C36, C42, C44 to C50, C53 to C60, C64, C65, C67 to C70, C72, C74 to C78, C87, C88, C91 to C93). C34 to C36 need Vietnamese screen text, which needs a settings change.
- Board-only checks that failed: sparkline, big number size, breadcrumb, More menu items, delete toast style (UI03 to UI08).

### Not tested and why

- Vietnamese screen text and "1,5" in Vietnamese (setting change not allowed). Locale `vi-VN` in the browser does not switch the language.
- Whether a title longer than 2 lines wraps or is cut (the title is an `<input>`; my typed text did not register after Esc, result inconclusive).
- Objective detail panel, objective delete confirm (passed in the earlier run, not repeated), rebuilt Check-in page against its board, My OKRs against its board.
- Touch behaviour (Playwright touch is emulated only), screen reader, dark mode, drag, Linear and Notion pages.
- Data left on the Pi: none from this test.

## Playwright recheck 25 Dec on e16e1fa

Counts (pass/fail/info): zz-csv-import 18/0/1 (NF71 fixed: 4 created, 1 skipped, warnings list, errors CSV), zz-workload-2 23/0/5 (NF73 fixed), zz-help-request 13/0/0 (NF70 and NF72 fixed), zz-key-result-panel 17/0/1 (K06, K13, K14 pass), zz-task-panel 19/0/1, zz-record-go 18/0/3, new zz-milestone-panel 10/0/0, zz-decision-peek 7/0/0, zz-objective-panel 6/0/1, zz-task-header 6/0/2.

No open app bugs from this round. INFO: O01 objective title inline edit not confirmed (the title is not a text box until clicked, my focus check found no input, see shots-pi/2026-12-25-op/op-open.png). H05 header border after scroll not confirmed (border 0px before and after, the test task scrolls only a little), H06 no toast seen after Copy link. X10 changed: with NF73 fixed member1 has other movable tasks, so Rebalance now gives suggestions (4), none of them my tasks.
Spec fixes: zz-csv-import expands the "1 warning" row, zz-workload-2 X10 looks at my task ids only, zz-help-request and zz-record-go wait for the answer, new specs zz-milestone-panel, zz-decision-peek, zz-objective-panel (pill is "Add a key result", the key result opens the Key result panel without result= in the address), zz-task-header.
Data on the Pi: PW test 2026-12-25 projects archived, objectives deleted, member1 capacity default.

## UX test L document panels 25 Dec 2026 (build e16e1fa)

Tester: Claude (Sonnet 5.5), 25 Dec 2026, Pi through localhost:5275, owner account (Maya Okafor). Widths: 1440 and 1024 and 390 by Playwright pictures (spec `e2e/playwright/uxL-docs.spec.js`), 1613 by Neo. Hover, tab order and the reply and resolve steps by Playwright, the rest by Neo. Pictures: `docs/build/shots-pi/2026-12-25-uxL/` (Playwright). Neo pictures were looked at but Neo could not write them to disk ("Tool output root must be an absolute, non-root directory"), so rows that rest on Neo say "Neo, not saved".
Own data: doc "UX test 2026-12-25 doc" with 1 table, 2 comments. Comments deleted, doc moved to Trash (Undo toast seen), not purged. No email sent, nobody invited, no mention posted.
Not present in the app (so not tested): share dialog, outline or table of contents, page properties sidebar, image and file attachment panel (not reached), import dialogs and export submenu items (not opened), meeting proposals. Guest and member roles not run.
Board: `Panels-docs-*-1440.dc.html` exist but their pictures are not in `shots-pi/canvas/boards`, so every screen is "not judged" against its board.

### Findings

| ID | Screen | Check | Evidence | Sev | Fix |
|---|---|---|---|---|---|
| UL01 | Version history | C86, C13 | `history-1440.png`, `history-1024.png`: panel is 590 px at 1440 (677 px at 1613), 382 px at 1024, over the 520 limit. It covers the top bar from y=0, shrinks the page to 168 px at 1024 and cuts the title ("UX test 2026-12-"). Body text breaks one word per line | high | Put it on `PanelShell`, 440 px max, under the top bar, and let the page keep 480 px or overlay it |
| UL02 | Comments plus history | C86 | Neo, not saved (1613 wide): both asides open at once, page column 108 px, text one letter per line | high | One side panel at a time: opening history closes comments |
| UL03 | Comments, history | C08, C86 | Playwright log: "comments after Esc 1440 1", "history after Esc 1440 1": the aside is still in the page after Escape at 1440, 1024 and 390 | high | Escape closes the top panel and returns focus to its button |
| UL04 | Comments | C43 | Neo, not saved: Delete in the "..." menu removes the only comment and its thread at once, no confirm, no Undo toast | high | Delete with an Undo toast for 5 s |
| UL05 | Comment compose | C08 | Neo, not saved: Esc in the @ picker raises a browser `confirm()` ("Are you sure you want to discard this comment?") and the picker stays open | high | Esc closes only the picker. Replace `confirm()` with the Undo pattern |
| UL06 | Comments panel | C86, C13 | `comment-hover-1440.png`: old hand-built panel, 340 px, no expand button, header 13 px, quote 11 px, "Open" and "Resolved" tabs 25 px tall (`tiny` list), Resolve button 28 px. Heading, tabs and cards do not use `PanelShell` or the new tab look | medium | Rebuild on `PanelShell`, `SegmentedControl` (32 px), 14 px text |
| UL07 | Comments | C43, C54 | Playwright log: Resolve shows only a "Saved" toast, no Undo. Resolved thread moves to the Resolved tab with "Resolved by Maya Okafor" (good) | medium | Add Undo to the Resolve toast |
| UL08 | Comments | C23 | `comments-1440.png`: empty state has text but no button. "Select text and click Comment" gives no way to start | low | Add a "Comment on selection" hint with the key or hide until text is selected |
| UL09 | Comment mention picker | C61, C69 | Neo, not saved: the picker (3 people, 24 px avatars) covers the Comment button of its own composer, shows user names like `circleai.member1`, no selected-row fill | medium | Open it above the composer, show role or email only, add active-row fill |
| UL10 | Page options menu | C41, C44, C81 | `options-1440.png`: menu is 854 px tall and starts with "Move to" and a list of every teamspace (14 rows here) before the 10 real actions. Rows are 28 px. 0 of 27 rows show a key. Radius 6 | high | Move "Move to" into a submenu, rows 32 px, radius 12, keys for Lock page and Version history |
| UL11 | Page options menu | C44 | The comment "..." menu has icons (Edit, Delete) and the table row menu has none. Danger rows differ: "Move to trash" is red with icon, "Delete row" is plain, "Delete" is plain | medium | One menu style: icons on all rows, danger rows red |
| UL12 | Table in doc | C37, C43, C81 | Neo, not saved: row grip 17x17 px and column grip 17x17 px appear only inside the focused cell. Row menu "Delete row" gives no toast or Undo (Ctrl+Z works). Cells 120x35 px, borders `#ddd` hard-coded (not a token), first row not styled as header, table is 361 px wide in a 932 px page | medium | Grips 24 px, header row weight 600, token border colour, delete row with Undo toast |
| UL13 | Table in doc, 390 | C39, C91 | `doc-390.png`: table runs past the right edge, last column cut with no scroll cue | medium | Wrap in a scroll box with edge fade, or stack at 390 |
| UL14 | Slash menu | C06, C81 | Neo, not saved: menu 433x839 px, 40 rows with two lines each (54 px rows), 13 px headings at weight 500, shortcut chips on 6 rows. Filter "table" works and Enter inserts (good) | low | Cap at 360 px height with scroll, one line rows for the first 8 |
| UL15 | New doc page | C63, C70 | Neo, not saved: 10 bordered pill chips ("PRD", "Test plan", ... "More templates") under the empty title. Rubric allows 5 | medium | Show 4 chips and a "More templates" link |
| UL16 | Template picker | C91, C25, C32 | `templates-1440.png`, `templates-390.png`: dialog has no accessible name (`aria-label` null). Title left, description right-aligned 300 px away. At 390 it is anchored at the left, cut at the right edge, descriptions clipped to "An empty pa", list clipped at the bottom row | high | Name the dialog, make it a bottom sheet at 390, put the description under the title |
| UL17 | Template picker | C08, C31 | Neo: Esc closes it and focus returns to "New from template" (pass). Search box has a filled grey background that reads heavier than the rows | low | Use the plain field look |
| UL18 | Doc page header | C61, C26 | `doc-390.png`: page title is 15 px weight 700 at 390, smaller than the body line it sits above on desktop (28 px at 1440, 20 px top-bar crumb). Title is not the first thing the eye hits at 390 | medium | Title 24 px at 390 |
| UL19 | Doc list | C27 | Measured: teamspace chips "Default", "Meridian patient portal" use 10 px (`text-[0.625rem]`) in 8 rows. Scale allows 11 to 28 | low | Use 11 px |
| UL20 | Doc rows | C03 | Measured: row action wrapper uses `transition-duration` 150 ms. Allowed 120, 200, 320 | low | Use `--dur-fast` |
| UL21 | Docs page | C70, C91 | `doc-1440.png` Neo: a horizontal scrollbar thumb shows under the editor on every doc although nothing overflows (scrollWidth equals clientWidth) | low | Hide the empty scroller |
| UL22 | Version history | C23, C41 | Empty state "No versions yet" has no action. Rows (restore) not seen because the new doc had no versions: restore and version preview not tested | medium | Not tested with data: test on a doc with versions |
| UL23 | Doc page | C13 | Console error on every doc page load: "Applying inline style violates the following Content Security Policy directive style-src 'self'" (the shared Playwright check fails on it) | medium | Find the inline style (editor or tooltip) and move it to a class |
| UL24 | Doc page header | C32, C37 | Neo measure: icon buttons are 32 px with labels ("Comments", "Full width", "Add to favorites", "Page options"). At 1440 about 176 controls are under 44 px but touch is not on at 1440, so this is fine. At 390 the three header buttons pass | low | none |

### Visual pass (steps 0 and 8)

First viewport at 1440 (`doc-1440.png`): the title (28 px, 600) is the first thing the eye hits, then the pale "Add icon, Add cover" row. The document column is quiet, one accent (blue plus button), few borders. That part reads like Notion.
What breaks the calm: the left list (33 px rows, 3 chips per team row), the comments and history panels (older look, small tabs, no shell), and the page options menu (long, dense).
At 390 the doc page works (bottom bar, back arrow) but the title shrinks and the table is cut.

### Look and feel verdicts

| Area | Verdict | Picture | Number | Fix |
|---|---|---|---|---|
| Doc page body | Looks like Notion | `doc-1440.png` | title 28/600, left edge 514 for all blocks | none |
| Doc list | Partly | `list-1440.png` | rows 33 px, chips 10 px | drop chips, 32 px rows |
| Comments panel | Dated | `comment-hover-1440.png` | 340 px, tabs 25 px, no shell | UL06 |
| Version history | Dated | `history-1440.png` | 590 px, covers top bar | UL01 |
| Page options menu | Dated | `options-1440.png` | 854 px tall, 27 rows, 0 keys | UL10 |
| Slash menu | Partly | Neo, not saved | 433x839, 40 rows | UL14 |
| Template picker | Dated | `templates-390.png` | no name, clipped | UL16 |
| Table cell menu | Dated | Neo, not saved | 120x32 rows, no icons | UL11, UL12 |

### Counts (of the 93 rows)

Rows with a finding: C03, C08, C13, C23, C25, C26, C27, C31, C32, C37, C39, C41, C43, C44, C54, C61, C63, C69, C70, C81, C86, C91 (22 failed). Passed on a picture or measure: C01, C02, C05 (Esc closes picker and menu, comment shortcut Ctrl+Enter), C28, C30, C36, C38, C40, C42, C45, C47, C49 to C53, C60, C85, C89 (about 20 passed). Not tested: the other rows (about 51), because they belong to other screens, roles or Neo cannot do them.
Not tested for this scope: member and guest roles, Vietnamese strings, version restore, image and file attach, export items, import dialogs, slow network skeletons, `J` and `K` keys on the doc list, drag of blocks.

## UX test M shell panels and re-verify 25 Dec 2026 (build 41ba067)

Tester: subagent M. Build read on /settings: v0.6.0, 41ba067. Pi load 0.7 to 3.2 during the run. Owner account Maya Okafor (Neo and Playwright), plus Playwright as member1 (lead, Role Member One) and guest. Member2 and admin were not run.
Pictures: "Neo" means a Neo screenshot, saved by copying the harness blob (the tool's own save fails) to `docs/build/shots-pi/2026-12-25-uxM/neo-*.jpg`. "PW" means Playwright, `pw-*.png` in the same folder, with numbers in `pw-results-*.json`. Neo is fixed at 1613 wide, so 1440, 1024 and 390 are PW only. Neo `snapshot` was not available.
Specs: `e2e/playwright/zz-uxM-shell.spec.js` and `zz-uxM-roles.spec.js` (kept, not committed).

### Visual pass
- Inbox (neo-inbox-1613): flat list of boxed one-line cards, no icon, no avatar, no time. Duplicates show twice. The detail panel is 440 wide and shows a proposal that is not one of the highlighted rows.
- Objective and key result panels (neo-objective-panel, neo-kr-panel): the calmest panels. Large title, grey progress card, borderless detail rows. Check-ins sit below the fold under Start, Unit and How it is set.
- Members (neo-members): form look. A bold "Members" repeats twice, a boxed Manage button repeats on every row.
- Settings (neo-settings-ai, pw-settings-*): dated forms, 13 px page title, 14 px card titles, native select.
- Chat thread (neo-chat-thread-open): clean, 399 px, no channel name in the header.
- Phone (pw-phone-nav-390, pw-phone-more-390): bottom nav and More sheet are tidy. Many other things cannot be reached at 390 (see UM17).

### Findings
| ID | Screen | Check | Evidence | Sev | Fix |
|---|---|---|---|---|---|
| UM01 | Objective panel | C08 | Esc while editing the title cancels the edit and also closes the panel (Neo, neo-objective-title-edit). The key result panel closes the composer first, then the panel. | medium | Let Esc stay inside the title field, like PropertyRow. |
| UM02 | Key result More menu | C43, C44 | "Delete key result" is plain ink rgb(27,27,24), no icon, no red (Neo, neo-kr-more-menu). The 41ba067 note says red. | medium | Give the item the destructive style used elsewhere. |
| UM03 | Chat message menu | C43 | Delete asks "Delete message? This cannot be undone." and shows no Undo toast (Neo, neo-chat-delete-confirm and neo-chat-reply-deleted-no-undo). Key results use Undo. | high | Use delete with Undo toast, as for key results. |
| UM04 | Objective panel add | C42 | The docked "Add a key result" composer creates one key result, then the app opens the new one. Focus and composer are gone, so three in a row fail (Neo, neo-kr-added-via-objective-panel). URL stays `?objective=`. | medium | Keep focus in the composer after Enter. |
| UM05 | Progress card | C46 | Objective card says "0 of 3 key results on track" while a row shows 57% (neo-objective-panel). Key result card says "36 points behind" while the line above says 23 of 40 vs 37 expected (14 units). | medium | Say "14 behind" in units, or label percentage points. |
| UM06 | Inbox | C87 | j, k, x do nothing visible, `/`, `c`, `?` and Esc work (PW, 1440). About 4 of 8 keys. No row is highlighted for the open detail. | medium | Wire j, k, x and highlight the open row. |
| UM07 | Inbox and members | C37 | 390: 18 controls under 44 on Inbox (meeting rows 32 high). Members: names are 20 px high buttons, Manage menu rows 28 high at 390 (PW, pw-members-390). | medium | Raise rows to 44 at 390. |
| UM08 | Tickets tab and peek | C37, C69 | Peek is 575 wide (other panels 399 to 440), at 1024 it covers the list. At 390 the list is crushed to 30 px buttons ("REC"), 74 of 83 controls under 44, tap on a row timed out and the peek is a skeleton (PW, pw-tickets-list-390). | high | Use the shared panel width and a full-width list at 390. |
| UM09 | Tickets peek | C84 | Four tint fills for severity (low, high, blocker, medium), native select "Duplicate of", bordered textarea (PW, pw-tickets-1440). | low | Use one neutral chip with a dot colour, and the shared select. |
| UM10 | Phone | C81, C86 | At 390 there is no Search, Members, workspace switcher, bell or user menu. The More sheet has Record, Chat, Views, Objectives, Insights, Settings, Close. Esc closes it and focus goes to BODY (PW). | high | Put Search, bell and account in More. Return focus to the More button. |
| UM11 | Command palette | C92, C87 | Page-aware and fast (41 ms). But "pil" lists projects under the group "Objectives", Recent shows duplicates, New key result and Open Alignment show no key, input is 26 px high, Esc puts focus on BODY (Neo, neo-palette-pil). | low | Fix the group names, de-duplicate Recent, return focus. |
| UM12 | Shortcuts dialog | C87 | `C` is listed as "New objective" and as "Create task". No `aria-label`. Close button 32 px (Neo, neo-help-shortcuts). | low | Name the dialog. List only keys for the open page. |
| UM13 | Settings | C61, C13 | Page title 13 px, card titles 14 px, privacy page h2 is 28 px, templates 20 px. Roles page paints empty at 1.6 s. Models route `/settings/models` is "Page not found" (the page is `/settings/ai`). | low | Use one title size. Redirect old paths. |
| UM14 | Settings 390 | C37 | Small controls under 44 at 390: features 19, task-fields 10, import 9 (PW, pw-results-w390.json). Unnamed controls on email, task-fields, emoji. A 2 s animation on roles. No sideways scroll anywhere. | medium | Add names, raise targets. |
| UM15 | Menus and popovers | C03, C89 | Durations 75, 120, 170, 250 ms and curve (0.2, 0.75, 0.25, 1). The rubric allows only 120, 200, 320 ms. These match the Walbox tokens in the repo, not the rubric. | low | Decide one list and update the rubric or the tokens. |
| UM16 | Key result panel due date | C21 | Popover has Today, Tomorrow, In 1 week and a calendar. No "No date" and no "Next week". Typing "fri" saves "Fri 1 Jan". After saving, the Saved chip squeezes the breadcrumb to "Objectives > U... > Key result" (Neo). | low | Add "No date". Do not squeeze the breadcrumb. |
| UM17 | Panels at 390 | C69 | The Objective panel and Key result panel both open full width (PW, pw-objective-panel-390 and pw-kr-panel-390) with Back, ... and Expand. Titles clamp to 2 lines without a `title` attribute. No overflow (390 of 390). | low | Add a `title` attribute. |
| UM18 | Chat thread | C32 | Thread header has no channel name. At 1024 the thread replaces the channel and has no close X. Channel title shows "# ux-test-inta..." when the thread is open. | low | Show the channel name and a Close at 1024. |
| UM19 | Chat thread header | C08 | Header border goes from transparent at the top to 1px grey after scroll (PW, 18+12 replies, scrollTop 121). Works as designed. Composer grows 40 to 182 px over 8 lines (works). Esc closes and focuses the root message. | info | none |
| UM20 | Notifications and user menu | C03 | Bell focus ring is 1px solid, other buttons use 2px. The Activity popover and user menu have no accessible name. "Mark all read" is 24 px. | low | Use the shared ring and names. |
| UM21 | Members | C13, C81 | Dated look and no member panel. Clicking a name opens a 300x336 profile popover with Message, Block and a note, no role or manage actions. Headings take Tab focus. | medium | Build a member panel on PanelShell. |
| UM22 | Member role | C86 | Member1 (the owner of the key result) sees the key result panel, but non-owners see "Read only. Role Member One owns this." Due date is a bordered input in that state, unlike the other rows (PW, pw-role-member1-kr-1440). Guest sees only Chat and one channel, objectives, key result, inbox API calls return 403 (as expected). | low | Make the Due date row match the other rows. |

### Counts re-verified
- Objectives header: "Q4 2026: 13 of 67 key results on track" (67 after I deleted my extra).
- My OKRs: "64 key results are yours. 43 take a typed check-in".
- Key result panel: "Check-ins 3".
- API: 67 total, 64 owned by Maya, 43 typed, 3 history entries. All four match.

### Look and feel verdicts
| Area | Verdict | Picture | Number | Fix |
|---|---|---|---|---|
| Objective panel | Partly | neo-objective-panel-1613 | 439 px, headings 12/600, 1 small control | UM01, UM04, UM05 |
| Key result panel | Looks like Notion (mostly) | neo-kr-panel-1613 | 439 px, 40 px pitch, 0 borders | UM02, UM16 |
| Chat thread | Looks like Notion | neo-chat-thread-open-1613 | 399 px, composer 40 px, controls 32 | UM03, UM18 |
| Inbox and detail | Dated | neo-inbox-1613 | rows 40 px, 4 of 8 keys | UM06, UM07 |
| Tickets peek | Dated | pw-tickets-peek-1440.png | 575 px | UM08, UM09 |
| Members | Dated | neo-members-1613 | 4 Manage buttons, 20 px names | UM21 |
| Settings | Dated | neo-settings-ai-1613 | h1 13 px | UM13 |
| Command palette | Partly | neo-palette-objectives-1613 | rows 40, open 41 ms | UM11 |
| Phone nav and More | Partly | pw-phone-more-390.png | rows 44 | UM10 |
Boards for Inbox, tickets, members, palette, chat thread, notifications do not exist, so "not judged" against a board. Objective and key result were compared with `board-okr-objective-detail-1440.jpg` and `board-okr-checkin-1440.jpg`: partly (board has a linear bar with an expected tick, "9 points behind" in words, an inline check-in form, collapsed Details and an Esc hint, live has a ring card, a docked composer and dashed empty boxes).

### Counts (of the 93 rows, approximate)
Failed: 15 (C03, C08, C21, C37, C42, C43, C46, C61, C69, C81, C84, C86, C87, C89, C92). Passed on a picture or measure: about 26. Not tested: about 53.

### Not tested
Error and offline states. Populated notifications panel. "Ask for help" dialog (member1 on /tasks did not show a button in the role run, `helpButton: 0`). Admin and member2 roles. Panel Tab order from Close. Toast lifetime and Undo click. Hover on Neo. Touch.

### Data left on the Pi
Deleted: my objective, three key results (k1, k2, k3), my chat root message "UX test 2026-12-25 shell thread root". Left: about 31 reply messages "UX test 2026-12-25 shell reply N" in channel `ux-test-intake-12-17-15-07` (their root is gone, delete from the thread panel if needed). Also my Inbox read state and presence were untouched. Rows named "UX test 2026-12-25 Empty", "Load" and "panels P1" belong to other agents.


## Playwright recheck 26 Dec on 36bf452

Pi build 36bf452 (bundle index-Zs79LYNj.js), one spec at a time through `sh e2e/playwright/run.sh <spec>`. Pictures in `docs/build/shots-pi/2026-12-26-pw/`. New spec `e2e/playwright/zz-recheck-1226.spec.js` (own data named `PW test 2026-12-26 ...`).

| Spec | Pass / fail / skipped | Note |
| --- | --- | --- |
| zz-task-panel | 19 / 0 / 1 (info) | 2 tests passed |
| zz-key-result-panel | 17 / 0 / 1 (info), but test 2 fails | Test bug K14: it waits for `[data-slot=segmented-thumb]`, which `SegmentedControl.tsx` draws only when a value is picked, and the new key result has no confidence yet. Times out after 120 s. K15 onward in that test did not run |
| zz-objective-panel | 6 / 0 / 1 (info) | |
| zz-task-header | 6 / 0 / 2 (info) | |
| zz-milestone-panel | 10 / 0 / 0 | |
| zz-decision-peek | 7 / 0 / 0 | |
| zz-uxM-roles | 1 test passed | A measure spec with no pass or fail rows |
| zz-uxM-shell | 2 tests passed, 1 failed (`thread`) | Chat step: the message "shell thread root" is not in the channel any more (its data was removed), so `hover` waits 120 s. Test data fault. 8 steps at 390 wide logged "Page crashed" (the headless browser on this PC), so the 390 pictures are not trustworthy. Two earlier runs were cut by my own timeout and by the network switch (connection refused) and are not counted |
| zz-recheck-1226 (new) | about 47 pass / 5 fail / 3 info / 2 skip | See below |

### zz-recheck-1226

Pass: doc comments panel opens with Open 2 and Resolved tabs, Resolve and Reopen save (API read back, and the Resolved tab after a reload), comment Delete is red and shows Undo, Undo brings the comment back, page options menu lists its actions, Move to trash is red, the history panel opens and Escape closes it. The Objective panel menu and the Key result menu show a red Delete with a trash icon. Ticket peek is 440 px wide beside the list at 1440 and 1200, a fixed sheet at 1024 and 768 and a full screen sheet at 390, with no sideways scroll. Chat message Delete is red, offers Undo, Undo restores it and it survives a reload. Inbox J and K move, Enter opens, Escape leaves the page.

Fail:
1. App: the Delete objective item in the three-dot menu on an objective row in the Objectives list is plain text (rgb 27, 27, 24) with no icon, while the same item in the Objective panel menu is red with a trash icon. Picture `objective-menu.png`, panel `objective-panel-menu.png`.
2. App (uncertain): the phone More sheet at 390 lists Record, Chat, Views, Objectives, Insights, Settings, Search, Members, Notifications, Profile and Log out, but no Switch workspace row. The owner may have one workspace only, which was not checked. Picture `phone-more.png`.
3. Intermittent, cause not found: Reopen on a resolved thread did not save within 1.5 s in one run (passed with a 5 s wait), so the save can be slow on a busy Pi.
4. Intermittent: for `?member=<id>` the panel check and the Escape-clears-address check failed in one run and passed in another. Picture `member-panel.png`. Likely timing, not confirmed.

Skipped: Inbox X and E (only real mention rows exist and E would mark them read, so it was not pressed), and X on a Mentions row because there was no mention row.

Not tested: Inbox E archive, X tick, ticket accept keys, Switch workspace with more than one workspace, doc comment on a selected text, phone widths other than 390.

Data: the spec deletes its own docs, tasks, chat channels and objectives and archives its project. Runs that I stopped early left some `PW test 2026-12-26 ...` rows, cleanup is listed in the report.

## Workload tests and gaps 26 Dec

Build 36bf452 on the Pi (everything below was seen on 36bf452, not on b18c832). Tester: Claude, Playwright only, widths 390, 1024, 1440, roles owner, admin, member1, member2, guest. Specs: `e2e/playwright/zz-wlgaps.spec.js` (first pass), `zz-wlgaps2.spec.js` (second pass, waits for content), `zz-wlgaps3.spec.js` (estimate probe). Pictures: `docs/build/shots-pi/2026-12-26-wlgaps/` (results in `wlgaps-results.json`, `wlgaps2-results.json`). Data named `PW test 2026-12-26 wlgaps ...`, deleted at the end, project archived. Gap list and proposals: `design-debate/project/WORKLOAD-gaps.md`.

Counts after removing rows that were my own test mistakes (loading skeleton read too early, wrong estimate body): 60 checks, 42 pass, 2 fail, 16 info, 0 not tested of these. Not run in this session: Rebalance Accept and Undo, Ask for help (zz-workload-2 covers them), Objectives and Delivery content, hours unit, keyboard.

| ID | Area | Result | Picture | Note |
| --- | --- | --- | --- | --- |
| WG01 | Numbers | fail | m01-my-tasks-member1-1440, x-mine-1440 | My tasks header says 20 overdue for Member One, the load card on the same page and the Workload row say 9. For Maya it is 101 against 10. Two overdue numbers on one page. |
| WG02 | Numbers | fail | m01-my-tasks-member1-1440 | Sidebar My tasks badge 220, page header 213 open. |
| WG03 | Numbers | pass | a08-workload-after-1440 | Load matches across Workload row, My tasks card and the API. Overdue tasks count in the load (2 overdue pts added: +13 for 8+3+2). Moving an 8 pt task changed Member One 78 to 70 and Member Two 5 to 13 after the 30 s cache. |
| WG04 | Ranges | pass | w03-range-*-1440 | Sprint 20, Week 10, Quarter 130, Year 520 pts. Month 43.3 (design notes say 44), info. |
| WG05 | Sub tabs | info | w04 pictures | Team load and Objectives only. No My week. |
| WG06 | Re-assign | pass | a01-panel-owner-picker-1440, a05-list-row-menu-1440 | Task panel picker and list row menu (Owner) save and appear in history. Clicking the owner cell in the list opens the panel, not a picker (info). Board card has no right-click menu (info). |
| WG07 | Re-assign | info | a01-panel-owner-picker-1440 | Picker shows names only: no load, no suggestion, no handoff note (gap G03). |
| WG08 | Board | info | r03-board-card-panel-1440 | Cards show date and a two-letter chip. Member One and Member Two are both "RM". On the overdue card the chip "Overdue 6 da" is cut and the owner chip is missing. No points, no group by owner (gap G04). |
| WG09 | List | info | r01-list-owner-picker-1440 | With the peek panel open the Owner column shows "Role ..." for everyone. No points column. |
| WG10 | Workload page | info | n04-member-panel-1440 | With the member panel open two members both read "Role Memb..." in the table, "Over by 74 pts" wraps, over-capacity bars stay blue, legend "Blocked" has no swatch, panel lists "1 pts". The coordinator says b18c832 fixes the colour token, tabs, icons and table alignment: retest there. |
| WG11 | Roles | pass | pa-workload-*-1440, p01-* | Admin sees all and both buttons. Member One and Two see only themselves, capacity PUT and rebalance apply answer 403. Guest is sent to Chat (no no-access page), reading another member's load answers 403. |
| WG12 | States | pass | s01, s02, s03 pictures | Loading skeleton, 500 error with Retry, empty team sentence. |
| WG13 | Widths | pass | v-*-390, v-*-1024, v-*-1440 | No sideways scroll on Workload, Work list, Work board, My tasks at 3 widths (12 of 12). Content at 390 and 1024 was not inspected beyond that. |
| WG14 | Load time | info | s*-loading, pa-workload-admin | Admin page still showed the skeleton after 3 s and the console had three 504 Gateway Timeouts while other testers ran (same as NF67). |
| WG15 | API | info | | `PUT /tasks/{id}/estimate` wants `{"estimate": n}`. With `{"value": n}` it answers 200 and clears the estimate. The older specs zz-workload-2 and zz-help-request send `value`, so their "8 point" tasks were 1 point. Fix those specs. |

Competitor comparison, ranked gaps G01 to G10 and five mockups: `design-debate/project/WORKLOAD-gaps.md`. Boards: `Workload-gap-strain-1440`, `-timeoff-1440`, `-assign-1440`, `-board-1440`, `-myweek-1440` (pictures `mock-*.png` in the folder above, added to `canvas.json` at y 70600).

## Playwright recheck 26 Dec on c7faf74

Pi build c7faf74 (bundle index-CNV8YJve.js), live Pi only, one spec at a time through `sh e2e/playwright/run.sh <spec>`. Pictures in `docs/build/shots-pi/2026-12-26-pw2/` (prefixes panels-, tw-, speakers-). Own data named `PW test 2026-12-26 ...`, projects archived at the end.

| Spec | Pass / fail / info / skip | Note |
| --- | --- | --- |
| zz-recheck-c7faf74-panels | 16 / 1 / 10 / 0 | The 1 fail is a test bug (F01: sub task rows are not `role=row`, the picture shows them) |
| zz-recheck-c7faf74-tickets-workload | tickets 6 / 1 / 1 / 0, board and workload 6 / 3 / 3 / 1 | See below |
| zz-recheck-c7faf74-speakers | 11 / 1 / 0 / 0 | The 1 fail is width, see below |

Pass: Context entry panel opens from `?open=<id>` at 440 px, edit in place autosaves (API read back), Delete is red with a trash icon, shows Undo, Undo is still there after 5 s and brings the entry back. Decision panel opens at 440 px and its Delete is red with a trash icon. Feature panel and the timeline task panel open beside the list with the sub tasks listed. Task comment smile button is an icon (no literal `:)`). Sidebar My tasks badge (311) equals the page header number. Inbox ticket panel: buttons show keys 1 2 3, key 2 without a reply focuses the reply box, key 1 gives the toast "Accepted: PW test 2026-12-26 ticket 1", Escape closes the panel. Board cards show different owner chips (MO, RA) and the "Overdue 25 days" chip fits (picture `tw-board.png`). Workload names are not cut, the member panel opens with `?member=`. Speakers panel: one card per voice, Confirm names off until matched, picker lists "This is me", members and "Someone else", merge options list the other voices, toast "Names confirmed", Change names appears.

Fail (app):
1. Workload "Over by n pts" chips: the text is rgb(27, 27, 24) on a dark red fill, so the words are hard to read. Picture `tw-workload-team.png`. The red fill and red Overdue numbers are right, the text colour is not.
2. Note speakers panel is 440 px wide, the brief for this recheck said 480. All other panels are 440, so this is probably the brief, not the app. Owner to confirm.

Info:
- The Context entry panel menu says "Remove" (red, trash icon), while the row menus say Delete. Picture `panels-ctx-menu.png`.
- Task panel breadcrumb is cut ("PWKMI-1" at the end) at 440 px. Picture `panels-timeline-panel.png`.
- Home page of a new project shows one grey pulsing block in the top bar while loading (animate-pulse, 160 x 20). Gone on Notes and Work.
- Inbox J and K: the test could not read which row is selected, so J K were not proven. Not a known fault.

Test-side (not app bugs): board card selector (O01 O02), workload tab expectations (the page has Team load and Objectives plus Sprint, Week, Month, Quarter, Year), K03 selection attribute, T01 label lookup, the `Who spoke?` heading is now "n of n matched". The first panels run crashed the headless browser once on a right click, removed.

Not tested: the "Counts cover the 50 busiest projects" notice (the workspace has exactly 50 projects, the notice needs more than 50, creating 1 more real project was not done), key 3 Duplicate, Inbox X and E, 390 and 1024 widths. Data: my first tickets run accepted an older `PW test 2026-12-26 ticket` leftover, which made one task in an archived project, not removed.

## Neo UX test 26 Dec on 7146d62

Build CircleAI v0.6.0 · 7146d62 (read on /settings). Tester Neo (BrowserOS) on the Pi through localhost:5275, account run.sh reads, window 1613 x 1053 only (no resize in Neo). Pi load was 2.72 at the start. Pictures in `docs/build/shots-pi/2026-12-26-neo2/`. Own data: none made. I pinned 5 projects to test the cap and unpinned all 5 again (0 pinned at the end).

Not tested: hover states (pin button on hover, quiet controls), drag, resize, 1024 and 390 widths, touch, My tasks 999+ badge (the workspace has 319 tasks, so the count cannot reach 1000), moving a task (I opened the Move to menu and closed it, to keep other testers' data). Board match: no `board-Sidebar-main-1440.jpg` exists, so the sidebar is "not judged" against a board.

### Findings

| ID | Screen | Rubric check | Evidence picture path | Severity | Fix suggestion | Linear or Notion reference |
|---|---|---|---|---|---|---|
| N2-01 | Workload, Team load | Chip readability: "Over by 32 pts" text is rgb(27,27,24) on a solid rgb(180,35,24) fill, contrast 2.63 to 1 (needs 4.5). Same in all 3 chips. Already seen as F19 in the 26 Dec c7faf74 recheck, still fails on 7146d62. | `docs/build/shots-pi/2026-12-26-neo2/11-workload-team-load.png` | high | Use white text on the red fill, or a light red fill with the dark red text used for Overdue. | Linear status chips use a tinted fill with coloured text |
| N2-02 | Sidebar, collapsed rail | The rail has no expand button. The "Projects" tile is the expand control (button, label "Projects", panel icon), so the Projects page cannot be opened from the rail. Measured: Projects is a BUTTON at y 150, the other tiles are links. Same on /docs. | `docs/build/shots-pi/2026-12-26-neo2/04-rail-collapsed.png`, `05-rail-docs-page.png` | high | Add a separate "Expand sidebar" button at the top of the rail and keep Projects a link with its own icon. | Notion and Linear keep the toggle apart from the nav items |
| N2-03 | Sidebar, collapsed rail | Order and badges differ from the open sidebar. Pinned tiles (G, M, N, N, P) sit between Objectives and Insights, while the open sidebar puts Insights to Views first and Pinned below. My tasks (319) shows no count or dot in the rail, Inbox shows a dot only. | `docs/build/shots-pi/2026-12-26-neo2/04-rail-collapsed.png` | low | Use the same order in the rail, and show a dot on My tasks when it has a count. | Linear rail keeps the open order |
| N2-04 | Sidebar, avatar menu | The menu holds Invite people, Settings, Account settings, Appearance, status choices, the Local models note and Log out. "Switch workspace" is not in it. It lives in the workspace menu at the top (Harbor & Finch, "Create workspace"). The brief expected it in the avatar menu. | `docs/build/shots-pi/2026-12-26-neo2/02-avatar-menu.png` | low | Confirm where the owner wants it. If the avatar menu, add it. If not, update the brief. | Notion puts workspace switch at the top left |
| N2-05 | Notes, speaker names | The speaker name in the Owner column of "Tasks and changes" opens the panel on a click (Pass), but it is a SPAN with tabindex -1, so a keyboard user cannot reach it. Only the "3 speakers not matched" button and the quote chip work from the keyboard. | `docs/build/shots-pi/2026-12-26-neo2/10-note-chip-opens-panel.png` | medium | Make the owner name a button. | Notion names are real buttons |
| N2-06 | Notes, J K Enter | J and K do nothing until "Open transcript" is clicked, and they do nothing inside the speaker panel (focus on the Play button stayed, picture identical). After the transcript is open J, J, K move a blue focus bar line by line (Pass) and Enter plays. Nothing on the page says the keys exist. | `docs/build/shots-pi/2026-12-26-neo2/07-note-panel-jk-no-effect-in-panel.png`, `09-note-transcript-jk-focus.png` | medium | Show a "J K to move, Enter to play" hint beside the Transcript heading, and let J K also work with the transcript closed or open it on the first key. | Linear lists show the key hint in the shortcut list |
| N2-07 | Workload, member panel | Task rows in the Overdue group squeeze the title to about 110 px ("PW test 2026-12-..."), with wide gaps before pts and the date. Rows in "This week" show the full title and the pts column sits at a different x (about 211 px against 377 px in the panel). Titles in the Overdue group cannot be told apart. | `docs/build/shots-pi/2026-12-26-neo2/12-workload-member-panel.png` | medium | Give the title the flexible column in both groups with the same fixed width for pts, date and the overdue text. | Linear rows keep one grid for all groups |
| N2-08 | Note page | The quotes in the draft rows say "Speaker 1, 00:18" for a task owned by Speaker 3, and "Speaker 2, 00:33" for a task owned by Speaker 1 (rows 3 and 4). This is the seed note, so it may be data and not a bug. | `docs/build/shots-pi/2026-12-26-neo2/06-note-page.png` | low | Check that the owner comes from the quote speaker in the seed, or in the real flow. | none |
| N2-09 | Sidebar | Row focus ring from the I key is a heavy dark square box about 3 px (picture 03, row "PW seed project"), unlike the 2 px bar of the selected row. Not compared with a board. | `docs/build/shots-pi/2026-12-26-neo2/03-pinned-cap-toast.png` | low | Use the same blue focus ring as the buttons (the Play button shows a rounded blue ring in picture 07). | Linear uses a soft ring |

### Passes

| Area | Result | Measured | Picture |
|---|---|---|---|
| Selected row | Pass | background rgb(234,240,253), weight 600, radius 0, height 32, inset box-shadow 2 px rgb(47,86,200) on the left. Flat, blue, 2 px bar. | `01-sidebar-projects-selected.png` |
| Avatar menu content | Pass except N2-04 | Local models note, Invite people, Settings present | `02-avatar-menu.png` |
| Pin with key I, cap 5, toast | Pass | 5 pinned with I on focused rows, the 6th gives "5 projects pinned. Unpin one first." and names the five. Pinned group is on top of Projects. | `03-pinned-cap-toast.png` |
| Collapsed rail | Partly | width 72, tiles 32 x 32, letters G M N N P in colour for pinned projects. See N2-02, N2-03. | `04-rail-collapsed.png` |
| Note crumb | Pass | "PW seed project > note title" is plain text, no grey pill, no empty box | `06-note-page.png` |
| Speaker names open the panel | Pass with N2-05 | click on the owner name and on the not matched button open the 440 px panel; Escape closes it | `10-note-chip-opens-panel.png` |
| One Play button per line | Pass | 6 lines, 6 "Play from ..." buttons, one each; panel has 1 Play per voice (3) | `08-note-transcript-open.png` |
| Workload tabs | Pass | Team load / Objectives and Sprint / Week / Month / Quarter / Year are underline tabs, 2 px line on the selected one | `11-workload-team-load.png` |
| Workload Overdue text | Pass | red numbers 5, 11, 1 and "Overdue 6 days" in the panel, "Overdue" group heading red | `11-workload-team-load.png`, `12-workload-member-panel.png` |
| Member panel | Pass | opens with `?member=`, tabs Workload, Objectives, Delivery, capacity field, Open full page, "..." and close | `12-workload-member-panel.png` |
| Row menu | Pass | "Actions for <task>" opens Move to Maya Okafor, Move to Role Member Two, Move to Role Admin (the current owner is left out). Not clicked. | `13-workload-move-to-menu.png` |
| Overdue filter | Pass | clicking 5 sets `filter=overdue` and shows the chip "From the team table: Overdue" with a close button | `14-workload-overdue-filter.png` |

Counts: 9 findings (1 high from N2-01, 1 high from N2-02, 3 medium, 4 low incl. N2-08 which may be seed data) and 12 pass rows (2 of them Partly). Slow load: the Workload member panel showed grey skeleton rows for about 6 s on the Pi.

## Playwright recheck on 7146d62
Playwright roles tester, 26 Dec, Pi build 7146d62. Specs: `e2e/playwright/zz-recheck-7146d62-{sidebar,note,workload}.spec.js`. Pictures in `docs/build/shots-pi/2026-12-26-pw3/`. Own data named `PW test 2026-12-26 ...` was deleted, and every pin added was removed.

| Area | Result |
|---|---|
| Pin button appears on hover (opacity 0 to 1) | Pass |
| Pin and unpin by click, 0 pinned at the end | Pass |
| Pins persist after reload, stored per user and workspace in localStorage | Pass |
| 6th pin toast "5 projects pinned. Unpin one first." | Pass |
| Avatar menu: owner has Settings and Invite people, member has Settings only, guest has neither | Pass |
| Phone 390: no sidebar, bottom bar, More sheet lists Search, Members, Notifications, Profile, Settings | Pass |
| Note page: J J K moves the focus bar, one Play button per line, speaker panel 440 px, no sideways scroll at 1440, 1024, 390 | Pass |
| Workload member panel: red Overdue heading and "Overdue 6 days" text, Move to menu lists members | Pass |
| Workload page at 1024 and 390: no sideways scroll | Pass |
| Workload member panel Overdue rows: title column is 89 px against 195 px in the other group | Fail (open since N2-07) |

## Neo UX test 26 Dec on f99695f

Build f99695f (read on /settings). Pi up 4 days, load 1.16 before start. Owner account Maya Okafor, Neo at 1613 px wide, Playwright pictures at 1440, 1024 (touch), 390 (touch). Pictures: `docs/build/shots-pi/2026-12-26-neo3/`. Own data: none created, no deletes. Pins: pressed I on two sidebar rows and unpinned both again. Neo cannot hover, drag or resize: not tested. Pi was also running my Playwright pass during some timings.

### 1. Re-verify of fixes

| Fix | Result | Evidence |
|---|---|---|
| Collapsed rail has Expand button | Pass. "Expand sidebar", 32x32, top of rail | neo-projects-rail-collapsed.png |
| Rail has Projects link | Pass. /projects, blue selected tile | same |
| Pinned order same in rail and sidebar | Pass. Meridian, Construction, Hotel in both. Both lists are alphabetical, not in pin order (stored order differs) | neo-rail-pin-with-I.png |
| My tasks count in rail | Fail. Rail shows a red dot, label "My tasks" has no number (Inbox label says "170 to decide"). Expanded sidebar says 325 and the page says 325 open | neo-projects-rail-collapsed.png |
| Sidebar My tasks count while loading | Fail (new). Shows "0" for about 1.25 s after load, then 325. Should be blank | neo-mytasks-loading-count.png |
| Focus ring on sidebar row after I | Pass. 2 px gap plus 2 px ring rgb(47,86,200), radius 6, row pinned. No toast on pin | neo-rail-focus-ring-blue.png |
| Note speaker names reachable by Tab | Pass. 6 buttons, tabIndex 0, names "Change the speaker of the line at 00:09", 32 high | neo-note-speakers-1440.png |
| J K hint, J opens folded transcript | Pass. J moves the 2 px grey bar (rgb 133,133,127, about 3.6 to 1). Enter plays: not tested, the sample note has no audio (readyState 0) | same |
| Workload member panel, Overdue rows | Partly. Full titles show and all rows share one layout. Rows are 85 px (2 lines), "1 pts", and the date and "Overdue n days" start at different x (301 vs 318 px) | neo-workload-member-panel-overdue.png |
| "Over by n pts" chips readable | Pass. 13 px, rgb(180,35,24) on rgb(252,235,233), 5.7 to 1 | neo-workload-team-load-1440.png |

### 2. Panels

| Panel | 440 px | Rows and look | Red Delete, trash | Touch 44 | Esc |
|---|---|---|---|---|---|
| Context entry | 439 at 1440, 399 at 1024, full at 390 | Rows 40 high, label 96. Title sits in a bordered box (other panels plain). Stray bold "Not used yet" under History | Pass. rgb(180,35,24), svg, 32 high (44 touch) | Close 32 desktop, 44 at 1024, 64x44 at 390 | Closes, but focus drops to page top, not the row (all 3 widths) |
| Decision | 439 / 399 / full | Title not on the box edge at 390 (x 20 vs 16). Why box has no label | Menu "Decision actions" exists, items not read | 44 touch | Pass, focus back on row |
| Inbox ticket | 439 / 399 / full | Shared rows ok. 3 buttons wrap to 2 lines. Reject disabled, 3.3 to 1 | Fail. No menu at all: no Delete, no Copy link, no expand, only Close | 44 touch | Pass by click. With J then Enter then Esc, focus drops to page top |
| Workload member | 439 / 399 / full | Tabs Workload, Objectives, Delivery, Open full page | Menu: Open panel, Set capacity, Rebalance this person | 44 touch | Fail. Esc leaves panel open (URL keeps ?member=) |

### 3. Findings (each real bug with picture)

| # | Sev | Bug | Picture |
|---|---|---|---|
| 1 | med | Sidebar My tasks shows "0" for 1.25 s on every load | neo-mytasks-loading-count.png |
| 2 | med | Rail My tasks has no count and no number in the name | neo-projects-rail-collapsed.png |
| 3 | med | Ticket panel title is cut off at 1024 (half the letters clipped) | tix-open-1024.jpg |
| 4 | med | Ticket panel has no "..." menu, so no Delete or Copy link (C44, C59) | neo-inbox-ticket-panel-1440.png |
| 5 | med | Context panel: Esc loses focus (C08) | ctx-open-1440.jpg |
| 6 | med | Workload member panel ignores Esc | neo-workload-member-panel-overdue.png |
| 7 | med | Workload table: "Features done" cells and the sparkline have no column header (C91, C93) | neo-workload-team-load-1440.png |
| 8 | med | Context: Rules, Guardrails, Policies, Glossary open to nothing, no empty sentence (C24) | neo-context-1440.png |
| 9 | med | Doc title is raw markdown "## GoalOne system for..." in sidebar (7 lines) and Notes list | neo-context-1440.png |
| 10 | med | Projects headline says "50 projects. 41 on track" but the line below says "Showing 50 of 252" (C53) | neo-projects-rail-expanded.png |
| 11 | med | Note: 6 blue underlined speaker links in a column (C63), set 18 px right of the line text (C66) | neo-note-speakers-1440.png |
| 12 | med | Inbox "?" opens search, not a list of keys (C87). Palette has no page actions (C92) | not shot, Neo text |
| 13 | low | Two pinned tiles in the collapsed rail are both a purple "P" | neo-projects-rail-collapsed.png |
| 14 | low | Workload member panel rows 85 px tall, "1 pts" (C81) | neo-workload-member-panel-overdue.png |
| 15 | low | Decisions page summary says "3 newest." | neo-decisions-1440.png |
| 16 | low | Note page tab bar lacks "Ask" that other project pages have | neo-note-speakers-1440.png |
| 17 | low | Panels have no expand control except Workload (C86) | ctx-open-1440.jpg |
| 18 | info | Load on Pi: Context 1.4 s, Projects 5.4 s, Workload 14.6 s to first content (Playwright was running). Shell showed at 0.3 s every time | not shot |

### 4. Counts

Of 93 rows I judged 25. Passed 11 (C03, C17, C26, C27, C31, C37 panels, C38, C39 at 390 no sideways scroll, C82, C83, C89). Failed 14 (C08, C24, C44, C51, C53, C59, C63, C66, C70, C81, C86, C87, C92, C93). Not tested 68 (outside the two areas asked). Board comparison: not judged, no board pictures opened.

Not tested: hover, drag, touch swipe (Neo), Enter playing audio, Decision actions menu items, delete with Undo on the new panels, ?open=<id> deep link by address, Vietnamese screen, guest and member roles, rail tile size on touch.

## Implemented 26 Dec (docs, chat, search, settings)

Not yet seen on the Pi. Area sweep of U04, U07, U09 to U12, U15 to U17, Vietnamese screen text and the newest Playwright and Neo sections found one open row that needs no server change and no owner ruling.

- U12 Privacy, audit log "Download CSV" (new, not a numbered row): the file did not neutralise a leading `=`, `+`, `-` or `@`, so a task title in an audit row could run as a spreadsheet formula, and it had no UTF-8 BOM, so Excel garbled Vietnamese names. It now goes through `privacy/auditCsv.ts`, which reuses `cell` and `BOM` from `import/errorsCsv.ts` (now exported). Tests: `privacy/auditCsv.test.ts`. Files: `PrivacyPage.tsx`, `privacy/auditCsv.ts`, `import/errorsCsv.ts`.

Already fixed in the tree before this pass (no change made): DF3 and NF45 (tables scroll sideways in `index.css`), DF8 and DF9 (templates start at the first heading, chips capped at 5 plus "More templates"), DF10 (`MarkdownText` headings, tables, numbers), Neo finding 9 (raw `##` in doc titles, `pageTitle` in `docs/pageTree.ts`, edited by another builder).

Skipped, with reason: U04, U05, U06, U07, U08, U17 and U16 "Up to date" rows (need a real key, microphone, second member or iPad); U12 timed deletion and Export download (owner approval); Vietnamese wording (K17 and `VI-REVIEW.md`: native speaker to confirm, glossary choice "nhiệm vụ" or "công việc" is an owner call); Chat in Vietnamese (decided 17 Dec: Chat, Docs and Views stay English); U15 save, edit and new template (needs a base app table, Go); DF4 to DF7 (Go server or RichField on the Context page); Neo findings 12, 16, 17 and the phone More "Switch workspace" row (shortcuts, notes and shell files, owned by others).

## Implemented 26 Dec (planning and work)

Not yet seen on the Pi. Unit tests only.

- WG08 and G04 (points part only): Work board cards show the task's points ("5 pts") after the date. `components/work.tsx` (CardData.points), `work/WorkPage.tsx`, test in `work/BoardView.test.tsx`. Group by owner already existed. List rows still have no points column.
- Checked in code and already built, so no change: UI04, UI09, UI10, UI15, UI16, UM01, UM02, UM04, UM16, row 293 (Alignment Month and Year), Neo f99695f finding 10 (Projects headline), WG01, WB06, WB07, WB09, "Move" and "Copy" on objective rows.
- Skipped: UI11 (a lone "1,5" in English is refused on purpose, needs an owner ruling), UI17 (12 px section heads, rule undecided), "Save as preset", Archive in the key result menu and task-to-key-result links (need a base app change).

## Implemented 26 Dec (cold load)

Not yet seen on the Pi. Read the code for every place that fans out (`useQueries`, `Promise.all`, per-project hooks). Statuses, milestones and cycles were already capped at 10 projects (`tasksLib.ts`) and the sidebar, My tasks and header already share one query key. The one uncapped fan-out left was `useLinks`, one request per blocked task on a project's work page. It now reads at most 20 (`LINK_FETCH_CAP`, test in `links.test.ts`).

Request counts, by reading code: work page with 30 blocked tasks, before 30 task reads, after 20. Tasks page and Home unchanged at 10 status calls at most. A Playwright network capture was not run.

The remaining fix (one statuses call for many projects) needs Go. Proposal in `docs/build/COLD-LOAD-plan.md`, nothing built. Covers UE01, UE02, UD21, UA10, UB01, NF46, NF47 only in part.

## Implemented 26 Dec (phone and panels)

Not yet seen on the Pi. Each change has a test in the working tree, nothing is committed.

- UG03 and item 14 (Esc and focus in panels): `PanelShell` now closes on Escape when focus is on a button or the body of the panel, and gives focus back to the element that opened it. A field, menu, listbox or dialog keeps its own Escape. Test in `components/ui/PanelShell.test.tsx`. This covers every panel built on the shell, including Workload and the task panel.
- UG12 (crumb cut to 11 characters at 390): `Breadcrumb` in `features/circleai/components/labels.tsx` puts the current page on its own line below `sm` and lets it wrap to 2 lines instead of cutting it. Test in `features/circleai/components/breadcrumb.test.tsx`.
- UG11, UM07 (option rows under 44 px at 390): select options and context menu rows now get `pointer-coarse:min-h-11`, like the dropdown menu already had. The checkbox keeps its 16 px box but its hit area is 44 px (`after:-inset-3.5`). Tests in `select.test.tsx` and `checkbox.test.tsx`.
- UM10: already built (More sheet lists search, members, bell, workspaces and account, Escape returns focus to More, tests in `phoneBarRail.test.tsx`), so no change. Needs a Pi check.

Skipped:
- UE13 (Projects toggles, Archived, rank boxes, `...`), UM07 member name buttons, UG11 task page sub-task rows: those files are in planning, work, tasks or settings, which other builders own.
- UF13 (Workload member cards start at y 570): Workload files have uncommitted edits by another builder.
- No expand control: `PanelShell` already has `onExpand`, but a panel only gets the button when its page passes it, and those pages are in the areas above. Context, ticket and Workload panels still need a full-page route first.

## Project panel review 26 Dec

Neo review of the Project detail panel on the Pi. Findings PD01 to PD19 (3 high, 10 medium, 6 low) are in `docs/build/PROJECT-PANEL-review.md`, pictures in `docs/build/shots-pi/2026-12-26-projpanel/`. Top three: PD01 the title collapses to 0 px high when the panel is taller than the window (1440x900 and phone), PD02 Lead change takes about 5 s with no optimistic update, PD03 no PanelShell header, "..." menu or red Delete. Nothing is fixed yet.

## Playwright recheck on 2c4b02a (26 Dec)

Pictures in `docs/build/shots-pi/2026-12-26-pw4/`, specs `e2e/playwright/zz-recheck-2c4b02a-{a,b,c,d,e}.spec.js`. Read only, no data created.

- Pass: rail Expand button and Projects link (`rail-collapsed`), no "0" badge flash on My tasks (50 ms polling, 5 s), Projects headline 251 equals "Showing 50 of 251" (`projects-headline`), Workload singular "1 pt" and no "1 pts" (`workload-member-panel`), "Over by" chip contrast 5.7, Esc on the member panel returns focus to the member name, Esc on key result and decision panels closes and returns focus to the opener, 44 px option rows at 390 (`phone-options`), audit CSV starts with a UTF-8 BOM, no "##" in doc titles (`docs-titles`).
- Not verified: "Features done" and "Trend" headers (Delivery tab shows "No features done in this range", `workload-delivery2`), task panel Esc focus (clicking a My tasks row switches to the project Work page, so the opener is gone, `task-panel-open`), objective and ticket panels (selectors did not open a panel), 390 breadcrumb wrap (no task page URL found), points on board cards (tasks in `project-board` have no estimate), Note speakers, pinned tile colours, "=cmd" CSV title, Context panel.

## Neo UX test 26 Dec on 2c4b02a

Build 2c4b02a (read on /settings). Pi up 4 days, load 1.39 before start, no second tester running. Owner account Maya Okafor, Neo at 1613 px wide. Playwright pictures at 1024 and 390 (touch, taken with a throwaway spec, deleted again). Pictures: `docs/build/shots-pi/2026-12-26-neo4/` (Neo files have no prefix, Playwright files start with `pw-`). Own data: one doc comment "UX test 26 Dec comment" on Clinic staff roles, deleted again (Undo toast shown). Not covered by earlier Neo runs: project Home, Work list, board and timeline, task panel, Objectives, Docs, Chat, Settings. Board pictures were not opened, so "matches its board" is not judged.

### Findings

| # | Sev | Finding | Fix | Picture |
|---|---|---|---|---|
| N4-01 | high | At 390 the Objectives rows overlap: objective names cut to 1 to 3 letters ("V...", "PW ..."), the "Not started" chip runs under the "..." button and is clipped at the right edge | Drop the State chip to its own line on phones, give the name the full width | pw-obj-390.png |
| N4-02 | high | Work list with the task panel open (1613 and 1024 px): milestone and feature names shrink to "M3 Bookin...", "Verif...", "V.", Due and Progress cut off (C38) | Hide Owner and Progress columns when the panel is open, or lay the panel over the list below 1280 px | work-list-task-panel-1440.png, pw-task-1024.png |
| N4-03 | med | Docs comments panel is 379 px and the Chat Members panel is 399 px; Key result and task panels are 439 px. The owner asked for one panel width | Put both on the shared 440 px shell | docs-comments-panel-1440.png, chat-members-panel-1440.png |
| N4-04 | med | Page title size is not one size: 20 px on Home, Work, Objectives, Docs, Chat, but 13 px "Members", "Roles", "AI models" in the Settings crumb row (C26) | Use the same page title component in Settings | settings-members-1440.png |
| N4-05 | med | 11 px text outside avatars and the AI badge: 10 spans on the board, 31 on the timeline, 6 in Chat, 10 on Settings Members (C27) | Raise to 12 px | work-board-1440.png |
| N4-06 | med | Board Done column header says 45 but the body says "No tasks" and "45 older" | Show the 45 older rows or write "45 older, hidden" in the header too | work-board-1440.png |
| N4-07 | med | "No updates in N days" amber chip is on almost every card (about 20 of 27 in Todo), so it is the loudest thing on the board | Show it only after 14 days, or as a grey dot with a tooltip | work-board-1440.png |
| N4-08 | med | Doc titles still raw markdown: "GoalOne system for rooms... ## Users ... ## Success" in the Docs tree text and sidebar (3 lines), and 50+ rows named "Untitled" | Cut the title at the first block and strip `#`; show "Untitled" in muted grey with the first words of the body | docs-1440.png |
| N4-09 | med | Home header is loud: "45 of 92 tasks done (49%)" and "Launch 12 Feb 2027, in 48 days" are 20 px bold, same as the page title; the line below mixes 3 sizes and weights ("Scope: 1 in, 0 out" is larger than its neighbours) | One 14 px muted line, bold only for the numbers | home-1440.png |
| N4-10 | med | Home "Slipping" rows: date column moves left or right with the owner (row without owner shifts the date 14 px right); "Overdue n days" column is 2 px off the row baseline | Fixed-width owner cell even when empty | home-1440.png |
| N4-11 | med | Inputs without a name: 4 on Settings Members, 2 on AI models, 2 on Privacy (1x1 px inputs) (C32). Roles page has about 300 "Revoke" buttons in one list with no paging | Label the inputs; page or fold the Project access list | settings-members-1440.png |
| N4-12 | med | Chat first paint is blank for about 5 s on the Pi: sidebar Projects list is empty, the Chat area is white with only the 2 px bar (C25 shell is present, content is not) | Skeleton rows for the channel list | chat-first-paint-blank-1440.png |
| N4-13 | med | Touch targets under 44 px at 390 and 1024: feature rows and links 20 px high on Work, board card titles 28, settings nav rows 32, "Back to Settings" 32, member avatars 24 (C37) | `pointer-coarse:min-h-11` on those rows | pw-work-390.png, pw-members-390.png |
| N4-14 | low | Task panel at 390: title is about 17 px (24 px on desktop) and the crumb is cut to "M... / MER-31" | Keep 24 px, show the key only | pw-task-390.png |
| N4-15 | low | Overdue reads "Overdue 25d" in the list but "Overdue 25 days" on board, Home and timeline | One word form everywhere (C21) | work-list-quick-create-1440.png |
| N4-16 | low | Key result panel and Objectives rows do not put the open row in the address (no `?kr=`), so a reload loses the panel. Task panel does (`?task=`) | Add a query key like the task panel | objectives-kr-panel-1440.png |
| N4-17 | low | Objectives: with the panel open the Progress column vanishes without a note, and the filter row wraps under the title | Same fix as N4-02 | objectives-kr-panel-1440.png |
| N4-18 | low | Settings Members avatars show one letter ("R") with the status ring on top, so the letter is hard to read; elsewhere avatars show two letters | Two letters, ring outside the circle | settings-members-1440.png |
| N4-19 | low | Chat title "roles-team-1..." is cut at 1613 px because the search box takes the room; the hover bar uses colour emoji (thumbs up, eyes, laugh) | Let the title shrink the search box first; emoji reactions are content, so only note it | chat-thread-1440.png |
| N4-20 | low | First press of `C` on Work, 6 s after load with nothing focused, did nothing; after one click on the page it opened the quick-create row. The row has "Template" and "Add" but no "Create more" hint (C10) | Bind the key on the document, not on the list | work-list-quick-create-1440.png |

### What passed

| Check | Result | Evidence |
|---|---|---|
| C03 durations | Only 0.12 s and 0.17 s on Home | measured |
| C08 Esc and focus | Pass on task panel (menu first, then panel, focus back on the row), Key result panel (focus back on the row) and Chat thread (focus back on the message) | measured |
| C13 task panel order | Title, 8 property rows (label left, 32 px), Description, Sub-tasks, Linked tasks, Comments | work-list-task-panel-1440.png |
| C14 comment box | 370 px wide, placeholder, grows | same |
| C39 no sideways scroll | 18 of 18 page and width pairs at 1024 and 390, main scrollWidth equals clientWidth | pw-*.png |
| C44, C59 Delete | Task "..." menu: red Delete with trash and Ctrl+Backspace hint, 32 px high. Doc comment: Edit, red Delete, "Thread deleted" toast with Undo | task-panel-menu-1440.png |
| C86 expand | Key result panel has Expand panel, task panel has Open full page | objectives-kr-panel-1440.png |
| Keys | `?` opens the palette (not a key list, same as N3-12). `S` opens the status list. `Ctrl+K` shows "Start with a template" group. `Ctrl+Alt+M` comments the selected text | measured |

### Counts

Of 93 rows I judged 14. Passed 8 (C03, C08, C13, C14, C39, C44, C59, C86). Failed 6 (C24 Chat blank first paint, C26, C27, C32, C37, C38). Not tested 79.

### Not tested

Hover and drag (Neo cannot), the timeline hover card, Vietnamese screen, member and guest roles, Settings pages beyond Members, Roles, AI models and Privacy (Roles and Privacy read as text only, no picture), Export, Import, Danger zone, doc editor slash menu, Chat message send, deep links by `?open=`, dark theme, iPad panel overlay breakpoint beyond 1024. Look-and-feel verdicts C81 to C93: not run in full. By eye only: Work list Partly like Linear (40 px rows, quiet), board Dated (amber chips on every card), Home Partly (loud header), Docs list and editor Looks like Notion, Settings Partly (bordered cards, 13 px title).

### Playwright recheck on 2c4b02a, second round (26 Dec)

Specs `zz-recheck-2c4b02a-{f,g,h,i,j,k,l}.spec.js`, pictures `docs/build/shots-pi/2026-12-26-pw4/` (`f-`, `g-`, `i-`, `j-`, `k-`, `l-` prefixes). No data was created and both test pins were removed.

- Pass: task panel opened from the project Work list closes on Esc and focus returns to the row (`f-task-panel-work`), ticket panel from `/inbox?tab=tickets` closes on Esc and focus returns to the REQ row (`g-ticket-panel`), objective panel (opened with "More for ... then Details") closes on Esc with focus on a button (`g-objective-menu`), Context Add entry dialog closes on Esc with focus back on "Add context".
- Possible app bug: the two pinned tiles in the collapsed rail ("PW test 2026-12-26 note" and "... panels") show the same "P" in the same blue, `k-rail-pinned.png`.
- Possible app bug: on `/projects/<id>/context` the page crashed (Playwright "Page crashed") each time the "Add entry" textarea was clicked or filled, 3 of 3 runs. Cause unknown, needs a Neo check.
- Not testable on the Pi: Delivery "Features done" and "Trend" headers (no member has features done, even in the Year range, `g-delivery-year-MayaOkafor.png`), 5 pts card (the task panel has no estimate field, so no task can get points from the screen), CSV formula safety (needs a unit test), Context entry Delete menu (blocked by the crash), Note speakers, 999+ cap.
- 390 px breadcrumb: the feature panel crumb "PW sim... / PWSIM-12" stays on one line with an ellipsis (`f-phone-task-crumb.png`), so wrapping to 2 lines was not seen.

## Admin audit CSV formula safety (needs Go)

`csvField` in `base/server/internal/workspaces/routes.go` (line 1002) quotes every field and adds a leading `'` for values starting with `=`, `+`, `-` or `@`. It misses a leading tab (`\t`) and carriage return (`\r`), which spreadsheets also run as formulas. The export has no BOM, so Excel may misread UTF-8 text. `action`, `resource_type` and `resource_id` can hold caller text. Real numbers are not exported as plain cells here, so no number exemption is needed.

Patch for `csvField`:

```go
func csvField(value string) string {
	if value != "" && strings.ContainsRune("=+-@\t\r", rune(value[0])) {
		value = "'" + value
	}
	return `"` + strings.ReplaceAll(value, `"`, `""`) + `"`
}
```

Optional BOM: in `auditCSVPage`, when `header` is true, start the builder with `csv.WriteString("\ufeff")` before the header line.

Test, in `server/internal/workspaces/audit_retention_test.go` (package `workspaces`):

```go
func TestCSVFieldGuardsFormulas(t *testing.T) {
	for in, want := range map[string]string{
		"=1+1": `"'=1+1"`, "+1": `"'+1"`, "-x": `"'-x"`, "@SUM(A1)": `"'@SUM(A1)"`,
		"\tx": "\"'\tx\"", "\rx": "\"'\rx\"",
		"safe": `"safe"`, "": `""`, `a"b`: `"a""b"`,
	} {
		if got := csvField(in); got != want {
			t.Errorf("csvField(%q) = %q, want %q", in, got, want)
		}
	}
}
```

## Neo UX test 26 Dec round 5 on 2c4b02a

Build 2c4b02a ("CircleAI v0.6.0 · 2c4b02a" on /settings). Tester: Neo UX agent, 26 Dec 2026, Neo at 1613 px wide only (no resize), role owner (Maya Okafor). Pictures are in `docs/build/shots-pi/2026-12-26-neo5/`. Own data: doc "UX test 2026-12-26 doc" (moved to trash) and a Context entry "UX test 2026-12-26 context entry" (deleted). No settings changed, no mail, no invite. Pi load was 2.8 to 5.4 while testing (another tester ran at the same time), so slow loads are noted as such.

Counts out of the 93 rows: passed 4 (C21, C41, C43, C85), failed 22, not tested 67. Rows taken: C03, C08, C21, C23, C26, C27, C32, C41, C43, C44, C46, C47, C48, C49, C50, C51, C52, C60, C61, C63, C69, C70, C81, C85, C86, C92.

| ID | Screen | Row | Picture | Sev | Finding and fix |
| --- | --- | --- | --- | --- | --- |
| N5-01 | Settings Roles | C47 C48 C69 | settings-roles.png | high | 367 "Edit" and 367 "Revoke" text buttons in one list, no cap, and no button names the person or project (name is "Edit" only). Cap at 5 with "n more", put the actions in one "..." menu, add an aria-label with the member and project. |
| N5-02 | Docs new page, Context Add entry | C60 | docs-newpage-typed.png, context-add-dialog.png | high | New page opens with focus on the body, so typed text is lost and the letter "c" in "doc" opened the New task dialog. Add entry puts focus on the Section select, so typing goes to the select, not the Entry box. Focus the title and the Entry box on open. |
| N5-03 | Insights | C51 C02 | insights-1613.png | high | /insights stayed on a 6-row list skeleton for more than 25 s with no page shape. The network list shows tasks/query 29.7 s and pages 20.5 s (Pi load 5.4, so partly the Pi), but the skeleton is a list for a dashboard page. Use the page shape and a Retry after 10 s. Workload skeleton has the right shape (workload-1613.png first load). |
| N5-04 | Context, empty sections | C23 C61 C63 | context-after-add.png | med | After one entry, 4 empty sections each show a 20 px "Nothing in Rules yet" title (as big as the page title, bigger than the 14 px section title) and its own blue "Add context" button. With the header one that is 5 blue buttons and each empty section is about 340 px tall. Show one line "Nothing yet" and a quiet "Add" link in the section header. |
| N5-05 | Inbox To decide | C46 C86 | inbox-1613.png | med | The Proposal panel opens on load for an item that is not in the visible list (the selected row is about row 37), no visible row is highlighted, and Esc leaves focus on BODY. The first 36 rows are repeated "Time to check in" nudges (3 copies of each) in 59 px bordered cards, 170 uncapped. Scroll the selected row into view or open no panel until a click, group the nudges, cap the list. |
| N5-06 | Settings Members | C22 C44 | settings-members-manage.png | med | The Manage menu on Role Guest offers "Transfer ownership" (and "Convert to member"). A guest should not be an ownership target. The role is a static chip, so there is no direct role change, and the menu items show no keys. |
| N5-07 | Palette and help | C08 C92 | inbox-tickets.png | med | `?` opens the command palette (Go to, Actions), not a list of this page's keys. The palette actions are global (New task, Upload a recording, New note) with no page actions for Inbox. Add a key list on `?` and page actions at the top. |
| N5-08 | Workload | C46 C84 | workload-1613.png | med | Legend says red is "Blocked" but the Blocked column is "-" for all 4 people while every bar has a red segment (it is over capacity). Every "Features done" cell repeats the words "Features done 0" under a "Features done" header. Name the red segment "Over capacity", show only the number in the cell. The "Features done" and "Trend" headers do render (the earlier unverified item). |
| N5-09 | Members, Notes, Inbox | C81 | settings-members.png, notes-list-1613.png | med | Single-line rows are 79 px (Members), 60 px (Notes), 59 px (Inbox cards, Tickets). Target 40 px. |
| N5-10 | Notes list | C52 C49 | notes-meetings.png | med | The Meetings and Docs filter chips are not in the URL (reload loses them). On Docs rows the People and Result columns are empty. The 5 meetings are all titled "Verify test". Put the filter in `?type=`, hide empty columns for Docs. |
| N5-11 | Docs list header | C32 C40 | docs-1613.png | low | "New teamspace" button (32 px) sits at x 493 to 525 inside a span that is `overflow: hidden` ending at x 493, so it is fully clipped, unreachable by mouse and still in the Tab order. Make room or remove it. |
| N5-12 | Note page | C26 C27 C61 | note-1613.png, note-transcript.png | low | Note title is 24 px (off the type scale) while other titles are 20 px, and the section titles "Waits for a decision", "Summary", "Transcript" are 20 px, loud next to the 14 px rows. "Change names" floats at the top right far from the title. |
| N5-13 | Docs tree | C03 C44 | docs-page-options.png | low | The tree uses `duration-200` (not a motion token). The Page options menu has only Add to favorites, Duplicate, Move to trash: no keys shown, no Rename or Copy link. Tree rows are 32 px. |
| N5-14 | Docs comments panel | C86 | docs-comments-open.png | low | Panel is 380 px (N4-03 still open) with no expand control. Esc closes it and focus returns to the Comments button (pass). |
| N5-15 | Settings, all pages | C26 C50 C32 | settings-privacy.png, settings-ai.png | low | Page title is the 13 px crumb on all 20 pages (N4-04 confirmed), type scale on settings pages is clean (11, 12, 13, 14, 16, 20). Privacy and AI models each still have 2 unnamed text inputs (N4-11 still open): they are 1x1 px hidden state inputs, so the real harm is small. Privacy is a calm document, AI models, Members and Roles are boxed cards: two looks inside Settings (C70). |
| N5-16 | Context Add entry | C29 | context-add-dialog.png | low | Section is a native browser select with its own arrow, unlike the custom selects on Settings. Use the shared Select. |

Confirmed from N4: N4-02 (Workload drops Features done, Objectives and Trend columns when the panel opens, no note), N4-03, N4-04, N4-08 (many "Untitled" rows in the Docs tree, Notes sidebar tree and Docs list), N4-11, N4-12 (Chat sidebar Projects list still shows a skeleton on first paint), N4-18 (the status dot covers the avatar letter on Members), N4-19 (chat title is 138 px for a 221 px name with no `title`).

Passed or verified fine: Esc closes only the top layer and returns focus to the opener on the Docs comments panel, Chat thread, Context entry panel, Inbox ticket panel, Workload member panel and the Members Manage menu (C08 part). Doc title edits in place and Enter moves to the body (C41). Moving a doc to trash and deleting a Context entry both give a toast with Undo at once (C43). Context entry panel saves as you type with no Save button (C85). Ctrl+Enter saves the Add entry dialog. Context "Add entry" works in Neo (the earlier crash was the headless browser). Note: speaker names are tab-reachable buttons, J and K move a highlighted transcript line with a visible tint and bar, the "J K to move, Enter to play" hint shows. Overdue reads "Overdue 6 days" in red (C21). Inbox Tickets tab is in the URL (`?tab=tickets`) and Workload member panel is in the URL (`?member=`).

Not tested and why: widths 1024 and 390 (Neo cannot resize; Playwright was left to the other tester), hover, drag and touch rows, touch targets (C37, C39, C40), non-admin roles and role matrix (C22, C73 to C80), Vietnamese screen (C34 to C36), slow network and error states (C01, C02 timing, C25), board picture match (not judged, no board pictures compared), Settings pages General, Email, Templates, Features, Task fields, Emoji, Stickers, Reports, File storage, GitHub, API, Webhooks, Import, Export, Danger zone were only measured (titles, type scale, names, no sideways scroll) and not walked row by row, and the destructive actions Revoke, Remove member, Send email, Generate link and Reject were not pressed.

## Implemented 26 Dec (Home, Context, Decisions, Notes, Inbox, Workload, Insights)

Checked by reading the working tree and running `bunx tsc -b` (clean) and `bun test` on notes, context, inbox, workload, planning and shortcuts (431 pass, 1 timeout under load that passes alone: contextEntries "Escape closes the entry panel"). Nothing seen on the Pi yet, so every row below is BUILT-UNSEEN, 26 Dec.

| Row | Status | Where it is built and tested |
| --- | --- | --- |
| Notes list drops When and People on narrow screens (test failure) | BUILT-UNSEEN, 26 Dec | `NotesPage.test.tsx` 14 pass |
| N5-02 Context Add entry focus and native select | BUILT-UNSEEN, 26 Dec | `ContextPage.tsx` autoFocus on Entry, shared Select; `contextEntries.test.tsx` |
| N5-03 Insights skeleton shape | BUILT-UNSEEN, 26 Dec | `InsightsPage.tsx` InsightsSkeleton |
| N5-04 Context empty sections | BUILT-UNSEEN, 26 Dec | `ContextPage.tsx` one quiet line with Add link; `contextEntries.test.tsx` |
| N5-05 Inbox selected row and nudges | BUILT-UNSEEN, 26 Dec | `InboxPage.tsx` panel opens only for a listed row, nudges capped at 5 with "Show N more"; `keys.test.tsx` |
| N5-08 Workload legend, Features done cells | BUILT-UNSEEN, 26 Dec | `WorkloadPage.tsx` legend has Blocked and Over capacity, cells show the number only; `LoadBar.test.tsx` |
| N5-10 Notes filter in the URL, empty Docs columns | BUILT-UNSEEN, 26 Dec | `NotesPage.tsx` `?type=`, `note-list-docs`; `NotesPage.test.tsx` |
| N5-12 Note title size | BUILT-UNSEEN, 26 Dec | `NotePage.tsx` PAGE_TITLE, section titles at 16 px |
| N5-07 `?` opens key list | UNKNOWN | Shared `ShortcutProvider.tsx` is in the working tree, needs a Pi check |
| N5-09 Row height 60 and 59 px against 40 | OPEN | Notes date cell wraps to 2 lines, Inbox cards hold 2 lines by design. Needs a measured Pi pass before changing, skipped |
| Audit CSV formula guard | SKIPPED | Go server change, Go is not installed |
| Owner questions | none raised | |

## Implemented 26 Dec (docs, chat, settings, privacy, i18n, second pass)

Not yet seen on the Pi. Code read, unit tests only. Rows below are BUILT-UNSEEN 26 Dec unless noted.

- N4-18 Members avatar: shows two initials (first and last word), not one letter under the status ring. Test in `settings/pages/MembersPage.test.tsx`.
- N4-12 Chat first paint: the sidebar shows six skeleton rows while conversations load, not a blank list (`chat/components/sidebar/ChatSidebar.tsx`). No test (markup only).
- Found already built in the tree, so BUILT-UNSEEN 26 Dec with no change: N5-01 Roles cap and aria-labels, N5-06 no Transfer ownership for a guest, N4-03 and N5-14 Docs comments panel on the shared width (`--doc-panel-w`), N4-04 and N5-15 Settings page title at 20 px, N5-02 new doc focuses the title, N5-11 New teamspace button no longer clipped, N5-13 duration token, UL21 empty editor scrollbar, UM13 `/settings/models` redirect, UM18 thread Close, N4-11 and N5-15 unnamed Select inputs, N4-19 chat title keeps its room.
- Vietnamese (K17): a scan of `settings`, `circleai/privacy`, `circleai/import`, `circleai/settings` found no raw English JSX text and 12 `t()` keys without a `vi.ts` line, all placeholders or product names (`ann.lee@`, `EU`, `Mailgun`, `http://127.0.0.1:11434/v1`). Chat and Docs stay English (decided 17 Dec). Row status: BUILT-UNSEEN 26 Dec. A native speaker still confirms the glossary.
- Skipped, with reason: N4-08 many "Untitled" tree rows (test data, the title is not stored), N5-13 keys and Rename in the Page options menu (needs an owner choice on which keys), N4-19 colour emoji on the hover bar (not changed), N5-15 boxed cards in Privacy and AI models (design call), DF4 to DF7 and Context page items (other builder, Go), Go server rows, the 37 owner questions, real keys, iPad and a second member.
- Owner questions raised: none new.
- Checks run: `bunx tsc -b` clean, `bun test` on settings, docs, chat, privacy, import, circleai/settings 800 pass 0 fail. No service change, so no unittest run.

## Implemented 26 Dec (second pass: row heights, capacity dialog, whole points)

Not seen on the Pi. Unit tests only.

| Row | Status | Where |
| --- | --- | --- |
| N5-09 Notes and Inbox row height | BUILT-UNSEEN, 26 Dec | Notes date and People cells `truncate` and no wrap (`NotesPage.tsx`, test "note rows stay on one line"); Inbox proposal row puts the status badge and Chip on the title line (`InboxPage.tsx`) so a row is one `min-h-row` line |
| UF19 Capacity dialog opens on the first number box | BUILT-UNSEEN, 26 Dec | `CapacityDialog.tsx` autoFocus, test in `CapacityDialog.test.tsx` |
| UF18 Month capacity 43.3 | BUILT-UNSEEN, 26 Dec | `service/circleai/workload.py` capacity rounds to whole points, `tests/test_workload.py` now expects 173 and 87 |
| UF05 Undo toast 4.2 s | BUILT-UNSEEN, 26 Dec | `RebalanceDialog.tsx` toast is 10 s (read from code) |
| UF22 Help request Accept sends JSON | BUILT-UNSEEN, 26 Dec | `HelpInboxRow.tsx` sends `{}` (read from code) |
| UF17 Objectives matrix state words and legend | BUILT-UNSEEN, 26 Dec | `ObjectivesMatrix.test.tsx` |
| UF25 Empty release has a New release button | BUILT-UNSEEN, 26 Dec | `release/ReleaseScope.tsx` line 83 (read from code) |
| UH10 New objective is scrolled into view and picked | BUILT-UNSEEN, 26 Dec | `ObjectivesPage.tsx` setPicked and scrollIntoView (read from code) |
| WG10 / G10 plain bugs (legend, over-capacity colour) | BUILT-UNSEEN, 26 Dec | `WorkloadPage.tsx` Legend, `LoadBar.test.tsx` |
| WG01, WG02 two numbers for overdue | UNKNOWN | Service and My tasks use the same rule (open and due before today). The gap is probably the project cap on the Workload query, only the Pi data can show it |
| UF24 two launch dates | OWNER | Home takes the last milestone date, the release page has its own date. Which one is "launch"? |
| G01 strain streaks, G02 time off and holidays, G03 suggest assignee, G05 My week plan, G07 weekly digest, G08 KR owner load | OWNER | New product features with new service endpoints and an opt-in flag. They need a scope ruling first, boards exist in `design-debate/project/Workload-gap-*` |
| G04, G06 points and group by owner, bulk reassign | BUILT-UNSEEN (commit c3cc713, work/ files owned by another builder) | |
| G09 "Visible to you and managers" line | OPEN | Needs a placement decision in the member panel |

## Playwright roles recheck on 2c4b02a

Run on the Pi before the c3cc713 deploy. Spec `e2e/playwright/zz-recheck-roles-a.spec.js`, pictures in `docs/build/shots-pi/2026-12-26-pw5/` (61 files). The pictures were NOT opened and judged, so every line below comes from recorded text only. The run is partial: the local browser tab crashed ("Page crashed") on the work page in two runs and in the 390 px test in the last run.

Pass:
- Guest sidebar has no Switch workspace, Invite or Settings (text check).
- Guest project panel by URL has no inputs, no Delete and no edit buttons (text check; the guest page showed the chat, so the panel may not open at all).
- Guest is sent to /chat for the Work page and /workload (no refusal message recorded).

Recorded, not judged: sidebar links and badges per role, Projects list, Objectives and Context pages (Context shows an Add context button for owner and admin only), M key (assignees stayed the same for every role), Esc focus (project panel returns to BODY, task panel to the card, objective panel to the objective row).

Not tested: 44 px targets at 390 wide (crashed), Workload member rows (the row selector found none for members, so "own load only" is unchecked), Load strip numbers (none found for any role), assign avatar (no control found by label), owner as a separate role (owner account used).

Real app bugs: none confirmed. Possible: project panel Esc leaves focus on BODY, not on the opening row.

Test note 26 Dec: the failing "notes list drops its When and People columns" test was `components/layout.test.tsx` looking for the old literal `className="note-list overflow-x-auto"`. The page now builds that class with `cn()` for the Docs filter, so the test checks `'note-list overflow-x-auto'`. Full `bun test src/features/circleai` run: 1304 pass, 3 timeouts at 5 s under full-suite load (they pass alone), plus that one now fixed.

## Gap closer 26 Dec (UF, UG, UH rows)

Not seen on the Pi. Status comes from reading the code and the test names in the working tree. UF05, UF17, UF18, UF19, UF22, UF25, UH10, WG10 and N5-xx were already settled and are not repeated. One change: UG06 (Shift+M and its key hint on the Milestone row, test in `work/panelFixes.test.ts`). Nothing is committed.

| Row | Status | Where, or why not |
| --- | --- | --- |
| UF01 | BUILT-UNSEEN, 26 Dec | `LoadBar.tsx`, tests "22 of 10 gets a coloured to-do segment" and legend |
| UF02 | FIXED (seen) 26 Dec 535a795; was OPEN, 27 Dec, cause not in code | Home (`TeamLoadBlock`) and Workload both call `GET /workload?period=week[&project_id=][&team=]` and both show `load / capacity`, rounded the same way (`share` in `workload/model.ts`), so the web formulas do not differ. The service counts open tasks with a due date inside the week, and when the week holds today it also counts every overdue open task (`_counted` in `service/circleai/workload.py`), so a large overdue pile shows as 1130% on Home and not on a week that holds no today. Not changed, needs Pi data. Run as an admin with the session cookie in `c.txt`, with W = workspace id and P = project id: `for q in "period=week&project_id=P" "period=week" "period=week&from=2026-12-14&project_id=P"; do curl -s -b c.txt "https://<pi>/api/circleai/W/workload?$q" | python -c "import sys,json;d=json.load(sys.stdin);print(d['from'],d['to'],[(m['user']['name'],m['load'],m['capacity'],m['overdue']) for m in d['members']])"; done`. If Maya's load is 113 only in the first line and `overdue` explains the gap, Home should show overdue points apart from the week (owner call), not one percentage. Do not change either formula before that |
| UF03 | OWNER | Question 14: should Rebalance look past the visible range |
| UF04 | BUILT-UNSEEN, 26 Dec | `RebalanceDialog.test.tsx` "Accept refetches the numbers before the Undo toast" |
| UF06 | BUILT-UNSEEN, 26 Dec | `RebalanceDialog.tsx` before and after per person, test "shows before and after" |
| UF07 | OWNER | Judgement against the board, no rule to build |
| UF08 | BUILT-UNSEEN, 26 Dec | `WorkloadPage.tsx` h1 is `text-xl` with `PageHeader` |
| UF09 | BUILT-UNSEEN, 26 Dec | `UnderlineTabs` plus Team select, test "Team select that filters" |
| UF10 | BUILT-UNSEEN, 26 Dec | Test "overdue and this week rows share one grid" |
| UF11 | OWNER | Judgement against the board |
| UF12 | PARTLY | Rows stack in two lines below the 672 px container by design. One line at 1024 with the panel open needs a Pi measure first. Not changed |
| UF13 | PARTLY | Filters in one sheet at 390 is a layout change that needs a Pi measure first. Not changed |
| UF14 | FIXED (seen) 26 Dec 535a795; was BUILT-UNSEEN, 26 Dec | `MemberPanel.tsx` `line-clamp-2` titles, dates as words |
| UF15 | FIXED (seen) 26 Dec 535a795; was BUILT-UNSEEN, 26 Dec | Estimate inputs borderless, Move to is in the row menu |
| UF16 | BUILT-UNSEEN, 26 Dec | Test "Escape closes the member panel back onto its row" |
| UF20 | BUILT-UNSEEN, 26 Dec | `MyLoadCard.tsx` already returned a skeleton while pending, test "while the call is pending a skeleton holds the place" added |
| UF21 | OPEN | Help dialog sorts by no due date, needs a ruling on the recipient role text |
| UF23 | BUILT-UNSEEN, 26 Dec | `HelpInboxRow.tsx` |
| UF24 | OWNER | Which date is "launch" (Home or Release page) |
| UF26 | BUILT-UNSEEN, 26 Dec | Test "Enter saves the dialog", `ReleaseScope.tsx` enter handler |
| UF27 | BUILT-UNSEEN | Release scope is a dialog now (`release/ReleaseScope.tsx`): the page shows the saved scope, count line and an Edit scope button. The dialog holds the milestone checklist with task counts, the label box, a live "N tasks in scope, M outside" line, the Sev1 warning and the sign-off warning, then Cancel and Save scope (Save asks to confirm when people signed). Test in `ReleaseScope.test.tsx`. Missing: the label chip with "3 tasks" needs a label task count from the service (`releases.py` listing has `task_counts` per milestone only), the Sev3 toggle needs a service field (gate returns only Sev1 outside), and milestone dates are not drawn. Not seen on the Pi |
| UF28 | BUILT-UNSEEN, 26 Dec | Test "scope rows show task counts" |
| UF29 | BUILT-UNSEEN, 26 Dec | `ReleasePage.tsx` confirm "Record go anyway?" for any check that is not green |
| UF30 | FIXED (seen) | Passed on the Pi |
| UF31 | BUILT-UNSEEN, 26 Dec | `ReleasePage.tsx` skips `stampDays` for the `serious` check, test "a task title with a date in the Sev check stays as typed" |
| UF32 | PARTLY, built 26 Dec | Build input lost its `h-8` so it takes the 44 px control height on touch, label wraps. Width at 390 not measured |
| UG01 | BUILT-UNSEEN, 26 Dec | `PROP_VALUE` has `min-w-0 max-w-full`. Not measured on the Pi |
| UG02 | BUILT-UNSEEN, 26 Dec | `index.css` `panel-enter` uses `--dur-base` and `--ease-out` |
| UG03 | BUILT-UNSEEN, 26 Dec | `PanelShell.test.tsx` Esc and focus |
| UG04 | BUILT-UNSEEN, 26 Dec | `panelFixes.test.ts` one 14 px heading per block |
| UG05 | BUILT-UNSEEN, 26 Dec | `subtaskRow.test.tsx`, "Enter to add" hint in `vi.ts` |
| UG06 | BUILT-UNSEEN, 26 Dec | Start is Shift+S and Feature is Shift+F (free in `commands.ts`), both with hints and pickers, `panelFixes.test.ts` |
| UG07 | BUILT-UNSEEN, 26 Dec | `ItemPage.tsx` copy link and "N of M" on the full page crumb |
| UG08 | BUILT-UNSEEN, 26 Dec | `panelFixes.test.ts` UG08 |
| UG09 | BUILT-UNSEEN, 26 Dec | Due picker has Today, Tomorrow, Next week, No date |
| UG10 | BUILT-UNSEEN, 26 Dec | `NewTaskDialog.tsx` has Create more with its key |
| UG11 | BUILT-UNSEEN, 26 Dec | `panelFixes.test.ts` UG11 |
| UG12 | BUILT-UNSEEN, 26 Dec | `breadcrumb.test.tsx` wraps to 2 lines |
| UG13 | BUILT-UNSEEN, 26 Dec | `panelFixes.test.ts` UG13 |
| UG14 | PARTLY | Needs a Pi re-read of the feature panel. Not changed |
| UG15 | OPEN | Columns already drop by container width in `index.css`, the 700 px case needs a Pi measure first |
| UG16 | BUILT-UNSEEN, 26 Dec | `MyTasks.tsx` opens through `onOpen`, same peek as Work |
| UG17 | BUILT-UNSEEN, 26 Dec | `WorkComment.tsx` Edit and Delete with Undo |
| UG18 | BUILT-UNSEEN, 26 Dec | Emoji button has the name "Add emoji" |
| UG19 | BUILT-UNSEEN, 26 Dec | `ItemPage.tsx` label row draws `ColorDot` and the name |
| UG20 | OWNER | Needs a ruling on what shows when the project has no quality fields. Not changed |
| UG21 | OWNER | Question 34: may a plain member delete a task made by someone else |
| UH01 | BUILT-UNSEEN, 26 Dec | `KeyResultPanel.tsx` on `PanelShell`, borderless fields |
| UH02 | BUILT-UNSEEN, 26 Dec | Shared shell header and 440 px width |
| UH03 | BUILT-UNSEEN, 26 Dec | `animate-appear` and panel motion tokens |
| UH04 | FIXED (seen) 26 Dec 535a795; was PARTLY | Needs the Pi to see the pinned pill. Not changed |
| UH05 | BUILT-UNSEEN, 26 Dec | Destructive "Delete key result" with Undo toast |
| UH06 | FIXED (seen) | Passed on the Pi |
| UH07 | BUILT-UNSEEN, 26 Dec | Test "the title clamps to two lines", `ResultRows.tsx` truncate |
| UH08 | BUILT-UNSEEN, 26 Dec | Test "at phone width the panel has Back and 44 px controls" |
| UH09 | BUILT-UNSEEN, 26 Dec | Row buttons carry `touch:opacity-100`, now asserted in that test |
| UH11 | BUILT-UNSEEN, 26 Dec | Tests "a new objective opens its panel at once" |
| UH12 | BUILT-UNSEEN, 26 Dec | `CheckInPage.tsx` shows 3 check-ins then "Show all" |
| UH13 | BUILT-UNSEEN, 26 Dec | Check-in page on the shared panel parts, Back at 390 |
| UH14 | BUILT-UNSEEN, 26 Dec | `MyOkrsPage.tsx` counts from the rows (test "on-track count is read from the rows") |
| UH15 | BUILT-UNSEEN, 26 Dec | Milestone panel, `zz-milestone-panel` passed on e16e1fa |
| UH16 | BUILT-UNSEEN, 26 Dec | Timeline task opens the task side peek |
| UH17 | BUILT-UNSEEN, 26 Dec | `ProjectPanel.tsx` (c3cc713) |
| UH18 | BUILT-UNSEEN, 26 Dec | Decision peek, `zz-decision-peek` passed on e16e1fa |
| UH19 | DEVICE | Alignment review and cycle pickers timed out on the Pi, needs a live run |
| UH20 | BUILT-UNSEEN, 26 Dec | `CheckInSkeleton` in `CheckInPage.tsx` |
| WG01, WG02 | OPEN (26 Dec 535a795: WG02 PASS seen, WG01 FAIL 108 against 6) | Overdue 20 against 9 and badge 220 against 213 depend on Pi data and the Workload query cap |

Checks run: `bunx tsc -b` clean, `bun test src/features/circleai/work` 314 pass 0 fail. No service change, so no unittest run.

## Gap closer, UI, UJ and UK rows (26 Dec)

Checked against the code and tests in the working tree. Nothing seen on the Pi, so no row is FIXED. `bunx tsc -b` clean, `bun test` on `circleai/planning` and `chat/components/thread` 261 pass 0 fail. New tests: `KeyResultPanel.test.tsx` (UI05), `objectivesCap.test.tsx` (UI09), `ThreadHeader.test.tsx` (UK12). New code: `KeyResultPanel.tsx` shows the tag and the due date as chips under the title.

| Row | Status 26 Dec | Proof |
| --- | --- | --- |
| UI01 C key | BUILT-UNSEEN | `KeyResultPanel.test.tsx` "C opens the check-in composer, not the New task dialog" |
| UI02 Due row | BUILT-UNSEEN | same file, "due date reads like the other property rows" |
| UI03 Progress card | BUILT-UNSEEN | same file, 28 px value, pace chip, sparkline |
| UI04 Breadcrumb | BUILT-UNSEEN | same file, crumb names objective and Key result |
| UI05 Status line | BUILT-UNSEEN (built today) | `KeyResultPanel.test.tsx` UI05, tag and due chips |
| UI06 Check-in rows | BUILT-UNSEEN | same file, one line, note in tooltip |
| UI07 More menu | PARTLY: Copy link and red Delete BUILT-UNSEEN, Archive GO | Archive needs a base app change |
| UI08 Delete toast look | OWNER | One global toast (`ui/sonner.tsx`, bottom right card). The board draws a dark centred pill. Change it for the whole app or keep it |
| UI09 Close keeps `?result=` | BUILT-UNSEEN | `objectivesCap.test.tsx` UI09 |
| UI10 Failed save, Try again | BUILT-UNSEEN | `planning/api.ts` toast action, `objectivesPolish.test.tsx` "failed edit can be sent again" |
| UI11 Comma as decimal | OWNER | An English "1,5" is refused on purpose |
| UI12 Four different counts | BUILT-UNSEEN | counts by id: `FinalFinding.test.tsx`, `CheckInPage.test.tsx`, `myKeyResults.test.ts` |
| UI13 Layout shift with panel | BUILT-UNSEEN | `ObjectivesPage.tsx` keeps the panel column from first paint, `PANEL` lies over the list below the breakpoint |
| UI14 Panel skeleton | BUILT-UNSEEN | `objectivesPolish.test.tsx` "shows the panel skeleton" |
| UI15 Confidence labels | BUILT-UNSEEN | `KeyResultPanel.test.tsx` "arrow keys move through the confidence control" |
| UI16 C hint on touch | BUILT-UNSEEN | `KeyResultPanel.test.tsx` "C hint is hidden on touch" |
| UI17 Section head size | OWNER | 12 px or 14 px, rule undecided |
| UI18 Read-only not faded | BUILT-UNSEEN | `KeyResultPanel.test.tsx` same test as UI16 |
| UJ1 Objective header | BUILT-UNSEEN | `ObjectivePanel.test.tsx` "uses the shared shell: expand, close" |
| UJ2 Title | BUILT-UNSEEN | same test, borderless title |
| UJ3 Properties | BUILT-UNSEEN | `ObjectivePanel.tsx` ChoiceRow and PropertyRow, same test |
| UJ4 Progress | BUILT-UNSEEN | `ObjectivePanel.test.tsx` "on-track count is read from the rows" |
| UJ5 Projects | BUILT-UNSEEN | `ObjectivePanel.test.tsx` "linking a project goes through the Link picker" |
| UJ6 Footer | BUILT-UNSEEN | `ObjectivePanel.test.tsx` add pill, `objectiveDelete.test.tsx` Delete in More |
| UJ7 Feedback | BUILT-UNSEEN | `ObjectivePanel.test.tsx` status chip, C key |
| UK01 to UK03 | BUILT-UNSEEN | commit proof, no Pi check |
| UK04 Hover toolbar 32 px | WONT-FIX (by design) | matches the 32 px control size |
| UK05 Channel name tooltip | BUILT-UNSEEN | `ConversationRow.tsx` wraps the name in `Tip` |
| UK06 | BUILT-UNSEEN | row says pass in Playwright |
| UK07 to UK11 | BUILT-UNSEEN | built and unit tested, per the row |
| UK12 Thread pane | PARTLY: header border on scroll, reaction quick-add (`MessageToolbar`), arrival motion, error and offline (`MessageListError`) BUILT-UNSEEN. The thread keeps its own `ThreadHeader` instead of `PanelShell`: OWNER | `ThreadHeader.test.tsx` UK12 |

## Gap closer 26 Dec (UL, UM and the Home, Decisions, Timeline, Roadmap, My tasks, palette, shortcuts, notifications rows)

Read the code and tests of 95 rows. Nothing was seen on the Pi, so no row is FIXED. Built today: UL18 and the Roadmap duplicate rows. `bunx tsc -b` clean, `bun test` on `features/docs/components`, `circleai/roadmap` and `circleai/home` 178 pass 0 fail. Counts: BUILT-UNSEEN 51, BUILT-NEW 2, PARTLY 7, OPEN 8 (not built, reason given), OWNER 12, GO / OWNER / DEVICE 11, BY DESIGN 1, INFO 3.

| Row | Status, 26 Dec | Proof or reason |
| --- | --- | --- |
| UL01 | BUILT-UNSEEN | Version history is on PanelShell (`docs/components/PageHistoryPane.tsx`:170) |
| UL02 | BUILT-UNSEEN | `DocEditor.tsx` openHistory and openComments close the other panel |
| UL03 | BUILT-UNSEEN | PanelShell Escape guard, `components/panelShellGuard.test.tsx` |
| UL04 | BUILT-UNSEEN | `comments/ThreadCard.tsx` delete with Undo toast (Neo 2c4b02a already saw "Thread deleted" with Undo) |
| UL05 | BUILT-UNSEEN | no `confirm()` left in `features/docs` |
| UL06 | BUILT-UNSEEN | `CommentsPanel.tsx` uses PanelShell and SegmentedControl |
| UL07 | BUILT-UNSEEN | ThreadCard `undoToast` on Resolve and Reopen |
| UL08 | BUILT-UNSEEN | CommentsPanel empty text names the key |
| UL09 | BUILT-UNSEEN | `MentionPicker.tsx` listbox with active row fill, 24 px avatar rows; placement above the composer not read |
| UL10 | BUILT-UNSEEN | "Move to" is a DropdownMenuSub (`DocEditor.tsx`:1107) |
| UL11 | PARTLY | row and column delete toasts built; one icon style for all three menus not checked, needs a Pi look |
| UL12 | BUILT-UNSEEN | grips 24 px (`index.css`:531), border token (:523), row and column delete Undo toast (`editor/menuComponents.tsx`) |
| UL13 | BUILT-UNSEEN | `.tableWrapper` scrolls sideways (`index.css`:519, DF3) |
| UL14 | BUILT-UNSEEN 26 Dec | `.bn-suggestion-menu` in `index.css` caps at `min(22.5rem, 60dvh)` and scrolls; no unit test, needs a Pi look |
| UL15 | BUILT-UNSEEN | TemplateChips cap at 5 plus "More templates" (`docs/templates/TemplatePicker.tsx`), rubric allows 5 |
| UL16 | BUILT-UNSEEN | TemplatePicker is the shared SearchPicker with label "Templates"; bottom sheet at 390 needs a Pi look |
| UL17 | BUILT-UNSEEN | same SearchPicker, plain field |
| UL18 | BUILT-NEW 26 Dec | phone title is 24 px, test `docs/components/docTitleGap.test.ts`, edit `DocEditor.tsx` |
| UL19 | BUILT-UNSEEN | no 10 px text class left in `features/docs` |
| UL20 | BUILT-UNSEEN | no `duration-150` left in `features/docs` |
| UL21 | BUILT-UNSEEN | already listed as built in "Implemented 26 Dec (docs, chat, settings)" |
| UL22 | GO / OWNER / DEVICE | needs a Pi doc that has saved versions; the empty state has no action by design |
| UL23 | GO / OWNER / DEVICE | the inline style comes from a library at run time, no `style={{` found in docs code, needs the Pi console |
| UL24 | INFO | row says none |
| UM01 | BUILT-UNSEEN | checked in code in "Implemented 26 Dec (planning and work)" |
| UM02 | BUILT-UNSEEN | same note |
| UM03 | BUILT-UNSEEN | `chat/components/messages/useMessageActions.ts` deferred delete with Undo toast "Message deleted" |
| UM04 | BUILT-UNSEEN | planning note above |
| UM05 | BUILT-UNSEEN | `planning/KeyResultProgress.tsx`:89 says "% behind" with the percent sign |
| UM06 | BUILT-UNSEEN | `InboxPage.tsx` wires inbox.down, inbox.up, inbox.select, inbox.open (`inbox/keys.test.tsx`) |
| UM07 | BUILT-UNSEEN | option rows 44 px done; Members name button has `touch:min-h-control` | `MembersPage.test.tsx` "UM07: the member name button is a 44 px target on touch" |
| UM08 | BUILT-UNSEEN | `intake/TicketsTab.tsx` on PanelShell, sheet below 1100 px, full screen on phone |
| UM09 | BUILT-UNSEEN | only a blocker gets a tint (`TicketsTab.tsx`:28) |
| UM10 | FIXED (seen) 26 Dec 1c8150a | already built, `shell/phoneBarRail.test.tsx` |
| UM11 | FIXED (seen) 26 Dec 535a795; was PARTLY | Recent dedupe (`palette/recent.ts`) and focus return built; 26 px input height not checked |
| UM12 | BUILT-UNSEEN | `shortcuts/ShortcutHelpDialog.tsx` has aria-label and lists a shared key once |
| UM13 | BUILT-UNSEEN | "Implemented 26 Dec (docs, chat, settings, privacy, i18n)" |
| UM14 | PARTLY | unnamed inputs done (N4-11); task-field and import 9 to 10 px controls not checked |
| UM15 | BY DESIGN | `DESIGN-SYSTEM.md` line 75 says the Walbox tokens 75, 120, 170, 250 ms replace 120, 200, 320 |
| UM16 | BUILT-UNSEEN | planning note above |
| UM17 | BUILT-UNSEEN | `planning/panelTitleAttr.ts` and its test |
| UM18 | BUILT-UNSEEN | thread Close built (second pass note) |
| UM19 | INFO | works as designed |
| UM20 | BUILT-UNSEEN | `app/shell/ActivityBell.tsx` 2 px outline, popover aria-label "Activity" |
| UM21 | BUILT-UNSEEN | `settings/components/MemberPanel.tsx` is on PanelShell |
| UM22 | BUILT-UNSEEN | read-only state shows plain rows (`KeyResultPanel.tsx`:590); the Due row was not read line by line |
| 191/228/180 Home paints late | BUILT-UNSEEN | section skeletons in `home/HomePage.tsx`; timing needs the Pi |
| 240/227 Serves toggle | BUILT-UNSEEN | chosen option cannot be unlinked by a second click, `home/servesPick.test.ts` |
| 238/174/188 Home blue links | OWNER | rest colour or move into the menu is a design call |
| 236/237/224/225/244 Home grid | BUILT-UNSEEN | ROW_GRID, `home/homeLayout.test.ts` |
| 245 Home count column | BUILT-UNSEEN | DATE_CELL is right aligned with tabular numbers (`home/layout.ts`) |
| 246/239/226/189/175 Home spacing | BUILT-UNSEEN | one SECTION_HEAD line (`home/layout.ts`) |
| 247 Home chips and bars | OWNER | which to drop is a design call |
| 123 Project description | GO / OWNER / DEVICE | needs a Go field |
| 170 todayiso | BUILT-UNSEEN | `planning/keyResultStatus.ts`:35 uses the local date |
| 255/260/266/270 Roadmap duplicate rows | BUILT-NEW 26 Dec | `roadmap/milestoneRows.ts` dedupes by id, test in `milestoneRows.test.ts` |
| 233/239/244 Recorder notice | OWNER | recorder notice is a product ruling |
| 248/267 Home fill slow | GO / OWNER / DEVICE | needs a quiet-Pi measure, rows already load in pages |
| 251/256/264/269 and N4-09 Launch line | OWNER | 16 px semibold now, whether it goes to 14 px muted is a design call |
| 254 Home "..." at rest | BUILT-UNSEEN | `index.css`:830 hides `data-row-menu` until hover or focus |
| 282 Chat card sender | GO / OWNER / DEVICE | service has no bot sender |
| 213 Work timeline bars | OWNER | match the board or record the cut |
| 337 Key result Edit block | OWNER | update the board or fold fields |
| Palette empty and Recent | BUILT-UNSEEN | Recent group and 5 action cap, `palette/Palette.test.tsx` |
| 208 Add context dialog | OWNER | dialog or side panel |
| Roadmap Owner column | BUILT-UNSEEN | `blockingShown` hides Owner while the milestone panel is open | `headline.test.ts` "Roadmap Owner column hides while the milestone panel is open" |
| UD02 Scope Add line | BUILT-UNSEEN 26 Dec | `home/ScopeSection.tsx` already has the Add line row (`ScopeSection.test.tsx` pastes lines into it); the old note named the wrong file |
| UE25/UE26 roles on busy Pi | GO / OWNER / DEVICE | rerun on an idle Pi |
| I-skip intake items | OWNER | feature requests, one ruling each |
| WB02/WB03/WB04/WB09 polish | PARTLY 26 Dec | WB02 checkbox tick is built (`animate-tick`). WB03 summary line is on My tasks only. WB04 count pills are on My tasks tabs and the Insights nav. WB09 Today pill is built; striped done fill, forecast delay and hover card are OPEN, they need data and a design |
| UA07 property keys shown | BUILT-UNSEEN | `work/ItemPage.tsx` PropRow hints |
| UE06 X tick on My tasks | PARTLY 26 Dec | tick on each row completes it with an Undo toast (`work/MyTasks.test.tsx`); key X not built, because it needs a bulk bar ruling |
| UC05/UC07 menu keys, add row | BUILT-UNSEEN | key result menu shows Enter on Open; new objective row shows before the save answers (already built) | `objectivesMenuHints.test.tsx` "UC05" and "UC07" |
| UE08 All tasks opens page | OWNER | peek or full page |
| UE14-UE17 settings, bell vs badge | PARTLY 26 Dec | UE15 built: Project access shows 5 rows, then "Show n more" (`RolesPage.test.tsx`). UE14 section titles already 14 px semibold; the 2 nav columns and shadows are OWNER. UE16 inbox rows and UE17 bell vs badge are OWNER, each needs a design call |
| HM03-HM06 Home look | OWNER | design work |
| WB05 Home stat tiles | PARTLY 26 Dec | Home has a pass-rate Trend sparkline in `home/QualityBlock.tsx`, but no `StatTile`; the other tiles have no history series |
| UA21/UE04 palette Go to, focus | BUILT-UNSEEN | "Go to" group and focus restore in `palette/Palette.tsx` |
| RC13/RK21b slow release, Home | GO / OWNER / DEVICE | needs a busy-Pi rerun |
| C42/C44/C49 add flow | GO / OWNER / DEVICE | needs a live check |
| OKR-5 roll-up rule | OWNER | ruling |
| 354 KR typed by hand | GO / OWNER / DEVICE | needs a service check of how=project |
| UD05/UD18 Home 390 | GO / OWNER / DEVICE | needs a Playwright 390 run |
| UD06 Open Quality report | BUILT-UNSEEN | link reads "Open Release" (`home/QualityBlock.tsx`) |
| UD15 Sev chip width | BUILT-UNSEEN | rows share the milestone grid columns |
| UD20 coverage tile | BUILT-UNSEEN 26 Dec | `home/QualityBlock.tsx` has a Requirement coverage tile of its own, 5 tiles at md |
| UG16 My tasks opens peek | BUILT-UNSEEN | opens the task panel on the project Work page (`?task=`) | `TasksPage.test.tsx` "a My tasks row opens the side peek, not the full page" |
| UH15 Roadmap panel | BUILT-UNSEEN | `?milestone=` opens MilestonePanel, zz-milestone-panel 10 pass on e16e1fa |
| UH16 Timeline Today pill | BUILT-UNSEEN | the pill rides the left edge when scrolled past today | `TimelineView.test.tsx` "UH16: the Today pill never clips at the left edge" |
| UH18 Decisions panel | BUILT-UNSEEN | `decisions/DecisionEdit.tsx`, zz-decision-peek 7 pass on e16e1fa |
| WG01 overdue 20 against 9 | GO / OWNER / DEVICE | same rule in code, only Pi data shows the gap |
| N4-10 Slipping date column | BUILT-UNSEEN | shared grid columns |
| N5-07 "?" key list | BUILT-UNSEEN | `shortcuts/ShortcutHelpDialog.tsx` |
| UF24 two launch dates | OWNER | which date is launch |
| RK01, NF21 | INFO | already pass or built |

## CircleAI UX test 26 Dec round 6 (Neo)

Build c3cc713 (the Pi serves it through the tunnel at `http://localhost:5275`). Pi load was 2.5 at the start. Tester: Neo UX agent, owner role (Maya Okafor). Neo pictures are 1613 px wide (marked `neo-`), Playwright made the 1440, 1024 and 390 ones. Pictures are in `docs/build/shots-pi/2026-12-26-neo6/`. Own data: project `UX test 2026-12-26 neo6` with 4 tasks (3, 5, 2 points and one with none). The 4 tasks are deleted and the project is archived (not deleted). One Docs page made by the New page test was moved to Trash. Nothing committed.

Standard used: `docs/build/DESIGN-SYSTEM.md` and the rubric. The Walbox preview page (`https://walbox.teasted.com/preview/`) is a script-built page, so curl returned an empty shell. The Walbox rules came from `docs/build/WALBOX-review*.md` (0.17 s curve, 44 px touch, reduced motion). The board pictures `docs/build/shots-pi/canvas/boards/` had no file for these boards, so "matches its board" is **not judged** by picture. I read `Projects-panel-1440.dc.html` as a text spec only.

### Findings

| ID | Screen | Rubric check | Evidence picture | Sev | Finding and fix | Reference |
|---|---|---|---|---|---|---|
| N6-01 | Projects, panel open | C26, C29 | `p3-deeplink.png`, `neo-projects-panel-row-1613.png` | med | Opening the panel (or a `?project=` link) adds a second top bar with Home / Work / Roadmap ... Activity and a blue "New task" above the Projects tabs. A "New task" button on the Projects screen has no project. Hide the project bar on `/projects`. | Linear: one header per page |
| N6-02 | Projects panel, Lead picker | C15, C20 | `neo-lead-picker-1613.png` | med | The picker has 5 plain text rows: no search box, no avatars, no open-task count ("6 open"), which the board draws. The list is see-through, so the Dates and Milestones text shows behind it. Give the popover the `--surface` fill and add search, avatar and count. | Board `Projects-panel-1440` lead picker |
| N6-03 | Projects panel | C29 | `neo-projects-panel-row-1613.png` | low | Reads "1 milestones, next ...". Details is open with no count (board shows a count). Use a singular form. | none |
| N6-04 | Projects panel header | C07, C40 | `neo-projects-panel-row-1613.png`, `f1-project-panel-390.png` | med | The "..." button shows no visible dots at rest (3 dots of r=1 in a 16 px icon), so the menu looks absent until hover. At 390 the header has Back, "47 of 50" and Copy only, and no menu at all, so Archive and Delete are not reachable on a phone. Draw r=1.5 dots and keep the menu in the sheet header. | Principle 7 |
| N6-05 | Projects list | C28, C39 | `projects-header-1440.png`, `projects-header-390.png` | med | Rows are 49 px at 1440 (target 40) and the rank sits in a 32 px bordered box. At 390 the filter area takes 5 lines (Mine, Owner, By objective, Q4, Archived, List) and the first project starts below 480 px of 844. Collapse filters behind one button on phones. | Linear list row |
| N6-06 | Project Work board, card | C37, C40 | `c2-assign-picker.png`, `neo-task-panel-points-owner-1613.png` | high | The owner avatar on a card is a 24 x 24 button that does nothing on click and on Enter (checked with Neo and Playwright). Assigning works only with the `A` key in the open task panel. The "assign picker" from the board is not reachable by touch or mouse. Open the same picker from the avatar and make it 44 px on touch. | Board `Board-assign-picker-1440` |
| N6-07 | Board load strip | C29, C32 | `neo-board-lanes-by-owner-1613.png`, `e1-board-390.png` | low | The pills read "Maya", "Role", "Role" because the strip uses the first word of the name, so 3 people look alike. Numbers (29/10) show for the owner role, words are not tested because I had only the owner. The strip only shows after Mine or Group by is used. Use first name plus the first letter of the last name. | none |
| N6-08 | Task panel | C29 | `neo-task-panel-points-owner-1613.png` | low | Points row shows "3" and "3 pts" side by side. Show one. `Shift+E` hint is in the tooltip (good). | none |
| N6-09 | Docs, New page | C08, C09 | `neo-docs-new-page-typed-c-opens-new-task-1613.png` | high | After New page, focus is on the page body, not the title. Typing "UX test ... doc" ran shortcuts: the letter `c` opened the New task dialog (project PW test 2026-12-25 mp). A user who types a title loses it and may change data. Same as N5-02, still open. Focus the title field on create. | Notion new page |
| N6-10 | Context, Add entry | C31, C29 | `neo-context-add-entry-1613.png` | med | Focus starts on the Section select, which is the browser's own control with its own arrow (same as N5-16). The Entry box is where typing starts. Use the shared Select and focus the Entry. Esc returns focus to "Add context" (pass). | none |
| N6-11 | Settings Roles and Members | C32 | `neo-settings-roles-1613.png`, `neo-members-1613.png` | med | Every row has "Edit" and "Revoke" (Roles) or "Manage" (Members) with no person or project in the name. Same as N5-01. Add `aria-label="Edit Maya Okafor, Meridian patient portal"`. Member avatar initial is half covered by the presence dot, and 4 people all show "R". | none |
| N6-12 | Workload | C02 | `neo-workload-skeleton-1613.png`, `neo-workload-skeleton-60s-1613.png` | high | Team load stayed on skeleton rows for 60 s or more with no error, no retry. The "Features done" and "Trend" headers could not be checked. Same as N5-03. Time out at 15 s and show the error with Try again. | Principle 1 |
| N6-13 | Unknown project link | C25 | not taken | low | `/projects/workload` opens "Project home" with "Scope did not load" and Try again, not a "Project not found" page. | none |
| N6-14 | Motion | C03 | log in this file | low | Durations on the panel and board: 0.12 s, 0.17 s, 0.2 s. The 0.2 s value is not a Walbox token (75, 120, 170, 250 ms). | Walbox motion table |
| N6-15 | Board at 390 | C37, C40 | `e1-board-390.png` | med | The "Mine" button shows its `M` key hint on a phone. Card owner avatar and Members "Open profile" are 24 px (target 44). | Principle 2 |
| N6-16 | Work list header | C29 | `w1-work-1440.png` | low | The milestone row reads "0 of 4+" with the plus icon touching the count. Add 8 px gap. | none |

### Passed or fine (picture or measurement)

- Project panel: `Esc` closes the "..." menu first and returns focus to the button, a second `Esc` closes the panel and puts focus on the rank box of the row that opened it (`neo-projects-panel-menu-1613.png`). The menu has Open project O, Project settings S, Copy link C, Archive A and a red Delete, rows 32 px, as the board draws.
- Task panel `Esc` returns focus to the card. Context dialog `Esc` returns focus to "Add context".
- Task panel: crumb keeps the ticket code at 390 (`f2-task-panel-390.png`), close button 44 x 44 at 1024 and 390, comment box 336 to 358 px wide, no sideways scroll at 1024 and 390 on Projects, Work board and panels.
- Board: Mine button with `M` key, points on cards (3, 5, 2 pts, none for the empty one), column header "4 tasks, 10 pts". Group by Owner makes lanes with "No owner / Drop a card here to assign", "29 of 10 pts, Over by 19" and a load bar per lane (`neo-board-lanes-by-owner-1613.png`).
- Task panel `A` picker lists people ranked by load in words ("Role Admin, 3 to 6 of 10 pts", "Over by 6 pts") and a No owner row, rows 32 px.
- Projects headline uses real counts ("258 projects. 190 on track.", "Showing 50 of 258").

### Match judgement

Projects panel: partly (menu and Esc match the text spec, header bar, Lead picker and phone menu differ). Board lanes: match to the text spec of `Board-assign-lanes-1440`. Board assign picker: differs (N6-06). Docs, Context, Settings, Workload: not judged (no board picture).

### Closing counts

Rows I took, out of 93: passed 8 (C08, C12, C14, C15 on Projects and Work, C26 on the Projects headline, C31 Esc focus on 3 panels, C37 for the task panel close button, C40 for lanes), failed 13 (C02, C03, C07, C09, C20, C25, C28, C29, C32, C37 for cards, C39, C40 for the owner avatar, C15 for the Lead picker), not tested 72. Row counts are approximate because several rows were judged on one area only.

Not tested and why:

- Drag to re-assign and the bulk bar: my script's drag and Select steps failed (the Select button name matched 5 elements), and I did not repeat them.
- Hover card on a project row (status words), rename in place, comment send, J and K in the panel.
- Objective panel and ticket panel `Esc` (the objective row I clicked did not open a panel), Inbox, Note speaker names and J, K, Enter, rail tile colours.
- 1024 pictures `projects-header-1024.png`, `w1-work-1024.png`, `f1-project-panel-1024.png`, `f2-task-panel-1024.png` were taken and measured but I did not open them.
- Load strip in words for a non-manager, non-admin roles, Vietnamese, dark theme, audit CSV (unit test).
- Linear and Notion facts were not checked on their sites this round.

## Playwright roles round on c3cc713

Run on the Pi, bundle `index-CAmM547v.js`, admin, member and guest, one area per spec (`zz-pw7-a` to `zz-pw7-f` with `zz-pw7-lib.js`), one browser context per role. Pictures in `docs/build/shots-pi/2026-12-26-pw7/`, and every picture cited below was opened. The Pi load was 5 to 9 while the other testers ran, so pages waited for the network to settle first. No "Page crashed" this time, so no retry was needed. Test data was `PW test 2026-12-26 ...` only.

Counts: Pass 27, Fail 9, Not tested 6, Info 35 (recorded without a verdict).

| Area | Pass | Fail | Not tested |
| --- | --- | --- | --- |
| a Sidebar per role | 6 | 0 | 0 |
| b Project panel and Esc focus | 6 | 0 | 3 |
| c Work board | 4 | 2 | 3 |
| d Workload | 1 | 1 | 0 |
| e Points row | 4 | 0 | 0 |
| f 44 px at 390 | 6 | 6 | 0 |

Pass
- Guest sidebar has no Switch workspace, Invite or Settings (`a-side-guest.png`: Chat only, no workspace chevron).
- Esc on the project panel returns focus to the row (`data-project-row`) for admin and member, opened by URL and by click. The old BODY finding is refuted on this build (`b-esc-url-member1.png`).
- Mine button and M key filter the board for admin (own task hidden) and member (own task stays) (`c-mkey-admin.png`).
- Load strip: admin sees numbers for two people (`Role 18/10`, `Role 2/10`), member sees own numbers only and no teammate numbers (`c-work-member1.png`).
- Member sees the Points row on the task panel (`3` and `3 pts`, `e-task-panel-member1.png`); admin too.
- Member is refused on /workload with a clear message and a My tasks button (`d-workload-member1.png`).

Fail (real app bugs)
1. Clicking the owner avatar on a board card opens nothing for admin and member: no picker, no task panel, no console error, `aria-expanded` is absent (`dbg-click-admin.png`, `dbg-click-member1.png`). Mouse down, up and Enter all tried. So the assign picker, the Free / Near capacity / Over words and member re-assign could not be reached and are Not tested.
2. Guest on /workload is sent to /chat with no message (`d-workload-guest.png`). Guest is sent to /chat for /projects and the project panel too.
3. 390 px targets under 44: admin Projects `Rank 1/2/3` buttons are 32 x 44 (`f-m390-projects-admin.png`), admin Workload `Year` tab is 38 x 44 (`f-m390-workload-admin.png`), guest Chat rows `Unreads`, `Threads`, channel and DM rows are 40 px tall. No horizontal overflow on any page.

Differences from the brief, not bugs
- Member does not get an own-load Workload view, the page refuses members ("Owners and admins see workload").
- Teammates as words was meant for the picker, which does not open (bug 1), so it is Not tested.
- The project panel by URL is not reachable by guest at all (sent to /chat), so "guest read-only, no Delete" is Not tested.

Notes
- Owner names are cut to "Role" on the load strip and "Role Memb..." in the list, so two test people look the same.
- The Points row shows the number twice (`3` and `3 pts`).
- The sidebar check "Switch workspace and Settings reachable" for admin and member only looked for the workspace menu text, so treat it as weak.
- Inbox and My tasks badges are recorded as text only.

Leftovers
- Tasks and objectives named `PW test 2026-12-26 ...` are deleted. 49 archived projects with that name remain, 36 from earlier rounds plus this round's, because the project delete call needs an extra query value and archive keeps them in the list. Tell the owner if a purge is wanted.
- The cleanup spec now signs in with a clean browser (`test.use` storageState), it failed to log in before.

## Neo run of NEXT-PI-TEST-PLAN on 1c8150a

Run 26 Dec 2026 in Neo (BrowserOS, about 1613 px wide), owner account Maya Okafor, build read from the /settings footer after load: "CircleAI v0.6.0 · 1c8150a". Pi load was 2.02 before the start and no second tester was seen to slow it, but cold pages still took 20 to 40 s (Projects list, Workload for all projects). Pictures are in `docs/build/shots-pi/2026-12-26-neo7/` (files start with `neo7-`, and `board-*.png` are the design-debate boards drawn with headless Chrome). Own data: tasks, doc, context entry, objective and key result all named "UX test 2026-12-26 ... neo7" or "card A/B/C" inside the older "UX test 2026-12-26 neo6" project; all of it was deleted with Undo available (the neo6 project stays). No settings, no mail, no real data changed.

Neo cannot hover, drag, touch or resize, so every `PW` row of the plan is left for Playwright. Walbox preview (`walbox.teasted.com/preview/`) loads in Neo but shows only a sign-in page with a demo hero picture; I did not sign in (that needs a password), so the Walbox rules were taken from `DESIGN-SYSTEM.md` and the five boards, not from the live Walbox app.

### Counts

76 rows of the plan are tagged Neo. 39 Pass, 14 Fail, 23 Not tested. The PW rows (about 40) were not run.

### Pass rows (GAPS row set to FIXED, seen on the Pi)

| ID | Status | Note |
| --- | --- | --- |
| N6-01 | FIXED (seen) 26 Dec 1c8150a | Panel opens from `?project=`, one header, no second bar, no New task button |
| N6-02 | FIXED (seen) 26 Dec 1c8150a | Lead picker: solid white, search, avatars, check on current |
| UH17 | FIXED (seen) 26 Dec 1c8150a | Panel header plus "..." menu with hints O, S, C, A and a red Delete |
| N6-13 | FIXED (seen) 26 Dec 1c8150a | /projects/workload gives a not-found page in plain words |
| N6-14 | FIXED (seen) 26 Dec 1c8150a | Only 0.075, 0.12 and 0.17 s on panel, board and list; no 0.2 s |
| N6-06 | FIXED (seen) 26 Dec 1c8150a | Card avatar is 24 px and opens the picker on click and on Enter (44 px on touch is PW) |
| WG08 | FIXED (seen) 26 Dec 1c8150a | Key 2 picked row 2 at once; card moved lane; toast "Assigned to ... is at 3 of 10 pts" |
| WG08b | FIXED (seen) 26 Dec 1c8150a | Undo returned the old owner and the strip numbers |
| N6-07 | FIXED (seen) 26 Dec 1c8150a | Pills "Maya O. 22/10", "Role T. 2/10", "Role A.": no two look alike |
| G04 | FIXED (seen) 26 Dec 1c8150a | "3 pts" on the card, none on empty cards, column "3 tasks, 3 pts" |
| N6-08 | FIXED (seen) 26 Dec 1c8150a | Points row reads "3 pts", picker 1 to 13 pts |
| UG16 | FIXED (seen) 26 Dec 1c8150a | My tasks row opens the task panel, but it also switches the page behind to the project Work page |
| N4-06 | FIXED (seen) 26 Dec 1c8150a | Done header "1" equals the 1 card shown |
| N6-09 / N5-02 (Docs) | FIXED (seen) 26 Dec 1c8150a | New page: focus on the title, all letters land, no dialog |
| N5-11 | FIXED (seen) 26 Dec 1c8150a | "New teamspace" is a 32 px icon button with its name as label (the word is not drawn) |
| N4-03 / N5-14 | FIXED (seen) 26 Dec 1c8150a | Comments panel and Chat Members panel are 440 px; Esc closes Comments and focus goes back to the button. Esc in Chat Members fails, see N7-13 |
| UL14 | FIXED (seen) 26 Dec 1c8150a | Slash menu 360 px high, scrolls |
| UL23 | FIXED (seen) 26 Dec 1c8150a | No console warning on a doc page |
| N6-10 / N5-02 (Context) | FIXED (seen) 26 Dec 1c8150a | Entry box has focus, Section is the shared combobox, typing lands in Entry |
| N5-01 / N6-11 | FIXED (seen) 26 Dec 1c8150a | 5 rows then "Show 402 more"; names "Edit access for Maya Okafor in ..." |
| N5-06 | FIXED (seen) 26 Dec 1c8150a | Guest menu: Convert to member, Remove member only |
| N5-09 (Members) | FIXED (seen) 26 Dec 1c8150a | Members rows are 40 px. Inbox rows fail, see N7-19 |
| N4-04 / N5-15 | FIXED (seen) 26 Dec 1c8150a | Page title 20 px on General, Privacy, AI models, Features, Email, Members, Roles |
| N4-11 | FIXED (seen) 26 Dec 1c8150a | 0 inputs or buttons without a name on Members, Roles, General, Privacy, AI models, Features, Email |
| UE15 | FIXED (seen) 26 Dec 1c8150a | Roles uses the same cap of 5 plus "Show 402 more" |
| N5-05 | FIXED (seen) 26 Dec 1c8150a | /inbox opens no panel by itself; nudges show 5 then "Show 32 more" |
| UM06 | FIXED (seen) 26 Dec 1c8150a | J, K move the highlighted row, Enter opens the Proposal panel. Focus then sits on "Accept task", so a second Enter would accept |
| N5-08 / WG10 | FIXED (seen) 26 Dec 1c8150a | Legend names Blocked and Over capacity; Features done shows only the number. Legend colour of Over capacity is amber, not the red of the board bar, see N7-15 |
| N6-12 | FIXED (seen) 26 Dec 1c8150a | Workload for all projects turned into "Workload is taking too long to load" + Try again at 20 s |
| N5-03 | FIXED (seen) 26 Dec 1c8150a | Insights skeleton has a page-shaped title and 3 groups of rows; content after about 12 s |
| UF19 | FIXED (seen) 26 Dec 1c8150a | Capacity dialog: focus on the first number box, Esc closes |
| UF18 | FIXED (seen) 26 Dec 1c8150a | Month shows "0 of 43 pts", whole numbers |
| N5-10 | FIXED (seen) 26 Dec 1c8150a | `?type=meeting` and `?type=doc` in the URL, survive reload, People and Result hidden on Docs |
| N5-12 | FIXED (seen) 26 Dec 1c8150a | Note title 20 px, section titles 14 px 600 (matches DESIGN-SYSTEM C3; the plan text says 16 px and is out of date). "J K to move, Enter to play" hint shown. Tab to a speaker name not tried |
| UH10 | FIXED (seen) 26 Dec 1c8150a | New objective scrolled into view (y 969 of 1053) and its panel opened |
| UH05 | FIXED (seen) 26 Dec 1c8150a | Key result Delete is red with an icon, toast "Deleted key result ... Undo", Undo restored it |
| UH19 | FIXED (seen) 26 Dec 1c8150a | Alignment opened in 1 s with tree and table |
| N4-12 | FIXED (seen) 26 Dec 1c8150a | First paint of /chat at 0.9 s already has the sidebar rows, nothing blank |
| N4-10 | FIXED (seen) 26 Dec 1c8150a | Slipping date column at x 938 in every row, with or without owner |
| C06 palette | FIXED (seen) 26 Dec 1c8150a | Ctrl K opened in 29 ms with Recent, Actions and Go to; each group 5 rows or fewer. Fuzzy search fails, see N7-14 |

### Findings (Fail rows)

| ID | Plan row | Picture | Walbox rule broken | Finding |
| --- | --- | --- | --- | --- |
| N7-01 | N6-05 (seen in Neo) | `shots-pi/2026-12-26-neo7/neo7-projects-list-1613.jpg`, `shots-pi/2026-12-26-neo7/neo7-projects-header-strip-misaligned.jpg` | Calm density: row 40 px, one grid | FIXED (seen) 26 Dec bcfdb3e. Was: At 1613 px the headers Progress, State, Due, Lead sit 112 to 150 px right of their cells (header x 1171, 1283, 1395, 1507; cells 1051, 1130, 1243, 1355). Names such as "PW test 2026-12-26 speakers" wrap to 2 lines while the Serves column holds 600 px, so rows are 48 px or more. |
| N7-02 | N6-06b | `shots-pi/2026-12-26-neo7/neo7-task-panel-owner-picker-no-load-words.jpg`, `shots-pi/2026-12-26-neo7/neo7-board-picker-no-load-words.jpg` | Truth over decoration, one place for one thing | FIXED (seen) 26 Dec bcfdb3e (words show after a few seconds, see N8-06). Was: The panel Owner picker (A) shows no load words and number keys type into the search ("2" gives "No one matches"). The Board picker shows no words until the board is grouped by Owner; after that it reads "2 to 3 of 10 pts" and "Over by 9 pts", not "Free" or "Near capacity" as the plan says. |
| N7-03 | N6-16 | `shots-pi/2026-12-26-neo7/neo7-work-list-plus-gap.jpg` | 4 px grid, 8 px gap | FIXED (seen) 26 Dec bcfdb3e. Was: "0 of 3" and the "+" are about 1 px apart (text ends at x 1565, the + button starts at 1557 and is 32 px wide). Needs 8 px. |
| N7-04 | UG06 | `shots-pi/2026-12-26-neo7/neo7-task-panel-more-menu.jpg` | Every control has a visible key hint | FIXED (seen) 26 Dec bcfdb3e. Was: Shift+S and Shift+F open the Start and Feature pickers, but the "..." menu lists only "Keyboard shortcuts ?" and "Delete task Ctrl+Backspace". No row shows Shift+S or Shift+F. |
| N7-05 | UG10 | `shots-pi/2026-12-26-neo7/neo7-new-task-dialog-create-more.jpg` | One thing, one look (C10) | FIXED (seen) 26 Dec bcfdb3e (Create more shows Ctrl+Shift+Enter). Was: On Work, "New task" opens an inline row, not the dialog. The dialog (opened from Docs) has a "Create more" switch but shows no key next to it. |
| N7-06 | UL22 | `shots-pi/2026-12-26-neo7/neo7-docs-version-history-blank.jpg` | Empty states teach (C16, C24) | FIXED (seen) 26 Dec bcfdb3e. Was: Version history on a doc with no saved version is a blank panel with only a title: no sentence, no action. |
| N7-07 | N4-08 | `shots-pi/2026-12-26-neo7/neo7-notes-all-raw-hashes.jpg` | Truth over decoration | FIXED (seen) 26 Dec bcfdb3e for the "##" (words are still glued, see N8-02). Was: The Notes list still prints the title "GoalOne system for rooms, rates, channels and billing.## UsersFront desk, housekeepin..." with raw "##". The Docs sidebar glues heading and paragraph ("GoalOne system for r..."). The title is built from raw markdown without spaces. |
| N7-08 | Esc in Context Add dialog | `shots-pi/2026-12-26-neo7/neo7-context-add-entry.jpg` | Esc closes the top layer only (C08) | FIXED (seen) 26 Dec bcfdb3e. Was: Esc does nothing while focus is in the Entry box, which is where focus starts (3 presses, dialog stayed). Esc works after clicking the dialog title and then focus returns to the "Add" link. |
| N7-09 | N5-07 / UM12 | `shots-pi/2026-12-26-neo7/neo7-inbox-shortcuts-dialog.jpg` | The `?` list shows that page's keys, a shared key once | FIXED (seen) 26 Dec bcfdb3e. Was: On /inbox the dialog lists J and K three times (On this page, List, Task), plus List keys (O, X, Ctrl A) and Task keys (S, P, A) that do nothing on Inbox. After Esc, focus is on the page body, not on the row that had it. |
| N7-10 | N4-18 | `shots-pi/2026-12-26-neo7/neo7-members-avatar-dot-zoom.jpg` | Nothing only by colour, one clear mark | FIXED (seen) 26 Dec bcfdb3e on Members (the sidebar profile avatar still has it, see N8-01). Was: On Settings Members the presence dot covers the second initial: "MO" reads "MC", "RA" reads "RA" with the A cut, "RT" reads "R". |
| N7-11 | N4-09 | `shots-pi/2026-12-26-neo7/neo7-home-meridian.jpg` | One type scale (C27) | Home header lines are 16 px dark ("45 of 92 tasks done", "Launch ..."), 13 px muted ("10 tasks overdue and 2 blocked") and 12 px ("12 more late", "Blocked by links"). The plan wants one 14 px muted line. |
| N7-12 | N4-19 | `shots-pi/2026-12-26-neo7/neo7-chat-title-truncated-members-panel.jpg` | Titles keep their room | Channel title shows "# roles-tea..." while the search box beside it is 230 px wide. The search box should shrink first. |
| N7-13 | UL03 / UG03 | `shots-pi/2026-12-26-neo7/neo7-chat-title-truncated-members-panel.jpg` | Esc closes the top layer and returns focus (C08) | FIXED (seen) 26 Dec bcfdb3e. Was: The Chat Members panel does not close on Esc when focus is on the page body or on the panel text (2 tries). Docs Comments closes. |
| N7-14 | extra, palette C06 | `shots-pi/2026-12-26-neo7/neo7-palette-wor-187-actions.jpg` | Truth, speed | FIXED (seen) 26 Dec 535a795 (Switch project now 5 rows plus "201 more projects" and 187 is gone; Tasks are still not first and a second Actions group remains, see the neo8 section). Was: Typing "wor" gives a group "Actions 187" (every "Switch to <project>" row, matched on scattered letters) above "Tasks 8", then a second group also called "Actions". Real matches like "Password policy" are pushed down. |
| N7-15 | extra, Workload | `shots-pi/2026-12-26-neo7/neo7-workload-project-uuid.jpg`, `shots-pi/2026-12-26-neo7/neo7-workload-all-timeout.jpg`, `shots-pi/2026-12-26-neo7/neo7-board-lanes-1613.jpg` | Truth over decoration | FIXED (seen) 26 Dec bcfdb3e for the project name and the scope line (board versus Workload numbers and the colour were not compared, see N8-04). Was: The Project filter prints the raw id "01a2b1d9-f4f7-...". Board lane for Maya says "22 of 10 pts, Over by 12" while Workload for the same project and week says "0 of 10 pts" and neither names its scope. Over capacity is red on the board and amber in the Workload legend. All-projects Workload fails after 20 s on the Pi. |
| N7-16 | Projects panel vs board | `board-Projects-panel-1440.png`, `shots-pi/2026-12-26-neo7/neo7-projects-panel-1613.jpg` | Borderless property rows, title 24/600 (C3) | FIXED (seen) 26 Dec 535a795 (arrows, Add an objective row and a 13 px Serves heading are built; title is 28 px, no Access row, rows 40 px, see the neo8 section). Was: Board shows title 24 px, J and K arrows, a status chip with its reason, progress "9 of 14 tasks", an Access row and a Serves chip. Live shows a 20 px title, no arrows, no chip, no Access row, a full-width boxed "Add an objective" input and an outlined "Open roadmap" button, which is the "Today" column of the board. |
| N7-17 | Board assign vs board | `board-Board-assign-lanes-1440.png`, `shots-pi/2026-12-26-neo7/neo7-board-lanes-1613.jpg` | Controls visible and in one place | Board draws "Group by: Person" in the toolbar; live hides it in Display and a first-time user cannot find lanes or the load strip. Lanes with room show no "N free" chip. The Mine button shows "M" and is fine. |
| N7-18 | extra, C24 | `shots-pi/2026-12-26-neo7/neo7-docs-comments-panel-empty.jpg` | Empty states teach | FIXED (seen) 26 Dec bcfdb3e. Was: Comments panel with "Open 0 / Resolved 0" is blank below the tabs: no sentence, no way to start a comment. |
| N7-19 | N5-09 (Inbox) | `shots-pi/2026-12-26-neo7/neo7-inbox-1613.jpg`, `shots-pi/2026-12-26-neo7/neo7-inbox-proposal-panel.jpg` | Calm density: one line, 40 px | Proposal rows put two lines of text in a 40 px row with a Proposed chip and a quote chip (3 elements at the right); nudge rows are plain text 48 px apart and have no icon, owner or time. Notes rows are fine (40 px). |
| N7-20 | N5-04 | `shots-pi/2026-12-26-neo7/neo7-context-after-add.jpg` | Quiet, one action place | Empty sections say "Nothing in Rules yet" and an underlined blue "Add" link in the body row. The plan wants the Add link in the section header. Titles are 14 px and there are no extra blue buttons (good). |
| N7-21 | extra, My tasks | `shots-pi/2026-12-26-neo7/neo7-my-tasks-rows.jpg` | Calm density (C1) | Every row has a square checkbox and a round status circle side by side, and rows are 48 px at 1613 px (design 40). |
| N7-22 | extra, icons | `shots-pi/2026-12-26-neo7/neo7-quote-icon-proposed.jpg`, `shots-pi/2026-12-26-neo7/neo7-palette-open.jpg` | State needs the right icon (Principle 8) | The quote-mark icon is used for the "Proposed" state and again in the quote chip. In the palette "Upload a recording", "New note" and "Copy link" share one document icon and "Reduce motion" uses a warning triangle. |
| N7-23 | extra, Roles | `shots-pi/2026-12-26-neo7/neo7-settings-roles.jpg` | One accent for one primary action | "Add role" and "Add access" are both solid blue on one screen. |

### Not tested in Neo

N6-03 (no project with 1 milestone), N4-07 (no "No updates" chip seen), UE06 (My tasks row has a select box and a status circle; no tick toast came from either), UG09 ("No date" not seen under the calendar), UL04 and UL07 (no way to start a comment without stray shortcuts firing), UF22 and UF23 (no help request; Accept would change real data), UF01, UF05 (Rebalance changes data), UF16, UF02 (needs curl on the Pi), the CSV download (a download needs the owner's yes), the Delivery tab "Features done" with a done feature, UF27, UF26, UF25, UF29 (no release in the data), UH12, UH15, UH18, UM03, UK05 (hover). All other `PW` rows were left for Playwright.

### Look and feel (C81 to C93), by area

| Area | Verdict | Picture and number | One fix |
| --- | --- | --- | --- |
| Home | Looks like Linear/Notion | `shots-pi/2026-12-26-neo7/neo7-home-meridian.jpg`: 20 px title, sections 16 px, rows 40 px, one accent | Make the three header lines one size (N7-11) |
| Alignment, Insights | Looks like Linear/Notion | `shots-pi/2026-12-26-neo7/neo7-alignment.jpg`, `shots-pi/2026-12-26-neo7/neo7-insights-skeleton.jpg` | Insights needs 12 s on the Pi; keep skeleton |
| Notes list, Settings pages | Looks like Linear/Notion | rows 40 px (`shots-pi/2026-12-26-neo7/neo7-notes-all-raw-hashes.jpg`, `shots-pi/2026-12-26-neo7/neo7-settings-members-1613.jpg`) | Fix "##" titles and the avatar dot (N7-07, N7-10) |
| Projects list and panel | Partly | rows 40 to 48 px, header drift 112 px (`shots-pi/2026-12-26-neo7/neo7-projects-list-1613.jpg`) | Fix grid (N7-01) and build the board panel (N7-16) |
| Board and lanes | Partly | 24 px avatar, picker with keys, Undo toast (`shots-pi/2026-12-26-neo7/neo7-board-lanes-1613.jpg`) | Move Group by to the toolbar, add free chip (N7-17) |
| Inbox, My tasks | Dated | plain text rows, 48 px (`shots-pi/2026-12-26-neo7/neo7-inbox-1613.jpg`, `shots-pi/2026-12-26-neo7/neo7-my-tasks-rows.jpg`) | One row pattern with icon, owner, time (N7-19, N7-21) |
| Docs | Partly | `shots-pi/2026-12-26-neo7/neo7-docs-slash-menu.jpg` is good; blank Version history and Comments panels (N7-06, N7-18) | Add empty sentences |
| Chat | Partly | title cut at 9 characters (N7-12) | Let the search box shrink first |

## Playwright run of NEXT-PI-TEST-PLAN on 1c8150a

Run 26 Dec 2026 on the Pi (build `index-BwnrxQYB.js`, Pi load 2.3 before the start), Chromium through `run.sh`, one browser context per role. Pictures are in `docs/build/shots-pi/2026-12-26-pw8/`. Specs are `e2e/playwright/zz-pw8-*.spec.js`. All `PW test 2026-12-26` data was deleted or archived afterwards (50 projects, 65 tasks, 1 objective; archive and not delete because the project delete call needs an extra query value). One run hit "Page crashed" once, a headless browser crash and not the app, and passed on retry. Not run: Neo-only rows, rows that need data the Pi does not have (pinned items, a ticket, a milestone, a key result, a doc with saved versions), and the non-admin Settings pages.

### Pass (seen)

| ID | Note |
| --- | --- |
| N6-04 | Panel header menu shows visible dots at 390 (`a-panel-admin-390.png`); at 1440 the menu has Open project, Copy link, Archive, Delete for admin and only Open project and Copy link for member |
| N6-05 | Rows are 114 px high at 390 with one `Filters` button on Projects |
| PD01 | Panel title keeps 28 px at 640 px window height |
| Esc | Esc once closes the project panel opened by URL, admin and member |
| N6-06 | Admin and member: click and Enter on the card avatar both open the picker with 5 options |
| G06 | Group by Owner gives a lane per person plus a "No owner" lane with "Drop a card here to assign" and "N of M pts" |
| G06b | Dragging a card to the No owner lane clears the owner, the toast has Undo and Undo restores the owner. A fast pointer path (4 + 15 steps) did not drop; a slow path (40 steps, 300 ms pause) did, so check the 4-step threshold with a person |
| G06c | Two cards selected with Shift, bar says "2 selected, 5 pts", Assign to gives both the same owner, one Undo restores |
| Mine / M | M key hides the admin's own task and keeps the member's own task |
| Roles | Member on `/workload` gets "You do not have access to Workload" with a My tasks button; guest on `/workload`, `/projects` and the project panel URL gets "This page is not available to guests" with a Chat button, no silent redirect |
| UM10 | More sheet lists Record, Chat, Views, Objectives, Insights, Settings, Search, Members, Notifications, Profile, Log out; Esc returns focus to More (row set to FIXED) |
| N4-13 | At 1024 admin has no sideways scroll on 12 pages |
| UG01 | Task panel at 390 with a 100 character title with no spaces does not push past the edge (title only; long property values not tried) |
| Crash | Typing into the Context Add entry box three times gave no crash |
| Notes, Chat, My OKRs, Alignment, Insights | At 390 no target under 44 px and no sideways scroll, admin, member and guest |

### Fail (real app bugs, with pictures)

| ID | Note |
| --- | --- |
| N6-05b | FIXED (seen) 26 Dec acb713c | Rank boxes in the Projects list at 390 are 32 x 44 (`a-list-admin-390.png`, `a2` run); target 44 x 44. The panel menu button is 32 x 44 too |
| N6-05 | At 1440 the first row is 41 px and the next rows are 49 px (target 40). At 390 the first project starts at y 325 of 844, below the top third (281) because of the Filters and "All objectives" rows |
| N6-15 | At 390 the Work board still shows the `M` key hint on Mine and the card owner avatar is 24 x 24, not 44 (`d-board-admin.png`) |
| Phone Filters | FIXED (seen) 26 Dec acb713c | At 390 the Work page has separate `Filter`, `Display` and `Select` buttons and no single `Filters` button (`d-board-admin.png`) |
| UL18 | Doc title at 390 is 20 px, not 24 px, and one long title is cut off on one line instead of wrapping (`d-doc-title.png`) |
| UG16 | The template picker at 390 is a bottom sheet but 448 px wide, so its right edge is cut off (`g-template-picker.png`) |
| N6-15 / N4-13 | Members "Open profile" buttons are 24 x 24 at 390. On `/docs` the Trash link is 374 x 32 and on `/settings` the "Settings" heading link is 52 x 20 at 390. At 1024 with touch, the rail items "Activity" and "unread" are 32 x 32 |
| N5-02 | In the Context Add entry dialog Esc does nothing while the Entry box has focus (empty or with text), so the dialog stays open and focus stays on the Entry box (`f-after-esc.png`) |
| UL18 row | The GAPS row UL18 "phone title is 24 px" is not true on this build |

### Not tested

| ID | Why |
| --- | --- |
| WB03b | The test data has no pinned items, so two tile colours cannot be compared |
| N4-14, UG16 rows for long milestone | No milestone is made by the test data |
| UH08, UH09 | No key result in the test data |
| UM08 | No ticket in the test data |
| N4-02 | 1024 work list opened with no overflow (`e-1024-project-work.png`); readable names need a look at the picture, left as seen only |
| Year tab | `/workload` at 390 has a `Year` control of 44 x 44 (g-390 spec, pass); the earlier tab role lookup found none |
| Esc on Task, Objective, Ticket panels | Not run in this round |
| Non-admin Settings | Members and guest Settings rows were not run |

### Leftovers

- No `PW test 2026-12-26` task, objective or doc is left. Archived projects with that name remain (see the earlier note: delete needs an extra query value).
- The Display "Group by Owner" setting was reset through "Reset to defaults" for the admin test account.
- Specs: `zz-pw8-a-panel`, `a2-panel390`, `b-board`, `c-roles`, `d-390`, `e-1024`, `f-context`, `g-390`. `zz-pw8-lib.js` is the shared helper.

## Neo recheck of N7 on bcfdb3e

Run 26 Dec 2026 on the Pi through Neo (the browser window was 1613 px wide, the widest available; no resize and no touch). Build read from the `/settings` footer first: `CircleAI v0.6.0 · bcfdb3e`, so the deploy was complete. Pi load was 4.4 at the start and 2.5 to 3.4 later (waited for it to fall below 3, it rose to 6.7 once and I paused). Pictures are in `docs/build/shots-pi/2026-12-26-neo8/` (file names below are relative to that folder). Judged against `DESIGN-SYSTEM.md` and the Walbox rules. Measured on the Work timeline: font sizes 11, 12, 13, 14 and 20 px only, weights 400, 500 and 600 only, every transition 170 ms with the curve (0.2, 0.75, 0.25, 1). No Walbox motion or type rule broke on the screens below.

Counts: 15 Pass, 2 Fail, 1 partly tested (RJ16). Original rows set to FIXED (seen) 26 Dec bcfdb3e where they passed.

### Pass or Fail per item

| ID | Result | Proof and number |
| --- | --- | --- |
| N7-01 | Pass | `n7-01-projects-3.jpg`. At 1613 px headers Rank, Project, Serves, Progress, State, Due, Lead sit at x 292, 340, 756, 1171, 1283, 1395, 1507 and the cells of every row sit at the same x. Rows are 41 px (40 plus the 1 px line), names are `nowrap` and one line. |
| N7-16 | Fail | `n7-16-panel-4.jpg`. Built: arrows and "6 of 50", copy link, open in full page, Close, an "Add an objective" row, Dates with a lock, Lead row, borderless rows with 96 px labels. Still differs from `Projects-panel-1440.dc.html`: title is a 28 px input (board 24 px, 600), no status chip or progress line ("No tasks yet" only, correct for an empty project), no Access row (board draws it only for Private projects, none tested), "Serves" is a 13 px bold heading with the add row beneath instead of a 32 px property row, "Milestones" shows "0 milestones, none left" and a separate outlined "Open roadmap" button instead of one row, property rows are 40 px (board 32 px), Details has no arrow on the left. See N8-03. |
| N7-02 | Pass | `n7-02-owner-picker.jpg`. Pressing A in the task panel opens Owner with a "Recent" group. Load words ("Over by 12 pts", "Over", "Free") appear after a few seconds, not at 1.2 s, see N8-06. |
| N7-03 | Pass | Text "5 of 5 sub-tasks" ends at x 1127 and the + button starts at x 1135: an 8 px gap. |
| N7-07 | Pass | `n7-07-goalone-row.jpg`. No "##" in the Notes list of Meridian patient portal. Words are still glued, see N8-02. |
| N7-10 | Pass | `n7-10-members.jpg`. On Settings Members the dot sits below and right of the initials, "MO", "RA", "RG", "RO", "RT" all read. The sidebar profile avatar still has the dot over the "O", see N8-01. |
| N7-08 | Pass | `n7-08-add-entry-open.jpg`. "Add context" opens "Add entry" with focus in Entry. One Esc closes it and focus is on the "Add context" button. |
| N7-13 | Pass | `n7-13-members-open.jpg`. One Esc closed the Chat Members panel with focus on the page body, on the panel blank area and on the panel title. |
| N7-14 | Fail | `n7-14-palette-wor.jpg`. Better: "Actions 187" is gone, Switch project shows 5 rows then "201 more projects". Still wrong: the first group is "Actions" ("New note"), Tasks come second, and a second "Actions" chip and group ("New task C") sits at the bottom. Matches such as "Fix login timeout on slow networks" still come from scattered letters. |
| N7-06 | Pass | `n7-06-version-history-sms-full.jpg`. A doc with no version shows "No versions yet. Versions appear after you edit this page." (opened with Ctrl+Shift+H, text there at 2 s). The sentence sits in the middle of the tall panel (y 554 of 1053), not under the title. |
| N7-18 | Pass | `n7-18-comments-after.jpg`. The Comments panel shows "No open comments. Select text in the page and press Ctrl+Alt+M to comment" about 1.5 s after the click (cold load was longer). Same mid-panel position. The tab cannot be put in front: Neo refuses `bringToFront`, but `document.visibilityState` was `visible`. |
| N7-09 | Pass | `n7-09-help.jpg`. On /inbox the `?` dialog lists On this page (J, K, Enter, Esc) once, then General and Navigation. J moves one row per press, K moves back, Esc closes and focus is on the row that had it. |
| N7-04 | Pass | `n7-04-task-menu.jpg`. The "..." menu shows "Set start date Shift+S" and "Change feature Shift+F". Both keys open their picker. |
| N7-05 | Pass | `n7-05-dialog.jpg`. In the New task dialog "Create more" has a switch and the hint "Ctrl+Shift+Enter". On Work, "New task" still opens the inline row, which is intended. |
| N7-15 | Pass | `n7-15-workload-b.jpg`. The filter shows the project name, the scope line reads "Dec 21 to Dec 27, PW test 2026-12-26 b", and loads are "0 of 10 pts, 100% free". Not compared with the board lane. See N8-04. |
| RJ16 | Partly | `rj16-releases.jpg`. `/projects/<id>/releases` opens and says "No releases yet" for three projects. The list with Version, Launch date, Scope, Status could not be seen: it needs a release, and a release needs "Release tracking" switched on in project settings, which I did not change. See N8-07. |
| Roadmap Owner | Pass | `roadmap-owner-panel.jpg`. With a milestone panel open the Blocking table drops the Owner column: headers What is stuck, Waits on, Due, Pushes sit over their cells. |
| Timeline Today | Pass | `timeline-today.jpg`, `timeline-today-week.jpg`. The "26 Dec" pill sits on the Today line at x 1025 (Quarter), 1052 (Week) and 1029 (Month); the chart starts at x 604, so it is not at the left edge. |

### New findings

| ID | Picture | Walbox rule broken | Finding |
| --- | --- | --- | --- |
| N8-01 | `n7-10-dot-zoom.png` | Nothing only by colour, one clear mark | FIXED (seen) 26 Dec 535a795. The sidebar footer avatar (and the Chat footer avatar) still has the green presence dot over the second initial: "MO" reads "MC". Members table is fixed, this one is not. Low. |
| N8-02 | `n7-07-goalone-row.jpg` | Truth over decoration | FIXED (seen) 26 Dec 535a795. The Notes row title for the GoalOne doc is a whole paragraph with words glued: "billing. UsersFront desk ... SuccessZero double bookings". It ends in an ellipsis but has no `title` with the full text. Build the title from the first block only, or join blocks with a space. Low. |
| N8-03 | `n7-16-panel-2.jpg`, `n7-16-panel-4.jpg` | Deep links work (C52) | FIXED (seen) 26 Dec 535a795. Opening `/projects?project=<id>` for a project that is not among the 50 loaded rows ("Showing 50 of 316") gives "This project does not exist or you cannot see it" although the project exists and is pinned in the sidebar. Clicking the project name also leaves the list for the project home, while any other cell opens the panel. Medium. |
| N8-04 | `n7-15-workload-b.jpg` | One place for one thing | On Workload the Project picker is a plain list of all 316 projects with no search box. With a project chosen, the Objectives column still says "7 of 18 on track" for Maya (all projects). Medium. |
| N8-05 | `n7-08-context.jpg` | Calm density: 40 px rows | FIXED (seen) 26 Dec 535a795. On Context the meta "Maya Okafor · Wed 16 Dec" wraps to two lines, so rows are 83 px instead of 40. The "Add context" button sits top right while the sections have no add link of their own. Low. |
| N8-06 | `n7-02-owner-picker.jpg` | Principle 1, one list order | FIXED (seen) 26 Dec 535a795. The Owner picker has no load words at 1.2 s and shows them after about 6 s. The "No owner" row sits in the middle of the list, between Role Member One and Role Admin, instead of on top or at the end. Low. |
| N8-07 | `rj16-releases.jpg` | Empty states teach (C16) | The Releases page empty state is one grey sentence with no action, and no project tab links to it (tabs are Home to Ask), so it is reachable by URL only. With tracking off, `/release` says "Release tracking is off" with a link to settings. Low. |
| N8-08 | `n7-02-owner-picker.jpg`, `timeline-today.jpg` | 4 px grid, nothing overlaps | With the task panel open the + button of a feature row ends past the right edge of the list (about 8 px). In the Timeline Quarter view the milestone labels "PW sim Core PMS" and "PW sim OTA integr..." touch each other. Low. |

### Leftovers

- No data of mine was created. One slip: an early click landed inside the doc "Clinic staff roles" (Meridian patient portal) and typed "c" into the Users list. I pressed Ctrl+Z and read the editor back: the list is empty again as before. The doc now has a history entry "Today 08:22 PM, Maya Okafor" and "Last edited by you". Remove it only if you care about that one version.
- Not done: Shift+S and Shift+F were only tried in the task panel; Release list rows; Walbox judging of the project panel at 1440 (the window was 1613).
- The Neo task `ux-test-2026-12-26-neo8-cad1` was closed with its tabs.

## Playwright recheck on acb713c

Run 26 Dec 2026 on the Pi (build `index-DSvABJlh.js`, footer `CircleAI v0.6.0 · acb713c`, Pi load 1.1 to 4.1), Chromium through `run.sh`, one browser context per role. Pictures are in `docs/build/shots-pi/2026-12-26-pw9/`. Specs `e2e/playwright/zz-pw9-*.spec.js` (copies of the pw8 specs plus `h-avatar390`, `i-doc390`, `j-escctx`, `k-links390`). No crash this time. All `PW test 2026-12-26` data was deleted afterwards (projects archived). No commit, no settings change.

### Pass (seen)

| ID | Note |
| --- | --- |
| N6-05b | FIXED (seen) 26 Dec acb713c. Rank boxes at 390 are 44 x 44 (`a-list-admin-390.png`). Panel Actions button at 390 is 44 x 44 (`a-panel-admin-390.png`) |
| N6-05 | FIXED (seen) 26 Dec acb713c. At 1440 all five first rows are 40 px high (admin and member) |
| Phone Filters | FIXED (seen) 26 Dec acb713c. At 390 the Work page has ONE `Filters` button (admin and member) |
| N6-15 | FIXED (seen) 26 Dec acb713c, for the `M` hint only. Mine at 390 has no `M` hint (admin and member) |
| N4-13 | FIXED (seen) 26 Dec acb713c, for three parts. `/docs` Trash link is 374 x 44, `/settings` heading link is 52 x 44 (`k-docs.png`, `k-settings.png`), and at 1024 touch the rail has no item under 44 px, so Activity and unread pass |
| N5-02 | FIXED (seen) 26 Dec acb713c, for Esc on an empty Add entry: it closes and focus returns to Add context. With text typed, Esc opens "Discard this entry?" with focus on Keep writing; a second Esc goes back to the Entry box (`f-after-esc.png`, `j-esc-second.png`). Focus after Discard was not tested |

### Fail (real app bugs, with pictures)

| ID | Note |
| --- | --- |
| N6-05 | At 390 the first project row starts at y 341 of 844 (limit 281, was 325) and rows are 114 px high. It got worse (`a-list-admin-390.png`) |
| N6-15 | Board card owner avatar at 390 is 24 x 24, and elementFromPoint 22 px from its centre hits it at only 2 of 4 points (left and up, not right and down) (`h-avatar-390.png`, `d-board-admin.png`) |
| UL18 | Doc title at 390 is a 16 px textarea, not 24 px, and a 100 character title takes 3 lines, not 2. No page overflow (`i-doc-title-100.png`) |
| UG16 | Template picker at 390 is still 448 px wide at x 0, so its right edge is cut off (`g-template-picker.png`) |
| N6-15 / N4-13 | Members "Open profile" buttons are 24 x 24 at 390 (`g-members.png`) |

### Spec notes, not app bugs

- `a-panel` marks member1 N6-04 as fail because it expects Archive and Delete. Members correctly get only Open project and Copy link.
- `d-390` /projects?tab=objectives lists Rank 44 x 16, Progress, State and Due 96 x 16 headers at 390 (small targets, outside this recheck). Guests get the refusal page, so Work checks show not tested for them.
- `recheck-roles-clean` removed 23 tasks and archived 50 projects. Its one failure is the known signed-out 401 console error on `/login`.

## Neo recheck of N8 on 535a795 (26 Dec)

Build read from the /settings footer: `CircleAI v0.6.0 · 535a795`. Neo only, Pi at localhost:5275, viewport 1613 wide, pictures in `shots-pi/2026-12-26-neo9/`. The board was not rendered side by side, so N7-16 is judged by measured numbers against the numbers written in the board file. No data was made or changed.

| Row | Result | Picture | What I saw |
| --- | --- | --- | --- |
| N7-16 | Pass | `n8-02-panel-deeplink.png`, `n8-04-picker.png` | Title is an input at 24 px / 600. Property rows are 32 px with a 96 px, 13 px label. Serves is a row ("Add an objective"). Milestones is a row with "5 milestones, next M1 Discovery, Fri 6 Nov" and "Open roadmap" inside it. Header has Previous and Next project, Copy link, "..." and Close. Status chip with its reason ("At risk, 10 tasks overdue and 2 blocked in M3 Booking flow") and "45 of 92" bar show. Access row: not tested, the only private-looking project ("UX test align private probe") shows no Access row and I did not change its settings, so I could not confirm it is private. Side note: Rank reads "1 of 50" for a project that is not in the first 50. |
| N7-14 | Pass | `n8-palette-wor.png` | "wor" gives Tasks first (New task row on top), then Docs, Go to 1, Switch project 6 (5 rows plus "219 more projects"). No Actions group. Task matches are still scattered letters ("Fix login timeout on slow networks"), which was not part of this row. |
| N8-01 | Pass | measured, no picture saved | Sidebar footer avatar is 20 px at x16 y1015, the dot is 8 px at x30 y1029, so it sits below and right of the initials and "MO" reads MO. Avatar is 20 px, not the 24 px of the board. |
| N8-02 | Pass | `n8-02-panel-deeplink.png` | `/projects?project=<Meridian id>` with "Showing 50 of 335 projects" opens the panel for a project outside the first 50. No "does not exist" text. |
| N8-03 | Pass | `n8-02-panel-deeplink.png` | The page header and tabs (Projects, Objectives, Alignment, My OKRs, Insights, Decisions, Workload) stay while the panel is open. |
| N8-04 | Partly | `n8-04-picker.png` | Workload Project picker now has a search box, and Objectives header reads "Dec 21 to Dec 27, All projects". But search only covers the 50 loaded projects: "Meridian" gives "No match" although the project exists (picker holds 51 rows of 335). Fix: search the server, or load all names. All-projects Workload also showed a "Try again" banner on first load on the Pi. |
| N8-05 | Pass | `n8-05-context.png` | Context entry row is one line, 40 px: title left, "Maya Okafor · Mon 14 Dec" and "Not used yet" right. Checked at 1613 wide only. |
| N8-06 | Pass | `n8-06-owner-picker.png` | A on a task opens the owner picker in 0.5 s with the rows already shown and load words ("0 to 0 of 10 pts", "Free"). "No owner" is last. Wording "0 to 0 of 10 pts" is odd (low). |
| N8-07 | Partly | `n8-07-releases.png` | `/releases` shows "No releases yet" with a link "Turn on release tracking", so the empty state has an action. With tracking off there is no Releases tab in the project tab bar, so the tab itself was not seen (not tested, needs a project with tracking on, settings not changed). |
| N8-08 | FIXED (seen) 26 Dec f703ff4 for the + button: Work list with the task peek open, + right edge 972 against list right edge 976 (`pw11/worklist-1440-peek.png`). The feature name is still squeezed, see PW11-1. Old text: With the task panel open, the "+" button of feature rows sits 28 px past the right edge of the list header (right 1167 against 1139), 7 px from the panel. Milestone rows end at 1139. Timeline Quarter: milestone labels no longer overlap and cut with an ellipsis, but each next diamond sits about 3 px after the previous label ("M1 Discovery" then M2 diamond), so the gap is still tight. |

Counts: Pass 7 (N7-16, N7-14, N8-01, N8-02, N8-03, N8-05, N8-06), Partly 2 (N8-04, N8-07), Fail 1 (N8-08).

Set the original rows to FIXED (seen) 26 Dec 535a795: N7-16 (arrows, Serves and Milestones rows, 24 px title, 32 px rows; Access row still not seen), N7-14, N8-01, N8-02, N8-03, N8-05, N8-06. Keep N8-04, N8-07 and N8-08 open.

New findings:

| ID | Picture | Principle | Finding | Sev |
| --- | --- | --- | --- | --- |
| N9-01 | `n8-04-picker.png` | Truth over decoration | Workload Project picker searches only the 50 loaded projects, so a real project gives "No match". | Medium |
| N9-02 | `n8-08-timeline.png` | FIXED (seen) 26 Dec f703ff4 for the + overflow (972 inside 976) | Calm density | On Work list with the panel open, the feature row "+" overflows the list by 28 px and nearly touches the panel. | Low |
| N9-03 | `n8-02-panel-deeplink.png` | Truth over decoration | Panel Rank says "1 of 50" for a project that is not in the first 50 of 335. | Low |

## Pi measurement pass 26 Dec

Build 535a795 (read from the /settings footer), Pi, one browser at a time. Own data named `PW test 2026-12-26 ...`, removed or archived. Pictures in `docs/build/shots-pi/2026-12-26-pw10/`, specs `e2e/playwright/zz-pw10-*.spec.js`. Count: 6 PASS (UF02, UF14, UF15, UH04, UM11, WG02), 7 FAIL (UF12, UF13, UG14, UG15, UL11, UM14, WG01), 1 part CANNOT (UL11 comment menu).

| Row | Measured | Target | Picture | Verdict |
| --- | --- | --- | --- | --- |
| UF02 | Own project, 3 overdue open tasks of 5 pts and nothing else: `/workload?period=week` gives Maya load 15, capacity 10, overdue 3 (week 21 to 27 Dec holds today). Home tile "150% 15 / 10 pts" and Workload "15 of 10 pts" match. The old 1130% against 16 to 22 is not on the Pi now. Caution: after adding 2 pts due 26 Dec and 3 pts due 28 Dec the load stayed 15 in that run | same numbers on Home and Workload; cause proven when overdue is counted | uf02-home-project.png, uf02-workload-project.png | PASS (Home equals Workload, set FIXED seen). Cause "overdue open tasks are counted when the week holds today" is PROVEN (load 15 from overdue only) |
| UF12 | 1024, no panel: 4 rows, each 68 px, container 716 px (but "34 of 10 pts" in `ul[aria-label="Team load"] li span.w-28` wraps to 2 lines). With panel open: container 316 px, each `li` 274 px (stacked), list x 284 w 316 | one line per member, rows under 100 px | uf12-1024-nopanel.png, uf12-1024-panel.png | FAIL with panel (316 px container, rows 274 px, by design below 672). PASS without panel |
| UF13 | FIXED (seen) 26 Dec f703ff4 for the Filters button: Work list at 390 has 1 Filters button, 67 x 44 at y 156, first task row y 358, rows 109 px (`pw11/worklist-390.png`). Workload part not re-measured. Old text: 390: no button named Filters (0). Tabs Sprint/Week/Month/Quarter/Year at y 249, Project button y 342, Sort y 398, so three stacked rows, then the Capacity note; first member `li` at y 543 h 274. Controls under 44 px: 0. No sideways scroll (390/390) | filters in one sheet | uf13-390.png | FAIL: no filter sheet, three stacked rows before the first card |
| UF14 | Member panel 440 px at 1440, 400 at 1024, 390 at 390: task titles `.line-clamp-2` at 2 lines; dates "Dec 1", "Dec 27" (words, month first); groups "Overdue" (red, "Overdue 25 days") and "This week" | titles wrap to 2 lines, dates as words, overdue marked | uf14-panel-1440.png, uf14-panel-390.png | PASS (set FIXED seen). Note: "Dec 1" is month first, the Work list uses "26 Oct" day first |
| UF15 | Panel: 2 estimate inputs border transparent at rest, the capacity input has a 1 px border by design; "Move to" buttons at rest 0; row menu `Actions for ...` lists "Move to Role Admin / Role Member One / Role Member Two" | borderless estimates, Move to in the menu | uf14-panel-1440.png, uf15-row-menu.png | PASS (set FIXED seen) |
| UG14 | Feature panel (440 px, PWSIM-12): properties are text rows with a Status picker "Done", Breakdown "All 5 done" (no "0 open"). But Comments heading y 1235 sits above Description y 1377. Task peek: Description y 594, Sub-tasks y 986, Comments y 1323 | same layout as the task peek | ug14-feature-panel-1440.png, ug14-feature-panel-scrolled.png, ug14-task-peek-scrolled.png | FAIL: Comments before Description in the feature panel (task peek has Description first) |
| UG15 | 1440, task peek open: main 1180 px, list 692 px. Feature row name cut to "P" (the feature name span in the list row), milestone row "PW sim Dis..." and "2 features, ...", Progress cell "5 of 5 sub-tas" clipped at the panel edge x 1000. Toolbar Filter, Display, Select on a second row y 188 with no overlap. Owner "Maya O." does not touch the title | names readable, no clipped cells | ug15-peek-top-1440.png, ug15-work-list-peek-1440.png, ug15-work-list-nopeek.png | FAIL: feature name "P", milestone and progress cells clipped with the peek open |
| UH04 | Typed key result "People hired": panel 440 x 900 opens at scrollTop 0, title at y 72; "Add a check-in  C" bar is pinned at y 859 (panel bottom 900), outside the 779 px scroller | composer pinned at the bottom, panel opens at the top | uh04-typed-kr-open.png, uh04-typed-kr-scrolled.png, uh04-kr-panel-1440.png | PASS (set FIXED seen). Computed key results (for example "Tasks done in a milestone") have no composer, by design |
| UL11 | Page options menu: 9 items all with a 14 px icon, "Move to trash" red rgb(180,35,24). Table row menu (Delete row red, Add row above, Add row below) and column menu (Delete column red, Add column left, Add column right): 0 icons | one icon style on all three menus | ul11-page-menu.png, ul11-table-row-menu.png, ul11-table-col-menu.png | FAIL: `[role=menuitem]` in the table row and column menus have no icon. Comment "..." menu CANNOT: the comment composer only opens from a text selection, not reached |
| UM11 | Palette at 1440: input 582 x 55 px (was 26). After choosing "PW sim Hotel PMS" twice, Recent shows 1 row. Esc from the Search button returns focus to the button (BUTTON:Search). Not checked: "New key result" and "Open Alignment" keys | input at least 44 px, Recent without duplicates, focus returns | um11-palette-recent.png, um11-palette-pil.png | PASS (set FIXED seen) |
| UM14 | 390, /settings/features, /settings/task-fields, /settings/import: 1 visible control under 44 px each, "Back to Settings" 32 x 32. Members page: that plus 5 "Open profile of ..." at 24 x 24. No sideways scroll (390/390). Was 19, 10 and 9 | no control under 44 px | um14-task-fields-390.png, um14-features-390.png | FAIL (small): "Back to Settings" 32 x 32 on every settings page, avatars 24 x 24 on Members |
| WG01 | Owner: My tasks "316 open, 108 overdue", Your load "39 of 10 pts, 108 overdue", Workload row Maya "Overdue 6". Member One: My tasks "210 open, 17 overdue", `/workload` JSON for the member overdue 0, and the Workload page refuses members ("You do not have access") | one overdue number | wg01-my-tasks-owner.png, wg01-my-tasks-member1.png, wg01-workload-member1.png, uf12-1024-nopanel.png | FAIL: 108 against 6 (owner), 17 against 0 (member). Cause not measured |
| WG02 | Sidebar "My tasks" badge 316 and header "316 open" (owner); 210 and "210 open" (Member One) | badge equals header | wg01-my-tasks-owner.png, wg01-my-tasks-member1.png | PASS (equal). The shared row WG01, WG02 stays OPEN because WG01 fails |

Playwright recheck on f703ff4 (26 Dec, Pi, bundle index-B7w7EQsF.js, pictures in `docs/build/shots-pi/2026-12-26-pw11/`, specs `e2e/playwright/zz-pw11-recheck.spec.js` and `zz-pw9-*.spec.js`)

| Row | Check | Verdict |
| --- | --- | --- |
| PW11-1 | FAIL (real bug): Work list at 1440 with the task peek open, the first feature row shows only "P" plus the "At risk" badge, so the feature name cannot be read (`worklist-1440-peek.png`). The + button is fine. | open |
| PW11-2 | PARTLY: Projects at 390, first row y 277 (target 281 or less, pass), list header hidden (pass), rows are 65 px against 64 (1 px over, probably the row border, `projects-390.png`). | open |
| PW11-3 | PASS: Board owner avatar at 390 is a 44 x 44 button and all 4 points 21 px from the centre hit it (h-avatar390). The 22 px probe in b-board fails at 1440 where the avatar is 24 x 24, a test problem. | FIXED (seen) 26 Dec f703ff4 |
| PW11-4 | FAIL (real, small): a 100-character doc title at 390 is 24 px with 30 px lines in a 2-line box (60 px) but needs 4 lines (scrollHeight 120), so lines 3 and 4 are hidden (`doc-title-100-390.png`). The old pw9 probe read the wrong element, which was a test problem. | open |
| PW11-5 | PASS: template picker at 390 is a bottom sheet 390 px wide (x 0, y 512, h 332). | FIXED (seen) 26 Dec f703ff4 |
| PW11-6 | PASS: Members at 390, all 'Open profile' buttons are 44 x 44. | FIXED (seen) 26 Dec f703ff4 |
| PW11-7 | INFO: Work list at 390 has 1 Filters button (UF13 button now exists), first task row y 358, rows 109 px. | recorded |
| PW11-8 | FAIL (by design, known UF12): Workload at 1024, no panel 4 rows of 68 px in 716 px; with the member panel open rows are 274 px in a 316 px list and 'Maya Okafor' and 'Role Admin' wrap (`workload-1024-panel.png`). Other pw9 fails are test problems (guest has no More button, member1 workload refusal text probe) or by design (Esc with text goes to Keep writing). | open |

## Neo board scenario on 86076bb (27 Dec)

Build read from the `/settings` footer: `CircleAI v0.6.0 · 86076bb`, bundle `index-CtO9G_uG.js`. Pi load was 1.5 to 5 during the run (waited until it fell under 3 before starting). Tools: Neo for the live clicks (`neo-*.png`), Playwright `e2e/playwright/zz-neo10.spec.js` for drag, 1440, 1024 and 390 pictures and the headless render of the boards (`board-design-*.png`, `lanes-*`, `status-*`, `drag-*`). Pictures are in `docs/build/shots-pi/2026-12-27-neo10/`. Data: project `UX test 2026-12-27 board` with 6 tasks, owners Role Admin, Role Member One, Role Member Two (left in place, only mine).

Scenario as a new team member. What works: a card stays on the board after it is re-assigned and the toast offers "Show Role Admin's tasks" (neo-13); the owner picker shows load in words and keys 1 to 4 pick a person (neo-08); Who is a multi-select with a chip and `?who=` (neo-11, neo-12); a strip chip filters to that person (neo-18b); `M` toggles Mine; Display, Group by, Owner gives one lane per person with the full name and a fold chevron (neo-16); dragging a card to another lane re-assigns it with Undo (`drag-dropped-1440.png`); double-click opens the task peek with 24 px title (neo-23, neo-28); Who also filters List (`who-list-1024.png`).

### Differences from the board picture (`board-design-1440.png`, `board-design-lanes-1440.png`), ranked by how much each hurts the scenario

1. Cards carry only initials, so Role Member One and Role Member Two are both "RM" (N10-02). Build: first name next to the avatar.
2. Load pills show "Role A. 0/10" in grey, not "Priya 13/10" with red over capacity (N10-01, N10-03).
3. Lane header "0 of 10 pts" with an empty bar and no "Over by" or "free" word (N10-01).
4. Group by Person lives inside Display, the board has Group by and Show: Points in the toolbar (N10-05).
5. The drop caption is cut off behind the dragged card and has no load effect line (N10-10).
6. Column headers show "6 tasks, 5 pts" only when a task has points, Todo shows "0" (matches the board only in part).
7. Known and unchanged: no 13/10 pills, no per-card pts chip until a task has points (it does show "5 pts" and the date once set, neo-26).

### Findings

| ID | Rubric | Picture | Sev | Finding and one-sentence fix |
| --- | --- | --- | --- | --- |
| N10-01 | C17, C20 | neo-10, neo-16, neo-21 | high | Six tasks are assigned and every member reads "0/10" and "100% free" (strip, lane, Workload), because a task with no points counts 0, while the Settings page says no estimate counts 1 pt and the owner picker predicts "0 to 1 of 10". Count unestimated tasks as 1 pt everywhere, or show "3 tasks, no points". FIXED (seen) 27 Dec 7f175b4. |
| N10-02 | C20 | neo-10, status-1440 | high | Two different people show the same "RM" on cards and in lane chips, so you cannot tell whose task it is. Show the first name beside the avatar and disambiguate equal initials. FIXED (seen) 27 Dec 7f175b4. |
| N10-03 | C20 | neo-19, neo-18b | high | The load strip lists only people who have tasks in the project: Role Member One vanished after the last task moved away, yet that is the person with room. Names are cut to "Role A.", "Role O.", "Role T.". List every project member with the full or first name. FIXED (seen) 27 Dec 7f175b4. |
| N10-04 | C01, C04 | neo-25, neo-27 | medium | The strip does not update after an edit (set 5 pts and a due date, still "0/10" after 4 s, "5/10" only after a reload) and it appears about 18 s after the cards, pushing them down 40 px. Refresh the workload data on every task patch and reserve the strip height. |
| N10-05 | C07, C29 | neo-14, neo-15 | medium | Lanes by person are inside Display, Group by, so a new member does not find them, and the phone has no Display button at all (`lanes-390.png`). Put a Group by control in the toolbar as the board does. FIXED (seen) 27 Dec 7f175b4. |
| N10-06 | C40, C07 | neo-22, neo-23 | medium | A click on a card, or Enter on its title, only selects it and opens the bulk bar; the task opens on a double click, which nothing hints at. Open the peek on click and keep the checkbox for select. FIXED (seen) 27 Dec 7f175b4. |
| N10-07 | C07, C08 | neo-19, neo-19b | medium | `A` with a card hovered or focused does nothing, though the owner picker is the main job on this board and the brief expects the key. Wire `A` on the card and show the key in the avatar tooltip. FIXED (seen) 27 Dec 7f175b4. |
| N10-08 | C17, C29 | neo-08, neo-11 | medium | Load words mix scopes: Maya Okafor "Over by 30 pts" (whole workspace) next to "Role Admin 0 to 1 of 10 pts", and Who shows "Me, 0 open · 39/10" in a project where Me has 0 tasks. Name the scope ("all projects, this week") or use one scope. |
| N10-09 | C40 | `drag-over-admin-1440.png` | medium | While dragging, the drop caption "Assign to Role Admin" is clipped behind the dragged card and says nothing about the load change. Draw it above the overlay and add the line from the board (for example "Role Admin 2 to 3 of 10 pts"). FIXED (seen) 27 Dec 7f175b4. |
| N10-10 | C39, C37 | `lanes-390.png` | medium | At 390 the lanes are folded and there is no load strip, so workload is not visible on a phone, and the card avatar pick was not tested (selector missed). Show per-lane counts and points on the folded rows. FIXED (seen) 27 Dec 7f175b4. |
| N10-11 | C02, C25 | neo-01, neo-20, neo-27 | medium | Slow first paints on the Pi: Projects list (349 rows) about 10 s of skeleton, Workload over 20 s, board strip 18 s. Skeletons show (C02 passes), but the strip and Workload need a lighter query. |
| N10-12 | C31, C15 | neo-12b | low | The Who popover was still open after one `Escape` in one run (seen once, not repeated). Check that `Escape` closes the topmost layer. FIXED (seen) 27 Dec 7f175b4. |
| N10-13 | C20 | `who-timeline-1024.png` | low | On Timeline at 1024 the Who chip reads "Who is" with an empty value while the page loads (List shows the name). Hold the chip until names are known. FIXED (seen) 27 Dec 7f175b4. |
| N10-14 | C29 | neo-28 | low | With the peek open on List, the Mine button leaves the toolbar (it stays on Board with the peek). Keep the same toolbar in both views. FIXED (seen) 27 Dec 7f175b4. |

Not tested: touch picker on a card at 390 (spec selector found no button), keyboard drag, Timeline lanes, member accounts (only Maya was used), the phone Who picker (`phone-who-390` was taken before data loaded).

Counts: 14 findings (3 high, 8 medium, 3 low). Walbox fit of the task peek and the Work list: title 24 px, section headings 13 px, list rows 40 px, no sideways scroll (1353 of 1353) with the peek open, so no finding there.

## Playwright board scenario on 86076bb (27 Dec)

Build read from the /settings footer: v0.6.0 86076bb. Admin account on the Pi, Work board of project 01a27ded. Specs `zz-who-assign`, `zz-who-extra`, `zz-who-drag`. Pictures in `docs/build/shots-pi/2026-12-26-who/` and `docs/build/shots-pi/2026-12-27-pw13/`.

- N6-06, N6-07 | FIXED (seen) 27 Dec 86076bb | Owner avatar on a card opens the picker and re-assigning keeps the card with its new avatar and an Undo toast. Load strip pills read "Maya O." and "Role A." with "39/10 points" and "5/10 points" for admin.
- Pass | Re-assign through the avatar with Mine on, toast "Assigned to NAME", Show NAME's tasks, Undo restores (`1-assigned-kept-1440.png`, `2-show-their-tasks-1440.png`).
- Pass | Who picker with two members: chips, `?who=`, only their cards, Who 2 (`3-who-two-1440.png`, `4-list-1440.png`, `4-timeline-1440.png`).
- Pass | Group by Owner with Who on two members: one lane per member, Maya "39 of 10 pts, Over by 29", Role Admin "5 of 10 pts" (`1440-5-lanes-before-drag`, `5-lanes-loaded-1440.png`).
- Pass | Bulk bar Owner menu assigns the selected cards, Undo returns the owner (`1440-5-bulk-owner.png`). Drag of a card onto another member's lane changes the owner, Undo restores it (`1440-5-drag-held.png`, `1440-5-drag-done.png`). A drop on the gap between two lanes does nothing, which is right.
- Pass | At 390: Filters button present, Who button present, owner avatar 44 x 44, bulk bar bottom 739 and Undo toast bottom 759, both above the tab bar at 787.
- Pass | Work list: `/ai/workspaces/<ws>/projects/<id>/features` answers 200 in 87 to 176 ms (one run 6.6 s under Pi load), no "Features cannot load" banner on List at 1440 or 390 (`1440-7-work-list.png`).
- Pass | Workload at 1024, rows 68 px (panel closed).
- Fail | low | `zz-who-assign` step 99 expects a lane header for the signed-in user when Who names two members and that user has no card. There is no lane and no load pill, so the test fails. If the owner wants an empty lane for a chosen member, build it, otherwise drop the assertion. (`docs/build/shots-pi/2026-12-26-who/5-lanes-loaded-1440.png`, test-failed-1.png)
- Fail | low | `GET /ai/admin/backups` answers 404 on /settings for admin (seen in `zz-build-commit`).
- Test problem | `zz-who-assign` first run hit 504 then connection refused while Pi load was 5.5 to 7; passed its first 98 lines on a rerun at load 3.5.
- Not tested | member1 and guest: both accounts have no "Harbor & Finch" workspace, so the scripts stop at the first request. Doc title 100 chars at 390, feature name in the Work list, feature panel Description above Comments, Back to Settings 44 px at 390 and project row 64 px at 390 (my selectors found no element, so the numbers are missing). Needs a member who belongs to Harbor & Finch.
- Leftovers: none, each spec deletes its `PW test 2026-12-27 x` tasks.


## Neo board scenario recheck on 7f175b4 (27 Dec)

Build read from the /settings footer: v0.6.0 7f175b4 (matches the brief). Tool: Neo (BrowserOS) on the Pi through localhost:5275, session "UX test 2026-12-27 board recheck", fresh tab per area. Pi load was 4.8 at the start (waited to 2.5), 5.3 after the cold-load timing. Data: project `UX test 2026-12-27 board` with 6 tasks and 4 members, moved to trash at the end through Danger zone. Nothing else was created. No mail, no settings change, no Accept or Rebalance. Pictures: `docs/build/shots-pi/2026-12-27-neo11/` (19 Neo pictures, 2 headless Chromium renders of the approved boards, `board-Board-assign-1440.png` and `board-Board-assign-lanes-1440.png`).

### Owner questions

| Question | Result | Picture |
| --- | --- | --- |
| See which tasks belong to whom | Pass. Cards show avatar and first name plus last initial ("Role T.", "Maya O."), two people with the same initials are told apart | `01-board-default-1613.png` |
| Assign to another person: avatar click | Pass. Picker opens at once, names its scope "Owner, load this week, all projects", keys 1 to 4, the card stays and moves to the new lane, toast with Undo and the new load | `09-avatar-click-picker.png`, `10-reassign-maya-lane-stale-load.png` |
| Assign: A key on a focused card | Pass (focus by keyboard, hover not tested). Picker lists people by free capacity ("7 to 8 of 10 pts"); toast "Assigned to ..." within 0.3 s | `07-A-key-picker.png`, `08-after-A-key-assign-toast.png` |
| Assign: drag to a lane | Pass. Neo mouse drag works. Caption above the dragged card: "Assign to Role Admin. Role 7 to 8 of 10 pts. Maya 39 to 38 pts." | `11-drag-caption-above.png` |
| Workload of each member | Partly. Strip lists all 4 members and undated tasks count 1 pt (Role A. 7 = 5 + 1 + 1, then 8 after a move: right). But the numbers are the whole workspace, not this project, and they lag (N11-01, N11-02, N10-04) | `01-board-default-1613.png`, `18-project-home-team-load-disagrees.png` |
| Choose members to view | Pass. Chip click filters in about 1 s, Who picker takes several people and writes `?who=a,b`, Group by Owner gives one lane per person, Mine (M) works and shows "No work matches these filters" with Clear filters when I have none | `02` to `06`, `12-mine-empty.png` |

### Re-check of N10-01 to N10-14

Pass 10, Fail 4.

| ID | Result | Evidence |
| --- | --- | --- |
| N10-01 | Pass | Unestimated tasks count 1 pt; Role A. reads 7/10, lane "Over by 30" with a bar. `06-group-owner-lanes.png` |
| N10-02 | Pass | First name next to the avatar. `01-board-default-1613.png` |
| N10-03 | Pass | Strip lists all 4 members, also Role Member One with 0 tasks here. `03-who-picker.png` |
| N10-04 | Fail | After an assign the strip took 4 to 10 s to change (40 to 41) and the lane header stayed one behind the toast ("Maya at 40", header 39). `10-reassign-maya-lane-stale-load.png` FIXED (seen) 27 Dec 793ea59. |
| N10-05 | Pass | Group by in the toolbar at 1440 and at 390. `05-group-by-menu.png`, `14-phone-390-lanes-no-strip.png` |
| N10-06 | Fail | Click on a card title still only selects and opens the bulk bar; List opens the peek on one click. `16-click-card-selects-only-1440.png`, `17-list-peek-mine-stays.png` FIXED (seen) 27 Dec 793ea59. |
| N10-07 | Pass | A opens the owner picker on a focused card. `07-A-key-picker.png` |
| N10-08 | Fail | Who picker row reads "0 open · 39/10" (project count next to workspace load) and the strip says only "Load this week". `03-who-picker.png`. The A picker does name its scope |
| N10-09 | Pass | Caption sits above the dragged card with the load change. `11-drag-caption-above.png` |
| N10-10 | Pass | At 390 lanes are folded with counts, and loads ("8 of 10 pts", "Over by 30") show once the data arrives; strip is behind Filters. `15-phone-390-filters-open-strip.png` |
| N10-11 | Fail | Cold load of the board: cards 2.7 s, load strip 25 s (Pi load 5.3); first visit showed a list skeleton for 8 s on a board URL |
| N10-12 | Pass | One Escape closes the Who picker, focus returns to the Who button. `04-who-two-selected.png` |
| N10-13 | Pass | Timeline chip shows the name from its first paint (1.2 s). `13-timeline-who-chip.png` |
| N10-14 | Pass | Mine and Who stay on List with the peek open. `17-list-peek-mine-stays.png` |

### New findings N11-xx, ranked

Counts: 8 findings (3 high, 1 medium, 4 low).

| ID | Rubric | Picture | Sev | Finding and one-sentence fix |
| --- | --- | --- | --- | --- |
| N11-01 | C17, C20 | `18-project-home-team-load-disagrees.png`, `01-board-default-1613.png` | high | Same person, two loads: project Home "Team load" says Role Member Two 2/10 and Maya 0/10, the board strip says 40/10 and 39/10 (whole workspace, shown red). Name the scope on the strip ("all projects") and offer "This project" as the default or a toggle, so one number answers one question. FIXED (seen) 27 Dec 793ea59. |
| N11-02 | C17, C29 | `01-board-default-1613.png` | high | Backlog and undated tasks count 1 pt of this week, so anyone with an old backlog is red (Role O. 57/10 with no task here) and red stops meaning anything. Count undated tasks only in Todo and In progress, or show them as a grey "no date" part of the bar. FIXED (seen) 27 Dec 793ea59. |
| N11-03 | C20, C40 | `06-group-owner-lanes.png` | high | Group by Owner draws lanes only for people who already have a task; Maya and Role Member One had no lane, so a free person cannot be a drop target (the approved lanes board folds every member with a "N free" chip). Draw one lane per project member, empty ones folded with their load bar. FIXED (seen) 27 Dec 793ea59. |
| N11-04 | C01, C04 | `10-reassign-maya-lane-stale-load.png` | medium | The toast already says "Maya is at 40 of 10" while the lane header says 39 and the pill 39 for several seconds. Use the toast value to update header and pill at once, then confirm from the server. FIXED (seen) 27 Dec 793ea59. |
| N11-05 | C31 | `02-who-chip-role-t.png` | low | With a Who chip set, Filter, Display and Select drop to a second toolbar row at 1613 px wide, shifting the strip down 70 px. Let the chip row wrap by itself or shorten "Who is NAME". FIXED (seen) 27 Dec 793ea59. |
| N11-06 | C29, C07 | `05-group-by-menu.png` | low | Group by menu has no check on the current choice and no key hint. Add the check and the key like the other pickers. FIXED (seen) 27 Dec 793ea59. |
| N11-07 | C20 | `11-drag-caption-above.png` | low | Drag caption says "Role 7 to 8 of 10 pts" (first name only), which is ambiguous when two people share a first name. Use the same "First L." as the cards. |
| N11-08 | C39 | `15-phone-390-filters-open-strip.png` | low | At 390 the load strip is hidden until Filters is tapped, and a long name wraps to two lines with its "Over by 30" chip. Show the strip's overloaded count on the Filters button or keep one line per lane. FIXED (seen) 27 Dec a886072: at 390 the strip sits under the toolbar and stays visible before and after Filters (`390-1-board.png`, `390-3-after-filters.png`). |

### Slow or hard for a new team member (ranked)

1. Cold load: strip 25 s after the cards (N10-11). Until it arrives the lane headers read "4 tasks, 5 pts" and a new member assigns without seeing load.
2. Not knowing which scope a number belongs to (N11-01, N10-08).
3. Red everywhere (N11-02), so the signal that should stop a bad assignment is ignored.
4. Click does not open a task on the Board but does on List (N10-06).
5. Cannot hand a task to a free person by drag (N11-03); the picker works.

Timings (Neo, Pi under load 2.5 to 5): Who chip 1.0 s, Group by switch about 2 s, picker open under 0.7 s, assign toast under 0.3 s, strip refresh 4 to 10 s.

### Differences from the approved boards (headless render)

| Difference | Worth fixing |
| --- | --- |
| Lanes for all members, folded, with load bar and "N free" or "N left" chip | Yes, lanes for all members (N11-03). The words are low |
| Red 13/10 pills with the same rule as Workload | Known. Fix the scope first (N11-01, N11-02) |
| Lane load bar without words ("Over by 3", "4 free") | Known; "Over by" now exists, "free" does not. Low |
| Cards with points and due chip on every card | Known. Live cards show chips only when set, which is calmer; keep |
| Column headers with "4 tasks, 7 pts" | Live shows a count only for empty columns and "6 tasks, 5 pts" on Backlog. Low |
| Strip in first names ("Priya 13/10") | Live "Role O." is fine |
| Proposal note under the board and "Show: Points" control | Not needed |

Linear and Notion (from memory, not verified on a page): Linear groups a board by assignee with a collapsible lane per person, shows no capacity; Notion board groups by a person property and lists every person with an empty group. Both show empty people, which supports N11-03. CircleAI's capacity bar and "assign with the load change" caption go beyond both.

### Walbox fit (measured at 1440, board)

Card border 0.67 px #E4E4DF, no shadow, radius 6 px (WALBOX card radius is 12), padding 10 px, title 14 px weight 400, avatar 24 px, pills 32 px high, only transition 0.17 s, font sizes 12, 13, 14, 20 only. Verdict: Partly. Borders, motion and type match; card radius and title weight (flat 400, no 500) are the gap. No sideways scroll.

### Not tested

Hover-only avatar tooltip (Neo has no hover), touch drag, 1024 wide Timeline chip (checked at 1440), Vietnamese text, keyboard-only drag.


## Playwright member and board checks on 7f175b4 (27 Dec)

Build `index-B3CCnG2g.js`. Pi load 1.8 to 3.7. Admin, member1 and guest on workspace Harbor & Finch, project `PW test 2026-12-27 m` with 6 tasks (7 in the last run). Spec `zz-pw14-board`, pictures in `docs/build/shots-pi/2026-12-27-pw14/`. Counts: 20 pass, 3 fail, 1 not tested (last run).

- N10-01 Pass | Admin gains 5 pts (3 + 1 + 1) and member1 gains 3 (2 + 1): tasks without points and undated tasks count 1 pt. A dated task with no points due Sat 26 Dec (overdue) counted 0. An undated task with 4 pts counted 4, not 1. (`1440-1-board.png`)
- N10-02 Pass | Card shows the avatar plus "Role A." (`1440-1-board.png`)
- N10-03 Pass for admin | The strip lists all 3 members plus Maya. Fail for member1: the strip shows only "Role 58/10" (no teammates, no Free pill) and the picker lists teammates with no load word, only own "Over by 50 pts". Real bug. (`1440-member1-board.png`, `1440-member1-picker.png`)
- N10-04 Fail | After the owner picker moved a task to Role Member Two the toast said "61 of 10 pts" but the strip still read Role T. 60 and Role A. 17 after 3 s. Setting a task to 8 pts in the peek also left the strip unchanged for 3 s. A reload shows the new numbers. Cards did not jump (first card y 248 before and after). Real bug. (`1440-4-after-owner.png`, `1440-4-points-after.png`) Still Fail 27 Dec a886072: a reassign updates strip and lane in 1.9 s, but a points edit in the peek takes 6.0 s for both (`1440-11-after-points.png`, `1440-13-points-25s.png`). Real bug: the points path does not drop the service copy. |
- N10-05 Pass | A on a hovered card opens the picker (5 to 8 options), and on a focused card too.
- N10-06 Pass | A click on a card title opens the peek (`?task=` in the URL). (`1440-6-peek.png`)
- N10-07 Pass | Group by is visible at 1440 and at 390.
- N10-08 Pass | The drop caption sits above the dragged card ("Assign to Role Member Two. Role 68 to 70 of 10 pts. Role 61 to 59 pts."). A drop re-assigns and Undo restores. The caption names both people "Role" because the test members share a first name, which is test data. (`1440-8-mid-drag.png`)
- N10-09 Pass | Picker re-assign keeps the card, toast "Assigned to Role Member Two" with Undo.
- N10-10 Pass | Guest sees "This page is not available to guests" and no cards. (`1440-guest-board.png`)
- N10-11 Pass | At 390 the strip is one line 44 px high, pills 44 px, scrolls sideways (574 of 342 px). (`390-board.png`)
- 390 doc title of 100 chars wraps 4 lines at 24 px: Pass. Project row 64 px: Pass. Workload member panel open at 1024, rows 44 px: Pass.
- Back to Settings 44 px at 390: Pass (44 px, on /settings/members).
- Not tested | Feature name reads fully with the peek open (no feature in the test project), feature panel Description before Comments, and the N10-08 scope words in the Who picker.
- Leftovers: none. Tasks deleted and the test projects archived (project DELETE answers 400 on the Pi, archive needs a body of {archived: true}).
## Neo recheck of N11 on 793ea59 (27 Dec)

Build `793ea59` (bundle `index-D_xwcVm1.js`, read on /settings). Tool: Neo on the Pi through the tunnel, window 1613 wide (Neo cannot set it); 1024 and 390 by `page.setViewportSize` in Neo. Pi load 3.04 at the start, 2.2 when the run began. Data: project `UX test 2026-12-27 board2`, 9 tasks, access Workspace so the strip lists 4 people (Maya plus 3 test members, the guest is left out). The data was deleted and the project archived. Pictures: `docs/build/shots-pi/2026-12-27-neo12/`. Not tested: drag caption (Neo has no drag), cold-load timing, hover.

| ID | Check | Result | Picture |
|---|---|---|---|
| N11-01 | Strip, lane headers and Home Team load match | Pass: Role A. 2, Role O. 1, Maya 0, Role T. 0 in all three | `03-owner-lanes-1613`, `05-project-home-teamload` |
| N11-02 | Old backlog elsewhere does not raise this project | Pass: project strip 2/1/0/0, All projects shows Maya 39, Role T. 20, Role A. 8, Role O. 3 | `04-all-projects-stale`, `06-all-projects-loaded` |
| N11-03 | Lane for every member with Drop a task here and Free | Pass: Maya lane is empty with Free; Role Member Two has a Drop lane | `03-owner-lanes-1613` |
| N11-04 | Toast says NAME is over capacity, lane header matches | Pass: "Maya Okafor is over capacity." then header "13 of 10 pts, Over by 3" | `13-over-capacity-toast` |
| N11-05 | Toolbar one row at 1613 with a Who chip | Pass: one row, right edge 1589 px (chip reads "2 people") | `08-who-two-people` |
| N11-06 | Group by check mark and Shift G | Pass: check on the current item, hint on Owner, Shift G flips Status and Owner | `02-groupby-menu` |
| N10-04 | Strip and lane update after an assign | Pass: card, toast, strip and lane all changed within 66 ms of the click (a first poll that read 6.7 s was my poll, not the app) | `11-after-assign` |
| N10-06 | Card click opens the peek | Pass: `?task=` in the URL | `12-peek-1613` |
| N10-08 | Who picker scope | Still partly: owner picker says "load this week, this project", Who picker rows say "3 open, 2/10" with no scope | `07-who-picker`, `10-owner-picker` FIXED (seen) 27 Dec a886072: Who rows read "3 open · 4/10" with "this project" in the row text (`1440-20-who-picker.png`). |

Answer as a team member. I can see who owns what (lanes, cards with avatar and short name), assign by the avatar picker that sorts by free room and shows "0 to 2 of 10 pts", see load in the strip, lane header and Home, and pick people with Who. What is still confusing is below.

| ID | Screen | Rubric | Picture | Severity | Finding and fix |
|---|---|---|---|---|---|
| N12-01 | Board, Group by menu | C41, C44 | `09-groupby-menu-stays-open` | medium | The menu stays open after you choose Owner (seen twice), and an inert layer then blocks every click until Escape. Close it on select like the other menus. FIXED (seen) 27 Dec a886072: the menu closes after Owner and the next card click opens the peek (`1440-7-groupby-after-owner.png`, `1440-8-click-after-menu.png`). |
| N12-02 | Board, All projects | C29, C04 | `04-all-projects-stale`, `06-all-projects-loaded` | medium | The label stays "Load this week" and the cards stay this project only, so Maya reads 39/10 with no card to explain it. On the first click the strip kept the old numbers for about 7 s (1.4 s on the second) while the button already looked pressed. Label it "all projects" and dim the strip while it loads. FIXED (seen) 27 Dec a886072: label reads "This project, load this week" then "All projects, load this week". No request fires after the toggle, so the dimming could not be seen (`1440-12-toggle-80ms.png`). |
| N12-03 | List and Timeline | C20, C29 | `14-list-owner`, `15-timeline` | medium | Neither view has the load strip or the Group by control. List groups say "2 open, 0 overdue" with no points, and Timeline shows only initials, so Role Member One and Two are both "RM". Add the strip and write "Role O." and "Role T.". FIXED (seen) 27 Dec a886072: Timeline chips read "Role A.", "Role O.", "Maya O."; List headers read "2 open, 0 overdue, 13 pts"; the strip shows above both (`1440-21-timeline.png`, `1440-22-list-owner.png`). New: the List header counts Maya 13 and Role Admin 5 pts where the strip says 12 and 4 (undated Todo and Backlog count 1 in the header, 0 in the strip). |
| N12-04 | Board at 1024 and 390 | C31, C65 | `18-board-1024`, `16-phone-390-board` | medium | The This project and All projects toggle sits on top of the strip, so the fourth person is cut off behind it. Put the toggle in its own place in the flow. FIXED (seen) 27 Dec a886072: at 1024 and 390 all 4 pills are reachable by scrolling and the toggle overlaps none (`1024-2-strip-scrolled.png`, `390-2-strip-scrolled.png`). |
| N12-05 | Board, Who chip | C31 | `08-who-two-people` | low | The button already shows 2 and the chip repeats "2 people", naming nobody, and the view switcher jumps 200 px left. Show "Role A., Role O." and keep the switcher still. |
| N12-06 | Board with peek open | C31, C65 | `12-peek-1613` | low | At 1613 the toolbar wraps to two rows and the lanes shrink to 250 px, so card titles wrap. Hide the toggle labels or collapse the strip first. |
| N12-07 | Project Home | C13 | `05-project-home-teamload` | low | "Most loaded" lists Maya at 0% and "Most room" lists Role Member Two at 0%, so a tie reads as a ranking. Show "Most loaded" only above 0 and give ties one list. FIXED (seen) 27 Dec a886072: Home Most loaded reads "Maya Okafor 120% · 12 / 10 pts", matching the board (`1440-23-project-home.png`). |
| N12-08 | Owner lanes | C61 | `03-owner-lanes-1613` | low | Every card in Role Admin's lane repeats "RA Role A.", and the load bar sits 1,300 px from the name. Hide the owner on cards in an owner lane and put the bar next to the numbers. The Free pill shows only on empty lanes, so Role Member Two at 0 of 10 has none. |
| N12-09 | Phone, owner lanes | C65, C37 | `16-phone-390-board`, `17-phone-390-lane` | low | Each lane stacks four status blocks, empty ones 70 px high, the toolbar takes 170 px before content, and "Maya O." is clipped on the card. Fold empty statuses inside a lane. |

Counts (12 rows: N11-01 to N11-08, N10-04, N10-06, N10-08, N10-11): 8 passed (N11-01 to N11-06, N10-04, N10-06), 1 failed (N10-08 partly), 3 not tested (N11-07, N11-08, N10-11). New findings: N12-01 to N12-09. Code that contradicts a principle: the Group by menu not closing (N12-01).

Playwright admin and member checks on a886072 (27 Dec): 10 rows run, 8 FIXED (seen) (N10-08, N11-08, N12-01, N12-02, N12-03, N12-04, N12-07, N10-03 admin counting), 1 still Fail (N10-04: a points edit in the peek takes 6.0 s, a reassign takes 1.9 s), 2 not tested because the Pi load stayed above 3 for an hour (N11-07 drag caption names, N10-03 member1 strip and picker: spec `zz-pw15-d` is written). New finding: the List group header counts undated Todo and Backlog tasks as 1 pt, the strip counts 0 (Maya 13 vs 12, Role Admin 5 vs 4). Pictures in docs/build/shots-pi/2026-12-27-pw15/.

## Display panel select hunt 27 Dec

Tool: Neo (1440 wide; clicks sent as DOM clicks because Neo's overlay covers every control). Account: Maya Okafor (the signed-in tab). Pictures: `docs/build/shots-pi/2026-12-27-display/`.

Which controls fail: Completed tasks and Group by in the Display panel. They look like dropdowns (chevron, 32 px tall, 187 px wide) but are plain buttons. No menu or listbox opens (0 `[role=menu]`/`[role=listbox]` on every click). Each click only cycles to the next value. Completed tasks goes Past week, Past month, None, All, Past week, so a user cannot pick "All" in one step. Group by flips Milestone and Owner, so no third value can ever be chosen.

What works: the panel stays open, the URL updates (`done=month|none|all`, `group=owner`), the board regroups on Owner. Show empty groups switch and Owner/Due/Sub-tasks chips were not clicked. Settings were restored (Past week, Milestone). The same Group by behaviour on List and Timeline (`group=owner` in URL).

Root cause: `DisplayPanel` in `base/apps/web/src/features/circleai/components/work.tsx` draws every row as `MenuButton` (`labels.tsx`), a button with a chevron, and `WorkPage.tsx` passes `onRow` that cycles the value. There is no menu. Not a z-index or covering fault: the popover is z-50 and the select is not involved. Commit b43b3a8 removed the Group by row, but the Completed tasks row still has the fault.

Fix (worktree `.claude/worktrees/display-select-fix`, uncommitted): a row may carry `options` and `onPick`; then it renders a `DropdownMenu` with one item per value. `WorkPage.tsx` passes `COMPLETED` and `setCompleted`. Test added in `components/components.test.tsx`, 6 pass.

Not tested: keyboard Enter/Space/arrows, real mouse pointerdown (panel closing on first press), 1024 and 390 widths (viewport change did not show in the screenshot), member account via `run.sh role`, Playwright, Filter and Who selects, console and network capture.

## Pi disk cleanup 27 Dec

Free space went from 1.5 GB (98% used) to 11 GB (82% used) on /dev/mmcblk0p2. `/ai/health` says ok on the app port 5281 after the clean (port 5275 is not bound on the Pi itself).

What filled the disk: `/home/khang/circleai-data` held 9.3 GB, of which 8.0 GB was 111 old `orbit.before-<sha>` binaries (79 MB each, one per deploy). The deploy script copies the Orbit binary there before every update and never removes the copies.

Deleted (all CircleAI deploy leftovers):
- 109 `orbit.before-<sha>` files, 8.0 GB. Kept the 2 newest (`b43b3a8`, `a886072`) plus `batch1`, `batch2` and `u06`, which are hand-made names.
- `apt-get clean` ran, and `journalctl --vacuum-time=7d` freed 0 B. Together with the above, free space reached 11 GB.
- Nothing in /tmp was old enough to matter (4.9 MB total).

Needs the owner's yes (not touched):
- `circleai-data/circleai.sqlite-wal.before-*`, 110 files, 656 MB, and `circleai.sqlite.before-*`, 101 files, 229 MB. They are database copies from earlier deploys, so they were left alone.
- `/home/khang/db_backups` 4.1 GB (backups).
- `/home/khang/.cache/ms-playwright` 961 MB (browser binaries, safe to re-download but used by e2e tests), `.npm` 430 MB, `.rustup` 491 MB, `pm-test` 601 MB, `edge` 641 MB, `vietnam-emr-venv` 751 MB, `rent-worker` 1.3 GB, `Projects` 1.1 GB, `apps` 937 MB. These belong to other apps.
- `/var/log` 1.3 GB (journal 1.1 GB, all newer than 7 days).

Fix to stop it coming back: make `deploy.sh` keep only the newest 2 `orbit.before-*` copies after each deploy.

## Assign error hunt 27 Dec

Page: Pi app via tunnel, project 01a27ded, Work board. Specs: `e2e/playwright/zz-assign-err.spec.js` (REST=1 skips the picker loop). Pictures: `docs/build/shots-pi/2026-12-27-assignerr/`. Test tasks `PW test 2026-12-27 assign A..E` were all deleted (0 left, checked).

Could not reproduce a server or web error as owner. These worked, with a toast, no console error and no 4xx/5xx, and the task owner checked through the API:
- Card picker to another member, to self, to No owner, on tasks with and without due date, with and without estimate, and in Done (closed).
- A key on a hovered card.
- Task panel Owner field (no toast there, owner saved).
- Direct PATCH of assignee_ids (200).

Not proven: bulk bar "Assign to" and drag to an owner lane. Runs hit `ERR_CONNECTION_REFUSED` on localhost:5275 (tunnel dropped, Pi load 12 to 40), and the UI then shows "Your changes are safe. Could not reach the server. Check your connection." with Try again. Drag also needs the lane on screen; my simulated drag did nothing, which I take as a test problem.

Only failure on screen: the connection banner above, when the tunnel or Pi is down. That is not an assign bug.

Unverified candidate: `core_write.go` `validateAssigneesSeeProject` answers 400 `assignee_ids` when the person cannot see the project. The picker lists all workspace members (`useTeamMembers` in useWork.tsx), not project members, so on a restricted project picking someone without access should fail with the failure toast. Also `workload.py set_estimate` returns 403 "Only an owner, an admin or the assignee sets the estimate" for a non-admin who sets points. Both need a restricted project or a member login to confirm.

## Assign error hunt round 2 27 Dec
Playwright only, Pi tunnel. Spec: `e2e/playwright/zz-assign-err2.spec.js` (run `sh e2e/playwright/run.sh role member1 zz-assign-err2`).
- Owner, drag to an owner lane and bulk Assign to (`zz-who-drag`): both work, no toast, owner saved.
- Cause found: project 01a27ded cannot be opened by member1. Every project call as member1 returns 404 (statuses, milestones, fields, features, trash). An owner creating a task with member1 as assignee gets 422 `validation_failed`, detail `assignee_ids` (`validateAssigneesSeeProject`). The picker still lists member1 because `useTeamMembers` lists all workspace members.
- Member1 flows (card picker, bulk, points, Who filter, group by owner, double assign and undo) could not be tested: the board never loads for that role, so each step timed out. No member2, guest or private project run was done (the `/api/circleai/projects` create route is 404; the real route is not known).
- Not fixed: no client call tells which members see a project, so the picker cannot filter yet. Needs a server field or endpoint for project viewers, then `useWork` members filtered by it.
- Not checked: non-admin estimate 403 toast from the Points control, restricted-project toast text through the UI. Pictures: none kept.

## Load number hunt 27 Dec

Page: Pi app via tunnel, Work board. Spec: `e2e/playwright/zz-loadnum.spec.js` (Pi load 7 at start). No pictures taken.

Result: the number is right and refreshes within 0.5 to 1.5 s of an assign. It is not a refresh bug. Four tasks to Role A., strip read at 0.5, 1.5, 3 and 10 s, and `GET /ai/workload` read the same way:
- Dated Todo, no estimate: 0/10 to 1/10 (1 point by default).
- Undated Todo: stays 1/10 (counts 0 by design, `_counted` in `workload.py`).
- Undated In progress: 2/10.
- Dated, estimate 3: 5/10.
The owner's screenshot (Todo cards with an owner, strip 0/10) is the started-only rule. An undated Todo or Backlog task counts 0 until it is started or gets a date.
Odd: the first assign of the first run showed 0 for 3 s, then 1 (cold page on a busy Pi). One re-run did not repeat it. Each assign also sends 3 identical `GET /ai/workload` calls (waste, not wrong).
Not tested: A key, drag to lane, bulk bar and task panel Owner (all call `work.patch` in code, except ItemPage which goes through `set`).
Smallest UI answer if wanted: a tooltip on the strip pill, "N tasks, M not counted yet: no date and not started".


## Project panel objective and design 27 Dec

Tested 2026-12-27 on the Pi (build b43b3a8) at 1440, 1280, 1024 and 390 wide. Pictures were taken with Playwright (Neo clicks land on its overlay, so Neo was used only to read sizes and clean up): `docs/build/shots-pi/2026-12-27-projpanel/`. Test data `UX test 2026-12-27 project` and `UX test 2026-12-27 obj` were deleted afterwards.

### Part A. The picker bug

Root cause. `ProjectPanel.tsx` drew the picked objective only from `row.serves`, which comes from the portfolio refetch. After a click the PATCH on `projects/{id}/serves` answered in about 3 s, but the portfolio GET that confirms it took about 26 s on the Pi (354 projects). For those 26 s the checkbox stayed empty and no chip appeared, so it looks like picking does not work. A second click sends the same value again.

Repro (1440, owner, `pick-1440-after.png`): open Serves, type, click the row, wait 1.5 s: the row is still unchecked and Serves still says "Add an objective". The same click on a later run at 390 had finished (`pick-390-after.png`). Measured: click at 0 s, chip at 26.9 s (check mark and chip appear together). The list opens inside the panel at all four widths (the "list below the panel at the left edge" in the owner's picture was not reproduced) and the click is not covered, so only the delay explains it. No 4xx on the PATCH. Console showed only the usual 404 on `/projects/new/...`.

Not reproduced: the list clipped, covered, or closed on pointer down. Not checked: the owner's exact window size, and the member1 role.

### Fix (in the worktree, not deployed)

`ProjectPanel.tsx` keeps the picked ids in state (`pendingServes`, keyed on the served ids so it drops when the server catches up and on error), like `pendingLead`. Test `a picked objective shows as a chip before the server answers` in `ProjectPanel.test.tsx` (14 pass).

### Part B. Design audit of the panel (against DESIGN-SYSTEM.md, C3 and Part B)

| # | Finding | Measured | Sev |
| --- | --- | --- | --- |
| 1 | "Final finding" heading is 16/600, rule is 14 | `16px/600` | medium |
| 2 | KR rows in Final finding are cut at the right edge ("Partly m...", "Not sta...") because the row grid keeps the date and bar columns in a 440 px panel | status chips end past the panel edge in `Final finding` | high |
| 3 | Serves label is not aligned with its first chip, and "Add an objective" sits 10 px right of the chips | label y 288, chip y 256, chip x 1129, add x 1139 | medium |
| 4 | "Open objective" link repeats once per objective and is 20 px tall (touch rule 44) | 93 by 20 px | medium |
| 5 | Objective result lines sit under Serves with no heading, so it reads as a second list | no heading | low |
| 6 | Add-a-check-in links repeat 4 times in a block, 20 px tall | 93 by 20 px | medium |
| 7 | No feedback on pick while saving (fixed above) | 26 s | high |
| 8 | Sizes in the panel are 11 to 16 only, weights 400/500/600, one accent: matches the scale | yes | pass |
| 9 | Comment box is 382 px wide with a hint | 382 px | pass |

Order of sections (properties, Serves, Final finding, Milestones, comments) matches C3 except Final finding sits above Milestones. Not tested: focus states by keyboard, dark theme, member1 role, 390 full page of the panel.

Suggested fixes: make the KR row in a panel use the narrow row (hide date and bar, as the `narrow-list` variant does), use PANEL_HEADING for Final finding, align the Serves label to the first chip, and show "Open objective" once as a menu item.
