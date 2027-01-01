# GAPS status, C1: GAPS.md lines 5171 to 6959, 31 Dec

## Refresh 2 Jan 2027

Checked against the current working tree (includes unpushed work), not git HEAD. Code was only read, nothing was changed or run. Each row that changed is marked in its table: the Status cell is new and the Evidence cell ends with `2 Jan:` and the reason. Rows with no `2 Jan:` note keep their 31 Dec status and evidence. The old UNCLEAR status is now OPEN (needs Pi, browser, model key or a second person). BY DESIGN counts as WONT. NEEDS OWNER means the row waits for a decision, a key or an action only the owner can make.

Builders GB, GA2, GC1, GC2 and H1-H4 (1 Jan, in GAPS.md lines 10550 to 10720) found many rows already built. I re-checked each claim I used by reading the named file.

| Status | Before (31 Dec) | After (2 Jan) |
|---|---|---|
| DONE | 29 | 39 |
| PARTLY | 17 | 14 |
| OPEN | 42 | 18 |
| NEEDS OWNER | 0 | 17 |
| WONT | 4 | 4 |
| Rows counted | 92 | 92 |

Rows with a malformed status cell are not counted. The Top lists further down are from 31 Dec and are out of date. The open work is in `GAPS-REMAINING-2-Jan.md`.


Read-only check on HEAD e698eee. No browser, no Pi, no edits. `W/` is `base/apps/web/src/features/circleai`, `S/` is `service/circleai`.

## How I checked

I read all 1,789 lines. Most rows in this range were fixed and re-seen on the Pi later, so I group them. One table row can hold many ids.

- "code" means I found it in the current files just now.
- "note" means the GAPS text names a code file and a test, and says Pi PASS or seen. I did not open that file again.
- The Voice rows start at line 6960, so they are not here. See file B.

## Counts (table rows, each can group many ids) (31 Dec, before the refresh)

| Status | Rows |
|---|---|
| DONE | 34 |
| PARTLY | 18 |
| OPEN | 36 |
| BY DESIGN or WONT | 4 |
| UNCLEAR (needs the Pi) | 7 |
| Total | 99 |

## Fix to file B

File B lists RJ13 (weekly quality summary in Inbox) as OPEN. It is built: `W/inbox/InboxPage.tsx:231` draws a `quality-<project>-<week>` row that opens `/projects/<id>/release`. Count it as DONE (code, no test found).

## 1. Task and feature panels (UG, N4, N6)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| UG01-03, 05, 07, 08, 10-13, 16, 18, 19 | Panel width, motion, Esc, sub-task hint, copy link, labels, Create more, My tasks peek | DONE | note: Pi PASS lines 7119-7779, `panelFixes.test.ts`, `subtaskRow.test.tsx`, `breadcrumb.test.tsx` | |
| UG04 | One 14 px heading | DONE | Neo 27 Dec saw 13 px headings on the task peek 2 Jan: PANEL_HEADING 14 px, gapsC1.test.ts | S |
| UG06 | Key hints on Start, Feature | DONE | code: `W/work/ItemPage.tsx:461` has Shift+S on Start | |
| UG09 | Due picker words | DONE | code: `ItemPage.tsx:129-132` has Today, Tomorrow, Next week, No date. New task dialog still shows This week and a grid 2 Jan: no This week in the task due picker | S |
| UG14 | Feature panel: Description before Comments | DONE | notes only: Pi FAIL 26 Dec (line 6582), no later pass 2 Jan: feature panel puts Description above Comments, panelFixes.test.ts | S |
| UG15, PW11-1, N4-02 | Feature name cut to "P" with the peek open | OPEN | notes: FAIL on f703ff4, no later note | M |
| UG17 | Comment Edit and Delete with Undo | DONE | note: `WorkComment.tsx` | |
| UG20 | Bug page when no quality fields | NEEDS OWNER | owner ruling needed 2 Jan: owner ruling | S, owner |
| UG21 | May a plain member delete another person's task | NEEDS OWNER | question 34, no code 2 Jan: owner ruling, then Go | S, owner |
| N4-14, N4-15, N4-20 | Task title at 390, "Overdue 25d" word, C key before a click | OPEN | not rechecked 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S each |
| N4-07 | "No updates in N days" chip on most cards | DONE | code: `W/components/work.tsx:265` shows it for `card.idle`, no 14-day limit found 2 Jan: work/BoardView.tsx IDLE_DAYS = 14 | S |
| N6-01..N6-16, N7-02..04, N8-08 | Project panel bar, picker, avatar, points, Mine key | DONE | notes: seen 1c8150a to f703ff4. code: `ProjectPanel.tsx:201` plural fix, `ProjectPanel.test.tsx:165` | |

## 2. Planning panels (UH, UI, UJ, UK)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| UH01-UH18, UH20 | Key result panel, check-in page, milestone and decision panels | DONE | note: Pi PASS lines 6938-7759, `KeyResultPanel.test.tsx`, `CheckInPage.test.tsx` | |
| UH19 | Alignment opens | DONE | note: seen 1 s on 1c8150a | |
| UI01-UI07, UI09, UI12, UI14-UI16, UI18 | Composer key, due row, card, crumb, counts | DONE | note: Pi PASS, `KeyResultPanel.test.tsx`, `objectivesCap.test.tsx` | |
| UI08 | Toast look (dark pill) | NEEDS OWNER | one global toast in `ui/sonner.tsx` 2 Jan: toast look | S, owner |
| UI10 | Try again on failed save | DONE | note: `objectivesPolish.test.tsx` | |
| UI11 | "1,5" with a comma | NEEDS OWNER | code: no comma to dot step in `W/planning` 2 Jan: comma as decimal mark | S, owner |
| UI13 | Layout shift at 1024 | PARTLY | note: panel column kept from first paint | M |
| UI17 | Section head 12 or 14 px | NEEDS OWNER | rule not decided 2 Jan: heading size rule | S, owner |
| UJ1-UJ7 | Objective panel | DONE | note: `ObjectivePanel.test.tsx` | |
| UK01-UK11 | Chat thread polish | DONE | note: unit tests, `ThreadHeader.test.tsx` | |
| UK12 | Thread on PanelShell | PARTLY | note: thread keeps its own `ThreadHeader` | S, owner |

## 3. Playwright rechecks 25 Dec (NF, K)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| NF70, NF71, NF72, NF73, K06, K13, K14 | CSV import 500, help dialog, workload 50 projects, panel rows | DONE | note: e16e1fa run, zz-csv-import 18/0, zz-help-request 13/0 | |
| X03, X44, C05, B10 | Rebalance past the range, panel groups, wording, backups off | NEEDS OWNER | owner questions, no ruling 2 Jan: owner questions | S, owner |
| Backups route | `GET /ai/admin/backups` answers 404 | DONE | note line 6656, not rechecked 2 Jan: settings/BackupsCard.tsx and test use /ai/admin/backups | S |
| Audit CSV guard | Web download | DONE | `W/privacy/auditCsv.ts` (note) | |
| Audit CSV guard, Go | Tab, CR, BOM | PARTLY | code: `base/server/internal/workspaces/routes.go:1003` checks only `=+-@`, no BOM. Patch text is in GAPS 5865-5892, not applied | S, Go build |

## 4. Docs panels (UL)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| UL01-UL08, UL10, UL13-UL17, UL19, UL20 | History and comments on PanelShell, Esc, Undo, menus, picker, tokens | DONE | note: Pi PASS lines 7651-7770, sweep2 27 Dec PASS | |
| UL09 | Mention picker placement | PARTLY | note: list built, placement not read | S |
| UL11 | One icon style on table menus | PARTLY | code: `docs/editor/menuComponents.tsx:5` imports icons for row and column menus. Pi FAIL on 535a795 is older | S, Pi check |
| UL12 | Table grips and Undo | PARTLY | note: grips 24 px, Undo toast built | S |
| UL18, PW11-4 | Doc title 24 px at 390 | PARTLY | code: `docTitleGap.test.ts:9` says two lines, Pi probe needs 4 lines for 100 characters | S |
| UL21, UL23 | Empty scrollbar, console CSP warning | DONE | note: seen 1c8150a | |
| UL22 | Empty history sentence | DONE | note: seen bcfdb3e | |
| UL24 | 32 px icons at 1440 | BY DESIGN | row says fine | |

## 5. Shell, Inbox, Chat (UM)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| UM01-UM14, UM16-UM22 | Esc, Undo, keys, 44 px, phone More, palette, settings | DONE | note: Pi PASS lines 7112-7777, `phoneBarRail.test.tsx`, `MembersPage.test.tsx`. UM14 passed PW14 (Back 44 px) | |
| UM15 | Motion list 75, 120, 170, 250 | BY DESIGN | `DESIGN-SYSTEM.md` line 75 | |
| N7-12 | Chat title cut while search box is wide | OPEN | not rechecked 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| N4-19 emoji | Colour emoji in the hover bar | BY DESIGN | emoji are content | |

## 6. Neo and Playwright rechecks 26 Dec (N2 to N9)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| N2-01, N2-02, f99695f 10 | Rail Expand, Over by contrast, Projects headline | DONE | note: seen 2c4b02a, 535a795 | |
| N2-05..N2-07, N5-02..N5-05, N5-08, N5-10, N5-12, f99695f 8, 9 | Notes, Context, Inbox, Insights, Workload fixes | DONE | note: seen 1c8150a, sweep2 PASS (except N5-12 size, which follows DESIGN-SYSTEM) | |
| N4-03, N4-06, N4-10, N6-01..N6-16, N8-08, N9-03 | Work board, panels, Rank "of" total | DONE | code: `ProjectPanel.tsx:221` uses `total_projects`. notes: seen | |
| N4-04, N4-11..N4-13, N4-18, N5-01, N5-06, N5-11, N5-16 | Settings, Chat, Roles | DONE | note: seen 1c8150a, 0 unnamed controls | |
| N7-01..N7-10, N7-13..N7-18, N8-01..N8-06 | Projects grid, pickers, Esc, palette | DONE | note: seen bcfdb3e, 535a795 | |
| f99695f 12, 15 | `?` key list, decisions "3 newest" | DONE | code: `decisions/DecisionsPage.tsx:54` now says "Newest first" | |
| N2-03 | Rail My tasks count | DONE | rail shows a dot only (f99695f finding 2) 2 Jan: rail My tasks label carries the open count | S |
| f99695f 3, 4, 17 | Ticket panel title, "..." menu, expand | PARTLY | code: `intake/TicketsTab.tsx:115` uses PanelShell with `onExpand`. Menu not read | S |
| N5-09, N7-19 | Inbox rows one line | DONE | Neo 27 Dec: rows 60-80 px with the panel open 2 Jan: Inbox row buttons use truncate | S |
| N8-04, N9-01 | Workload project search | PARTLY | code: `workload/WorkloadPage.tsx:190` SearchPicker over loaded projects only (50 of 335) | S |
| N8-07 | Releases tab and empty state | PARTLY | empty state has an action, no tab with tracking off | S |
| N2-04 | Switch workspace in the avatar menu | NEEDS OWNER | owner choice 2 Jan: owner choice | S, owner |
| f99695f 16 | Note page has no Ask tab | OPEN | no change found | S |
| N4-08 | Untitled docs look the same | DONE | notes say title is not stored 2 Jan: DocTreeItem.tsx muted untitled | S |
| N4-09, N7-11 | Home header 16 px, three sizes | NEEDS OWNER | owner: 16 or 14 px muted 2 Jan: owner picks 16 or 14 px | S, owner |
| N5-13 | Page options keys, Rename | NEEDS OWNER | owner picks keys 2 Jan: owner picks keys | S, owner |
| N5-15, N7-23 | Boxed cards, two blue buttons | NEEDS OWNER | design call 2 Jan: design call | S, owner |
| N7-20 | Context Add link in section header | OPEN | low | S |
| N7-21 | My tasks rows 48 px, checkbox and status circle | OPEN | no change found | S |
| N7-22 | Quote icon reused, shared document icon | OPEN | no change found | S |
| N4-01 | Objectives rows overlap at 390 | OPEN | no recheck 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| N4-05 | 11 px text on board and timeline | OPEN | not rechecked 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| N4-17 | Progress column drops without a note | OPEN | not rechecked 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| f99695f 11, 13 | Speaker links column, two pinned tiles both "P" | OPEN | no recheck 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |

## 7. Workload, board, release (WG, UF, G, N10-N12)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| WG01 | Two overdue numbers (108 against 6) | NEEDS OWNER | code: `S/workload.py:173` counts overdue per member, My tasks counts all open. Pi FAIL on 535a795 2 Jan: one overdue rule | M, owner: one rule |
| WG02, WG03..WG06, WG11-WG13 | Badge, load, ranges, roles, states | DONE | note: Pi PASS | |
| UF01, UF02, UF04-UF06, UF08-UF10, UF14-UF16, UF18-UF20, UF22, UF23, UF25, UF26, UF28-UF31 | Workload and release polish | DONE | note: Pi PASS and `LoadBar.test.tsx`, `RebalanceDialog.test.tsx` | |
| UF13 | Filters button at 390 | DONE | note: 67 x 44 on f703ff4 | |
| G04, G06 | Points on cards, group by owner, bulk assign | DONE | note: seen 1c8150a, 7f175b4 | |
| N10-01, 02, 03 (admin), 05-07, 09, 10, 12-14; N11-01..06, 08; N12-01..04, 07 | Board lanes, loads, picker, drag caption | DONE | note: seen 793ea59, a886072 | |
| UF03 | Rebalance past the visible range | NEEDS OWNER | owner question 14 2 Jan: owner question 14 | S, owner |
| UF07, UF11 | Rebalance and team row vs the board | NEEDS OWNER | owner judgement 2 Jan: owner judgement | M, owner |
| UF12 | Member rows with the panel open | PARTLY | by design below 672 px | S |
| UF21 | Help dialog list order | NEEDS OWNER | needs ruling 2 Jan: needs ruling | S, owner |
| UF24 | Two launch dates | NEEDS OWNER | owner: which date 2 Jan: which launch date | S, owner |
| UF27 | Release scope dialog | PARTLY | code: `release/ReleaseScope.tsx` exists. No Sev3 toggle, no label task count, no dates | M, service field |
| UF32 | Build input at 390 | PARTLY | width not measured | S |
| G01, G02, G03, G05, G07, G08 | Strain, time off, suggest assignee, My week, digest, KR load | NEEDS OWNER | new features, boards exist 2 Jan: new features, owner decides scope | L, owner |
| G09 | "Visible to you and managers" line | OPEN | placement undecided | S |
| N10-03 (member) | Member sees only own load in the strip | OPEN | PW14 FAIL, no later pass | M |
| N10-04 | Strip lags 6 s after a points edit | OPEN | PW15 FAIL on a886072 | S |
| N10-11 | Strip arrives 25 s after cards | OPEN | `S/workload.py` slow on the Pi | M |
| N10-08, N11-07 | Scope words, drag caption first name only | DONE | `work/Lanes.tsx:29` uses one name 2 Jan: dropCaption, work/gapsC1.test.ts | S |
| N12-03 | List header 13 pts, strip 12 | OPEN | undated Todo counted in one place only | S |
| N12-05, N12-06, N12-08, N12-09 | Who chip text, toolbar wrap, repeated owner on lane cards, phone lanes | PARTLY | no change found 2 Jan: N12-05 and N12-08 done (whoHint, no repeated owner); N12-06 and N12-09 not found | S each |
| Load rule | Undated Todo counts 0 | BY DESIGN | `workload.py _counted`. Tooltip idea is optional | S |
| Assign picker | Lists people who cannot see the project, server answers 422 | OPEN | note line 6851: `useTeamMembers` lists all members | M, server field |

## 8. Display, project panel, Pi (27 Dec)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| Display panel select | Completed tasks is a real menu | DONE | code: `W/work/WorkPage.tsx:618` passes `options` and `onPick` | |
| Project panel Serves | Picked objective shows at once | DONE | code: `planning/ProjectPanel.tsx:64` `pendingServes` | |
| Project panel Final finding | 16 px heading, rows cut at 440 px | DONE | code: `FinalFinding.tsx` has no panel heading or narrow row 2 Jan: FinalFinding has a panel mode | S |
| Project panel Serves alignment, repeated "Open objective" 20 px | PARTLY | code: `ProjectPanel.tsx:173` link is 44 px on touch, `ProjectModal.tsx:45` is not | S |
| Pi deploy script | Keep only the newest 2 `orbit.before-*` copies | OPEN | no `deploy.sh` in the repo, it lives on the Pi | S, ops |
| Pi leftovers | 885 MB database copies, `db_backups` 4.1 GB | NEEDS OWNER | needs the owner's yes before delete 2 Jan: needs the owner's yes before delete | S, owner |

## Top 15 OPEN items, most valuable first

| Rank | Item | Why | Files to touch | Size, decision |
|---|---|---|---|---|
| 1 | One overdue number (WG01) | Owners see 108 and 6 for the same thing | `S/workload.py:173,483`, `W/work/MyTasks.tsx`, `W/workload/MyLoadCard.tsx` | M, owner: one rule |
| 2 | Assign picker lists people who cannot see the project | Pick fails with a 422 | `W/work/useWork.tsx` (`useTeamMembers`), service route for project viewers | M, server field |
| 3 | Slow load strip (25 s) and slow points refresh (N10-04, N10-11) | New members assign blind | `S/workload.py`, `W/work/LoadStrip.tsx`, points patch path in `useWork.tsx` | M |
| 4 | Member sees teammates in the strip (N10-03) | Member picker shows no load | `S/workload.py` filter, `W/work/Lanes.tsx` | M, owner: what members may see |
| 5 | Go audit CSV: tab, CR, BOM | Formula risk in an export | `base/server/internal/workspaces/routes.go:1002`, `audit_retention_test.go` | S, Go build |
| 6 | Feature panel order and feature name cut (UG14, UG15) | Feature name shows as "P" with the peek open | `W/work/ItemPage.tsx`, `W/index.css` | M |
| 7 | Project panel Final finding (heading, narrow row) | Status chips run past the panel edge | `W/planning/FinalFinding.tsx`, `ProjectPanel.tsx` | S |
| 8 | Inbox rows with the panel open (N5-09, N7-19) | Titles wrap to 3 or 4 lines | `W/inbox/InboxPage.tsx` | S |
| 9 | My tasks rows (N7-21) | 48 px rows, two check marks per row | `W/work/MyTasks.tsx` | S |
| 10 | Stale chip limit (N4-07) | Chip on most cards, so it means nothing | `W/components/work.tsx:265`, service `idle` field | S |
| 11 | Release scope Sev3 toggle and label count (UF27) | Board gap | `W/release/ReleaseScope.tsx`, `S/releases.py` | M |
| 12 | Lane polish (N12-03, N12-05, N12-08, N11-07) | Three counts disagree, ambiguous names | `W/work/Lanes.tsx`, `BoardView.tsx`, `work/WorkPage.tsx` | S |
| 13 | Comma as decimal mark (UI11) | "1,5" is refused | `W/planning/KeyResultPanel.tsx` composer | S, owner |
| 14 | Pi deploy script prune | Disk went to 98% once | deploy script on the Pi | S, ops |
| 15 | Workload project search covers only 50 projects (N8-04) | A real project shows "No match" | `W/workload/WorkloadPage.tsx:190`, portfolio search route | S |
