# Gap list from the live app on the Pi

Checked on 14 Dec 2026 in Neo at `http://localhost:5275`, signed in as Maya Okafor (workspace owner, project lead). Commit on the Pi: 339d13e (batch 1). Dates were checked with a new upload made at 06:47 local. No second account and no guest account.

A tick means the thing was done and seen working on the Pi. It does not mean every pixel matches the board. U07 to U18 were not rechecked after batch 1.

## Batch 1: what the builder left out

- Tasks already dated 1 day early keep that date. Older recordings count dates from their UTC day.
- U02: old links wait for the owner.
- Left out in U03: "All work" menu, "Select", the Grouping, Sub-grouping, Ordering and Show settings, Filter by Due, Feature, Source and Priority, saved views, PRD requirements, "From meetings". The panel keeps the page's field order.
- Left out in U04 and U05: "Ask Maya" on the no-access note, the 30-day audio deletion line (deletion is not built), "Edit" on draft rows, the meeting end time.
- Left out in U06: "Tell <name>", "Update that task". Comments on a proposal stay in the service and are not copied to the task.

## Builder notes: bug round and batch 2 (not checked on the Pi)

Bugs 1 to 9 have fixes. Bug 1: batch 1 never sent the meeting day from the browser. It does now, with one test from the upload form to the note screen. Bug 5: the cause is not confirmed. The database now uses WAL and the note load is tried once more.

Also changed since the gaps below were written: U04 audio player on the note; U06 panel under the header, Accept and Decline on phone rows, proposal comments of a meeting are copied to the task, a new task starts as "Todo"; U03 AI badge on tasks a proposal created.

Built, and what it leaves out:

- U07: left out guests by name in "Who is in this meeting?", the people of a series filled in, the 1:1 and busy boards as drawn, real tests on Edge and iPad Safari. Pieces that wait for the network are kept in memory only.
- U08: left out Share, the More menu, scope Rename, comments on a scope line or milestone, "Objectives and value" (waits for L4), "Accept all" for scope from a meeting, decisions under "Since the last meeting" (U10). An owner or admin stands in for the project lead.
- U09: left out task links and Roadmap (owner), the milestone diamond and drag on the timeline (the due date field in the panel changes a date), the "Today" button, board grouping by anything but status.
- U12: left out audio deletion and its timer (no clip cutter exists, so proof clips would be lost; K19), the remote model addresses (no model exists), the server check command, the guest view. The export is built while the request waits.
- U03 still left out: the list at the top of this file, plus "At risk" line on the feature page, linked tasks, file upload, "Propose tasks". U05 "Edit" on draft rows. U04 meeting end time.

## Fix first (bugs seen)

1. Spoken dates still resolve one day early. A new recording made 14 Dec at 06:47 (UTC: 13 Dec) shows "tomorrow: Mon 14 Dec" and "in two days: Tue 15 Dec". "by Friday" and "December 30" are right.
2. The side panel on Work is cut off on the right: 52 px at 1440, more at 1024. With it open, task names shrink to nothing and "Blocked" overlaps the owner and date.
3. Accept once returned 401. The app showed "Sign in first" and "CircleAI is unavailable", then opened My tasks. Nothing was accepted. A second try worked. `/api/v1/auth/me` took 22 to 27 seconds then.
4. "Confirm names" took 110 seconds.
5. The first load of a new note returned 500 after 34 seconds. "The note could not load" showed, and "Try again" worked.
6. Undo stays on an open task page after you change the task. It goes only after you leave and reopen the page.
7. At 1024 and 768 on Work, the "+" button covers the count "11 of 11", and the list scrolls sideways.
8. At 1024 and 390, the Inbox group header wraps into a narrow column. At 390 the sample warning text spills out of its box.
9. Small: "1 wait for a decision" should read "1 waits". Draft quote chips read "Speaker, 00:00" with no number. A feature page offers a "Feature" field.

Slow, with nothing on screen to show work: a proposal comment took 43 seconds. A new feature took over 30 seconds to appear. Accept now takes about 10 seconds and Undo 3.

Fixed and seen: task page Due and Start, "New feature" (made once, no error), proposals for older recordings, feature row children, the proof sentence on an accepted task, no Status or Due on a feature, upload progress, the space in the declined row, and full names on Work at 1024 with no panel open.

## U01 Skeleton, sign-in, reader rules

- [x] One address serves the app and `/ai/health`.
- [x] The service knows the signed-in member.
- [x] Signed out shows a sign-in page titled "CircleAI".
- [ ] Service tests: not checked: cannot be seen in the app.
- [ ] `audit_events` is insert only: not checked: database rule.

## U02 Look and shell

- [ ] Shell-default-1440: partial: Inbox count, Record, My tasks and projects work. Extra bell, Chat, Docs and Views. No docs in the project tree.
- [x] Shell-default-1024: full sidebar, 44 px rows.
- [x] Shell-rail-panel-1024: rail with 44 px buttons and Inbox badge when the panel is open.
- [x] Shell-portrait-768: the rail works and the task panel covers the width. Panel content differs (see U03).
- [x] Shell-phone-390: bottom bar with Inbox, Record and My tasks matches. Row buttons are listed under U06.
- [ ] Shell-guest-1024: not checked: no guest account.
- [ ] Components-actions-1440: not checked: no component gallery seen in the app. The same holds for the 9 lines below.
- [ ] Components-create-1440: not checked: no gallery.
- [ ] Components-inputs-1440: not checked: no gallery.
- [ ] Components-labels-1440: not checked: no gallery.
- [ ] Components-lists-1440: not checked: no gallery.
- [ ] Components-memory-and-ask-1440: not checked: no gallery.
- [ ] Components-okr-1440: not checked: no gallery.
- [ ] Components-overlays-1440: not checked: no gallery.
- [ ] Components-proof-and-ai-1440: not checked: no gallery.
- [ ] Components-states-1440 and Components-work-1440: not checked: no gallery.
- [x] No Orbit name or logo on the screens visited. Settings shows "CircleAI v0.6.0".

## U03 Work and task pages

- [ ] Work-list-1440: partial: milestones, features, counts, progress, overdue, Blocked, Filter (Status, Owner, Milestone) and Display work. No "All work" menu, Select, At risk, AI badges or link chips.
- [ ] Work-list-1024: partial: names are full. The "+" covers the progress count (bug 7).
- [ ] Work-list-panel-1440: partial: a row opens a side panel with "Open full page". The panel is cut off (bug 2). Fields sit below the comments.
- [x] Work-empty-1440: "No work yet" with "New task" on the General project.
- [ ] Work-empty-ai-off-1440: not checked: AI-off switch not tried.
- [ ] TaskPage-default-1440: partial: sub-tasks, comments, activity, Status, Owner, Due, Start, Feature, Milestone and "Added by" work. No linked tasks, link to requirement or file upload.
- [ ] TaskPage-default-1024: partial: two columns and the full title work. Same missing parts as 1440.
- [ ] TaskPage-links-1440: missing: no links.
- [ ] Feature-default-1440: partial: title, progress, Breakdown, comments and a PRD text that saves work. No Status or Due now. No At risk line, "Propose tasks", "From meetings" or requirement list.
- [ ] Feature-default-1024: not checked: only 1440 opened.
- [x] Feature-new-1440: "New feature" made "Verify test feature 2" with no error and no extra task. It was slow to appear.
- [ ] Create-task-row-1024: not checked at 1024. The row works at 1440.
- [x] Add a task from the feature page. It takes the feature and milestone.
- [x] Add a sub-task and tick it. The parent then showed "Done" though nobody set it.
- [x] Post a comment.
- [x] Work and tasks can be used by hand with no model.
- [x] One task page only: My tasks and Search open the new task page.
- [ ] Counts leave out features and sub-tasks (D102): partial: a new feature did not raise the task count. Sub-tasks not checked.
- [ ] "At risk" (D33, D89): missing on the screens seen.
- [ ] A link loop is refused: not checked: no links.
- [ ] Deleting a feature detaches its tasks: not checked: nothing was deleted.

## U04 Upload and transcript

- [x] Flow-05-upload-recording: choose a file, title, project, consent, upload, transcript (sample text).
- [ ] Record-processing-1440: partial: progress now climbs to 100%. The board's time estimate and processing row were not seen.
- [ ] Note-default-1440: partial: title, date, speakers, task table, summary and transcript work. No audio player bar or decisions list seen.
- [ ] Note-default-1024: partial: opened and the transcript works. Same missing parts as 1440.
- [ ] Note-transcript-1440: partial: lines, time links and the speaker change menu work. The pressed line highlights, but its sound was not measured.
- [ ] Note-error-1440: partial: a load error with "Try again" worked once (bug 5). The failed transcript state was not seen.
- [ ] Note-no-access-1440: not checked: one account only.

## U05 Speaker names

- [x] Note-speakers-1440: "Play sample" plays, pick a name per voice, then "Confirm names" (slow, bug 4).
- [x] Note-drafts-1440: before names are confirmed, the note lists 4 drafts with owner and due date.
- [ ] Note-two-voices-1440: not checked: the sample has 3 voices.
- [x] One tap per voice for known names.

## U06 Proposals, inbox, proof and undo

Boards:

- [ ] Inbox-default-1440: partial: tabs, rows, panel, proof, "Play 10 seconds" (stops by itself) and "Add a comment" work. The panel starts under the tabs, not the header.
- [ ] Inbox-default-1024: partial: rail, list, panel, Play and comment field are there. The panel starts under the tabs. The group header wraps (bug 8).
- [ ] Inbox-applied-1440: partial: rows, badges, quote and footer note work. Play and comment are only on the task page that a row opens.
- [ ] Inbox-declined-1440: partial: "Declined N", reason, "Undone" and Restore work. No "Tell <name> again" or guest mark.
- [ ] Inbox-date-change-1440: not checked: the sample makes no milestone date change.
- [ ] Inbox-mentions-1440: partial: only the empty text "Nobody has mentioned you." was seen. No second account.
- [x] Inbox-empty-1440: tabs with no numbers, one title, no button. The title sits about 90 px under the tabs (board: 48).
- [x] TaskPage-proposed-1440: the task name on a note opens it, with Accept, Edit, Decline, proof, Play, comments and "Added by".
- [x] TaskPage-undo-1440: "Applied by AI", proof, Play button, Undo, Due, activity and "Added by" show. A new task starts as "Backlog" (board: "To do").

Flow-07 and rules:

- [x] One click on Inbox opens "To decide" with row 1 and its panel.
- [x] Accept takes one click and the next row is selected.
- [x] The accepted row stays for the visit as "Accepted" with Undo (D36).
- [x] Edit opens title, owner and due date filled in, then accept uses the new title.
- [x] Decline asks for an optional reason and moves the item to "Declined".
- [ ] The speaker sees "Declined by <name>": not checked: no second account.
- [x] Restore brings a declined proposal back.
- [x] The speaker's own item is applied alone. Other people's items wait.
- [x] Nothing is applied before speaker names are confirmed.
- [x] Accepted and applied items are real tasks in the project, with owner and due date.
- [x] Undo removes a new task.
- [x] After Undo the row reads "Undone" with "Restore" in place.
- [x] Undo ends after a status change: "Undo ended when a person changed the task."
- [ ] Undo button on the open task page goes away after the change: partial: it stays until the page is reopened (bug 6).
- [x] Up and Down move between rows. Enter focuses the main button.
- [x] Focus moves to the next row after accept, and "Accepted. Daniel has the task." is announced.
- [x] No "Accept all".
- [ ] A likely duplicate offers "Update that task": not checked: the sample has none.
- [ ] Only the lead or the owner can accept, checked by the server: not checked: one account.
- [ ] Private 1:1 and guest views of proofs: not checked: no other accounts.
- [ ] Project AI off stops new proposals: not checked: switch not tried.
- [ ] Deleted recording leaves "Source deleted": not checked: nothing was deleted.
- [ ] Header "waiting N days, first due in N days": partial: today's groups show only "first due". Every group was from today.
- [ ] Notice to the person accepted for, and no second email: not checked: one account, no mail.

## U07 Record in browser and phone

- [ ] Record-default-1440: missing: "Record" opens the upload page.
- [ ] Record-bar-1440: missing.
- [ ] Record-bar-1024: missing.
- [ ] Record-error-mic-1440: missing.
- [ ] Record-tab-silent-1440: missing.
- [ ] Record-safari-1024: missing.
- [ ] Record-notice-member-1440: missing.
- [ ] Record-phone-record-390: missing: bottom bar button only.
- [ ] Record-phone-recording-390: missing.
- [ ] Inbox-default-390: partial: list, tabs and bottom bar work. Rows have no Accept or Decline buttons, which the phone shell board shows.

## U08 Home and scope

- [ ] Home-default-1440: missing: Home tab is blank.
- [ ] Home-default-1024, Home-panel-1024, Home-portrait-768: missing.
- [ ] Home-accepted-1440, Home-no-milestones-1440, Home-ai-off-1440: missing.
- [ ] Scope-list-1440 and Scope-list-1024: missing: no scope page. Context tab is blank.
- [ ] Scope-move-note-1440: missing.

## U09 Board, timeline, links, roadmap

- [ ] Work-board-1440 and Work-board-1024: missing: "Board" opens the old task list.
- [ ] Work-board-drag-1440: missing.
- [ ] Work-timeline-1440 and Work-timeline-links-1440: missing: "Timeline" opens the same old list.
- [ ] Roadmap-default-1440, Roadmap-default-1024, Roadmap-no-links-1440: missing: Roadmap tab is blank.

## U10 Decisions

- [ ] Decisions-project-1440 and -1024: missing: tab is blank.
- [ ] Decisions-all-1440: missing.
- [ ] Decisions-project-panel-1440, -empty-1440, -ai-off-1440: missing.

## U11 Guest

- [ ] Flow-11-share-with-guest: not checked: no guest account, and no share control seen.
- [ ] Home-guest-1024, Work-guest-view-link-1024, TaskPage-guest-1024, Feature-guest-1024, Note-guest-1440: not checked: no guest account.

## U12 Privacy, audit, export, deletion

- [ ] Setup-privacy-default-1440 and -1024: missing: no privacy page in Settings.
- [ ] Setup-privacy-audit-all-1440: missing: no audit log page.
- [ ] Setup-privacy-exporting-1440: partial: the old Export page exists. Not run, so it is unknown whether it holds recordings.
- [ ] Data map page: missing.
- [ ] Timed deletion of audio: not checked: no setting seen.

## U13 Sign-up, self-host, invites

- [ ] Setup-hosted-sign-up-1440 and Flow-01: not checked: no sign-up link seen on sign-in.
- [ ] Setup-self-host-setup-1440 and Flow-02: not checked: needs a fresh server.
- [ ] Setup-data-check-1440: not checked: needs a fresh server.
- [ ] Setup-invite-1440 and Flow-03: partial: Members has "Invite a member" (old form). Not sent.

## U14 My tasks, activity, notes list, 1:1, voice memo

- [ ] Tasks-mytasks-default-1440: partial: a list by status works, in the old layout.
- [ ] Notes-list-default-1440: partial: the project Notes tab lists notes with type filters. No workspace list.
- [ ] Notes-activity-default-1440 and -private-1440: missing: Activity tab is blank.
- [ ] Note-1on1-1440 and Work-private-1on1-1440: not checked: no 1:1 made.
- [ ] Flow-13: not checked: no voice memo made.

## U15 Templates and new project

- [ ] Templates-1440 and -1024: missing.
- [ ] Create-project-1440: partial: dialog has name and access only, no templates.
- [ ] Create-project-ai-off-1024: not checked: AI-off switch not tried.
- [ ] Create-palette-1440: partial: Ctrl K offers New task, Upload a recording, New note, and finds tasks.
- [ ] Create-error-1440: not checked: no error forced.

## U16 Search and memory

- [ ] Memory-default-1440 and -1024, -ai-off, -empty, -error, -no-access: missing: no Memory page.

## U17 Ask

- [ ] Ask-answer-1440 and -1024, Ask-sources-first, Ask-check-failed, Ask-audience-check, Ask-error, Ask-ai-off: missing: no Ask page.

## U18 Objectives, portfolio, insights

- [ ] Portfolio-default-1440 and -1024: missing.
- [ ] Objectives-default-1440, -1024, Objectives-close-quarter-1440: missing.
- [ ] Insights-default-1440 and -1024: missing.
- [ ] Home-value-panel-1440: missing.

## Version 1 items from PROPOSAL.md that no unit fully covers

- [ ] Projects, tasks and docs in English and Vietnamese: not checked: only English seen, Docs not opened.
- [x] Upload a file from a phone or watch recorder (form says so, a .wav worked).
- [x] Consent checkbox before upload.
- [ ] Recording indicator: missing with browser recording (U07).
- [ ] Separate task extraction for meeting, 1:1 and voice memo: not checked: sample output only.
- [ ] Comments, mentions, one activity feed per project: partial: comments work. Mentions not checked. No feed.
- [ ] No chat (ruling 21): partial: "Chat" is in the sidebar. Ask the owner if it stays.
- [ ] 44 px targets on iPad: partial: true on the Inbox at 1024. Other screens not measured.
- [ ] Recording in iPad Safari: missing with U07.

## Implement next

Fix the bugs above first. Then, in the plan's merge order:

1. U04: audio player, decisions on the note page, processing estimate, failed transcript and no-access states, meeting end time.
2. U03: "All work" menu, Select, grouping and ordering settings, more filters, saved views, At risk, AI badges, linked tasks, requirement links, file upload, feature requirements, "Propose tasks" and "From meetings".
3. U05: "Edit" on draft rows.
4. U06: panel under the header, Accept and Decline on phone rows, "Tell <name> again", "Update that task", copy proposal comments to the task.
5. U07: browser recording, indicator, errors, phone screens.
6. U08: Home and scope.
7. U09: Board and Timeline views (links wait for the owner).
8. U12: privacy page, audit log, data map, export check.
9. U14: notes list, activity feed, 1:1, voice memo, My tasks layout.
10. U15: templates and new project.
11. U18: portfolio, objectives, insights without AI text.
12. U11: guest screens.
13. U13: sign-up, self-host, invite screens.

U02 has nothing left to build now. The guest shell needs a guest account, and old links wait for the owner.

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
- Deletion, retention and upload size (K19).
- U09 task links and roadmap links (marked open in SPEC).
- U10 Decisions (marked open).
- Whether Chat, Docs and Views stay.

## Test data left on the Pi

All in "Meridian patient portal". Nothing that existed before was deleted. One seeded view changed: the M3 count now includes the items below.

- Feature "Verify test feature", with task "Verify test task" (Done) and sub-task and comment. I tried to set its due date to 20 Dec and do not know if it saved.
- Stray plain task "Verify test feature" (bug 3).
- Two notes "Verify test" with speakers named Maya, Daniel and Thu.
- Task "Verify test privacy page" (In Progress, due 30 Dec).
- One waiting proposal "Book the meeting room for the demo" for Thu.
- Two undone proposals in the Declined fold.
- Added on 339d13e: note "Verify test" made at 06:47, its comment, and its AI task "Send the revised quote to the client" (now In Progress, due 18 Dec).
- Added on 339d13e: feature "Verify test feature 2" and the text "Verify test requirement" on "Verify test feature".
- The Inbox now holds 8 waiting proposals from the test recordings.
