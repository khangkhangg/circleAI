# GAPS status A, lines 1-4000, 31 Dec 2026

## Refresh 2 Jan 2027

Checked against the current working tree (includes unpushed work), not git HEAD. Code was only read, nothing was changed or run. Each row that changed is marked in its table: the Status cell is new and the Evidence cell ends with `2 Jan:` and the reason. Rows with no `2 Jan:` note keep their 31 Dec status and evidence. The old UNCLEAR status is now OPEN (needs Pi, browser, model key or a second person). BY DESIGN counts as WONT. NEEDS OWNER means the row waits for a decision, a key or an action only the owner can make.

Builders GB, GA2, GC1, GC2 and H1-H4 (1 Jan, in GAPS.md lines 10550 to 10720) found many rows already built. I re-checked each claim I used by reading the named file.

| Status | Before (31 Dec) | After (2 Jan) |
|---|---|---|
| DONE | 36 | 46 |
| PARTLY | 8 | 3 |
| OPEN | 23 | 12 |
| NEEDS OWNER | 0 | 6 |
| WONT | 6 | 6 |
| Rows counted | 73 | 73 |

Rows with a malformed status cell are not counted. The Top lists further down are from 31 Dec and are out of date. The open work is in `GAPS-REMAINING-2-Jan.md`.


Read-only pass. No code was changed and no browser or Pi was used. Statuses come from searching the code, not from the "fixed" notes. HEAD is e698eee.

Limit: GAPS.md has about 1,000 table rows in this range. I checked every unticked box, every "not built" line and all 52 high severity rows. The 207 medium and low rows are one grouped row. Many UNCLEAR rows need a browser or a second member, which this pass cannot use.

## Summary (31 Dec, before the refresh)

| Section | DONE | PARTLY | OPEN | WONT | UNCLEAR | SKIPPED | Rows |
|---|---|---|---|---|---|---|---|
| A | 4 | 3 | 1 | 1 | 8 | 0 | 17 |
| B | 15 | 2 | 5 | 5 | 3 | 0 | 30 |
| C | 17 | 3 | 0 | 0 | 5 | 0 | 25 |
| D | 0 | 0 | 0 | 0 | 1 | 1 | 2 |
| Total | 36 | 8 | 6 | 6 | 17 | 1 | 74 |

## A. Unticked boxes, GAPS.md lines 78-359 (54 boxes, grouped)

| Id or line | Title | Status | Evidence | Size and owner decision |
|---|---|---|---|---|
| 78, 286 | Chat, Docs, Views, bell can be switched off on Settings | WONT | GAPS.md:19 decided all stay on; no change |  |
| 84-93 | Components gallery rows (10 boxes) | OPEN | Gallery is dev build only; not run in this pass 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S, none: run a dev build once |
| 83,144,146,158,170-172,216,241-244,285 | Guest, declined, mentions, private 1:1, only-lead-accepts checks | OPEN | Need a second member or guest; code not traced 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | M, needs a second member |
| 181-188 | Record bar, tab silent, Safari, phone recording (microphone) | OPEN | base/apps/web/src/features/circleai/record/capture.test.ts:60 and Record.test.tsx:33 use a fake recorder only 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | M, needs a microphone and an iPad |
| 123,124,134,145,195,262 | Rows that need a real model key (minutes, decisions, 2 voices, Ask answers) | NEEDS OWNER | Sample path only 2 Jan: needs a real model key | M, needs a real key |
| 118 | Deleting a feature detaches its tasks | DONE | base/apps/web/src/features/circleai/work/work.test.ts:35 "every task of a feature is detached before the feature is deleted" | live delete still needs owner approval |
| 174 | Deleted recording shows "Source deleted" | DONE | service/circleai/retention.py:17-61 (audio_deleted_at, sweep) |  |
| 175 | Header "waiting N days, first due in N days" | OPEN | Needs a day of real data 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| 223 | Setup privacy, file download | OPEN | Owner must approve a download 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S, owner approval |
| 225 | Timed deletion of audio | DONE | service/circleai/retention.py:25,42,61; api.py:1101 hourly thread | owner picks a real period |
| 229,230 | Hosted sign-up and self-host setup | PARTLY | base/server/internal/app/mount_billing.go:35 says sign-up needs a saved system email; no hosted run done | M, needs a hosted server and email |
| 231,232 | Fresh server data check, invite email | OPEN | Needs fresh server and real email 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | M |
| 288 | Recording in iPad Safari | OPEN | push.test.ts:21-30 only checks user-agent strings 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | M, needs an iPad |
| 806 | Mechanical t() pass on Orbit Tasks and Settings | DONE | GAPS.md:2691 says 31 files wrapped in lazy(); lazyT.test.ts scans only features/circleai, tasks, settings 2 Jan: lazyT.test.ts scans features, components and app | S |
| 3356 | Public link: captcha, honeypot, email check, held, Spam tab | DONE | captcha service/circleai/intake.py:443,465; honeypot :458; email verify :235,427. No Spam tab or held list found 2 Jan: web/intake/spamTab.tsx and TicketsTab.tsx | M, none |
| 3358 | Email to the submitter | DONE | service/circleai/intake.py:224 _send, :241 submitter_email |  |
| 3359 | Chat card stays in step when ticket moves; thread replies as comments; Create a channel | NEEDS OWNER | No "Create a channel" string in code 2 Jan: bot sender for chat card and Go chat change | M, none |

## B. Declared "not built" or "not done" lines in builder notes (lines 24-3738)

| Id or line | Title | Status | Evidence | Size and owner decision |
|---|---|---|---|---|
| 125 | Task to key result link | WONT | GAPS.md:24 decision: needs Go base table; no kr_tasks in code | L, owner decided no |
| 123 | Project description field | WONT | GAPS.md:25 decision; service projects have no description field | L, needs Go field |
| SPEC v2 | Interviews note type | WONT | GAPS.md:26 decision: template covers it |  |
| U15 | Save as template, New template | DONE | base/apps/web/src/features/circleai/templates/TemplateForm.tsx:51, TemplatesPage.tsx:68 |  |
| U03 | Saved views in the All work menu | DONE | base/apps/web/src/features/circleai/work/savedViews.ts:3-12 |  |
| U03 | Waits on and Blocks chips on rows and board | DONE | base/apps/web/src/features/circleai/components/lists.tsx:128, components/work.tsx:273 |  |
| U13 | Tasks timeline (week, month, quarter) | DONE | base/apps/web/src/features/circleai/fixes.test.tsx:186 renders TimelineView |  |
| U18 | Objective rows with timeline bars | DONE | base/apps/web/src/features/circleai/components/lists.tsx:192, okr.test.tsx:8 |  |
| U16 | Ask: Send to a person | DONE | base/apps/web/src/features/circleai/ask/AskExtras.tsx:113-132 |  |
| U16 | Ask: Go deeper, Stop, Put in the doc | DONE | base/apps/web/src/features/circleai/ask/AskPage.tsx:190-206, AskExtras.tsx:80-93 |  |
| 2705 | Slash menu "Template..." item | DONE | base/apps/web/src/features/circleai/work/DescriptionField.tsx:103 |  |
| 2705 | Rich comment composer on tasks | DONE | Composer exists for docs: docs/comments/CommentComposer.test.tsx:6; task box is a growing line (GAPS.md:2683) 2 Jan: work/ItemPage.tsx uses TaskCommentComposer | S, none |
| 2705 | "PRD" label for templated features | DONE | No PRD label in feature rows 2 Jan: work/ItemPage.tsx feature link row, doclines.test.ts | S, none |
| 2685 | Drag grip on list rows | WONT | GAPS.md:2685: no drag reorder exists |  |
| 2698 | Feature counts from the API (76), findings 77, 83-86 | DONE | Listed "not done" at GAPS.md:2698; not traced further 2 Jan: service/circleai/work.py feature_counts | M, none |
| 3738 | 30-day audio deletion job | DONE | service/circleai/retention.py:25-61 |  |
| 3184 (233) | Notice to the recorder when proposals wait | DONE | service/circleai/inbox.py:148; tests/test_inbox.py:175 |  |
| Gap-3 | Blocked-by-links quiet mark | DONE | base/apps/web/src/features/circleai/vi.ts:880; planning/ProjectsPage.test.tsx:42 |  |
| Gap-4 | Overdue outside current milestone makes row At risk | DONE | service/circleai/portfolio.py:207; home/home.test.ts:39-40 |  |
| Gap-9 | Feeds an at-risk key result | DONE | base/apps/web/src/features/circleai/planning/projectFlags.tsx:13; vi.ts:881 |  |
| Gap-10 | N proposals waiting link to Inbox | DONE | base/apps/web/src/features/circleai/planning/projectFlags.tsx:15; projectFlags.test.tsx:16 |  |
| 3582 | Email verified before public link | DONE | service/circleai/intake.py:235,427 (verified_at) |  |
| 3577 | Weekly check-in page with On track, At risk, Off track | DONE | Weekly nudge only: service/circleai/objectives.py:24,544 2 Jan: planning/CheckInPage.tsx On track, At risk, Off track | M, none |
| 668,671 | Monthly export, debate, "Read everything again", "Download the source list" | NEEDS OWNER | No monthly export or debate code found 2 Jan: no monthly export or debate code; scope is an owner call | L, owner must decide scope |
| 504 | Context AI proposals, "Conflicts with", Memory section | NEEDS OWNER | No proposal or conflict code in context.py 2 Jan: no proposal or conflict code; AI cost and model are an owner call | L, owner: AI cost and model |
| 502 | Decisions from meetings with quote and "Play 10 seconds" | NEEDS OWNER | Needs a real model; sample returns none 2 Jan: needs a real model key | M, needs a real key |
| 484 | 24-hour note reminder and guest emails | NEEDS OWNER | Only submitter email (intake.py:224); no reminder job 2 Jan: no reminder job; mail rules are an owner call | M, owner: mail rules |
| 143 | Add decision: focus returns to opener | DONE | Only GAPS.md:2766 note; not read in code 2 Jan: decisions/decisions.test.tsx focus test | S |
| 155,156 | Roadmap Delete; Home has a delete | DONE | Not traced 2 Jan: roadmap/MilestonePanel.tsx delete with Undo | S |
| 195 | Scope table Tasks done column | WONT | GAPS.md:2736: data has no per-line progress |  |

## C. High severity Neo findings, lines 1136-3556 (52 rows, grouped)

| Id or line | Title | Status | Evidence | Size and owner decision |
|---|---|---|---|---|
| 1136,1137 (76,77) | Milestone counts, "6 of 40" headline | DONE | work/work.ts buildWork; tests work.test.ts, tests/test_work.py (D102 revised 2) |  |
| 1199,1477 (88,152) | Breadcrumb under Copy link, project name height 0 | DONE | base/apps/web/src/features/circleai/work/PanelCrumb.tsx |  |
| 1262 (102) | Scope line cannot be renamed or deleted | DONE | service/circleai/home.py:55,65 (scope.rename, scope.delete audited); UI edit not read 2 Jan: home/ScopeSection.tsx, ScopeSection.test.tsx | S |
| 1263 (103) | Final finding lists same row twice | OPEN | Not reproduced in code 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| 1264 (104) | "Missed" vs "Not started" with no value | DONE | base/apps/web/src/features/circleai/planning/FinalFinding.test.tsx:56 |  |
| 1265,1267 (105,107) | Check-in popover per row; launch date click to edit | PARTLY | Not traced 2 Jan: Home launch date is a button (HomePage.tsx); check-in popover per row not found | M |
| 1269 (109) | New task from Work keeps the project | DONE | base/apps/web/src/features/circleai/palette/Palette.tsx:107,202; Palette.test.tsx:81 |  |
| 1383 (129) | Row actions menu and right click | DONE | base/apps/web/src/features/circleai/components/lists.tsx:108 |  |
| 1411,1476 (140,151,153) | Ask and search find decisions, tasks, Context | PARTLY | service/circleai/memory.py KINDS; later notes say fixed, not re-run | S |
| 1413 (142) | Decision edit and delete | DONE | decisions.change and remove (GAPS.md:2762); service/tests/test_decisions.py |  |
| 1476 (151) | Home crash React error 310 | DONE | base/apps/web/src/features/circleai/hookOrder.test.tsx |  |
| 1539 (163) | Undo on bulk update does not revert | DONE | base/apps/web/src/features/circleai/work/WorkPage.tsx:402; work/bulkUndo.test.tsx:62 |  |
| 1571-1574,1610-1613,1641,1642,1667-1669,1713,1744,1818 (171,172,174,185,186,188,224,225,236-238,244,249) | Left edge, bar and count x positions, blue link counts | OPEN | Pixel layout: only a browser can prove it 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | M, needs Neo |
| 1578 (178) | Undo of deleted key result drops check-ins | DONE | base/apps/web/src/features/circleai/planning/FinalFindingMenu.test.tsx:46; useRemoveResult.ts:5 |  |
| 1580,1818 (180,267) | Home takes 11 s to load | OPEN | Needs a quiet Pi 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | M, needs Pi |
| 1582 (182) | Doc trash confirm and Undo use two paths | DONE | docs/DocsPage.tsx:139 confirm names the doc; single path not checked 2 Jan: marked fixed in GAPS.md 1619 note | S |
| 2025 (278) | Intake forms in Project settings | DONE | base/apps/web/src/features/circleai/intake/IntakeFormsCard.tsx:16,37 |  |
| 3021 (229) | @ inserts a mention node | DONE | base/apps/web/src/features/circleai/components/RichText.test.tsx:75, formatRoundTrip.test.tsx:95 |  |
| 3022 (230) | Task owner told of a new comment | DONE | migration 20261217000000_task_commented_notice.sql; base/server/internal/tasks/social_comments.go |  |
| 3023 (231) | Inbox lists task_assigned | DONE | base/apps/web/src/features/circleai/inbox/InboxPage.tsx:443,464; assigned.test.tsx:32 |  |
| 3025 (233) | Recording turned into proposals notifies owners | DONE | service/circleai/inbox.py:148 |  |
| 3253 (236) | Comment on a task answers 500 | DONE | migration task_commented_notice.sql adds the CHECK kind |  |
| 3254 (237) | Chat thread reply mentions send no inbox row | DONE | base/server/internal/chat/messages.go:1253; api_b_test.go:523 |  |
| 3431 (242) | Guest intake GET and POST 404 | DONE | service/circleai/api.py:19 regex allows /replies and /intake/<form> |  |
| 3526-3556 (C01,C37,C39,C41,C42,C45,C46,C67,C69,Close quarter,Delete) | Polish rows: optimistic add, 44 px targets at 390, inline edit, double Save, delete twice 404 | OPEN | phoneTargets.test.ts covers only two classes of ProjectsPage (triage UE13) 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | M, needs Neo at 390 |

## D. Other rows

| Id or line | Title | Status | Evidence | Size and owner decision |
|---|---|---|---|---|
| Medium and low Neo rows (207 rows, lines 1136-3556) | Layout, wording and polish rows | OPEN | Not checked one by one; later recheck sections claim fixes 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | L, rerun Neo |
| Ticked [x] rows (147) and all pass rows | Already passes | SKIPPED | Per brief |  |

## 25 most valuable OPEN or PARTLY items

| Rank | Item | Files to touch |
|---|---|---|
| 1 | Spam tab and held list for public intake tickets | service/circleai/intake.py, base/apps/web/src/features/circleai/intake/IntakeBuilder.tsx, service/tests/test_intake_public.py |
| 2 | Create a channel and keep chat card in step with ticket moves | base/server/internal/chat, base/apps/web/src/features/circleai/intake, service/circleai/intake.py |
| 3 | Feature counts from the API (findings 76, 77, 83-86) | service/circleai/work.py, base/apps/web/src/features/circleai/work/work.ts |
| 4 | 24-hour note reminder and guest emails | service/circleai/mail.py, service/circleai/notes.py (owner: mail rules) |
| 5 | Weekly check-in page (On track, At risk, Off track) | service/circleai/objectives.py:544, base/apps/web/src/features/circleai/planning |
| 6 | PRD label on templated features | work/ItemPage.tsx, work/DescriptionField.tsx |
| 7 | Rich comment composer on tasks (shared with docs) | work/ItemPage.tsx, docs/comments/CommentComposer.tsx |
| 8 | Re-run Neo at 390 for touch targets (C37, C39, UE13) and add classes to phoneTargets.test.ts | base/apps/web/src/features/circleai/phoneTargets.test.ts, planning/ProjectsPage.tsx |
| 9 | Layout edge alignment on Projects and Home rows (7 high rows) | planning/ProjectsPage.tsx, home/HomePage.tsx, components/lists.tsx |
| 10 | Hosted sign-up needs a saved system email, show a clear setup step | base/server/internal/app/mount_billing.go:35 |
| 11 | Check-in popover per key result row (finding 105) | planning/ (key result rows) |
| 12 | Make launch date click to edit (finding 107) | home/HomePage.tsx |
| 13 | Doc trash: one path for confirm and Undo (finding 182) | docs/DocsPage.tsx:139 |
| 14 | Scope line rename and delete in the UI (finding 102) | home/HomePage.tsx, service/circleai/home.py:55 |
| 15 | Decisions from meetings with quote and Play 10 seconds (needs key) | service/circleai/extract.py, quotes.py |
| 16 | Context AI proposals and Conflicts with (owner decision) | service/circleai/context.py, base/apps/web/src/features/circleai/context |
| 17 | Monthly export and debate pages (owner decision) | service/circleai (new), base/apps/web/src/features/circleai/ask |
| 18 | Home first load speed (findings 180, 267), needs quiet Pi | service/circleai/home.py, home/HomePage.tsx |
| 19 | Roadmap delete and Home delete (155, 156) trace | roadmap/RoadmapPage.tsx |
| 20 | Add decision focus return test (143) | context/ or decisions/ AddDecision dialog |
| 21 | Run component gallery in a dev build (10 boxes) | base/apps/web (dev build) |
| 22 | Second member run for inbox, guest, 1:1 rows (about 14 boxes) | needs account, no code |
| 23 | Microphone and iPad Safari run for record rows | record/Record.tsx, capture.ts |
| 24 | Real key run for minutes, decisions, Ask answers | service/circleai/extract.py, ask.py |
| 25 | Extend lazyT scan to all Orbit pages (806) | lazyT.test.ts, base/apps/web/src/features |
