# GAPS review 3 (lines 3400 to end)

Read-only review of docs/build/GAPS.md lines 3400-5030, checked against the code at the current head (0ce5f87) on 25 Dec 2026. No live checks done, so Pi results in the file are quoted as written. Rows group ids that share one cause.

## Summary

Rows: 138. FIXED 53, OPEN 31, UNKNOWN 26, PARTLY 25, BY DESIGN 3.

Priority of rows that are not FIXED: P1 2, P2 22, P3 61.

Findings about the file itself:

- Id collisions: NF, RC/RD/RE/RF/RG/RH/RI/RJ are reused by Neo and Playwright tables (NF28 to NF44 each mean two things; RG/RJ appear twice). Prefix ids by tool.
- Duplicates: NF63 = UD01; UA01 = UD10; UA13 = counts fix; RK13 = UD03; RG15 = UD06.
- Contradictions: NF55 (390 targets fixed, 11acec9) vs NF60 (54 controls under 44, d953d12) vs zz-recheck 78/0 (627a0cd). Latest pass wins. H3b still fails in zz-full2 at b5adb4b but the check-in sheet moved to 640 px in 11acec9, so the spec may be stale.
- Fix claims with no test found: NF63/UD01 list cell fix (quality.py:13-15) has no regression test; blur-save and landmark fixes have tests.
- Feature requests, not bugs: 350 (native test runs), RS06, WB01-WB10, HM05-06, C59, intake skipped list, RK16.
- Stale rows to close in GAPS.md: everything marked FIXED below that the file still lists as open (for example RJ14-RJ18 are no longer 'Not built', Quality block parts RF05/RF12, UD03, UD04, UD09, UD19, UA08, UA13, UE12, UE19).

## Table (sorted by priority, FIXED last)

| Id | Gap | Status | Evidence | Pri | Next step |
|---|---|---|---|---|---|
| LQ2 | Quick add saved 35 of 36, no banner (data loss) | OPEN | unreproduced; banner exists (round 5 showed 429 + Retry); not found in code | P1 | Run zz-full2 with request log; add server log of POST /tasks |
| DF4 | RichField saves via blocksToMarkdown: drops tables, mentions, images, colours (data loss) | PARTLY | base/apps/web/src/features/circleai/components/RichField.tsx; formatRoundTrip.test.tsx; 2e987cf shows blocks, not saves | P1 | Save blocks as JSON; round-trip test per block type |
| NF63,UD01 | Test matrix list cell gives 500 (unhashable list) | FIXED | quality.py:13-15; no regression test found | P2 | Add test with multi-select cell |
| OKR-8,NF47 | OKR pages slow (5.5-7.6 s), first Objectives load 2.7-7 s | OPEN | zz-full F71 info rows, 23 Dec | P2 | Profile objectives.py LOADING/FETCHED cache; cache objectives data |
| NF45,DF3 | Wide table never scrolls; matrix runs past edge | OPEN | no overflow-x in docs components | P2 | Scroll wrapper for tables, test at 390 |
| RJ13 | Weekly summary invisible in app | OPEN | no Inbox item; job only | P2 | Seed a week; confirm Inbox notice |
| DF5,DF6,DF7 | Task description copy and page export drop colours, DBs, merged cells (Go server) | OPEN | base/server, not changed in 4 commits | P2 | Fix in Go exporter |
| UA09 | Rows wait for server under load | OPEN | no change claimed | P2 | Optimistic pending row |
| I-90d | Privacy line promises 90-day answer deletion | PARTLY | retention sweep covers rejected tickets only (builder F note) | P2 | Build answer deletion or reword the privacy line |
| LQ1 | POST /projects 502 with no cause | PARTLY | traceback projects.py:92; 409 key message projects.py:85; trigger unverified | P2 | Read next traceback |
| 356,UB01,UC01,UE02 | Insights, Projects, Objectives skeletons 5-70 s under load | PARTLY | 98a231d per-project requests capped; /tasks 15 status calls (NF46) | P2 | Idle-Pi timing run; one summary endpoint |
| NF41,NF46 | /tasks 66 requests, 15 status calls | PARTLY | 98a231d cap; no new count | P2 | Count requests on live |
| RK21,UE01 | Pi hangs, shell skeleton | PARTLY | 641a354 'shell frame on cold load'; hang is infra | P2 | Idle Pi load run |
| RJ14-18,RS01-08 | Release picker, scope dialog, list page, 390 sheets | PARTLY | releases.py; base/apps/web/src/features/circleai/release/ReleaseScope.tsx; no Releases list page found | P2 | Build list page (RS06); check 390 sheets |
| UD02 | Scope page: link fixed, no Add line | PARTLY | base/apps/web/src/features/circleai/home/ScopePage.tsx has no add row; link home/ScopeSection.tsx:74 | P2 | Add 'Add line' row; test scope change after sign-off |
| BD1-5,7 | Board drag look, touch drag | PARTLY | keyboard drag passes (BD6); pointer/touch unchecked; BOARD-DRAG-UX.md | P2 | Touch drag on iPad; mid-drag style |
| UE02 | Per-project statuses calls | PARTLY | 98a231d requests capped | P2 | Count requests |
| I-XFF | Proxy must pass /ai/public/ and set X-Forwarded-For, else limit counts the proxy | UNKNOWN | api.py:46,210; nginx not touched | P2 | Check proxy on Pi and prod |
| RF08 | First Create task click failed once | UNKNOWN | unexplained | P2 | Server log of the 422/500 |
| UD10,UA01 | Peek/panel Close X off screen at 1024/390 | UNKNOWN | base/apps/web/src/features/circleai/components/overlays.tsx:17 (X in header, panel overflow-x-hidden) | P2 | Live at 1024 and 390 |
| UA02 | Panel hides Owner/Progress columns | UNKNOWN | not retested | P2 | Live 1440/1024 |
| UA20 | Comment @mention gives no list | UNKNOWN | base/apps/web/src/features/circleai/work/commentMention.test.tsx exists | P2 | Live: type @ in comment |
| UE07 | All tasks rows show '...' and No date link at rest | UNKNOWN | not located in code | P2 | Live hover check |
| UE13 | Projects: 174 of 328 controls under 44 px at 390 | UNKNOWN | 98a231d touch work only on Objectives | P2 | Playwright 390 |
| UE25,UE26 | Roles: My tasks and project Value/Why failed on busy Pi | UNKNOWN | 504 under load | P2 | Rerun roles run.sh on idle Pi |
| I-mail | Status mail link uses localhost app address | BY DESIGN | Settings app address | P3 | Set real address in prod Settings |
| T-C | KR with no target and no value counts 0 | BY DESIGN | info (C) in teams recheck | P3 | Owner confirms |
| UC06 | No up/down direction field | BY DESIGN | objectives.py:408 derives it from start vs target | P3 | Show derived direction in panel |
| NF29 | Quality data lags 5-63 s | FIXED | Q10 pass; 10 s cache quality.py:218 (per-process, shortcut) | P3 | Shared cache if multi-process |
| NF32,RG07x | '1 checks' grammar, plural sign-offs | FIXED | ReleasePage.tsx:152 tn(); 145 uses {n} | P3 | 'needs all 1 sign-offs' text remains; use tn() |
| UD21 | First load waits on setup status | FIXED | 641a354 shell frame on cold load | P3 | Live: cold load |
| NF38 | File field row starts with empty name | OPEN | no default name found in IntakeBuilder | P3 | Default name to Attachment |
| NF61 | Public form Attach input 1x1 (hidden input) | OPEN | zz-recheck NF61, repeated 4 rounds | P3 | Test the visible button, drop spec check |
| I-skip | Intake skipped: chat on tickets, Done email, spam tab, virus scan, lead creates forms, erase on request | OPEN | GAPS 3879-3937 (feature requests, not bugs) | P3 | Owner decision per item |
| KR8 | 'and 27 more' headline not a link | OPEN | builder E skipped it | P3 | Make it open At risk view |
| C59 | Check-in cannot be edited or deleted | OPEN | feature request (Atlassian rule) | P3 | Decide edit window of one week |
| 152,153 | Long title cap, Serves objective links have no label | OPEN | no change claimed | P3 | Cap heading at 2 lines |
| 154,155 | Counted KR panel dead end; 'Set by' wording | OPEN | no change claimed | P3 | Add jump link to project |
| T-B | Guest GET /teams answers 403 but code expects guest teams | OPEN | service teams.listing unreachable for guests | P3 | Pick brief or code; both safe |
| A20 | Quarter 0 accepted as whole year; 400 gives no reason | OPEN | info rows A20, A12b | P3 | Reject Q0; add reason text |
| 350 | No native test case / run / result | OPEN | Test matrix doc covers it; rec 6 not built | P3 | Owner: keep doc-based or build |
| NF28(Neo) | Same id used twice: also 'Key result panel' pass row | OPEN | id collision NF/RC/RD/RJ across Neo and PW tables | P3 | Prefix ids by tool |
| RH08,RG04 | Blockers: Nudge button | OPEN | RH08 no Nudge | P3 | Build Nudge or drop from board |
| RK16,RJ08 | Link menu: 6 types vs board 4, order | OPEN | RK16 | P3 | Match board or update board |
| UD06,RG15 | 'Open Quality report' goes to Release | OPEN | RG15 | P3 | Rename link |
| UD12 | Signers editor box with Save | OPEN | ReleasePage.tsx:139 | P3 | Save per tick |
| UD13,UD15,UD16,UD20 | Title x, chip width, Notes empty copy, coverage tile | OPEN | no change claimed | P3 | Polish pass |
| UB05-08,UB10 | Quote contrast, 10/30 px, sidebar aria, tooltips, callout slot | OPEN | no change claimed | P3 | Docs a11y pass |
| WB02,WB03,WB04,WB09 | Tick animation, title summary, tab pills, timeline today pill | OPEN | not found | P3 | Backlog |
| UA07,UE06 | Property keys not shown; X no tick | OPEN | no change claimed | P3 | Add tooltips |
| UA11,UD17,UE10 | Durations 0.15/0.17 s in use | OPEN | index.css:266 --dur-base 170ms | P3 | Use 120/200/320 |
| UA14,UA16,UA19,UA22-25 | Empty columns, sub-task assignee, bulk bar, board 4 cols, truncations | OPEN | no change claimed | P3 | Polish backlog |
| UC05,UC07 | Menu keys; add row first | OPEN | no change claimed | P3 | Backlog |
| UE03,UE24,UE18,UE21,UE20 | Portfolio error title, chat list, empty states, chip tint, Projects rows | OPEN | no change claimed | P3 | Backlog |
| UE08 | All tasks opens full page not peek | OPEN | no change claimed | P3 | Owner decision |
| UE14,UE15,UE16,UE17 | Settings 2 columns, Roles rows, Inbox boxes, bell vs badge | OPEN | no change claimed | P3 | Backlog |
| KR2,3,7 | New objective opens panel; row appears; no repeated title | PARTLY | built by E; UC07: '+' took 60 s under load | P3 | Recheck on idle Pi |
| KR9 | Delete key result twice shows raw 'Not found' | PARTLY | service/tests/test_key_result_restore.py; no live recheck | P3 | Neo: delete then Undo |
| C23,C45,C46 | Two New objective buttons; headline chips not links | PARTLY | C46 fixed (RC11); C45 open | P3 | Link the names |
| NF50 | Bug page sends PATCH on open | PARTLY | ItemPage.tsx:240 silent sync, still a write | P3 | Skip write when equal |
| RK05,RK12 | Detail line on Rollback/Support rows; board diff | PARTLY | b5adb4b/641a354 detail lines | P3 | Live check rows |
| RJ10,RK20 | Test plan template tables | PARTLY | 641a354 code; RK20 never viewed | P3 | Neo: open Test plan |
| UD11,UA03 | Boxed property rail | PARTLY | 98a231d 'task panel header and rows' | P3 | Live compare to board |
| DF1,DF2 | Doc width 868 px; Full width | PARTLY | RD04/NF44 Full width ok; width unchanged | P3 | Per-user wide default |
| HM03-06 | Home columns, sizes, hierarchy, dated look | PARTLY | RE05 'allowed scale'; design work | P3 | Owner |
| WB01 | Shared motion tokens | PARTLY | index.css:264-267 120/170/250 vs rubric 120/200/320 | P3 | Align tokens and rubric |
| WB05 | Stat tiles with sparkline on Home | PARTLY | base/apps/web/src/features/circleai/components/StatTile.tsx used in Workload/Scope only | P3 | Add to Home |
| UA12,UE09 | Inbox title 28 px; h1 sizes differ | PARTLY | base/apps/web/src/features/circleai/inbox/InboxPage.tsx:396 PAGE_TITLE; Settings 13 px, Objectives h1 text-xl | P3 | One title style |
| UA15,UE12 | Phone bar only 3 tabs; tabs clip | PARTLY | PhoneBar.tsx:14,42; phoneBarRail.test.tsx; due date overlap unverified | P3 | Live 390 |
| UA21,UE04 | Palette: no Go to, wrong first hit, focus lost | PARTLY | 98a231d 'palette meta once' | P3 | Live |
| RC13/RK21b | Slow Release (60 s) and Home (36 s) on first project | PARTLY | RF04 2 s on idle Pi | P3 | Rerun on busy Pi |
| 285,279 | Chat card link, builder follows the board | UNKNOWN | builder F claim only, no browser check | P3 | Neo: open Inbox Tickets and the builder at 1440/1024/390 |
| 319-325 | Public intake polish (Accept reply, noValidate, titles, thanks page) | UNKNOWN | base/apps/web/src/features/circleai/intake/PublicGone.tsx; builder F claim, 390/1715 not checked | P3 | Neo check at 390 |
| NF35 | Thank-you link points to /recovery | UNKNOWN | base/apps/web/src/features/circleai/intake/PublicGone.tsx (325 says now '/') | P3 | Live check |
| NF39-42 | Intake: CSV click, confirm mail, guest forms, ALTCHA never walked in Neo | UNKNOWN | Playwright covers API (734a08e) | P3 | See live checks |
| C42,C44,C49 | Add flow, row menu keys, empty objective hint | UNKNOWN | not retested | P3 | Live check |
| OKR-5 | Roll-up rule: no value counts 0, close dialog differs | UNKNOWN | info only in teams recheck (C) | P3 | Owner decision |
| NF48/H3b | Check-in at 390 not a full-screen sheet in zz-full2 | UNKNOWN | commit 11acec9 'sheet at 640'; spec may be stale | P3 | Neo/Playwright at 390 after a143afe |
| 354 | KR 'Open bugs at release' typed by hand | UNKNOWN | rec 4 says count labelled tasks; not checked | P3 | Check objectives.py how=project |
| 357 | Template task lands in first milestone group | UNKNOWN | not diagnosed | P3 | Live repro |
| RG04b | 'on build None' text | BUILT-UNSEEN 27 Dec, `portfolio.py` leaves out a missing build, test in `test_quality.py` | RH02/RJ04 show build from matrix | P3 | Live: empty build case |
| RK17 | Link picker 'Searching...' 40 s | UNKNOWN | Pi load | P3 | Live on idle Pi |
| RJ05 | Risk phrase on verdict | UNKNOWN | not checked | P3 | Live check |
| RJ12,RK14b | Quality block at 390 | UNKNOWN | never opened | P3 | Playwright 390 |
| UD05,UD18 | Home 390 wraps; touch under 44 | UNKNOWN | not retested | P3 | Playwright 390 |
| UD08 | 'Open coverage' opens matrix | UNKNOWN | 641a354 'Release links hidden without doc id' | P3 | Live with requirement task |
| UD23 | Delete toast text twice | UNKNOWN | not rechecked | P3 | Live check |
| UB04,UE23 | Doc 'Saving...' never clears | UNKNOWN | DocEditor.tsx:734 label logic | P3 | Live: type then wait 5 s |
| UA04,UA05,UA06 | Panel scroll 10 px, heading ladder, order | UNKNOWN | 98a231d task panel header | P3 | Live |
| 242 | Invited-guest intake API 404 (route regex) | FIXED | service/circleai/api.py:196; test_intake_more.py; Pi pass 19 Dec | - | none |
| 243 | Intake form list at 390 squeezes name | FIXED | base/apps/web/src/features/circleai/intake/IntakeFormsCard.tsx:47 | - | none |
| 244 | Recorder gets no proposals_waiting notice | FIXED | service/circleai/inbox.py:146 (owner ruling: always notify) | - | none |
| KR1 | Add check-in own button | FIXED | base/apps/web/src/features/circleai/planning/ObjectivesPage.tsx:510 | - | none |
| KR4 | Phone 390 scroll and 44 px targets | FIXED | zz-recheck 78/0 at 627a0cd; touchTargets.test.ts (NF60 at d953d12 superseded) | - | none |
| KR5,C69,C71 | Row buttons only on hover/focus | FIXED | C69 pass 23 Dec; ObjectivesPage hover tests | - | none |
| KR6,C67,C93 | Shared column grid | FIXED | RC08 pass; KR_COLS in okr.tsx | - | none |
| KR10 | Close quarter: no target result | FIXED | builder E 10; zz-objectives | - | none |
| KR11,C55 | Keys J K Enter X E / ? | FIXED | RD14 pass; objectivesKeys.test.tsx | - | none |
| KR12 | Panel project switches: search | FIXED | builder E 12 | - | none |
| KR13,C32 | main landmark and skip link | FIXED | base/apps/web/src/features/circleai/shell/ShellFrame.tsx:59,75; mainLandmark.test.ts | - | none |
| KR14,C48 | Cap 5 key results per objective | FIXED | base/apps/web/src/features/circleai/planning/objectivesCap.test.tsx | - | none |
| KR15,C62 | Quiet headline | FIXED | zz-3976 39/0 at 627a0cd | - | none |
| C52 | Filter and Mine in the link | FIXED | base/apps/web/src/features/circleai/planning/ObjectivesPage.tsx:37-39 | - | none |
| C31 | Focus ring on links | FIXED | RJ06 pass; NF62/NF36 superseded | - | none |
| F-3 | Moves box shown with no links | FIXED | H11 pass 18 Dec | - | none |
| UA08 | Quick add closes after each task | FIXED | 98a231d 'quick add stays open' | - | none |
| 348 | Bug lacks severity, found-in, environment | FIXED | RD10 pass; quality.py:290 | - | none |
| 349 | Relations only Blocks / Blocked by | FIXED | NF09 pass; 6 types | - | none |
| 351,352,353 | Matrix to project link, Home quality block, release gate | FIXED | RI01/RI02 pass; quality.py:365; ReleasePage.tsx:145 | - | none |
| 355,UB09 | Template picker PRD wraps / descriptions cut | FIXED | 04e7082 template descriptions; RK pass | - | none |
| NF28(PW) | Bug without Sev breaks quality/release/insights (500) | FIXED | quality.py:310 'or ""'; test_quality.py:127 | - | none |
| NF30,NF31,NF33,NF44 | Release off redirect, page titles, row y, Full width | FIXED | RE09,RE10,NF54-55 fixed | - | none |
| NF40,NF40b,RF07 | Severity in quick add, chip after add | FIXED | quickAddSeverity.test.tsx; N03 pass | - | none |
| NF42 | view-preferences 404 | FIXED | 641a354 'view preferences 200' | - | none |
| RF03 | Raw 'label_ids' toast on open | FIXED | ItemPage.tsx:213,240 (.catch silent) | - | none |
| RG01-RG16 | Release gate vs board (title build, chips, blockers, go state) | FIXED | RH/RI/RJ rows pass | - | none |
| RH05,RI05,RJ02 | Status order; Cancelled/Duplicate last | FIXED | RK19 pass; b5adb4b | - | none |
| RK13,UD03 | Record go with red checks | FIXED | service quality.py:541; ReleasePage.tsx:147-157; ReleasePage.test.tsx:55 | - | none |
| RK14,RK18 | Linked heading count; chip refresh | FIXED | a143afe | - | none |
| RJ06 | Past decision evidence + sign-offs | FIXED | RK11 pass; b5adb4b | - | none |
| RJ07,RJ09 | Linked tasks look; doubled chip | FIXED | b5adb4b | - | none |
| RJ11 | Template picker New chips | FIXED | 641a354 | - | none |
| UD04,UD14 | Release check layout 90 px column | FIXED | 98a231d 'release check layout at 390' | - | none |
| UD07 | Matrix hides Result column | FIXED | 641a354 'matrix columns' | - | none |
| UD09 | Mixed date zone | FIXED | 98a231d 'one date format' | - | none |
| UD19 | Empty risk register green | FIXED | 98a231d 'empty risk register neutral' | - | none |
| UD22,RH13,RI06 | Kit card flips only after reload | FIXED | 641a354 'Quality kit before and after' | - | none |
| RH03 | Doc in project | FIXED | RI01 pass; d953d12 | - | none |
| DF8,DF9,DF10 | Template empty paragraph, chips, MarkdownText | FIXED | RE01/RF01 8 px; RJ11; 2e987cf | - | none |
| UB03 | Doc Add icon uses emoji | FIXED | DocEditor.tsx:823 fa-regular icon | - | none |
| HM01,HM02 | Milestone empty/expand; sub-tasks | FIXED | base/apps/web/src/features/circleai/home/HomePage.tsx:280; RD16 pass; treeRows.test.tsx | - | none |
| WB06,WB07,WB08,WB10 | Task rows, board idle chip, palette chips, sidebar pills | FIXED | RE06,RD19,RD20; work/BoardView.tsx:183 | - | none |
| LT1 | Linked tasks block | FIXED | Q rows 4f36a24; work/LinkedSection.tsx | - | none |
| BD8 | Peek wraps toolbar | FIXED | RC19 pass | - | none |
| UA13 | Sub-tasks counted as tasks; status words | FIXED | 98a231d 'counts and plan status shared' | - | none |
| UC02,UC03,UC04,UC08 | KR fields save on blur; check-in shows at once; one pace; Unit menu | FIXED | a143afe; ObjectivesPage.tsx:524-526; objectivesPolish.test.tsx | - | none |
| UE19 | Rail lacks destinations | FIXED | 98a231d 'rail shows all destinations' | - | none |
| OP02 | Headline single line; owned by other builder | FIXED | objectivesSummaryClamp.test.ts | - | none |

## Rows needing a live check (Neo or Playwright on the Pi)

Do these on an idle Pi (stop other agents first, load under 1), build 0ce5f87 or newer, own `UX test` data only.

1. LQ2 quick add loss: open a project with a milestone, quick add 36 lines (C key, type line, Enter). Expect 36 rows or one Retry banner per failure. Capture POST /tasks statuses with Playwright (`zz-full2`).
2. UA01/UD10 panel close: open a task side peek at 1440, 1024 and 390. Expect a Close X fully inside the panel (390 shows Back). Measure x of the button.
3. UA02 columns: with the peek open at 1440 and 1024, Owner and Progress stay visible or the panel overlays.
4. UA20 mentions: in a task comment type @Role. Expect a suggestion list; send; the other user gets task_commented.
5. UE13/UA15 phone: at 390 open Projects, Objectives, Inbox, My tasks. Expect no control under 44 px, bar with More sheet, no clipped tabs.
6. UE07 All tasks: at 1440 view /tasks without hovering. Expect no '...' and a grey 'No date' at rest.
7. UE25/UE26 roles: `sh e2e/playwright/run.sh role admin roles`, then member1, guest. Expect R24 and R30 pass (they failed on timeouts).
8. NF41/NF46/UE02 requests: load /tasks, Inbox, project Home; count requests and `projects/:id/statuses` calls. Target under 25 and under 3.
9. NF48/H3b: /check-in at 390 as owner. Expect full-screen sheet with Add check-in fixed at the bottom (or update the spec to 640 px).
10. RJ14-RJ18: Release page: open picker, Scope dialog (milestones, counts), ship, sign-off reset; at 390 the sheets. Look for a Releases list page.
11. UD02: Scope page: add an in or out line, then change scope after a sign-off. Expect a line added and sign-offs reset.
12. UD22/RH13: Settings, Fields, Set up quality tracking: card flips to On without reload.
13. UB04/UE23: open a doc, type, wait 5 s. Expect Saved or nothing, never Saving on an untouched doc.
14. 285/279, 319-325: builder F items: Intake builder at 1440, 1024, 390; public form empty send; thank-you link goes to '/'; Accept with reply reaches the status page.
15. NF39-NF42: Tickets tab Export CSV, email confirm link, guest Forms list, ALTCHA on a slow phone; send only to delivered@resend.dev.
16. RF08: New task dialog, Bug template, Sev1, first Create click. Expect one task, no failure toast; read the service log if it fails.
17. DF4: edit a decision 'why' that holds a table, an image and a mention in the editor; save; reopen. Expect all three kept.
18. I-XFF: from outside the Pi send 6 public tickets in an hour. Expect the 6th gets 429 for that address only, not for all.
19. LQ1: create a project; if 502, read the service log traceback.
20. BD: drag a board card with a pointer and with touch on an iPad width; expect a drop marker and a column ring.
