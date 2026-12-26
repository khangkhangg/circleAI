# GAPS status, 26 Dec 2026

Written by a docs-only pass. No existing row of GAPS.md was edited, nothing was committed. The count table at the top of GAPS.md ("cleanup 25 Dec") is stale, so this file recounts it with one rule: a row is FIXED only if a Playwright or Neo section says it passed on the Pi. Built but not yet seen on the Pi is BUILT-UNSEEN.

## What I could not determine

- I did not read all 5,748 lines in full. I read lines 1-130, 286-455, 590-650, 770-800, 2655-2705 and 4025-5748 in full, and used headings, grep counts and awk for the rest. Lines 130-285, 455-590, 650-770, 800-2655 and 2705-4025 are the old checklists, builder notes and Neo/Playwright rechecks 1-33 of 14-22 Dec.
- The 730 rows of the old table come from GAPS-REVIEW-1 to 4. Each of those files says it is code only: "No Pi, no Neo, no browser" (review 1) and "No live checks were run" (reviews 2 and 3). So FIXED 448 never meant "seen on the Pi". I did not join those 4 files row by row against the Pi sections, so the split between FIXED and BUILT-UNSEEN below is a floor and a ceiling, not a point.
- Several rows are tagged "Status 25 Dec: FIXED. Proof: commit ..." (for example UA08, UA13, UD04, UD09, UD19, UE19). The proof is a commit, not a Pi check, so by the rule they are BUILT-UNSEEN unless a later Pi section names them.
- The working tree has uncommitted edits (21 web source and test files listed in section 6). I could not tell which findings they fix, only which files they touch. GAPS.md itself is being edited by other agents (git shows 57 added lines at the start of this pass, a "Neo UX test 26 Dec on f99695f" section). No "Implemented 26 Dec" section existed when I looked, and the file had 5,748 lines at the end of my pass.
- HEAD is f99695f. All 11 commits since 25 Dec were rechecked on the Pi at least in part (8f8a4e3, 2d71206, e16e1fa, 41ba067, 36bf452, c7faf74, 7146d62, f99695f). Commits 1ca7217, 2a5a070 and b18c832 have no recheck under their own hash, only through later builds.

## 1. Recount by status

Baseline is the 730 rows of the 25 Dec table. New rows are findings logged after the cleanup (from line 5030 of GAPS.md: UX tests F to M, WG, N2, the f99695f test, NF65 to NF73), 194 defect rows. WG info rows (13) and pass rows are not counted.

| Status | 25 Dec table | Baseline recount | New rows since | Combined |
| --- | --- | --- | --- | --- |
| FIXED (seen passing on the Pi) | 448 | 125 or more (floor) | 20 | 145 or more |
| BUILT-UNSEEN | not tracked | up to 323 (ceiling) | in the undetermined line | up to 323, plus the working tree |
| PARTLY | 63 | 63 | 6 | 69 |
| OPEN (seen failing on the newest build that checked it) | 61 | 61 | 17 | 78 |
| UNKNOWN or built, undetermined | 135 | 135 | 151 | 286 |
| WONT-FIX or by design | 16 | 16 | 0 | 16 |
| INFO | 7 | 7 | 0 | 7 |
| Total | 730 | 730 | 194 | 924 |

How each number was made:

- Floor 125: the checklist in GAPS.md has 147 ticked rows, and its header says a tick means "done and seen working on the Pi". 22 of them carry "built, not yet verified" or similar, so 147 minus 22 is 125. The 25 Dec table counts grouped review rows, not checklist lines, so the two are not the same unit. Treat 125 as "at least this many are certain", not as a share.
- Ceiling 323: 448 minus the floor of 125. It is every old FIXED row with no Pi proof I could find without the join. Many of them were probably seen in the 22 to 26 Dec rechecks.
- 20 new FIXED rows, by id: NF65, NF66, NF67, NF68, NF70, NF71, NF72, NF73 (all passed in Playwright 25-26 Dec), UD03 and UL03, UL04, UL06, UM02, UM03, UM08, UG18 (passed in the 26 Dec rechecks on 36bf452 and c7faf74), N2-01, N2-02, N2-05, N2-06, N2-09 (passed in the f99695f Neo test). NF69 and UF22 (help request Accept and Decline) probably pass too, because zz-help-request is 13 pass 0 fail on e16e1fa, but no section names them, so I left them out.
- 6 PARTLY: UM10, N2-03, N2-07, UF14 (member panel rows), UF01 (over-capacity bar colour), the speaker J K Enter row (audio play not tested).
- 17 OPEN: the f99695f findings still failing at f99695f (My tasks "0" flash, no count in the rail, ticket panel title clipped at 1024, no ticket panel menu, Context Esc focus, Workload member panel Esc, missing column headers, Context empty sections, raw markdown doc title, "50 projects" against "Showing 50 of 252", blue speaker links, Inbox "?" opens search, two purple P tiles, "3 newest.", Notes tab bar, no expand control), plus N2-04 and WG01 and WG02.
- 151 undetermined: logged as failing on the build named in the row (UF, UG, UH, UI, UJ, UK, UL, UM) and not named in any later Pi check. Commit messages show many were built (panels on the shared shell, delete with Undo, key result and objective panel, chat thread, comments). Each is either BUILT-UNSEEN or still OPEN. Only a recheck tells which.

## 2. Counts per area

### U01 to U18 (checklist rows, header dated 14 Dec, ticked means seen on the Pi)

These ticks are old. Later builds (U03, U06, U08, U14, U15, U18 in "Implement next") may have changed unticked rows, and nobody rechecked them in the checklist.

| Area | Ticked | Ticked but flagged unseen | Unticked | Why the unticked rows wait |
| --- | --- | --- | --- | --- |
| U01 Skeleton, sign-in | 5 | 0 | 0 | |
| U02 Look and shell | 5 | 0 | 12 | 10 component boards need a dev build, Shell-default (owner), guest shell (second member) |
| U03 Work and tasks | 20 | 1 | 1 | delete a test feature (owner) |
| U04 Upload and transcript | 5 | 0 | 2 | real key (speech model) |
| U05 Speaker names | 3 | 0 | 1 | second member |
| U06 Proposals, inbox | 23 | 0 | 10 | second member or real key |
| U07 Record | 3 | 0 | 6 | microphone, iPad |
| U08 Home | 5 | 0 | 1 | real key |
| U09 Board, timeline | 5 | 0 | 0 | |
| U10 Decisions | 3 | 0 | 0 | |
| U11 Guest | 1 | 0 | 1 | guest account |
| U12 Privacy | 4 | 0 | 2 | approve audio deletion, approve one file download |
| U13 Sign-up, self-host | 0 | 0 | 4 | hosted server, fresh server, second person plus real email |
| U14 My tasks, notes | 4 | 0 | 4 | second member, real key |
| U15 Templates | 8 | 0 | 0 | |
| U16 Search, memory | 1 | 0 | 0 | |
| U17 Ask | 0 | 0 | 1 | real key |
| U18 Objectives, insights | 11 | 0 | 0 | |
| Total in U sections | 106 | 1 | 45 | |

The whole file has 147 ticked and 54 unticked checklist rows. The other 9 unticked are in the intake section (public link, email to the submitter, Chat card, and similar) and the Vietnamese "later t() pass" row. 21 more ticked rows with "not yet verified" sit outside the U sections.

### Workload (26 Dec tests, specs zz-workload, zz-workload-2, zz-help-request, zz-wlgaps)

46 defect rows: UF01 to UF32, WG01 and WG02, N2-01, N2-07, f99695f findings 6, 7 and 14, NF67 to NF73.
- Fixed on the Pi: 6 (NF67, NF68, NF70, NF72, NF73, N2-01).
- Partly: 2 (N2-07 and f99695f 14, member panel rows are now one layout but 85 px tall with "1 pts").
- Open on the newest build: 4 (WG01 overdue 20 against 9, WG02 badge 220 against 213, f99695f 6 Esc ignored, f99695f 7 column headers).
- Undetermined: 34 (UF02, UF03, UF04 to UF21, UF23 to UF32). b18c832, 7146d62 and f99695f touched the bars, tabs, chips, member rows, but no recheck names these ids.
- 42 of 60 checks in the WG pass were passes, 2 fails, 16 info.

### Sidebar (7146d62 and f99695f)

7 defect rows: N2-02, N2-03, N2-04, N2-09, f99695f findings 1, 2 and 13.
- Fixed on the Pi: 2 (N2-02 Expand button and Projects link, N2-09 focus ring).
- Partly: 1 (N2-03, pinned order passes, My tasks count in the rail fails).
- Open: 4 (f99695f 1 sidebar "0" flash, f99695f 2 no count in the rail, f99695f 13 two purple P tiles, N2-04 where Switch workspace lives, owner question).
- Working tree edits Sidebar.tsx, Rail.tsx, sidebarData.ts and adds sidebarPending.test.tsx, which looks like the fix for findings 1 and 2. BUILT-UNSEEN, uncommitted.

### Panels (UG, UH, UI, UJ, UK, UL, UM plus f99695f panel findings)

129 rows: UG21, UH20, UI18, UJ7, UK12, UL24, UM22, f99695f findings 3, 4, 5, 6 and 17.
- Fixed on the Pi: 7 (UL03, UL04, UL06, UM02, UM03, UM08, UG18).
- Partly: 1 (UM10).
- Open on f99695f: 5 (ticket panel title clipped, no ticket panel menu, Context Esc focus, member panel Esc, no expand control).
- Undetermined: 116. The commits 2d71206 (key result panel), e16e1fa (objective, milestone, decision, task panels, CSV import), 1ca7217, 2a5a070, 41ba067, 36bf452 and c7faf74 rebuilt most panels on the shared shell. Playwright rechecks on e16e1fa (zz-key-result-panel 17/0/1, zz-objective-panel 6/0/1, zz-milestone-panel 10/0, zz-decision-peek 7/0, zz-task-panel 19/0/1) and c7faf74 passed, but they test behaviour, not the individual UG, UH, UI, UJ, UK, UL, UM rows, so I did not mark those rows fixed.

### Private projects review (docs/build/PROJECTS-PRIVATE-review.md, untracked, design only)

Nothing is built and nothing was seen on the Pi. The review itself found, by reading code:
- 10 findings (private projects exist already; there is no project owner, no member role, no Done status, no management filter).
- 17 audit rows of service paths that need a two-user test. 4 are stale-snapshot leaks that keep serving a project after it turns private: calendar feed (row 7), guest share pages (row 8), public intake forms (row 9), workspace templates (row 10).
- 12 owner questions, all unanswered (section 4, questions 18 to 29).
- 6 boards exist (Projects-private-390, -create, -states, Tasks-private, TaskPage-private-1on1, Work-private-1on1, and Tasks-proof-private).
- Status: 10 findings OPEN, 17 audit rows OPEN (not yet tested), 0 BUILT.

## 3. Top 15 still-open items by user impact

Blocker key: OWNER (ruling needed, question number from section 4), BACKEND (Go base app or a service API change), FREE (web or service code, no ruling).

| # | Row ids | Why it matters | Blocker |
| --- | --- | --- | --- |
| 1 | U04 Record-processing, Note-default, Note-two-voices, U06 Inbox-date-change, Inbox-mentions, U16, U17 Ask rows | The core promise (real transcripts, speaker split, proposals from speech, Ask, memory) has never been seen working on the Pi. Only sample data was used. | OWNER, questions 1 and 2 (model download or real key) |
| 2 | PROJECTS-PRIVATE-review audit rows 7 to 10 (calendar feed, guest shares, public intake, templates) | A project turned private keeps being served to people who lost access. This leaks today, with the flag that exists. | FREE (Python service), re-check each with a two-user test |
| 3 | Private projects: owner, transfer, Done, management view (review findings 1 to 5, section 7) | The request that started this: private by member list, one owner who can transfer, only the owner sets Done, Done hidden from the sidebar, management still sees all. | OWNER, questions 18 to 29 (Q1 first), and BACKEND (Go: owner column, member role, Done status, `projects.view_private`) |
| 4 | UE01, UE02, UD21, UA10, UB01, UB02, NF46, NF47 | Cold load shows a skeleton for 12 to 70 s under load, and pages call `/statuses` once per project (66 requests on /tasks). Better since 23 Dec (Home 2 s, /tasks 4 s) but worst on first load and Workload (14.6 s on f99695f). | FREE (draw shell first, page lists) and BACKEND (one summary endpoint to replace per-project calls) |
| 5 | U13 sign-up, invite, recovery, "Tell <name> again", notice emails | No invite or recovery by email, no hosted sign-up. Resend works for intake tickets, but the rest is unbuilt or unseen. | OWNER, question 3 (mail provider) |
| 6 | UG11, UG12, UE13, UM07, UM10, UF13 | At 390 px: status picker options 32 px (rule 48), sub-task checkbox 16 px, crumb cut to 11 characters, 174 of 328 controls under 44 px on Projects, More sheet misses Switch workspace. | FREE |
| 7 | DF3, DF4 (and DF5 to DF7) | A wide table in a doc never scrolls (2 letters per column at 390), and a task description saved through `RichField` drops tables, mentions, math, images, colours and callouts. This is silent data loss. DF5 to DF7 are the Go copy and export versions. | FREE for DF3 and DF4, BACKEND (Go) for DF5 to DF7 |
| 8 | UI12, UH14, UF02, WG01, WG02, UM05 | The same word has two numbers on one page: key results 62, 64, 43 and 66, Maya 1130% on Home against 16 to 22 of 10 pts on Workload, overdue 20 against 9, badge 220 against 213. Trust in every number drops. | FREE |
| 9 | RJ14, RJ16, RJ17, RJ18, UD02, UF25, UF26, UF27, UF29 | Release flow is only partly there: no Releases list page, the 390 sheets are unchecked, the Scope page cannot add a line, "No release yet" has no primary button, Record go with 5 waiting checks records at once. | FREE |
| 10 | UH12, UH10, UF17 | The Check-in page is a wall of 43 cards with a form each, a new objective lands off screen, the Objectives matrix shows status as a dot with no word and a cut last column. | FREE |
| 11 | UG08, UF20, f99695f 1 and 2 | The first paint shows wrong data as fact ("No labels", "added a deleted label", My tasks "0", "Your load" jumping the list down 56 px). | FREE (the working tree has a sidebar fix, unseen) |
| 12 | UF03, UF04, UF06, X03, X04, X11 | Rebalance says "Nobody is over capacity" while Maya is 14 of 10 because it skips tasks due within 1 day, and does not say so. | OWNER, question 14 (look past the visible range), then FREE (`service/circleai/workload.py`) |
| 13 | GAPS-REVIEW-4 rows 1 to 5 (1,000 projects at scale, password reset, TOTP 2FA, SSO and SCIM, billing page) | The gaps that block a sale. 2FA and SSO are Missing or Partly. Scale was never run past 133 projects. | BACKEND (Go) and OWNER scope (review 4 recommendation: build in the buyer's first-week order) |
| 14 | UG03, f99695f 5, 6 and 17, UM01 | Esc does not close panels or drops focus to the page top (Context, Workload member, task panel, objective title), and only Workload has an expand control. Keyboard users lose their place. | FREE |
| 15 | f99695f 3 and 4, UM08, UM09 | The ticket panel title is half clipped at 1024 and the panel has no "..." menu (no Delete, no Copy link). Tickets are the public-intake path, so this is the first thing outside people touch. | FREE |

Items waiting only on an owner ruling and not in the 15: Chat, Docs, Views and bell stay or go (question 6), Vietnamese wording (question 7), audio deletion and upload size (question 8), Name, logo and licence (question 4).

## 4. Owner questions still unanswered

Deduplicated. "Rec" is the recommendation already written in GAPS.md or a linked file. "None" means no recommendation was recorded. Items GAPS.md lists as "Decided (builder E)" are builder choices, not owner rulings, so I list the ones that touch product scope for the owner to confirm.

Needs a model, mail, or legal decision:
1. K11, K12: download a speech model, or give a real model key. Rec: none. Default: not tested.
2. K20: AI text in the planning area (U18). Rec: none, waits on 1.
3. K14: mail provider (invite by email, notices, password recovery, hosted sign-up). Rec: none. Resend already sends intake mail.
4. K13: name, logo and licence. Rec: none.
5. K19: deletion, retention and upload size, including approving a timed audio deletion period. Rec: setting exists, no period saved, owner approves any real deletion.
6. Ruling 21 and Shell-default-1440: should Chat, Docs, Views and the bell be switchable off on Settings, Features. Rec (builder E): all stay on, no change. The row "No chat (ruling 21)" is still unticked.
7. K17: Vietnamese screen text. Decided 17 Dec: Orbit's own Chat, Docs and Views stay English. Still open: a native speaker should confirm about 60 words (list at line 635 of GAPS.md, for example "Để lần sau", "Kết quả chính", "Lượt nhắc"), and about 125 words still show English. Rec: none beyond the lists.
8. U09 task links and roadmap links, and U10 Decisions: SPEC marks them open. Rec (builder E): task-to-key-result link not built because it needs a Go table.
9. Approve deleting a test feature, a test recording, and testing "Delete key result" and "Delete template". Rec: default is not deleted.
10. Approve one privacy export file download. Rec: none.
11. Give the real check command for the privacy footnote "To check for yourself, run [CHECK COMMAND] on the server." Rec: left out of the screen until given.
12. BRD headings for the "New feature" template. Rec (builder E): Problem, Users, Goals, Out of scope, Success measures, Open questions, on a "Business request" template. Needs owner confirmation.
13. New wording to accept: "No model is set.", "This project has no doc space yet", "In project memory", "Add a task or a feature.", "1 minute left". Rec: none.

Needs a product ruling from 25 and 26 Dec findings:
14. Rebalance: should it look past the visible range, and should the Member panel list Next week and Later groups (X03, X04, X11, X44)? Rec: none. UF03 suggests the dialog at least says why nothing can move.
15. Q03: with release tracking off, should `/release` redirect to Home or show "Release tracking is off"? Rec: none. The build redirects, the spec expects the text.
16. Record go while checks are waiting (UF29, RK13, UD03): hard block, confirm, or soft? Rec in UD03 and UF29: confirm "Record go anyway" for waiting checks too; red checks already do.
17. Release gate board parts left out (RK12): Nudge button, signer roles under names, "Every requirement has a test" row, build in title, launch date. Which stay in scope? Rec: none.
18 to 29. Private projects (PROJECTS-PRIVATE-review.md section 13):
- 18. Q1: admins and workspace owners see private projects in full, or only name, owner, status and numbers with a logged "Add myself". Rec: metadata only (about 8.5 days).
- 19. Q2: is "management" exactly workspace owner and admin, or a custom role such as Director. Rec: reuse `projects.view_private`, so a custom role can hold the portfolio view.
- 20. Q3: may an admin set Done or transfer directly when the owner has left. Rec: no direct action, use a logged "Take ownership".
- 21. Q4: merge "Lead" into "Owner". Rec: yes, one person, one word, Lead column renamed Owner.
- 22. Q5: retire the service Archive and turn archived rows into Done. Rec: yes, two hide-it meanings confuse.
- 23. Q6: does Done lock the project or show a banner. Rec: banner only in the first release ("Done. Reopen to plan new work").
- 24. Q7: open tasks of people in a Done project. Rec: hide from My tasks with a count line.
- 25. Q8: may an Editor invite people. Rec: only the owner.
- 26. Q9: should GitHub, Linear and Asana webhooks get private-project events. Rec: off unless the owner turns it on.
- 27. Q10: do removed members keep seeing their old comments and mentions. Rec: yes, names only, no content.
- 28. Q11: sidebar cap for 252 projects. Rec: show pins and the 8 most recent.
- 29. Q12: may a private project have only one person (the owner). Rec: yes.

Needs a UI choice:
30. N2-04: where does Switch workspace live, the avatar menu or the workspace menu at the top. Rec: none (Notion puts it top left, the build puts it at the top).
31. UM15: one motion scale. The rubric says 120, 200, 320 ms. The Walbox tokens in the repo use 75, 120, 170, 250 ms. Rec: none.
32. UI17: panel section heads at 12 px (board) or at least 14 px 600 (rubric). Rec: none.
33. UG10: add a "Create more" toggle to the New task row or drop it from the board PANELS-work.md. Rec: none.
34. UG21: may a plain member delete a task made by someone else. Rec: none.
35. UC06: key results with "lower is better" need a direction field. Rec: none.
36. UI11: accept a comma as the decimal mark in the check-in value. Rec: yes in both languages (stated in the row).
37. Speaker panel width: 440 px (build, same as every panel) or 480 (a brief). Rec: keep 440.

Setup, not a ruling: an iPad, a hosted server, a fresh server, a second member or microphone, a real model key, nginx compression. All still "default: not tested".

## 5. Test data left on the Pi

Sources are the "Data left on the Pi" lines in GAPS.md. Nothing below was checked against the Pi today. I did not log in.

Older, never cleaned (14 to 20 Dec, project "Meridian patient portal" unless noted):
- Feature "Verify test feature" and "Verify test feature 2", task "Verify test task", stray task "Verify test feature", Verify test notes and private notes and voice memo, scope line, proposals (Inbox held 16 waiting), accepted task "Book the meeting room for the demo", objective "Verify test objective" and "Verify test old objective", "Verify test project" with 5 milestones and 8 tasks, 8 comments "Verify test save comment".
- 4 tasks "UX test 2026-12-17 mentions" in "PW seed project" were deleted. 20 "Untitled" docs and 20+ test chat channels remain in the workspace.

22 Dec:
- Task "UX test 2026-12-22 QA bug login fails" and doc "UX test 2026-12-22 QA test matrix" are in trash, trash not emptied.
- Playwright projects "PW intake", "PW Guests", "PW Quality" archived after the Pi came back.

23 Dec:
- Project "UX test 2026-12-23 Neo Quality" (id 01a2a18b-1066-71e0-8c1e-412c9e7c2dad): my Bug one, two, three, a sign-off, a Requirement label, plus 60 or more "board card N" tasks of another agent. Not deleted.
- Project "UX test 2026-12-23 Neo Rich" (id 01a2a385-23a9-71dc-9837-b6ee091eb06b): a decision, a Context entry, a "go" decision for build 119, a sign-off, tasks "Neo Rich bug" (3 sub-tasks) and maybe "Neo Rich other", objective "UX test 2026-12-23 Neo Rich objective" with 2 key results and 1 check-in.
- Project "UX test 2026-12-23 Aurora launch" (id 01a2a38d-50ff-7bf7-b540-2ef34750e75b, 17 tasks, label, comment, attachment), "Aurora docs" with doc "Aurora booking portal: product spec", "Aurora QA" (12 bugs, 6 requirements, Test plan, Test matrix of 12 cases, Risk register, 1 go decision).
- "UX test 2026-12-23 Neo Canvas2" archived (9 tasks, matrix, plan, 1 go decision).
- About 7 to 10 untitled docs in General from template tests, and a Test plan doc (id 01a2a299-2150-763e-b010-22f7cfce666c).
- Archived "PW test 2026-12-23 ...", "PW test 2026-12-25 ..." projects.

25 Dec:
- Project "UX test 2026-12-25 Load" (id 01a2ab69-7dfa-7cdc-82dc-474f5f5ccf60): about 40 tasks, release v0.1 with a recorded go decision, 2 milestones, signer Maya. 6 tasks moved by Rebalance still sit with the Role accounts (3 were undone). "UX test 2026-12-25 Empty".
- 2 help requests of mine pending for Role Member Two, and 2 older requests for the 18 Dec tasks (lots 30, lots 05) still undecided.
- Project "UX test 2026-12-25 panels P1" (key UXG, id 01a2ac29-af2c-7370-9dc7-7235ae8b5e04): tasks A and B, long title, milestone, feature, labels.
- About 31 reply messages "UX test 2026-12-25 shell reply N" in channel `ux-test-intake-12-17-15-07` (their root message was deleted).
- Member1 capacity was put back to the default 10.

26 Dec:
- Playwright runs that were stopped early may have left `PW test 2026-12-26 ...` rows. One older leftover ticket was accepted by a test and made one task in an archived project that was not removed.
- Pins: all added pins were removed (0 pinned at the end).

Mail: several messages sent to `delivered@resend.dev` on 22, 23 and 25 Dec (counts per round are in GAPS.md, the largest was 5 on 22 Dec). No real mail address was used.

Scale effect: GAPS.md puts the workspace at about 133 test projects on 23 Dec and 252 on 26 Dec ("Showing 50 of 252"), so the test data itself slows lists and hides real projects.

## 6. Files in the working tree that may fix findings (uncommitted, not on the Pi)

Modified: ContextPage.tsx, contextEntries.test.tsx, DecisionsPage.tsx, decisions.test.tsx, TicketsTab.tsx, ticketsPeek.test.tsx, NotesPage.tsx, planning/rows.ts and rows.test.ts, Rail.tsx, Sidebar.tsx, sidebarCounts.test.tsx, sidebarData.ts, vi.ts, MemberPanel.tsx and its test, WorkloadPage.tsx and its test, docs/pageTree.ts and its test, ShortcutProvider.test.tsx, e2e/playwright/run.sh, design-debate boards, GAPS.md. New: sidebarPending.test.tsx, BUGS.md, SECURITY.md, several review and board files. Treat the matching findings as BUILT-UNSEEN until a Pi build with these changes is rechecked.
