# UNKNOWN triage, 30 Dec 2026 (builder batch BZ)

Docs only. No product code was edited and no browser, Pi or install was used. Each row was checked again in the code on 30 Dec, starting from the two earlier triage files (GAPS-TRIAGE-30-Dec.md and GAPS-TRIAGE-30-Dec-2.md). The 140 UNKNOWN rows have no single list, so the ids are the ones those two files name.

Verdicts: FIXED-IN-CODE (code and usually a test do it, no Pi pass yet unless said), STILL-OPEN, NEEDS-PI (only the Pi, a device, a second member or a key can show it), WONT-FIX, DUPLICATE-OF <id>. One extra verdict, NEEDS-OWNER, is used for rows that wait on a ruling, so the lead can merge them as OPEN-owner.

Paths: `W` = `base/apps/web/src`, `C` = `W/features/circleai`, `S` = `service/circleai`, `T` = `service/tests`.

## Part 1. Named rows

| Id | Problem | Verdict | Evidence | Smallest fix (STILL-OPEN only) |
| --- | --- | --- | --- | --- |
| 7 | No Blocked column when a project has no Blocked status | WONT-FIX | By design, GAPS-REVIEW-1 note | |
| 45 | J and K move between rows, focus returns | FIXED-IN-CODE | C/planning/ProjectsPage.tsx:88, C/work/ItemPage.tsx:225, C/planning/panelEscape.ts:27; C/fixes.test.tsx:403 presses `j` | |
| 239 | Row says only "See 233" | NEEDS-PI | No text of its own to check | |
| 277 | Archive project must refresh the list | FIXED-IN-CODE | C/planning/useArchiveProject.ts, C/planning/api.ts:63 (invalidates lists); no test | |
| 279 | Intake card title links to the form | FIXED-IN-CODE | C/intake/IntakeFormsCard.tsx:49 `to={form.link}`; no test | |
| 285 | Intake builder follows the board at 1440, 1024, 390 | NEEDS-PI | Look needs a screenshot | |
| 291 | Task edit updates at once (Level, Parent) | NEEDS-PI | W/features/tasks/api/tasks.ts:406 has `onMutate`; not traced to these two fields | |
| 319-325 | Public intake form errors and widths | FIXED-IN-CODE | C/intake/PublicFormPage.tsx:104 `noValidate`; C/intake/public.test.tsx:102 "missing answers show our own message by the field"; 390 and 1715 widths in UNK-39 | |
| 327-346 | Check-in card stacks on a phone | FIXED-IN-CODE | C/phoneTargets.test.ts:40 "327-346: a check-in card stacks to a column"; C/planning/CheckInPage.tsx:20,83,167 | |
| 354 | "Open bugs at release" counts bugs | FIXED-IN-CODE | S/objectives.py:20 (`bugs` in HOWS), :28 preset, :392-396 count; T/test_objectives.py:314. The earlier triage said OPEN, that is stale | |
| 357 | New task goes to the first open milestone | WONT-FIX | By design (28 Dec file) | |
| 359 | Quality kit card text width | FIXED-IN-CODE | W/features/tasks/components/QualityKitCard.test.tsx:50 "the card says what the button adds in a paragraph" | |
| 362 | Template picker search resets on reopen | FIXED-IN-CODE | W/components/common/SearchPicker.tsx:102; SearchPicker.reopen.test.tsx:8 "after a pick the search starts empty" | |
| 2002 | Intake at 390 | NEEDS-PI | Needs a phone width run | |
| 2003 | Intake member and guest cases | NEEDS-PI | Needs a second member | |
| 2143-2173 | Quiet days and closed periods in key result follow-up | FIXED-IN-CODE | S/objectives.py:364-369 `follow_up`; T/test_objectives.py:511, T/test_triage_u.py:11 | |
| C42, C44, C49 | Objectives row menu, "No key results yet" hint | FIXED-IN-CODE | C/planning/ObjectivesPage.tsx:297 | |
| G01 | Workload strain streaks | NEEDS-OWNER | 27 Dec recommends wait | |
| G02 | Workload time off | NEEDS-OWNER | Recommends wait | |
| G03 | Workload suggest assignee | NEEDS-OWNER | Recommends yes | |
| G05 | Workload My week | NEEDS-OWNER | Recommends wait | |
| G07 | Workload weekly digest | NEEDS-OWNER | Recommends wait | |
| G08 | Workload key result owner load | NEEDS-OWNER | Recommends wait | |
| Gap-3 state | Marks never change state or counts | NEEDS-PI | No test found | |
| Gaps batch 1-3 | Rows 118 to 223 "built, awaiting deploy check" | NEEDS-PI | A Neo pass, then a tick | |
| I-XFF | Rate limit reads the last `X-Forwarded-For` | FIXED-IN-CODE | S/api.py:311; T/test_intake_public.py:233 "the limit counts the last forwarded address not a spoofed first one". Prod proxy not checked | |
| N4-20 | First C press does nothing | NEEDS-PI | C/work/WorkPage.tsx:205 binds `task.create`; the 6 s after load needs a live press | |
| N5-07 | `?` opens the key list | FIXED-IN-CODE | W/shortcuts/ShortcutProvider.tsx:84,123; ShortcutProvider.test.tsx:207, :213, :223 (three `?` tests). The earlier triage said no test, that is stale | |
| NF35 | Thank-you link points to /recovery | FIXED-IN-CODE | C/intake/PublicGone.tsx:17 `href="/"`; C/intake/public.test.tsx:132 | |
| NF39-42 | CSV click, confirm mail, guest forms, ALTCHA | NEEDS-PI | Needs a Neo walk and a mail provider | |
| NF48 | Check-in is a full-screen sheet on a phone | FIXED-IN-CODE | C/phoneTargets.test.ts:36 "NF48"; C/planning/CheckInPage.tsx:167 | |
| OKR-5 | Key result with no value in the score | NEEDS-OWNER | Roll-up rule | |
| PD13 | Phone panel header shows only Back | FIXED-IN-CODE | C/components/overlays.tsx:13 shows Back, then `crumb ?? t(label)`. No phone test read | |
| RF08 | First Create task click failed once | NEEDS-PI | Needs the Pi service log | |
| RG04b | "on build None" in portfolio text | FIXED-IN-CODE | S/portfolio.py:512-513 skip a missing build; T/test_triage_u.py:42, T/test_portfolio.py:280 (build None case) | |
| RJ05 | Risks gate phrase on the verdict | NEEDS-PI | C/release/ReleasePage.tsx:26,115 | |
| RJ12, RK14b | Quality block at 390 | NEEDS-PI | Phone width run | |
| RJ17 | Releases picker is a bottom sheet with a handle | STILL-OPEN | C/release/ReleaseScope.tsx:126 uses `phone-sheet`; W/components/ui/dialog.tsx:66 puts it at the bottom, :72 has a close button; no handle bar | Add a handle bar element in the dialog under `sm` (about 4 lines, needs the board look) |
| RJ18 | Release scope is a full-height sheet, full-width Save | FIXED-IN-CODE | C/release/ReleaseScope.tsx:126 `phone-sheet`, :154 `max-sm:w-full`; W/index.css:1163 `phone-sheet` is `100dvh - 2.5rem` under 640 px. The earlier triage said OPEN, that is stale | |
| RK17 | Link picker "Searching..." took 40 s | NEEDS-PI | Pi load; rerun idle | |
| S3-12 | 9 nodes under 12 px on Home and My tasks | NEEDS-PI | Not located, needs a picture after load | |
| Task slices 1-13 | Task panel and editor slices | NEEDS-PI | C/fixes.test.tsx; Neo pass | |
| UA01 | Close X off screen at 1024 and 390 | FIXED-IN-CODE | C/components/overlays.tsx:11-18 (Close last in a `shrink-0` header); Pi measure at GAPS-STATUS-28-Dec.md:412 (1440 right 1424, 1024 right 1008) | |
| UA02 | Panel hides Owner and Progress columns at 1024 | STILL-OPEN | Same cause as UI13: the panel is a flex sibling so the list narrows | Let the panel overlay the list at 1024 (more than 30 lines) |
| UA04-06 | Panel scroll, heading ladder, order | NEEDS-PI | C/headingOrder.test.tsx covers headings only | |
| UA20 | @ in a comment offers members | FIXED-IN-CODE | C/fixes.test.tsx:447 "typing @ offers workspace members" | |
| UB04, UE23 | "Saving..." returns to idle | NEEDS-PI | W/features/docs/components/DocEditor.tsx:772-781; needs type and wait | |
| UD05, UD18 | Home controls 44 px, Home action full width on phone | FIXED-IN-CODE | C/phoneTargets.test.ts:22 "UD05 and UD18" | |
| UD08 | Open coverage opens the matrix doc | FIXED-IN-CODE | C/release/ReleasePage.test.tsx:182 "UD08" | |
| UD10 | Peek close X cut off | DUPLICATE-OF UA01 | Row text says duplicate of UA01 | |
| UD23 | Delete toast text twice | FIXED-IN-CODE | C/work/removeUndo.ts:91; C/work/removeUndo.test.tsx:9 "every delete gets its own Undo toast" | |
| UE07 | "..." visible at rest on rows | FIXED-IN-CODE | W/index.css:857-859; W/rowMenuCss.test.ts:3 | |
| UE13 | 174 of 328 Projects controls under 44 px at 390 | STILL-OPEN | C/phoneTargets.test.ts:7 covers one class pair in ProjectsPage.tsx only | Add `touch:min-h-control touch:min-w-control` to every Projects control (many lines) |
| UE25, UE26 | 504 under load | NEEDS-PI | Rerun `roles run.sh` on an idle Pi | |
| UF03 | Rebalance past the visible range | NEEDS-OWNER | Builders K and Q did the range text; owner rules | |
| UF07 | Rebalance dialog against the board | NEEDS-OWNER | Judgement against the board | |
| UF11 | Workload team view against the board | NEEDS-OWNER | Judgement against the board | |
| UF24 | Which date is launch | NEEDS-OWNER | Recommend the Release page date | |
| UF32 | Release Build input is 44 px | FIXED-IN-CODE | C/phoneTargets.test.ts:29 "UF32" | |
| UG17 | Comment Edit and Delete with Undo | FIXED-IN-CODE | C/work/WorkComment.tsx; no test read; Undo not run on the Pi | |
| UG20 | Empty quality fields | WONT-FIX | Owner took the default (28 Dec): keep the one line hint | |
| UG21 | Member deletes another's task | FIXED-IN-CODE | Commit 51fdfcbe "Only the creator, an admin or the owner can delete a task" | |
| UI08 | Toast style | NEEDS-OWNER | `ui/sonner.tsx` against the board pill | |
| UI11 | Comma as decimal mark in check-ins | NEEDS-OWNER | Recommend yes | |
| UK12 | Thread header scroll border | FIXED-IN-CODE | W/features/chat/components/thread/ThreadHeader.test.tsx:45 "UK12: the header shows its bottom border once the list has scrolled" | |
| UM14 | Settings task-field and import targets at 390 | FIXED-IN-CODE | C/phoneTargets.test.ts:46 "PS-04 to PS-07 and UM14"; 390 Pi look still unmade | |
| Who with no cards | Empty lane for a chosen person | NEEDS-OWNER | Recommend no | |
| WG01 | Two numbers for overdue | NEEDS-PI | S/workload.py:21-22 `MAX_PROJECTS` 50, `MAX_SCAN` 200 probably cause it; only Pi data shows it | |
| WG02 | Same, second number | FIXED-IN-CODE | Already FIXED on the Pi (GAPS-STATUS-27-Dec.md); only the grouped GAPS.md cell is old | |

## Part 2. Rows from triage part 2

| Id | Problem | Verdict | Evidence | Smallest fix (STILL-OPEN only) |
| --- | --- | --- | --- | --- |
| PD11 | Open roadmap focus ring | FIXED-IN-CODE | Pi PASS Vc1 28 Dec (GAPS.md 7347); only the UNKNOWN cell is old | |
| PD16 | Objective picker size | FIXED-IN-CODE | Pi PASS GAPS.md 7838 | |
| PD18 | Archive closes the panel | FIXED-IN-CODE | Pi PASS GAPS.md 7839 | |
| PD19 | Comment edit and delete | FIXED-IN-CODE | Pi PASS GAPS.md 7348 | |
| UE15 | Roles cap of 5 plus "n more" | FIXED-IN-CODE | Pi PASS 26 Dec, GAPS.md 6344 | |
| UH17 | Project list row text | NEEDS-PI | Round 6 not tested | |
| UI17 | Panel section head size | NEEDS-OWNER | 14 px / 600 passes; owner has not ruled | |
| UH11 | Check in as page or panel | NEEDS-OWNER | Built as a page | |
| N2-04 | Where Switch workspace lives | NEEDS-OWNER | Recommend top menu plus one phone More row | |
| PRIV-Q1 | What admins see in private projects | NEEDS-OWNER | PROJECTS-PRIVATE-review.md Q1 | |
| G09 | Workload "Visible to you and managers" placement | NEEDS-OWNER | GAPS.md 5975 | |
| N4-09, N7-11 | Home header is loud, three sizes | NEEDS-OWNER | Owner decision | |
| UE14 | Settings shadows and 13 px titles | NEEDS-OWNER | GAPS.md 4954 | |
| UE16 | Inbox bordered rows, no selected row | NEEDS-OWNER | GAPS.md 4956 | |
| UE17 | Bell says "all caught up" while badge says 168 | NEEDS-OWNER | W/features/circleai/inbox/pages/InboxPage.tsx:82 wording | |
| Paging (N8-04, N9-01, N10-11, UF20, R4-10) | Server paging for Projects and Workload lists | NEEDS-OWNER | Service design call | |
| WL-SCAN | Rank the 200 scanned projects by task count | NEEDS-OWNER | S/workload.py:21-22 | |
| STATUSES-EP | Use the undocumented all-statuses endpoint | NEEDS-OWNER | Question 15 | |
| DB-COPIES | Delete old Pi database copies | NEEDS-PI | Needs a yes, then Pi | |
| DEPLOY-KEEP2 | Keep 2 newest `orbit.before-*` binaries | NEEDS-PI | `deploy.sh` lives on the Pi | |
| PURGE-TEST | Purge `PW test` and `UX test` projects | NEEDS-PI | Needs a yes, then Pi | |
| NAME-LOGO | Product name and logo | NEEDS-OWNER | Ruling | |
| VI-WORDING | Vietnamese wording | NEEDS-OWNER | Ruling | |
| AUDIO-RET | Audio deletion period | NEEDS-OWNER | S/settings.py:57; saving deletes audio | |
| MAIL | Mail provider | NEEDS-OWNER | Recommend Resend | |
| REBAL-DATA | UF04-06, UF22, UF23 need an over-capacity person | NEEDS-PI | Data | |
| BLOCKER-TKT | UM09 needs one blocker ticket | NEEDS-PI | Data | |
| REL-TRACK | RJ16, UF25-29, Q03 need release tracking on | NEEDS-PI | Data | |
| H-MEMBER-HF | Member and guest on Harbor & Finch | NEEDS-PI | Needs accounts there | |
| UF12-390, UK05, UM01-UM04, UH09 | Touch drag, hover rows | NEEDS-PI | Needs an iPad, a phone or a mouse browser | |
| UNK-1 | Switch Chat, Docs, Views, bell off in Settings | NEEDS-OWNER | S/switches.py exists; ruling | |
| UNK-2 | Guest shell and Home at 1024 | NEEDS-PI | Needs a guest account | |
| UNK-3 | Components galleries | NEEDS-PI | Dev build only; C/components/components.test.tsx covers parts | |
| UNK-4, UNK-15, UNK-45 | Approve deleting a test feature or recording | NEEDS-OWNER | Needs a yes | |
| UNK-5, UNK-6, UNK-7, UNK-9, UNK-26 | Minutes, decisions, voices, date changes, per-type extraction | NEEDS-PI | Need a real model key | |
| UNK-8, UNK-10, UNK-11, UNK-14, UNK-17, UNK-24, UNK-27, UNK-28, UNK-41 | Need a second member, guest or mail | NEEDS-PI | UNK-11 code at C/inbox/InboxPage.tsx:266,288 | |
| UNK-12 | "Update that task" on a likely duplicate | STILL-OPEN | S/extract.py:6 has only `tasks` and `date_changes` | New proposal kind with a task match (service and Inbox row, more than 30 lines) |
| UNK-13 | Only the lead or owner can accept | FIXED-IN-CODE | S/inbox.py:422,434; T/test_inbox.py:321 `test_a_reader_who_is_not_lead_or_owner_gets_403_and_the_owner_cannot_hand_the_task_on`. Earlier triage said the test was missing, that is stale | |
| UNK-16 | "waiting N days, first due in N days" header | FIXED-IN-CODE | C/inbox/InboxPage.tsx:252; no test | |
| UNK-18, UNK-19 | Record bar, tab silent, iPad Safari | NEEDS-PI | Microphone and iPad | |
| UNK-20, UNK-21 | Export download, timed deletion of audio | NEEDS-OWNER | Needs a yes | |
| UNK-22, UNK-23 | Hosted sign-up, self-host setup | NEEDS-PI | Hosted and fresh server | |
| UNK-25, UNK-32 | Ask answers, embeddings | NEEDS-PI | Real key | |
| UNK-29, UNK-30, UNK-31, UNK-43 | iPad layouts, 44 px on iPad, hover and drag, Edge | NEEDS-PI | Devices | |
| UNK-33 | Go test on a PC | NEEDS-PI | Go toolchain | |
| UNK-34 | Hover card in a real browser | NEEDS-PI | Mouse browser | |
| UNK-35, UNK-36 | 10 parallel comment posts, hard-reload timing | NEEDS-PI | Pi | |
| UNK-37 | Language switch, dark mode | NEEDS-PI | C/useLanguageSync.ts:18, W/lib/theme.tsx:23 exist | |
| UNK-38 | `?` sheet with a real key press | DUPLICATE-OF N5-07 | Tests in ShortcutProvider.test.tsx:207-223 | |
| UNK-39, UNK-44 | Intake and Settings at 390 and 1715 | NEEDS-PI | Playwright run | |
| UNK-40 | Nginx compression | NEEDS-PI | Caddy is the proxy in deploy/Caddyfile, row may be stale | |
| UNK-42 | Neo was down | NEEDS-PI | Rerun | |

## Quick fixes for a builder

No STILL-OPEN row is a one-line web fix. The closest:

1. RJ17: in `W/components/ui/dialog.tsx` near line 66, render a small handle bar above the title when the dialog is a phone sheet (about 4 lines). Check the board first, because the dialog already sits at the bottom and has a close button. Test: one `phoneTargets.test.ts` string check.
2. UNK-16: add a test to `C/inbox` that renders an item with age 3 and expects "waiting 3 days" (no web change).
3. RG04b, PD13, UG17: add one test each (code is there, no test).

## Rows the lead should move in GAPS-STATUS

Stale OPEN or UNKNOWN that code already settles: 354, RJ18, PD13, UNK-13, N5-07 (tests exist), UG21 (commit 51fdfcbe), UM14 (targets test).
