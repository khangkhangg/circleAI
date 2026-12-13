# Gap list from the live app on the Pi

Checked on 14 Dec 2026 in Neo at `http://localhost:5275`, signed in as Maya Okafor (workspace owner, project lead). Commit on the Pi: 87be7a7. No second account and no guest account.

A tick means the thing was done and seen working on the Pi. It does not mean every pixel matches the board. Most lines checked before the update are for screens that U06 did not add.

## Batch 1 notes, not yet seen on the Pi

No box is ticked, because only the verifier ticks. Restart the service after the update, so that the new migration runs and older recordings get proposals.

- Bugs 1 to 11 have code changes. Tasks already dated 1 day early keep that date. Older recordings count dates from their UTC day.
- Bug 3 has no found cause for the 500. A failed feature is now removed, and a message stays on screen. A task written by a failed create cannot be removed, so check the list.
- Bug 4 no longer waits for every list to load again. The server's own time on the Pi was not measured.
- U02: the phone bottom bar and the full-width panel at 768 looked like the boards in the preview. No shell code changed. Old links wait for the owner.
- Left out in U03: "All work" menu, "Select", the Grouping, Sub-grouping, Ordering and Show settings, Filter by Due, Feature, Source and Priority, saved views, PRD requirements, "From meetings". The panel keeps the page's field order.
- Left out in U04 and U05: "Ask Maya" on the no-access note, the 30-day audio deletion line (deletion is not built), "Edit" on draft rows, the meeting end time.
- Left out in U06: "Tell <name>", "Update that task". Comments on a proposal stay in the service and are not copied to the task.

## Fix first (bugs seen)

1. Spoken dates resolve one day early. A recording made 14 Dec at 05:41 shows "tomorrow: Mon 14 Dec" and "in two days: Tue 15 Dec". The likely cause is that the day is taken in UTC.
2. The CircleAI task page shows Due and Start as empty (`mm/dd/yyyy`) when the task has a date. Work list shows the date.
3. "New feature" on Work once returned 500 with no message on screen. It still made a feature and also a stray plain task with the same name.
4. Accept took 1 to 2 minutes. Only the greyed buttons show that anything is happening. Undo took 28 seconds with no change on screen.
5. At 1024, Work list names shrink to "B..." and "S..." beside "Blocked". The task title is cut off on the task page.
6. A recording uploaded before the update gave no proposals after its names were confirmed.
7. Expanding a feature row on Work showed no child row, though it counts "1 of 1".
8. The proof on an accepted task says "Daniel Reyes asked you in the meeting", but his line asked nobody.
9. The feature page shows Status and Due. The spec says a feature has neither.
10. Upload progress stayed at 0% for the whole upload.
11. The declined row reads "Restore until Wed 13 Jan 2027.Verify test", with no space before the reason.

Page loads often take 10 seconds, and some took more than 2 minutes.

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
- [ ] Shell-portrait-768: partial: rail works on Inbox. Board not compared.
- [ ] Shell-phone-390: partial: bottom bar with Inbox, Record, My tasks works. Board not compared.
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

- [ ] Work-list-1440: partial: milestones, counts, progress, overdue and Blocked work. No "All work" menu, Filter, Display, Select, At risk, AI badges or link chips. A row opens a full page.
- [ ] Work-list-1024: partial: names are cut (bug 5).
- [ ] Work-list-panel-1440: missing: no side panel.
- [x] Work-empty-1440: "No work yet" with "New task" on the General project.
- [ ] Work-empty-ai-off-1440: not checked: AI-off switch not tried.
- [ ] TaskPage-default-1440: partial: sub-tasks, comments, Status, Owner, Feature, Milestone work. Due and Start show empty. No "Link to requirement", linked tasks, "Added by", activity feed or file upload. Seeded tasks have no feature.
- [ ] TaskPage-default-1024: partial: two columns work. Title is cut.
- [ ] TaskPage-links-1440: missing: no links.
- [ ] Feature-default-1440: partial: title, progress, Breakdown, comments work. No At risk line, "Propose tasks", "From meetings" or PRD document with requirements. Shows Status and Due.
- [ ] Feature-default-1024: not checked: only 1440 opened.
- [ ] Feature-new-1440: partial: a feature can be made, with bug 3.
- [ ] Create-task-row-1024: not checked at 1024. The row works at 1440.
- [x] Add a task from the feature page. It takes the feature and milestone.
- [x] Add a sub-task and tick it. The parent then showed "Done" though nobody set it.
- [x] Post a comment.
- [x] Work and tasks can be used by hand with no model.
- [ ] One task page only: partial: My tasks and Search open the old page at `/tasks/MER-37`.
- [ ] Counts leave out features and sub-tasks (D102): not checked: the stray task from bug 3 spoiled the count.
- [ ] "At risk" (D33, D89): missing on the screens seen.
- [ ] A link loop is refused: not checked: no links.
- [ ] Deleting a feature detaches its tasks: not checked: nothing was deleted.

## U04 Upload and transcript

- [x] Flow-05-upload-recording: choose a file, title, project, consent, upload, transcript (sample text).
- [ ] Record-processing-1440: partial: a bar shows and stays at 0%.
- [ ] Note-default-1440: partial: title, date, speakers, transcript. No summary, audio player or tasks from the note.
- [ ] Note-default-1024: not checked: not opened.
- [ ] Note-transcript-1440: partial: lines and speaker change menu shown. Menu and playback not tried.
- [ ] Note-error-1440: not checked: no upload failed.
- [ ] Note-no-access-1440: not checked: one account only.

## U05 Speaker names

- [x] Note-speakers-1440: pick a name per voice, then "Confirm names". Earlier names are offered as chips.
- [ ] Note-drafts-1440: missing: the note shows no drafts. Proposals show only in Inbox.
- [ ] Note-two-voices-1440: not checked: the sample has 3 voices.
- [x] One tap per voice for known names.

## U06 Proposals, inbox, proof and undo

Boards:

- [ ] Inbox-default-1440: partial: tabs with counts, group header, rows, open panel, proof, fields, transcript with the quoted line marked, pinned buttons all work. No "Play 10 seconds", no "Add a comment". The panel starts under the tabs, not the header.
- [ ] Inbox-default-1024: partial: rail, list, 400 px panel and 44 px targets work. No Play, no comment field.
- [ ] Inbox-applied-1440: partial: rows, badges, quote, Undo and footer note work. Row click opens the task page.
- [ ] Inbox-declined-1440: partial: "Declined N, Restore for 30 days", "Declined by Maya" and Restore work. No "Tell <name> again" or guest mark.
- [ ] Inbox-date-change-1440: not checked: the sample makes no milestone date change.
- [ ] Inbox-mentions-1440: partial: only the empty text "Nobody has mentioned you." was seen. No second account.
- [x] Inbox-empty-1440: tabs with no numbers, one title, no button. The title sits about 90 px under the tabs (board: 48).
- [ ] TaskPage-proposed-1440: missing: a proposal has no task page. Not checked as the named owner.
- [ ] TaskPage-undo-1440: partial: "Applied by AI", "You said this about your own work", proof, Undo and "Undo removes this task." work. No Play, activity time or "Added by". Status is "Backlog" (board: "To do"). Due shows empty.

Flow-07 and rules:

- [x] One click on Inbox opens "To decide" with row 1 and its panel.
- [x] Accept takes one click and the next row is selected.
- [ ] The accepted row stays for the visit as "Accepted" with Undo (D36): partial: it leaves at once and shows under "Applied by AI" as "Accepted by Maya" with Undo.
- [x] Edit opens title, owner and due date filled in, then accept uses the new title.
- [x] Decline asks for an optional reason and moves the item to "Declined".
- [ ] The speaker sees "Declined by <name>": not checked: no second account.
- [x] Restore brings a declined proposal back.
- [x] The speaker's own item is applied alone. Other people's items wait.
- [x] Nothing is applied before speaker names are confirmed.
- [x] Accepted and applied items are real tasks in the project, with owner and due date.
- [x] Undo removes a new task.
- [ ] After Undo the row reads "Undone" with "Restore" in place: partial: it moves into the "Declined" fold.
- [x] Undo ends after a status change: "Undo ended when a person changed the task."
- [ ] Undo button on the open task page goes away after the change: partial: it stayed until the page was left.
- [x] Up and Down move between rows. Enter focuses the main button.
- [ ] Focus moves to the next row after accept, and "Accepted. ... has the task." is announced: missing: focus fell to the page and no message was found.
- [x] No "Accept all".
- [ ] A likely duplicate offers "Update that task": not checked: the sample has none.
- [ ] Only the lead or the owner can accept, checked by the server: not checked: one account.
- [ ] Private 1:1 and guest views of proofs: not checked: no other accounts.
- [ ] Project AI off stops new proposals: not checked: switch not tried.
- [ ] Deleted recording leaves "Source deleted": not checked: nothing was deleted.
- [ ] Header "waiting N days, first due in N days": partial: a same-day upload reads "waiting 1 day" and "first due in 0 days".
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
- [x] Inbox-default-390: list, bottom bar and full-screen proposal work. Board not compared.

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

In the plan's merge order. Bug numbers are from "Fix first".

1. U02: compare 768 and 390 shell with the boards. Decide what old links stay after the owner answers (see below).
2. U04: bug 10. Note page summary, tasks from the note, audio player. Error and no-access states.
3. U03: bugs 2, 3, 5, 7 and 9. One task page only. Side panel. Filter, Display, At risk, feature PRD, "Added by" and activity.
4. U05: drafts on the note page. Give older recordings their proposals (bug 6).
5. U06: bugs 1, 4, 8 and 11. "Add a comment" in the panel. "Play 10 seconds". Accepted and Undone rows that stay in place. Focus and announcement after accept. A task view for a proposal.
6. U07: browser recording, indicator, errors, phone screens.
7. U08: Home and scope.
8. U09: Board and Timeline views (links wait for the owner).
9. U12: privacy page, audit log, data map, export check.
10. U14: notes list, activity feed, 1:1, voice memo, My tasks layout.
11. U15: templates and new project.
12. U18: portfolio, objectives, insights without AI text.
13. U11: guest screens.
14. U13: sign-up, self-host, invite screens.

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
