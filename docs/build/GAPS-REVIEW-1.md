# GAPS review 1 (lines 1 to 1700 of GAPS.md)

Read-only review, code only. No Pi, no Neo, no browser. Checked by grep and reading in `base/apps/web/src`, `service/circleai`, `base/server`. Evidence is `file:line` or a test name. Paths are short for `base/apps/web/src/features/circleai` (written `C/`) and `base/apps/web/src` (written `W/`).

Limit: GAPS.md has about 700 rows in this range. I read all of them and spot-checked the code for every row that was not plainly fixed, plus a sample of the fixed ones. Rows ticked "built, not yet verified" are counted FIXED only where I found the code or a test. The rest of the row groups are in the "Fixed in code" list.

## Summary

| Status | Rows (approx, counted by id group) |
| --- | --- |
| FIXED (code or test found) | about 330 |
| PARTLY | 14 |
| OPEN | 11 |
| WONT-FIX or by design | 9 |
| UNKNOWN (needs live check) | about 95, of which 60 are "needs second member, microphone, key, iPad, fresh server" boxes |
| Duplicates or stale rows | 12 |

Open and partly, by priority: P1 0, P2 9, P3 16.

No P1 is left in this range. The data-loss and security items found in the text are all fixed in code (see "Stale rows").

## Open and partly, sorted by priority

| Id | Gap | Status | Evidence | Pri | Next step |
| --- | --- | --- | --- | --- | --- |
| 191, 228, 180 | Project Home paints late (5 to 12 s on Pi, 2.5 to 3.4 s at c6d2590) | PARTLY | no skeleton per section found in `C/home/HomePage.tsx`; last measure 240 note | P2 | Find the slow key result call, show section skeletons. Live recheck on the Pi |
| 240, 227 | Serves option is a toggle, a second click removes the link | PARTLY | `C/home/servesPick.test.ts` covers pick, not the double click | P2 | Disable the option while saving, show checked state |
| 238, 174, 188 | 8 blue links on Home (3 per key result) | OPEN | no change after c6d2590 in `C/home` | P2 | Text colour at rest, or move into the key result menu |
| 236, 237, 224, 225, 244 | Home rows not on one grid (feature bar, count, text edge x0+72 vs x0+48) | OPEN | `C/home/layout.ts` + tests only check older cases | P2 | Reuse milestone cells on feature rows; assert x in a Playwright test |
| 245 | Count column left aligned | OPEN | no `tabular-nums text-right` seen on `C/home` count cell | P3 | Right align the column |
| 246, 239, 226, 189, 175 | Section gap 34 before Objectives and value, title to row step differs | OPEN | `C/home/layout.ts` | P3 | One spacing step |
| 247 | 7 chips and 3 bar styles on first screen of Home | OPEN | none | P3 | Show At risk once per group, one bar style |
| 125 | Add task that moves it: Work not narrowed to the key result | PARTLY | chip and `moves` link built (`C/work/WorkPage.tsx:422`, `:144`), the list filter was not rechecked after 03f5125 | P2 | Live check; filter list by `result` param |
| 123 | Project description field | OPEN, by design | needs base app (Go) field; no "About this project" in `C` or `W/features/tasks` | P2 | Owner decision: add field in Go or keep out |
| 135 | Done tasks hidden by "Completed: Past week" with no hidden count | OPEN | no "hidden" text in `C/work` | P3 | Show "N hidden" next to the filter |
| 22 | First Tab stops are all sidebar rows | PARTLY | roving tabindex built `W/app/shell/SidebarNav.tsx:393`; skip link `C/shell/Shell.tsx` exists. No recheck by Neo | P3 | Live check: first main control in 12 Tabs |
| 31 | Chat and Docs show two sidebars, no auto collapse under 1280 | OPEN | no collapse code in `W/app/shell` | P3 | Collapse main sidebar to icons when Chat or Docs open at under 1280 |
| 32 | Docs first paint blank 3.4 s | OPEN | no Skeleton in `W/features/docs` | P3 | Reuse `Skeleton` and `RouteProgress` |
| 29, 30 | Header height and h1 size differ on Orbit screens (Settings, Chat, Docs) | OPEN | no `--header-h` token in `W` | P3 | One token (needs Orbit page edits, not CircleAI) |
| 170, new | `todayiso()` uses `toISOString()` so it is the UTC date, wrong near midnight in UTC+7 | OPEN | `C/planning/keyResultStatus.ts:34`, also `C/planning/timeline.ts:22` | P2 | Build the date from local parts |
| 21, 59 | English left with the switch off (Chat, Docs, Views, Settings group titles, Orbit sidebar) | PARTLY | decided 17 Dec: only CircleAI screens; "mechanical `t()` pass" queued, not started (line 790) | P3 | Keep queued; list remaining CircleAI-only leftovers with the render check |
| 20 | Language switch: two directions behave differently | PARTLY | `C/useLanguageSync.ts:18` toasts "Changing language..." | P3 | Live check both directions |
| 24, 84, 93 | 9 px text left (avatar initials) | PARTLY | `W/index.css:575` still `font-size: 9px` | P3 | 10 px minimum |
| 28 | Dark mode has no System default | PARTLY | `W/lib/theme.tsx:23` follows `prefers-color-scheme`, `CustomThemeDialog` exists; first-visit default not checked | P3 | Live check with system dark and empty `localStorage.theme` |
| 45 | J and K, focus return to row after Esc | UNKNOWN | header counter exists; focus return not tested | P3 | Live check (see below) |
| 7 | Board drag feel, Blocked column | UNKNOWN | no Blocked column when project has no Blocked status (by design, line 677) | P3 | Hand test |
| 242 (stale) | Proposal notice rows | FIXED, row text is stale | `service/circleai/inbox.py:146`, `C/inbox/InboxPage.tsx:202`, test `assigned.test.tsx:62` | | Close row |
| 8 (line 8) Task-to-key-result link (125) | not built as a base table, but `moves` kind exists | PARTLY | `C/work/WorkPage.tsx:144` | P3 | Reword the Waiting row |
| K13, K17, K19 | Name, logo, licence, Vietnamese wording, deletion policy | OPEN, owner | lines 304 to 310, 619 to 631 | P3 | Owner call |

## Fixed in code (spot-checked), by group

- Fix first 1 and 2 (comment failure message, key result with no target): "Not saved." under comment box, no state badge for no target (batch A, line 451). Tests in comments and key result files.
- Bugs 1, 2, 3, 4, 5, 6 of batch 3 and batch 5: `PRAGMA synchronous` NORMAL with Go test `base/server/internal/platform/db/db_test.go:20`; sub-task refusal message; upload retry. Cause of lock still a guess, see live checks.
- U01 to U18 ticked rows: ticked from a Pi run at 232a148 or a173d01. Later builder notes add the rest of U03, U04 to U08, U09, U10, U11, U13 (partly), U14, U15, U18, U16, U17. All of these have code in `C/` and `service/circleai/` and unit tests; I did not open each one.
- Gap-1 to Gap-10 of the Projects timeline: `service/circleai/objectives.py:242 flags()`, `portfolio.py:94 and :108` (`late_links`, `link_blocked`, `other_late`, `feeds_at_risk`, `proposals_waiting`, `flags`), `service/tests/test_portfolio.py`. Gap-1 passed on Pi run 2 ("Late, 5 of 12, 7 overdue").
- UX 1, 3, 4, 5, 6, 8, 10, 13, 14, 15, 16, 17, 18, 19: ticked "Verified" in the recheck rounds. 23, 26, 27 fixed (`C/notes/NotesPage.tsx:93` hides zero chips, `:102` adds time). 25 now true: `shortcuts/commands.ts:85-86` setCycle and setEstimate have a picker (`NewTaskDialog.test.tsx:78`).
- 35 to 62: priority, labels, create more (`NewTaskDialog.test.tsx:81`), select bar, comment box, command menu, panel header. All rechecked on f73d6cc.
- 63 to 93, 94 to 101 (editor), 102 to 118, 119 to 124, 129 to 134, 136 to 139, 141 to 150, 151 to 162, 164 to 169, 171 to 173, 176 to 184, 190, 192: each has a later "fixed" or "Pass" line from Neo. Spot checks: scope line delete with Undo (`C/home/undoToast.test.tsx`), roadmap zoom in URL (`C/roadmap/RoadmapPage.tsx:40`), Ask `?q=` (`C/ask/askUrl.test.ts:61`), saved view toasts (`C/work/savedViewsToast.test.tsx:29`), bulk Undo restores old values (`C/work/bulkUndo.test.ts:62`, `teamSim.test.tsx:303`), delete project built (`W/features/tasks/pages/ProjectSettingsPage.tsx:329`), toast pauses on hover (`W/lib/toast.tsx:3`), proposal notices (`inbox.py:146`).
- Security rows (lines 506 to 511): `decisions.json` export now filters by `project_open` (`service/circleai/privacy.py:170-173`), so line 511 "Open" is stale. Guest paths are logged as `/guest/-` (`base/server/internal/httpx/platform.go:177`, `platform_guest_test.go:21`). Go changes were still "not built or run" when written (lines 355, 373, 394, 567, 655): the Go test files exist, but I did not run them.

## Stale rows, duplicates, contradictions

- Line 511 "Open: decisions.json export includes decisions of projects the admin cannot open": fixed at `privacy.py:170`. Close.
- Line 242 (finding 242 "no proposal notice row") contradicts `inbox.py:146`. Stale or data issue on the Pi.
- Finding 25 says shortcuts promise estimates and cycles that do not exist. Code now has both. Close.
- Duplicates of one gap: 103 and 73 (duplicate key results); 107, 108, 145, 195 (counts not links); 171, 185, 225, 236, 244 (text edge x); 172, 186, 224, 237 (feature bar x); 173, 187 (date x); 174, 188, 238 (blue links); 175, 189, 226, 239, 246 (section gaps); 191, 228, 180 (Home slow); 76, 77, 87 (milestone and task counts); 63, 64, 65, 68, 76 (feature milestones); 178, 190, 179, 227 (Undo late).
- Contradictions: line 5 vs line 749 are consistent. Line 62 "Shell-default: needs owner" vs line 3 "Decided: all stay on" (decided 17 Dec, box still unticked). Line 57 says 181 tests passed, no later count. Lines 339 to 351 say U14, U15, U18, U11, U13 "not built", later notes build them. The older "Not started" and "Not built" lines (351, 361, 377, 384, 386, 454, 455) are stale, so a reader will think the work is missing.
- Line 8 says task to key result link is "not built". Code builds a `moves` link (`C/work/WorkPage.tsx:144`). Reword.
- Line 672: "5 tests in TasksPage.test.tsx fail with and without this change". Not rechecked. Run `npm test -- TasksPage`.

## Feature requests, not bugs

U03 saved views (built later), PRD requirements, "From meetings", Interviews note type (v2), 125 task-to-KR link, 123 project description, 31 single sidebar, 28 dark mode System, 20 language toast, 99 description templates (built), 134 saved views (built), Ask debate, organised questions, "Read everything again", guest audio clips, Share note pages (lines 652, 557), Postgres guest links (line 508), email sign-in link (468).

## Rows needing a live check, with exact steps

1. Home speed (191, 228, 180). Pi, Neo. Open Meridian Home with a hard reload 3 times. Read the time from navigation start to "Final finding" and "Objectives and value" painting. Pass: under 4 s each time, skeleton shows before.
2. Home grid and blue links (236, 237, 238, 244, 245). Open "Neo home seed" Home. Read x of the title, Serves, milestone, Slipping, feature rows, bars, counts and count of blue links with `getBoundingClientRect()`. Pass: 3 text edges, bars on one x, 2 blue links.
3. Serves toggle (240, 227). Home, Serves, pick an objective, then click it again at once. Pass: still linked.
4. Task to key result (125). Home, key result row, "Add a task that moves it". Pass: Work list shows only tasks that move that result, or an empty list with Add.
5. Skip link and Tab order (22). Work, hard reload, press Tab. Pass: first stop is "Skip to content", main control within 12 presses.
6. Language switch (20). Settings, Features, switch "English screen text" off then on. Pass: both directions show the toast, reload once or not at all in both.
7. Dark mode (28). In Chrome set system to dark, clear `localStorage.theme`, load `/projects`. Pass: `html.dark` is set.
8. Focus return (45, 112). Open a task panel from a row, Esc. Pass: focus is on that row.
9. Board drag (7). Work, Board, drag a card Backlog to Todo with a hand. Pass: lift, drop line, instant status, Undo toast.
10. Lock and 401 (lines 341, 355, 373, 394, 532). Pi, run 10 parallel comment posts and a 5.7 MB upload. Pass: no 500, no "database is locked", no 401. Confirm the Pi runs a build with `e81b5dc` or later and read `service.log` for tracebacks.
11. Search lower-case (567). On a PC with Go: `go test ./server/internal/taskfilter/` and search "Đặt lịch" with different case. Pass: tests green.
12. Pointer hover card on Projects bar (lines 857, 887). Real browser (not Neo), hover the Meridian bar. Pass: `#project-card` shows.
13. Boxes that need other setup (about 60 rows, lines 62 to 272): second member, microphone, iPad Safari, real model key, fresh server, hosted server, real mail, owner approval to delete or download. Steps are in "For the owner" (line 577 to 631).
14. `TasksPage.test.tsx` (line 678). Run `npm test -- TasksPage` and see if the 5 failures remain.

## Top 15 open items

1. Home loads in 2.5 to 12 s on the Pi (191, 228, 180). P2.
2. `todayiso()` uses UTC, wrong date near midnight in UTC+7 (170). P2.
3. Home row grid and text edges (224, 225, 236, 237, 244). P2.
4. 8 blue links on Home (174, 188, 238). P2.
5. Serves option toggles off on a second click (240). P2.
6. Task-to-key-result Work filter (125). P2.
7. Project description field needs a Go field (123). P2, owner.
8. Done tasks hidden with no count (135). P3.
9. Chat and Docs double sidebar (31). P3.
10. Docs first paint blank (32). P3.
11. Header and h1 size differ across Orbit screens (29, 30). P3.
12. Remaining English with switch off (21, 59). P3.
13. 9 px avatar initials (24, 84, 93). P3.
14. Section gap 34 and count alignment on Home (245, 246, 247). P3.
15. Stale "Not built" and "Open" rows in GAPS.md that hide finished work (lines 351 to 386, 454, 511). P3, doc only.
