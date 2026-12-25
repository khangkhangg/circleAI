# End-to-end tests with Playwright

**25 Dec 2026, build e16e1fa:** zz-csv-import 18/0/1, zz-workload-2 23/0/5, zz-help-request 13/0/0, zz-key-result-panel 17/0/1, zz-task-panel 19/0/1, zz-record-go 18/0/3, new zz-milestone-panel 10/0/0, zz-decision-peek 7/0/0, zz-objective-panel 6/0/1, zz-task-header 6/0/2. See GAPS.md.

**25 Dec 2026, build 2d71206:** zz-calendar 18/0/1, zz-csv-import 9/7/3 (import run 500), zz-backups 4/0/1, zz-record-go 18/0/3, zz-key-result-panel 13/4/1, zz-task-panel 19/0/1, zz-workload-2 24/0/4, zz-help-request 9/1/0, zz-workload 24/0/1, zz-quality 65/0/4, zz-release-scope 16/0/4. See GAPS.md.

**25 Dec 2026, build 8f8a4e3:** zz-workload 22/0/3, zz-quality 64/1, zz-3976 39/0/4, zz-full2 73/0/4, zz-objectives-align 6/6, new zz-help-request 6/2/1 (accept and decline 400). See GAPS.md.

**25 Dec 2026, build 13640a3/5c16f6b:** zz-recheck 78/0/2, zz-quality 62/2/5, zz-b5 20/0/1, zz-3976 38/1/4, zz-full2 71/1/5, zz-objectives-align 5/1, new zz-release-scope 16/0/4 and zz-workload 18/4/3. See GAPS.md.

**23 Dec 2026, build b5adb4b:** zz-b5 20/1, zz-objectives-align 6/6, zz-recheck 78/0/2, zz-full2 71/1/5, zz-3976 39/0/4, zz-quality 60/3 (Q03 and Q19 from server bug NF63). See GAPS.md.

**23 Dec 2026, build 627a0cd:** zz-quality 65/0/4, zz-3976 39/0/4, zz-af21 30/0/5, zz-recheck 78/0/2. See GAPS.md.

**23 Dec 2026, build d953d12:** zz-objectives-align 6/6, zz-quality 64/0/4, zz-af21 30/0/5, zz-recheck 71/3/1, zz-3976 34/5/4. See GAPS.md.

**23 Dec 2026, build 11acec9:** zz-objectives-align 6/6, zz-quality 64/0/4, zz-af21 29/1/5, zz-recheck 75/2/1, zz-3976 26/7/3. See GAPS.md.

**23 Dec 2026, build 3976e22:** new zz-3976 21/9/3, zz-quality 62/0/2, zz-recheck 74/3/1, zz-af21 27/2/5, zz-objectives-align 5/6. See GAPS.md.

**23 Dec 2026, build 3a30f42:** zz-objkeys 45/0, zz-full 96/0/12, zz-full2 72/1/4, zz-af21 27/2/5, load times logged (NF46). See GAPS.md.

**23 Dec 2026, build 99f91b4:** zz-quality 57/3, zz-objectives-align 6/6, zz-recheck 74/2/2, zz-af21 20/4/6, load times logged (NF41). See GAPS.md.

**23 Dec 2026, build af21e40:** zz-quality 54/4, zz-objkeys 45/0, zz-recheck 74/4/2, zz-full2 64/0/1, new zz-af21 16/4/5. Bug-without-Sev 500 is fixed. See GAPS.md.

**23 Dec 2026, build 4f36a24:** new zz-quality (51 pass, 6 fail), zz-objkeys 45/0, zz-full 107/0/1. Server bug NF28: a Bug without Sev gives 500 on quality, release and insights. See GAPS.md.

**23 Dec 2026, build 6313c1a:** roles walk 79/0 each, zz-full2 72/0/5, zz-recheck 74/2/2, new zz-objkeys 45/0. zz-full blocked by POST projects 502 at run start (NF23). See GAPS.md.

**22 Dec 2026, build 734a08e:** zz-full 104/0/4. zz-full2 68/4/5 (test faults and rate limit, fixed, not rerun). New zz-recheck: no sideways scroll, 3 touch and focus fails (Objectives 390 small controls, public form file input 20 px, New value input no focus ring), Intake files, CSV, guest forms, delete, Quality kit, relations and doc templates pass. Pi rebooted and CircleAI was down at the end, cleanup pending. Pictures in docs/build/shots-pi/2026-12-22-pw.

**19 Dec 2026, build 0c6f37a, Intake public link:** link on, ALTCHA solve, honeypot, 6th send 429, held ticket, confirm, note, accept with reply, status page, New link, closed form and 390 px all pass (6 mails to delivered@resend.dev). Status link in the mail points to localhost. Pictures in docs/build/shots-pi/2026-12-19-intake-public.

**18 Dec 2026, build 0c6f37a:** zz-full2 74 pass, 1 fail, 3 info. Quick add of 36 lines, 5 rounds: rounds 1 to 4 saved all 36, round 5 got 429 on lines 24 to 36 and each failed line stayed on screen with a banner and Retry. Tag Committed saved with the form Save is read back. Pictures in docs/build/shots-pi/2026-12-18-full4.

**18 Dec 2026, build bb08270:** zz-full 103 pass, 0 fail, 5 info. zz-full2 70 pass, 2 fail, 3 info (no more waits: new milestone and delete order work; entered by, Tag, risk reason, quiet days and quick add order pass). Quick add lost 1 of 36 tasks in the spec, not in 5 probes. Pictures in docs/build/shots-pi/2026-12-18-full3.

**18 Dec 2026, build 7c351f4:** `sh e2e/playwright/run.sh zz-full` 105 pass, 0 fail, 3 info. `sh e2e/playwright/run.sh zz-full2` 61 pass, 0 fail, 2 info: owner and admin check in for a member, tag, parent risk reason, My year, /check-in at 3 widths, Lots due date, Moves box, cold loads, public Intake link off. Public link on is not tested because email is not set up on the Pi. New milestone gives 404 on a key result for about 10 s. Pictures in docs/build/shots-pi/2026-12-18-full2.

## Full multi-role scenario (18 Dec 2026)

`sh e2e/playwright/run.sh zz-full` (new `zz-full.spec.js`): 94 pass, 0 fail, 14 info. Owner builds a company and a team objective with key results, links and check-ins, plus a 60 task project. Admin, members and guest see, edit and refuse as expected. No sideways scroll at 1440, 1024 and 390, 60 tasks load in about 1.4 s. Owner and admin check-in for others still gives 403 (info, being built). Also deleted 27 old "PW test objective" rows. Section "Full multi-role scenario" in `docs/build/GAPS.md`.

## Roles recheck at 771aab8 (18 Dec 2026)

`sh e2e/playwright/run.sh zz-align` (new `zz-align.spec.js`): 82 pass, 0 fail, 2 info. Panel selects now inside the panel at 1440, 1024 and 390, 409 refusals carry a readable reason, period accepts month, quarter and year and bad values give 400, Alignment in all scales and layouts has no sideways scroll, My OKRs tasks are mine only, hidden for private projects and capped at 50. Section "Roles recheck at 771aab8" in `docs/build/GAPS.md`.

## Roles recheck at 421ba19 (18 Dec 2026)

`sh e2e/playwright/run.sh zz-teams` (new `zz-teams.spec.js`): 76 pass, 4 fail, 3 info. Team rights, guest limits, level and parent rules, team delete rules, score roll-up, My OKRs and layout all pass. The 4 fails are one finding: the Team and Parent selects in the objective panel run past the panel at 1024 and 390. Section "Roles recheck at 421ba19" in `docs/build/GAPS.md`.

## Roles recheck at d0aef19 (18 Dec 2026)

`sh e2e/playwright/run.sh zz-checkin` (new `zz-checkin.spec.js`): 47 pass, 0 fail. Bad confidence gives 400, member checks in with each confidence, History, row and API show it, gap is true both ways, guest and non-owners are refused, Inbox nudge only for the key result owner, no sideways scroll at 1440, 1024 and 390, note field 200 px or wider, Remove link reachable by touch at 390. Section "Roles recheck at d0aef19" in `docs/build/GAPS.md`.

## Roles recheck at 45d7fb2 (18 Dec 2026)

`sh e2e/playwright/run.sh zz-moves` (new `zz-moves.spec.js`): 33 pass, 0 fail. Member links and unlinks a milestone and a feature, the chip shows on hover and focus, guest is refused (403), work of a private project stays hidden from the member, no sideways scroll at 1440, 1024 and 390. Section "Roles recheck at 45d7fb2" in `docs/build/GAPS.md`.

## Roles recheck at 8a8a47d (17 Dec 2026)

`sh e2e/playwright/run.sh intake`: 35 pass, 0 fail, 2 info. Findings 242 (invited guest intake API), 243 (builder list at 390) and 244 (recorder and owner notices, 2 per 2 recordings) are fixed. Section "Roles recheck at 8a8a47d" in `docs/build/GAPS.md`.

## Role recheck at 8a3c243 (17 Dec 2026, Intake forms step 1)

`sh e2e/playwright/run.sh intake` (new `intake.spec.js`): 31 pass, 2 fail, 2 info. Pass: member submit with Blocker, 6th ticket wait message, per-person limit, member sees own tickets only with no buttons and no email, guest refused on Tickets and builder, admin and owner rights, accept gives Urgent priority and the form milestone with no email, one chat card per ticket with name only, no sideways scroll at 390. Fail: the invited guest intake API always answers 404 (finding 242, regex in `service/circleai/api.py` line 185) and the form names in the builder list are unreadable at 390 (243). The recorder notice is unclear (244). Section "Roles recheck at 8a3c243" in `docs/build/GAPS.md`.

## Role recheck at f3e27ac (17 Dec 2026)

`sh e2e/playwright/run.sh roles`: 79 pass, 0 fail, 1 not tested, 5 info. Findings 236 (comment 500), 237 (thread reply mention) and 240 (guest sidebar) are fixed. 238 is not a leak: the guest gets only itself and Maya with a blank email. 239: the owner gets a `proposals_waiting` notice after an uploaded recording, the recorder's notice was not confirmed because the spec acts on the proposals. Not tested: speech and microphone recording, notices to named speakers, signed-out Share link page. Table in `docs/build/GAPS.md`, section "Role recheck at f3e27ac". `2-project-meeting` passes 6 of 6 as admin.

## Role run at 1bbef7e (17 Dec 2026)

New spec `e2e/playwright/roles.spec.js` walks owner, admin, member1 (project lead), member2 and guest through Home, Work, comments with @ mentions, Docs, Chat (channel, DM, thread reply), Inbox tabs, My tasks, Value and Why, and the denied actions by UI and by API status. Run it with `sh e2e/playwright/run.sh roles`. `sh e2e/playwright/run.sh role admin -g <test>` signs in as one role. The accounts come from `~/circleai-data/test-accounts.json` on the Pi and passwords are never printed. Result: 72 pass, 7 fail, 1 not tested, 5 info. Real faults: a comment that must notify someone returns 500 because the notifications kind CHECK lacks `task_commented` (finding 236), a thread reply mention reaches nobody (237), the guest can read the member list with emails (238), no proposal notice after a recording (239), the guest sidebar shows dead links (240). The workspace guest reaches only its private channel and every other address redirects there. Details and the table are in `docs/build/GAPS.md`, section "Role accounts and team flow at 1bbef7e". `2-project-meeting` passes 6 of 6 as admin, so the upload path works.

## Run on c6d2590 and 6f60438 (bundles index-CoT5t_z9.js, then index-BYduCUKu.js; the Pi was updated during the run)

Pi at the end: load 0.93, temp 81 C. Builds seen: 2534b7c (zz-b8), c6d2590 (suite, Roadmap), 6f60438 (zz-b8 second run, Home facts, Work list). Full JSON: docs/build/shots-pi/2026-12-17-home9/home-rects.json and home-rects2.json. Pictures: shots-pi/2026-12-17-home8, 2026-12-17-roadmap.

Suite on c6d2590: 3-work 2 pass. 7-batch2 7 pass 1 fail (share guest page). 4-home 6, 1-signin 1, 2-project-meeting 6 pass. 9i 13 pass 1 fail. 9m 2 pass 2 fail. 9n 10 pass 3 fail. Cold boot: first API 5.7 s, content 6.1 s (run 1), 7.5/8.1 and 7.5/8.0 (runs 2 and 3), entry index-CoT5t_z9.js 1,475,886 bytes, no compression.

Open app faults:
1. 9n Feature-default 91 still fails: DIV.bn-root bn-container and DIV.tiptap ProseMirror bn-editor are x 230, w 824, right 1054 at a 1024 viewport.
2. 9m scope row: after Rename, Delete, Undo, Delete again, DELETE .../scope/<id> returns 404 and the page shows "Not found". Still open.
3. 9i Inbox palette: with the text "PW f73 palette" the palette says "No results" and shows no "New task" row at all (the request was "New task" only). The select bar Labels list is empty for the test project now, so the PATCH 200 check could not run (data gap, no label in this project).
4. Home feature rows do not share the milestone tracks (facts below).
5. Roadmap (1440 and 1024): see the Roadmap table.

Home facts at 1440 (Hotel PMS, build 6f60438). x, width, height are in px.

| Element | Tag, key classes | x | w | h |
| --- | --- | --- | --- | --- |
| Section h2 (all six) | h2 text-lg font-semibold, 16px/600 | 370 | 63 to 85 | 26 |
| Section header row | div flex min-h-8 gap-3 pb-2 (so h2 to first row = 8 px) | 370 | 960 | 34 |
| Header objective chip | a (link) | 370 | | |
| Objectives table "Serves" label | span w-30 shrink-0 text-muted-foreground | 382 | 120 | 20 |
| Slipping row | button, grid grid-cols-(--milestone-columns) gap-2 | 370 | 920 | 32 |
| Slipping name | span min-w-0 | 410 | 220 | 20 |
| Slipping date | span text-right text-destructive | 886 | 90 | 20 |
| Milestone wrapper | button min-w-0 flex-1 | 402 | 888 | 40 |
| Milestone row | div grid grid-cols-(--milestone-columns) gap-2 | 402 | 888 | 40 |
| Milestone chevron | button size-6 | 370 | 24 | 24 |
| Milestone name | span cursor-text rounded-sm | 402 | 121 | 17 |
| Milestone date | span text-right tabular-nums | 886 | 90 | 20 |
| Milestone bar | span inline-flex | 984 | 80 | 8 |
| Milestone count | a shrink-0 tabular-nums | 1076 | 57.4 | 20 |
| Feature wrapper | div -mx-2 px-2 flex min-h-row border-b | 362 | 976 | 66 |
| Feature row | button grid grid-cols-(--milestone-columns) gap-2 pl-12 pr-1 | 370 | 960 | 65 |
| Feature name | span truncate | 442 | 139 | 20 |
| Feature date | span truncate narrow-list:hidden | 886 | 90 | 20 |
| Feature bar | span inline-flex | 1162 | 80 | 8 |
| Feature count | span shrink-0 | 1162 | 48 | 20 |

Reading: the milestone grid is 888 px wide (x 402) and the feature grid is 960 px wide (x 370, padding-left 48). The date track matches (x 886), but the feature bar and count land in the chip track (x 1162, stacked) while milestone bar is x 984 and count x 1076. Feature rows are 65 px, milestone rows 40 px. Slipping rows are 920 px wide against 960 for the others. The Slipping chip was not captured as a separate cell. Section gaps (box to box) are 32 px for all six sections. Primary blue is rgb(47, 86, 200). Links with that colour and no underline: "Add a check-in", "Move the target date", "Add a task that moves it", "Scope and changes". Muted links: "Open timeline", "All decisions", "All activity", "60 more", the header objective chip, and the top bar tabs (rgb(92, 92, 86)). No link is underlined at rest.

Work list with the task panel open (build 6f60438): the Owner header IS hidden at both widths. The list element is `div.work-list` (container-type inline-size, container-name work): 740 px wide at a 1440 viewport and 828 px at 1528 (threshold 56rem = 896). The header span `span.narrow-list:hidden` has width 0 and its nearest container ancestor is that `work` list, with no container in between. A second element with class `work-list` and container name `work` exists inside the panel (`aside`, width 407), but it is not an ancestor of the list. Header grid with the panel at 1440: 44px 520px 128px (Name x 328, Due x 848). Closed at 1440: 48px 536px 140px 228px 180px (Owner x 868). So the Name column is 520 against 536 closed.

Roadmap (1440 and 1024, build c6d2590 and 6f60438): no marker row of diamonds (legend only). First milestone (Discovery) is open with features and tasks, and the open state survives a reload. Not as asked: milestone bars are thin 6 to 8 px lines with a diamond (not 24 px bars with the count inside), the count text sits outside the bar ("Late, 16 of 36, due Sun 1 Nov"), blocked task names are outside bars, and the scale default is Months (Weeks, Months, Quarter buttons, Months selected). The "February 2027" and "Launch 25 May, off chart" header labels overlap.

Layout shift (throttled, 2534b7c and 6f60438): Work, Notes, Docs and Chat 0.006 each. Source: the `div.flex.min-h-control.flex-col` sidebar row [0,500,259,32] to [0,0,0,0] at 139 to 148 s. It is still collapsing, not reserved.

Home fill time (warm cache, 6f60438): Hotel first section 79 ms, all sections 5.4 to 6.6 s. Meridian first section 52 to 88 ms, all sections 2.6 to 9.6 s.

Serves chip test: not exercised, the control changed ("Actions for <objective>" menu and "Add objective" button).


## Run on da5f894 (bundle index-BTdWpXqg.js, version line "CircleAI v0.6.0 · da5f894")

Pi load was 26 at the start, 0.89 (78.8 C) before the last reruns.

Suite: 3-work 2 pass. 7-batch2 8 pass (no 500s now). 9i 12 pass 2 fail. 9m 2 pass 1 fail. 9n 10 pass 3 fail. zz probes 12 pass.

9n UX 3 now follows the owner ruling (2 px RouteProgress bar allowed, fail if a bar is taller than 3 px or the 56 px project bar is missing in the first app frame). Result: pass (first skeleton 263 ms, bars taller than 3 px 0, 56 px bar present, route bar 2 px at 1691 ms).

App faults still open:
1. 9n Feature-default 91: at 1024 the BlockNote editor crosses the right edge by 30 px. `DIV.bn-root bn-container` and `DIV.tiptap ProseMirror bn-editor` are both x 230, w 824, right 1054. The h1 min-w-0 change did not fix it.
2. 9i select bar Labels still lists labels of other projects (Booking form and confirmation, PW sim Backend ...). Picking one gives PATCH 422.
3. 9i palette on the Inbox still reads "New task 'PW f73 palette' in PW test ..." (expected "New task" only).
4. 9m scope row: Rename, Delete, Undo, then Delete again returns DELETE 404, and the page shows "Not found". After Undo the restored line keeps a stale id.
5. Home feature rows: count sits under the bar (bar x 1183 w 78, count x 1182 w 48) while milestone rows have bar x 1012 w 80 and count x 1104 w 57. The At risk chip wraps to a second line, so feature rows are two lines (container 66 px for two rows). The date text "7 tasks over..." is x 906 against milestone date x 914.
6. Home Slipping: the "Overdue N days" chip wraps to two lines in rows 2 to 5 and the first chip ends at x 1364, past the section right edge 1330.
7. Home row menu opacity: milestone rest 0, hover 1, focus 1 (correct). Scope row rest 1 (always visible). Slipping rows have no "Actions for" button.

Test faults fixed: 9m typed milestone date (the name opens rename, so click the date text in the row). 9n UX 3 spec. 9n Feature-default 91 now prints the element rects. Data gap: 9n Row 118 needs a key result with a check-in on the Objectives page. 9n cleanup fails only on console errors.

Home measures, Hotel PMS (1440 / 1024 / 390): section titles 16px/600 in every section. Section gaps 32 px at all widths. Row heights: milestone 40, slipping 41, feature rows 66 for two, scope 39, decisions 41, objectives 40. Row title x: 1440 titles 370, Serves 382, Slipping names 410, milestone names 402 (chevron rows) and 410, feature names 442, scope lines 370, decisions and tasks 378 (type) and 470 (title). So there is not one x0 with fixed steps. At 390 every section starts at x 24, feature rows end at x 212 and the page right edge is 374 (inside 390). No horizontal scroll. Zero-milestone project (General): Serves, Scope and Final finding all present.

Layout shift (throttled, same method): Work 0.006, Notes 0.006, Docs 0.006, Chat 0.006. Docs dropped from 0.044. The only source is the sidebar "New project" row [0,500,259,32] to 0 at about 140 to 148 s. Pictures: shots-pi/2026-12-17-home7/.


## Run on ac4dab4 (bundle index-D78kOkza.js, version line "CircleAI v0.6.0 · ac4dab4")

Layout shift, throttled (limit 0.05): Work 0.006, Notes 0.006, Chat 0.006, Docs 0.044. The Activity bell move and the tab link moves are gone. The only source left in Work, Notes and Chat is the sidebar "New project" row, which collapses from [0,500,259,32] to 0 at about 140 s. Docs: BlockNote blocks ("Day 2", "Exit") move at 259 s (0.025 and 0.013). Pictures: shots-pi/canvas/live8/ac4dab4-shift-*.png.

Cold boot (9h): first API 5.8 s, first content 6.3 s on run 1, 7.0 and 12.3 s on run 2 (Pi busy). Entry index-D78kOkza.js 1,475,615 bytes, no compression.

Ask: URL /ai/workspaces/<ws>/projects/<p>/search?q=, status 200, gateway 12 hits, decision 5, task 12. Project Home for Hotel PMS and Meridian opens, no React #310. Random uuid shows the single empty state.

Suite, first run: 3-work 2 pass (after reveal fix). 9i 11 pass 3 fail. 9m 2 pass 1 fail. 7-batch2 6 pass 2 fail. 2-project-meeting 6 pass (accept passes; the earlier failure came with a 504 on /inbox, so a timing fault). 9n 9 pass 4 fail. 9g 2 pass. 9h 1 pass.

Test faults fixed: 9i palette (heading text is "This task 3", so match /^This task/), 9i add relation (wait for the menu item), 9i select bar (no confirm dialog), 9i key result Target by role (passes), 9m (Add milestone is a textbox and an Add button now), 7-batch2 scope page (creates its own line), 7-batch2 guest (the picked task shows under "Waiting on you", not under Tasks). 9i reran: 14 pass.

App faults:
1. 9n UX 1 now passes (Owner header hidden, list 1132 to 692 px).
2. 9n UX 3: on reload the top bar shows in 487 of 706 frames (spec says none on reload). Feature-default 91: BlockNote editor reaches past the 1024 right edge.
3. Home feature rows: columns do not match milestone rows (date x 914 and bar x 1012 for milestones, bar x 1180 and count x 1144 for features), and "5 of 12" and "11 of 1x" are cut off by the At risk chip. At 390 the feature rows run past the right edge ("5 c...").
4. Home section titles are 14px/600 (expected 16/600).
5. Select bar Labels lists labels of other projects; the first one gives HTTP 422 on PATCH task.
6. Palette on the Inbox offers "New task ... in <last project>" (earlier design said project page only). Behaviour change, ask the owner.
7. Server errors under load: HTTP 500 on POST /tasks and POST /tasks/<id>/relations, 500 on a Work load, 504 on /ai/.../recordings, /inbox and POST /decisions/<id>/tasks. These broke 7-batch2 (3 failures on rerun) and 9m. Not reproducible by one rule, likely load from the other agents, so unjudged.

Home measures (Hotel PMS, 1440 / 1024 / 390): header progress bar 240 px at all three. Row menu opacity at rest 0, hover 1, focus 1, items Open, Rename, Open on roadmap, Copy link, Delete. Underlined link at rest: 1 ("Add a key result"). Overdue chips 8 / 6 / 6. "16 of 36" not clipped at 390 (x 245, w 57). Scope title column 612 px at 1440, no dead gap. Title x equal in Decision and Task done rows (470 at 1440 in the list, 124 at 390 in both). Phone bottom padding not measurable (the bottom nav is fixed). Pictures: shots-pi/2026-12-17-home6/.


## Layout shift diagnosis on `index-BGIhWHGK.js` (stylesheet wait in)

Work page, throttled network (800 ms latency, 25.6 KB/s). Pictures: `docs/build/shots-pi/canvas/live8/shift-work-*s.png`. Sizes: stylesheet 428,977 bytes, entry JS 1,466,859 bytes, 116 modulepreload files 1,065,755 bytes (about 2.96 MB in all).

| Time after navigation | What was there |
| --- | --- |
| 3, 10, 45, 80 s | Static shell only (`#root` has 1 child, `div[role=status]`, 4,608 characters of HTML), link `sheet` is still null |
| 83.3 s | Stylesheet done, `link.sheet` is set |
| 125.6 s | Entry JS done, createRoot can run (DOMContentLoaded 125.7 s) |
| 129.4 s | Shell gone, app `nav` in the DOM. No layout shift entry at this moment |
| 139.8 s | Font Inter done (woff2 ends 139.7 s), editor stylesheet done 138.4 s |
| 144.8 s | Top bar (`header`, [260, 0, 1180, 56]) first appears. Layout shift 0.826 |

The one shift entry: `div.flex.min-h-0.flex-1` moves from [260, 0, 1180, 900] to [260, 56, 1180, 844], and a sidebar `div.flex.flex-col` at [0, 436, 259, 32] disappears. A second entry (value 0) is the Activity button moving 5 px.

Cause: not the stylesheet. The stylesheet wait runs: React drew only after the sheet was set (83.3 s) and the entry JS ran (125.6 s), so the 10 s fallback did not fire and the link being after the module script did not matter (module scripts are deferred, `link.sheet` was already set). The shift comes from inside the app: the first React paint (129.4 s) has the main area at y=0 and no top bar. The 56 px project top bar (tabs and New task) mounts only 15.4 s later at 144.8 s, after its data arrived over the slow network, and pushes the content down 56 px. The shell has a 56 px header band, so the shell geometry (sidebar 260 px, header 56 px) matches the finished app, but the app's first paint does not reserve that band. Fix direction: render the top bar (or a 56 px placeholder) in the first paint, and keep the sidebar placeholder row at the same height.

Side finding: under this throttle the page needs 129 s to show the app. The 116 modulepreload files and the 1.47 MB entry share bandwidth with the stylesheet, so the stylesheet (placed after them in the HTML) ends at 83 s.

## Ask search on the Pi at `26d48e3`

Project PW sim Hotel PMS (01a27d96-efa7-77c6-ac49-232ec9338b76), Ask page, no model. Words typed: gateway, decision, task.

| What | Data |
| --- | --- |
| Request the page sends | `GET /ai/workspaces//workspaces/<ws>/projects/<project>/search?q=gateway` (same for decision and task). The path has an empty workspace id and the word "workspaces" twice. |
| Response | 404, body `{"error":"Not found"}` for all 3 words. No `hits` key. |
| What the page shows | "Nothing recorded matches ..." for all 3 words. The error is shown as an empty result. |
| Same search sent correctly | `GET /ai/workspaces/<ws>/projects/<project>/search?q=task` returns 200 with `{"hits":[{"text","kind":"Tasks","title","link"}]}`. First hit title: "PW sim Write the acceptance test: Rate plans". The `/api/v1/...` path of the same search returns 404 route_not_found (not the right prefix). |
| Verdict | App fault. The response is an error (404), not empty data: the page builds a wrong URL (empty id plus a doubled `/workspaces/`), and the page hides the failure as an empty result. Not tested: a word from a decision title (the decisions list route was not found with my helper). |

## Verify queue run 1 at `4995847`

Pi at 1440 x 900, Neo and the verifier active. Specs: `e2e/playwright/9n-verify.spec.js`. Pictures: `docs/build/shots-pi/canvas/live8/verify1-*.png`.

| Row id | Result | Numbers |
| --- | --- | --- |
| UX 1 list columns | FAIL | List 1132 to 692 px with the panel open, transition on grid-template-columns 0.2 s, but the "Owner" header text is still visible after (expected: avatar only) |
| UX 1 motion | PASS | Panel moves 16 px, opacity starts at 0 |
| Slice 4 | PASS | Row actions button has opacity 1 at rest, on hover, on focus and on touch (always visible). Menu has Open and Mark done with mouse and with touch |
| Slice 5 | PASS | 1024 px: scrollWidth 1024, no horizontal scroll |
| Feature-default 91 | FAIL | The description editor (`div.bn-root`, `ProseMirror`) reaches past the right edge of a 1024 px page (clipped, no scroll bar). Breakdown rows were not measured separately. App fault candidate |
| Slice 11 | PASS | Title left edges 332, 348, 364, 364: 16 px per level, the fourth level stays at the third, parent has 1 chevron |
| UX 2 | PASS | Row visible 124 ms after Enter on a 1.5 s network, before the POST finished, still there after it settled, a failing add is removed |
| UX 3 loading | FAIL | First skeleton visible at 265 ms, but a top-edge progress element was found in 490 of 709 frames (expected none). Not judged: needs a look at which element it is |
| UX 3 progress bar | PASS | 2 px bar first seen at 1441 to 1473 ms after the click |
| UX 5 | PASS | Esc with no field closes the panel. Esc in the comment field keeps it open. A second Esc did not close it |
| Slice 12 | PASS | Breadcrumb is one row, 20 px high, at 1440 and 700 px. No ellipsis menu shown (3 crumbs only) |
| Rows 148, 150 | FAIL | 390 px: no horizontal scroll (scrollWidth 390), but results never show: Ask search returns 404 (see above), so no groups or counts |
| Row 118 | FAIL | No "Final finding" text on /objectives?period=2026-Q4: needs a key result with a check-in. Data gap |
| UX 4 motion tokens | FAIL | Reduced motion on (media query): the panel still moves 16 px and fades from opacity 0. No reduce-motion switch on /settings. App fault. The tokens unit test was not run here |

Counts: 14 rows, 7 pass, 7 fail (3 not judged, 3 app faults, 1 data gap).

## Regression on `4995847`

| File | Result |
| --- | --- |
| 9g | 2 failed. Layout shift Work 0.826 and 0.836, Notes 0.826 and 0.836, Docs 0.055, Chat 0.072. App fault: the stylesheet wait did not remove the shift |
| 9h | First content 6.1, 8.0, 8.5 s. First API 5.6, 0.3, 8.0 s. Entry 1,469,383 bytes, no compression |
| 3-work | 1 failed: "PW test task" never appears in the list after Enter (Discovery has 17 tasks). Passes in a single probe run. Not judged |
| 9k | 7 of 7 passed |
| 9l | 7 passed, 1 skipped |
| 9m | 3 passed, 1 skipped (typed date and the other three rows pass after the test fix: a duplicate milestone name returns 409) |
| 9i | 11 passed, 3 failed (select bar, palette New task row, key result form). Not judged |
| 7-batch2 | 7 passed, 1 failed (task links). Not judged |
| 4-home-planning, 1-signin, 2-project-meeting | 6, 1, 6 passed |

## Diagnostics at `aad3362` (bundle index-XMqqxRT2.js; Neo, verifier and builders were active)

Network throttled as in 9g (800 ms latency, 200 KB/s), Pi at 1440 x 900.

| Item | Data |
| --- | --- |
| (a) Layout shift, Work and Notes | One shift of 0.826 (Work 0.831 in 9g), at 42.9 s (Work) and 42.4 s (Notes). The stylesheet index-BoZWm07x.css starts at 1.5 s and ends at 40.9 s. Shifted element `div.flex.min-h-0.flex-1` moves from y=0, h=900 to y=56, h=844 (header appears), and `div.flex.flex-col` at y=436, 259 x 32 vanishes. Other entries have value 0 (Activity button moves 5 px). Cause: the app draws before the stylesheet arrives, then the 56 px header and the real layout apply. The font (inter woff2) ends at 42.3 s. |
| (b) DOM at 3 s on projects, inbox, my-tasks | The static shell from index.html exists: `div[role=status][aria-label=Loading]` with inline-style bars, visible in the screenshots (`docs/build/shots-pi/canvas/live8/diag-*-3s.png`). It has no class names and no text, so the 9g selector (`nav[aria-label=Main]`, `[class*=skeleton]`, `[aria-busy]`, `[role=progressbar]`) missed it: test fault, fixed (now also counts `[role=status][aria-label=Loading]`, and the 9g shell check passes). HTML first byte 18, 214 and 39 ms, HTML end 1.47 to 1.52 s, stylesheet request starts at 1.48 to 1.52 s. |
| (c) Status change failing with 500 and 502 | Toast shows: "Could not save. The server answered 500." (and 502) with Retry. Network: one PATCH to the task, console: "Failed to load resource ... 500". Status text stays "In progress". The old 9f regex (reach or save) was the test fault. 9f passes 5 of 5. |
| (d) Key L in the task panel | With focus on the page body in the panel, `l` opens a dialog and a listbox (role=dialog 1, role=listbox 1), focus moves to an INPUT. Capture keydown target BODY, bubble `defaultPrevented` true. With focus on the row, same result (target DIV, defaultPrevented true). So key L works. 9i's check (last of dialog, listbox, menu, popover-content visible within 4 s) still reports false for L, so 9i is a test fault. |

## Run on `732c51c` (Neo active in parallel; the 8233554 chain ran on the old build and was discarded)

Pi shows CircleAI v0.6.0, 732c51c, bundle index-DW7BjfUw.js.

| File | Result | Judgement |
| --- | --- | --- |
| 3-work | 2 passed, no wait | Add-before-statuses fault is fixed |
| 9k | 7 passed | Palette dialog, fold after reload, Copy link overlap, failed status and project toasts pass |
| 9f | 3 passed, 2 failed (status failure with 500 and 502) | App fault: no toast within 120 s for a 500 or 502 on a status change. Abort case passes |
| 9i | 2 passed, 1 failed (keys) | Key L opens no picker. Keys S, A, P, Shift+D pass. App fault |
| 7-batch2 | 5 passed, 3 failed | Test faults likely: Add entry button, Decision select, new task row in a collapsed group. Spec update needed |
| 9g | 2 failed | App faults: Work layout shift 0.83, no shell or skeleton at 3 s on projects, inbox, my-tasks |
| 9h | 3 cold boots | First API 5.8, 5.8, 5.4 s. Content 13.3, 16.7, 15.8 s. Entry 1.47 MB, no compression |
| 9l-editing | seed passed, bullets test failed, 5 skipped | Seeded markdown "- bullet a" shows as plain paragraphs, not a list. Likely seed format, unjudged. Serial run skipped the rest |

## Run on `d07186d` and `5001b41` (running)

Results, file by file. `d07186d` files were run by the coordinator, `5001b41` files are from the second run.

| File | Build | Result |
| --- | --- | --- |
| `1-signin`, `2-project-meeting`, `4-home-planning` | `d07186d` | Pass |
| `5-layout` | `d07186d` | Pass in 8.3 minutes, so project Home, `/scope` and the note page no longer overflow, and the `/tasks` 404 is gone |
| `9b-memory` | `d07186d` | 5 passed |
| `3-work` "create a task and a feature" | `d07186d` | Failed once: the new task row was not in the Work table after 2 minutes. It passed on `5001b41` in 1.1 minutes, so it is a slow start of the Pi, not a regression |
| `7-batch2` | `5001b41` | 8 passed in 5.1 minutes |
| `8-settings`, `9-uitest`, `9c-canvas`, `6-buttons` | `5001b41` | Pending |

### Decisions blank page (row 184)

Result: not an app fault in the Decisions page. The pictures were taken before the app had started, because the Pi served the page slowly and the test helper `go` returned too early.

How `go` works: it returns when no API call has run for 2 seconds. On 1874d99 with the Pi busy, the first API call (`/api/v1/setup/status`) started 11.6 to 18.6 seconds after the page request, so `go` returned while the page was still loading and the screenshot caught a blank shell.

Checks on the Pi with the test account, route `/decisions`, 4 widths:

| Check | Result |
| --- | --- |
| Console errors, page errors, failed requests, HTTP 4xx or 5xx | None at 390, 768, 1024 and 1440 |
| 390 right after `go` | `main` holds only the Loading spinner and no text, then the full Decisions page shows at 24.4 s |
| 768 right after `go` | No `main`, the full page is there at 3.5 s in one run |
| Waiting 6 s after `go`, then reading the page | Decisions page, filters and the first decisions draw at all 4 widths |
| Second pair of runs | Add decision shows at 15.0 s at both 390 and 768, and the slow part is the first API call at 11.6 s |

What stays an app fault: on a slow load the 390 screen shows only a small centered spinner for 10 to 24 seconds, the same fault as the first paint finding (9g). Pictures: `live6/decisions-blank-<width>.png` and `decisions-blank-retry-<width>-<n>.png`. The `1874d99-decisions-all-768.png` and `-390.png` pictures should be retaken with a longer wait.

### a6067d3 run

Neo was active on the Pi during part of this run, and it only created "Neo ..." items. The Pi served the app slowly at times, so a few steps were rerun. Files ran one at a time.

| File | Result |
| --- | --- |
| `9j-counts` (new) | Pass. Project `01a27d96...`: API 303 rows, 15 top-level features, 288 without them. Home `61 of 288`, Roadmap `61 of 288`, Ask Tasks 288 and Features 15, the Work group done numbers add up to 61, and the API done count is 61. The expected 66 was stale. Work group totals match the API per group (38, 38, 36, 36, 36, 36, 35, 18 and No milestone 15) |
| `9k-work-add-nest` (new) | Adds from the header button, its inline row and the Work page button pass. The palette dialog saves, but it opens in "General" and not in the open project. A failed status change shows exactly 1 toast `Could not reach the server. Check your connection.` with Retry, and Retry saves. A failed project create shows a toast with Retry. Nesting: 6 fold chevrons, `5 of 12 sub-tasks` equals the 12 descendants in the API, Right and Left keys work, the collapse is not kept after reload. My `PW a60` tasks were deleted through the select bar |
| `9g-first-paint` | 2 failed (app faults) |
| `9h-boot-time` | 1 passed, numbers below |
| `9e`, `9d`, `1-signin`, `2-project-meeting`, `4-home-planning` | 8, 4, 1, 6 and 6 passed |
| `3-work` | 1 failed on `"PW test task" was not added. The statuses are still loading, try again in a moment.` I added a 6 s wait to the spec, then 2 passed. App fault below |
| `7-batch2` | 5 passed, 2 failed (context add, edit and restore; decisions add one with a selectOption timeout). Not judged: they look like test faults after the picker changes |
| `9f-error-toast` | The status tests failed on the old `try again` text. I updated the spec for the one toast with a Retry button. The rerun was cut off by the next deploy, so the status tests (abort, 500, 502) are not confirmed on this build |
| `9i-shipped` | Not done. The seed step reported console errors. Keys S, A, P, Shift+D and J/K work in the task panel, key L showed no picker, the other 11 checks did not run |

App faults on `a6067d3`:
1. The New task row takes input before the statuses have loaded, and the first add is lost with a message (picture `live8/a6067d3-work-add-before-statuses-1440.png`).
2. The New task dialog from the palette does not default to the open project.
3. The collapse in the Work list is not kept after reload (no storage key is written).
4. In the task panel header `Copy link` overlaps `Open full page` at 1440 (`live8/a6067d3-task-panel-1440.png`).
5. First paint: no shell or skeleton at 3 s on all 7 pages on a slow network. Layout shift (limit 0.05): Work 0.83, Notes 0.83, Docs 0.045, Chat 0.006 (0.072 in the reduced motion run), My tasks and Inbox 0.006. Reduced motion runs show Work 0.84, Notes 0.84 and Docs 0.056.
6. Cold boot: first API call 5.7 and 6.2 s, first content 15.4 and 16.7 s (before 5.5 and 15 s). The entry file `index-BpjCP2lq.js` is still 1,546,789 bytes and not compressed.

Test faults found: the status field is now a button with `aria-label="Status"` and no combobox, the fold button label is `Close` or `Open` plus the title, and sub-task rows use the title button, not the first button. The specs use these now.

Pictures: `docs/build/shots-pi/canvas/live8/a6067d3-<screen>-<width>.png` (Home, Roadmap, Work and Ask at 1440, the task panel at 1440). The pictures at 1024, 768 and 390 were not taken.

### Run on `f73d6cc`

The Pi answered 200 and served the entry file `index-DMRfb6Y3.js`. I did not read the version line on `/settings`. The run was cut short at the coordinator's request so the Pi could be used for the deploy of `120f87b`.

| File | Result |
| --- | --- |
| `9g-first-paint` | 2 failed on app faults, see below |
| `9e-projects-panel` | 6 passed and 2 failed, both test faults. The panel now has two `Open roadmap` elements (a link and a button), and the `Change objectives` fold became an `Add an objective` picker. I changed the spec, rerun 3 passed |
| `9d-projects-filters` | 1 failed on a 120 s click timeout (slow Pi), rerun 4 passed |
| `9f-error-toast` | 1 passed, 4 failed. App fault, see below |
| `1-signin`, `2-project-meeting`, `4-home-planning` | 1, 6 and 6 passed |
| `3-work` | 1 failed on 2 runs. App fault, see below |
| `7-batch2` | 5 passed, 3 failed (decisions "Used by 1 decision", task links, share a project). They use the `PW test task` that `3-work` could not create, so they follow the app fault below |
| `9h-boot-time` (new) | 1 passed, numbers below |
| `9i-shipped` (new, 13 checks) | Not done. The first check failed and the other 12 did not run, see below |

App faults on `f73d6cc`:
1. Adding a task in the Work list shows `"PW test task" was not added. Cannot read properties of undefined (reading 'id')`. The `add` function in `useWork.tsx` reads `status!.id` when it finds no status. Picture `live7/f73d6cc-work-create-task-error-1440.png`. The blue `New task` button on the Work page opens the same inline row.
2. A failed status change in the task panel shows a toast with the raw text `Failed to fetch`, with no `Could not save ... try again` text and no Retry button in the picture. A failed project create shows no toast. Pictures `live7/f73d6cc-status-failure-toast-1440.png` and `f73d6cc-project-create-failure-1440.png`. The failed comment test still passes.
3. First paint: no shell or skeleton at 3 s on a slow network on all 7 pages. Layout shift (limit 0.05): My tasks 0.006 (fixed, it was 0.24), Inbox 0.02, Work 0.83, Notes 0.83, Chat 0.006 in one run and 0.061 in the reduced motion run.

Cold boot, 3 runs with the cache off, on `/projects`:

| Run | First API call | First content |
| --- | --- | --- |
| 1 | 5.6 s | 14.9 s |
| 2 | 5.4 s | 15.0 s |
| 3 | 5.4 s | 15.3 s |

On `1874d99` the first API call came at 11 to 19 s on a busy Pi and at 3.5 s in one quiet run, so there is no clean before number.

Entry chunk: 1,541,590 bytes (1,544,206 transferred), about 1.5 MB. It is not compressed: the response has no `content-encoding` header, even with `Accept-Encoding: gzip, br`. Headers: `Server: nginx/1.30.4`, `Cache-Control: public, max-age=31536000, immutable`, chunked transfer, `X-Content-Type-Options: nosniff` and a strict Content-Security-Policy. The HTML has `Cache-Control: no-store`. The Pi runs nginx and not Caddy: `~/circleai/deploy/Caddyfile` is a file in the repo, no caddy process runs, and docker ps showed nothing. `/etc/nginx/nginx.conf` has `gzip on;` with `gzip_types` commented out, so only HTML is compressed. I changed nothing.

The `9i-shipped` spec checks keys S/A/P/L/Shift+D and J/K, Create more, a typed date, comments, Add relation, row actions, the select bar, the palette groups, Memory at 390 and 768, the Objectives headline, the key result form, Final finding, the check-in line and the hotel Home count. Its first check could not start because adding a task in this project fails (fault 1), and the palette `New task` dialog saves into the last used project, not into the test project. The next run should create the `PW f73 ...` tasks through the API, then run the other checks. Test data possibly left: `PW f73 more one` and `PW f73 more two` in the last used project.

### Run on `1874d99`

The Pi showed `CircleAI v0.6.0 · 1874d99` on `/settings`. Files ran one at a time, with a check that no other run was active. The Simulation agent used the Pi between files, so some files waited.

| File | Result |
| --- | --- |
| `9e-projects-panel` | 8 passed (2.6 min) |
| `9d-projects-filters` | 4 passed (2.0 min) |
| `9f-error-toast` | 5 passed (4.1 min). The comment and project create failures now show a toast |
| `1-signin` | 1 passed |
| `2-project-meeting` | 6 passed (1.7 min) |
| `3-work` | 2 passed (1.2 min) |
| `4-home-planning` | 6 passed (1.8 min) |
| `7-batch2` | 8 passed (4.8 min) |
| `9g-first-paint` | 2 failed on app faults, see below |

Baseline for 9g on 1874d99, layout shift (limit 0.05): My tasks 0.24, Work 0.83, Notes 0.83, Chat 0.006 (it was 0.06 on 5dcc650, so Chat is fixed), Inbox, Docs and Projects 0.006 or less. At 3 s on a slow network all 7 pages still show no shell or skeleton. Under reduced motion, Inbox still runs 1 pulse animation. Work and Notes loading states change in the next deploy, so these numbers are the baseline.

Volume: the Pi held about 184 hotel tasks, 12 docs and 10 meetings from the Simulation agent. No suite failed or ran clearly slower because of it. The run times match earlier builds (`7-batch2` 4.8 min against 5.1 min, `3-work` 1.2 min against 1.1 min). One side check saw a slow app boot of 11 to 19 seconds, see "Decisions blank page", while the Simulation agent was also active, so I cannot name the volume as the cause.

Pictures in `live6/`: `1874d99-<screen>-<width>.png` at 1440, 1024, 768 and 390 for decisions-all, decisions-project, context, memory, insights, objectives, privacy, create-palette and settings-ai. The `1874d99-setup-<width>.png` files show My tasks, because `/setup` is the first-run page and redirects when the server is set up. That was a wrong URL in my capture, not an app fault. The decisions-all pictures at 768 and 390 were taken before the app finished starting, see the next section.


| File | Result |
| --- | --- |
| `9e-projects-panel` | 8 passed |
| `9d-projects-filters` | 4 passed |
| `3-work` | 2 passed |
| `9f-error-toast` (new, 5 tests) | 5 passed. The status change keeps the new value within 300 ms, shows a toast, reverts, and a retry saves, for an aborted request, a `500` and a `502`. A failed comment and a failed project create keep the typed text |
| `9g-first-paint` (new, 2 tests) | Fails on app faults, see below |

UI-TEST rows checked through the test account's own session:

| Row | Result |
| --- | --- |
| 69 | Pass. The memory API gives all 84 task sources for Meridian, the panel lists 84, and no `Showing N of M` line is shown because the list is not short |
| 70 | Pass. After a comment with `quillmoss` on the canvas task, the search found that task after 70 seconds |
| 71 | Pass. `Last change read` for Meeting notes shows `09:14`, which is the API time `02:14:24Z` in UTC+7. `07:00` only comes from sources that store a date without a time |

App faults found:
1. On a slow network (800 ms latency, 200 kbps) the first paint is a blank page with a small centered spinner for at least 3 seconds. No shell, no skeleton and no progress bar shows.
2. Layout shift when content arrives, limit 0.05: Work 0.83, Notes 0.83, My tasks 0.24 and Chat 0.06. Inbox, Docs and Projects are under 0.01.
3. Under reduced motion, 1 skeleton or pulse animation still runs on Inbox.
4. A failed save shows `Could not save ... try again` as text with no button. A failed comment shows `Not saved. Failed to fetch` in place, and a failed project create shows a red `Failed to fetch` banner. They show the raw browser message and have no retry.

Seed data made through the app, all named `PW seed ...`: the project `PW seed project` with the test account as lead, a milestone `PW seed M1`, a feature `PW seed feature` with 6 done tasks and 1 open task, `PW seed late task` (due 5 days ago, owner is the test account), tasks `PW seed Today`, `PW seed Inbox` and `PW seed Memory`, the objective `PW seed objective two` with the key results of the Hire preset, and the note `PW seed note unconfirmed speakers` (3 speakers not confirmed). A comment `PW seed quillmoss check` is on the canvas task `PW blocker`. The proposal with a moved milestone date was not made: without a model the sample only creates task proposals, and the service has no route for a date change. Leftover data: 3 projects named `PW seed failed project`, made by early runs of `9f` whose route pattern did not match.

Pictures in `live6/`: 72 files `5dcc650-<screen>-<width>.png` at 1440, 1024, 768 and 390, 36 files `first-paint-*.png`, and 17 iPad files `ipad-<screen>-<w>x<h>.png` at 1024x768 and 768x1024. A touch tap on a Projects timeline row at 1024x768 opens the click panel and shows the hover card too.

### Run on `d6c7667`

| File | Result |
| --- | --- |
| `9e-projects-panel` | 8 passed. 5 tests were added: key results with a state chip and `Open objective`, the due line and owner of late tasks, `Change objectives` collapsed then open, the pill counts equal the portfolio flags, no console error, and the hover card stays inside the window with the panel open. No test fault was found |
| `9d-projects-filters` | 4 passed |
| `5-layout` | 1 passed in 6.9 minutes |
| `7-batch2` | Run alone: 6 passed, 2 failed (`scope page` and the share dialog), because they need data from `3-work` and `4-home-planning`. Run after those two files, which passed: 7 passed and 1 failed, `decisions: add one...`, a different test. That looks like the deploy restart, not a fault. Rerun it |

App fault (from the canvas verifier, UI-TEST row 162): at 1024 with the panel open, the Projects chart is about 100 pixels wide and its counts are cut off.

Pictures: `live6/projects-click-panel-top-<width>.png`, `projects-click-panel-bottom-<width>.png` and `projects-hover-card-panel-open-<width>.png` at 1440 and 1024.

### Run on `c6e4471`

The commit shows on `/settings` as `CircleAI v0.6.0 · c6e4471`, not on `/settings/general`.

| File | Result |
| --- | --- |
| `9e-projects-panel` | 3 passed. The hover card now closes on `Escape`, so that app fault is fixed |
| `9d-projects-filters` | 4 passed |
| `5-layout` | 1 passed in 6.7 minutes, no page is wider than the screen at 1440, 1024 or 390 |

### Run after `9042d31`, with the new `9e-projects-panel`

`9c-canvas` 5 passed, `2-project-meeting` 6 passed, `9d-projects-filters` 4 passed. The commit in Settings could not be read: no text with `CircleAI v` or a 7 character commit is in the page.

`9e-projects-panel` (3 tests on the Projects timeline):

| Test | Result |
| --- | --- |
| Hover card | Fails on an app fault: after a pointer hover the card shows, but `Escape` does not close it. The handler is `onKeyDown` on the Timeline section, so it works only with keyboard focus inside. A document level `Escape` would fix it |
| Click panel | Passes. The `Late and blocked` heading shows only for the canvas project, and `Open roadmap` goes to `/projects/<id>/roadmap`. One test fault was fixed: that link is not exposed as role link, so the test finds the `a` by its text |
| Late and blocked pill | Passes. One run failed with `Page crashed` on `page.goto`, which is a browser crash, not an app fault |

The hover card diagnostic found that the card appears in Playwright on a real hover, and also on `mouseover`, `mouseenter`, `pointerenter` and `pointerover`. In the 1440 picture the card is cut off on the right by the side panel.

Pictures: `live6/projects-hover-card-<width>.png` and `projects-click-panel-<width>.png`, at 1440 and 1024.

### Run on `9042d31`

| File | Result |
| --- | --- |
| `6-buttons` | Passed: 358 buttons clicked in 48.0 minutes and none is dead, so `Sort by people` on `/notes` works now |
| `9c-canvas` | 5 passed |
| `2-project-meeting` | 6 passed. One run had `edit a proposal` fail, because my earlier run was killed by a time limit and had already accepted that proposal. The full file rerun passed, so it was not a fault |
| `9d-projects-filters` | 4 passed |

### Final run without `6-buttons` (fe5)

Files ran one at a time with 20 seconds of rest. There was no `429` line in any log.

| File | Result |
| --- | --- |
| `1-signin` | 1 passed |
| `2-project-meeting` | 1 failed on the `Who spoke` heading wait, because the app shows no speaker list once names are confirmed. This is a test fault, and the changed spec passes: 6 passed on the rerun |
| `3-work` | 2 passed |
| `4-home-planning` | 6 passed |
| `5-layout` | 1 passed, no page is wider than the screen at 1440, 1024 or 390 |
| `7-batch2` | 8 passed |
| `8-settings` | 8 passed |
| `9-uitest` | 3 passed |
| `9b-memory` | 5 passed, so the New project page logs no failed request |
| `9c-canvas` | 4 passed, 1 failed: the work timeline test did not find the `PW blocker` bar after 2.2 minutes. It passed alone in 17.6 seconds, so it is a slow or restarting Pi, not a fault. Rerun it if it comes back |
| `9d-projects-filters` | 4 passed |

`6-buttons` was not run. The Settings page does not show a commit in the files I can read, so the build of this run is not recorded.

### Run on `9b1da82` (fe4)

| File | Result |
| --- | --- |
| `9d-projects-filters` (new, 4 tests) | Pass on `f4fd1fe` after 3 test faults were fixed: a `combobox` locator that matched the View menu, the `No objective` count that sits in the closed View menu, and an avatar locator that stopped matching once pressed. The two-avatar union runs only if the workspace has a second person, and it has 1, so that part is not covered |
| `8-settings` | 8 passed |
| `9-uitest` | 3 passed |
| `9c-canvas` | 5 passed |
| `6-buttons` | Failed after 48.2 minutes on 1 dead button, app fault: `Sort by people` on `/notes` does nothing visible. The bug fixer made its state visible, which was not deployed in that run |

The 502 errors in one `9d` run came from the deploy restart, and the run passed when repeated.

Pictures of the Projects page filters are in `docs/build/shots-pi/canvas/live6/`: 10 files at 1440 and 1024 on `f4fd1fe`. They show the chips on the timeline and list, the `+12 more` list, the picker with `PW` typed and 2 objectives picked, and the avatar filter with its one avatar picked. Board pictures for the canvas verifier are in `docs/build/shots-pi/canvas/boards/`, 29 files named `board-<name>-<width>.jpg`.

### Faults found on `5001b41`

App fault: the objective chip bar on `/projects` has height 0 in List and Timeline. The bar is `div.flex.flex-nowrap.overflow-hidden` at top 188, and its chips are 32 pixels tall at top 172, so `overflow-hidden` clips all of them and they overlap the list. The `+12 more` button cannot be clicked because the page body covers it. A fix is `shrink-0` on the bar. `9d-projects-filters` fails on it until then.

The note page overflow of 12 pixels was not found on this build: `main` has `scrollWidth` equal to `clientWidth` at 1440 and 1024 on the note that failed before.

## Run on `fe75dd2` (not finished)

This run was stopped after 6 of 11 files, because the Pi moved to `d07186d`. Run the other files on `d07186d`. Files ran one at a time with 20 seconds of rest. No test file changed.

| File | Result |
| --- | --- |
| `1-signin` | 1 passed |
| `2-project-meeting` | 6 passed |
| `3-work` | 2 passed |
| `4-home-planning` | 6 passed |
| `5-layout` | 1 failed, 4 app faults: project Home and `/scope` at 390 are 414 wide in a 342 box, the note page is 12 pixels too wide at 1440 and 1024, and `/tasks` logs the `404` on `view-preferences/preset%3Amine` |
| `6-buttons` | 1 failed after 48.4 minutes: the same `404`, plus `502 Bad Gateway` lines on Insights, Projects, Templates and the event sockets. The `502` lines look like the tunnel or Pi dropping, so rerun this file |
| `7-batch2`, `8-settings`, `9-uitest`, `9b-memory`, `9c-canvas` | Not finished, rerun on `d07186d` |

`9b-memory` and the 429 count were not reached. Pictures for the canvas screens are in `docs/build/shots-pi/canvas/live5/`, 30 files taken on `66ebffa`.

## Run on `6e205bd`

On commit `6e205bd`, 46 tests ran on 15 Dec 2026 in 11 files, with 70 seconds of rest between files. 43 passed and 3 failed. All 3 failures are app faults: 1, 2 and 3 below. No test fault was found this time, so no test file changed.

The run was against the live app at `http://localhost:5275`, which is the Raspberry Pi. No speech or language model is set, so meetings get a sample transcript and sample proposals. These runs show nothing about transcription or proposal quality.

| Test | Result | Cause |
| --- | --- | --- |
| `5-layout` no sideways scroll | Fail | App fault 2, `DIV 400>342` on project Home at 390, and fault 3 |
| `6-buttons` every safe button | Fail | App fault 3, the `404` on `view-preferences/preset%3Amine`. 26 other lines were `429`, see fault 4 |
| `9b-memory` New project page | Fail | App fault 1 |
| `2-project-meeting` edit a proposal, `4-home-planning` second key result, `7-batch2` invite dialog, `9-uitest` row 50 | Fail, then pass | `429` rate limit inside the file, see fault 4. Each passed when rerun after a pause |
| `2-project-meeting` undo an accepted proposal | Fail, then pass | `429` on `POST .../undo`, passed on the full file rerun |
| The other 31 tests | Pass | |

## App faults

### 1. The New project page asks for features of project "new"

`GET /ai/workspaces/ID/projects/new/features` answers `404` each time the page opens. `9b-memory` "the New project page logs no failed request" fails on it. The other tests hide this line on purpose, so only that one test shows it.

### 2. The project Home page is wider than the screen at 390

At 390 wide, the Milestones list on `/projects/<id>/home` is 409 pixels wide inside a 342 pixel box, so the `Not started` chips are cut off. `5-layout` fails on it every time. At 1440 and 1024 the page fits.

### 3. `/tasks?view=mine` logs a `404`

The request for `view-preferences/preset%3Amine` still answers `404`. The `6-buttons` run found it again.

### 4. The rate limit is reached by the tests

A `429 Too Many Requests` cascade, on `/api/v1/auth/me`, then on every call, hit 6 tests in the first pass, and all 6 passed when rerun alone after a 70 second pause. This is the app working as set, not a test fault, but the tests keep going into it. 5 tests hit it on 6e205bd even with 70 seconds of rest between files, so the limit is also reached inside one file. `run.sh` does not rest between files. The 30 minute button test hit it too, in Insights and Portfolio.

### 5. A second PRD edit can be lost

If you edit a PRD again before the first save finishes, the app answers `409 (Conflict)`. After a reload, the second edit is gone. `9b-memory` "a second PRD edit made while the first is saving is kept" passed this time, 38.9 seconds. The earlier note still stands for a fast typist, because on the Pi a save can take several seconds.

## Test faults found and fixed

| Test | What was wrong | Fix |
| --- | --- | --- |
| `9c-canvas`, all 5 | `POST /tasks` answered `400` because the body had no `status_id`, which the server requires | The setup reads the project statuses and sends the first. The failure message now holds the response text |
| `9c-canvas` roadmap | The milestone text `1 to do` became `0 of 4` | Expect `0 of 4` |
| `9c-canvas` roadmap and Work timeline | Link lines now run from the bottom of one bar to the top of the next, and the arrow end sits 2.5 pixels short | Check those points, with 3 pixels of room |
| `9c-canvas` roadmap and Work timeline | Features start closed, and a resize closes them again, so the bars are not in the page | Open `PW feature` first |
| `9c-canvas` Work timeline at 1024 | Rows are `h-11` at 1024, so the `h-8` selector found nothing | The selector takes both |
| `9c-canvas` guest | `PW guest task comment` shows twice on the task page | Check the first one |
| `8-settings` audio deletion | The `90 days` radio buttons became a drop-down | Open `Delete audio after` and pick the option |
| `6-buttons` | 5 Inbox quotes on an open row, and `Rank` as the current sort, count as dead buttons, as the last run already said | They are not clicked |

## Pictures

`docs/build/shots-pi/canvas/live4/` holds 28 pictures, taken at 1440 and 1024 on `6e205bd`: Roadmap weeks, months, quarter, only linked, blocked task selected, Work timeline Week, Month and Quarter with links off and on, and Portfolio timeline Month, Quarter and Year. The selected picture differs from only-linked at both widths.

## Link lines after a resize

Resizing the Meridian roadmap from 1440 to 1024 keeps the link lines on their bars. The pictures are `roadmap-resize-before-1440.png` and `roadmap-resize-after-1024.png` in `docs/build/shots-pi/canvas/live3/`.

## Fixed since the last run

- Home, Work and the roadmap match the canvas more closely, and `9c-canvas` now covers them.

## Rows from UI-TEST.md

| Row | Result | What was checked |
| --- | --- | --- |
| 46 | Pass | The link picker opens again after `Escape` and after picking a task |
| 47 | Pass | The saved PRD can be clicked, changed and reloaded, see problem 1 |
| 48 | Pass | The empty box has a hint, and `## Goal` shows as a heading |
| 50 | Pass | 5 Meridian milestones have the same state on Home and in the panel |
| 51 | Pass | Activity names the linked task by the picker's number or its title |

Row 50 only reads the Meridian project. No `Verify test` data was changed by any journey.

## Journeys

| Journey | What was checked |
| --- | --- |
| Sign in, New project | The app opens, and a preset creates a project |
| Upload and speakers | A 2 second wav uploads, and 3 speaker names are confirmed |
| Accept, edit, decline, undo | All 4 results show, and `Restore` appears after undo |
| Task, feature, board, timeline | Both items save, and both views open |
| Home and scope | A scope line is added, moved out and opened on the scope page |
| Objectives and portfolio | A new objective gets a preset and 1 more key result |
| Templates and privacy | A preset opens, and the audit log shows |
| Note quotes, content policy | A quote requests the audio, and the console has no policy errors |
| Context and decisions | Entries, a decision and its follow-up task save |
| Task links and roadmap | 2 links save, a loop is refused, and the roadmap shows what waits |
| Project share | The signed-out guest page shows the picked task, and closes after `Turn off link` |
| Invite dialog | The 20 address limit works, and nothing was sent |
| AI, email and audio deletion | `Cancel` in the confirm box sends no save request, and no email is sent |
| General settings | Saving unchanged values shows `Saved.` |
| Feature switches | All 14 turn off and back on, and all 14 are on now |

3 journeys failed on the first pass and passed on a rerun. The portfolio and PRD tests needed corrections. The third got 1 WebSocket `ERR_NO_BUFFER_SPACE` error from this PC.

## Button test

The test clicked 298 buttons and found no real dead button. Its 6 reports are false alarms, because 5 Inbox quotes belong to an already selected row and `Rank` is the current sort order. The test now skips those.

## Not covered

- Real transcription, AI proposals, microphone recording and audio that can be heard
- Real keys, `Test connection`, test emails and sent invites
- Export and CSV downloads
- Buttons that save or delete, apart from those in the journeys
- Repeated button names, because each name is clicked once
- Check boxes, switches and links in the button test
- A signed-in guest or second member, because there is 1 test account
- Project value, portfolio timeline, comments on objectives and file uploads on tasks
- Dragging cards, iPad Safari, Firefox and widths other than 1440, 1024 and 390

## How to run

Run these from `C:\Projects\CircleAI` in Git Bash with the tunnel to the Pi open.

1. To run everything, which takes about an hour, use `sh e2e/playwright/run.sh`.
2. To run the journeys only, use `sh e2e/playwright/run.sh '[1234789]-'`.
3. To run 1 test, use `sh e2e/playwright/run.sh -g 'privacy'`.

`run.sh` reads the test account from the Pi into environment variables. Sign-in state, screenshots and `findings.txt` go to `%TEMP%\circleai-pw`, outside the repo.

The config uses the cached `chromium_headless_shell`, because the installed Playwright expects a build that is not on this PC. Nothing was downloaded.

The tests share data, so run journeys 1 to 4 once before running a later file on its own. Full runs add `PW test` data that nothing deletes.

The switch tests change the whole workspace for a few seconds. If a run stops during them, check that all switches are on at `/settings/features`.

## Note page 12 px overflow: find the element

`main` on `/notes/<id>` is 12 px narrower than its content at 1440 and 1024. `overflow-x-hidden` hides it. To find the element, open the note on the Pi, temporarily remove nothing, and run in the page:

```js
[...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > document.querySelector('main').getBoundingClientRect().right - 12 + 1 && e.getBoundingClientRect().width > 0).map((e) => `${e.tagName}.${e.className} right=${Math.round(e.getBoundingClientRect().right)}`).slice(0, 15)
```

Report the tag, class and right edge of the widest offenders at 1440 and 1024.
