# GAPS status C2 (GAPS.md lines 7120-7797, 7910-8242, 8940-9735), 31 Dec

Read-only check on HEAD e698eee. No browser, no Pi, no edits. Paths are under `base/apps/web/src` (`W/`), `service/circleai` (`S/`) or `base/server` (`G/`). This file skips rows that B already lists and rows that only passed.

I read all three ranges. Pass rows were skipped. Open rows were checked in code with grep, so "OPEN" means "I found no change", not "I proved it fails".

## Counts

| Status | Rows (grouped) |
|---|---|
| DONE (code found, most with a test) | 34 |
| PARTLY | 9 |
| OPEN | 31 |
| WONT or BY DESIGN | 3 |
| UNCLEAR (needs the Pi) | 9 |

## 1. Neo and Playwright sweeps 27-28 Dec (7120-7797)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| R6-06 | Roadmap bar labels cut with a panel open | OPEN | `W/circleai/work/TimelineView.tsx:18` name column still `w-48 sm:w-64 @4xl:w-80`, no shrink under a panel | S, none |
| UI13, UA02 | Objectives list squeezed when a panel opens | PARTLY | `ObjectivesPage.tsx:195,303` has `@container` on list column. Columns still narrow at 1024 (7391) | M, none |
| R4-01 | Key result title gap | DONE | Pi PASS at 49b17fc | |
| R4-18 | Activity row names the task | PARTLY | Rows say "assigned you a task you can no longer open". Server lacks title | M, none |
| R4-22, R4-21, R4-23 | Palette label, 404 h1, tab scrollbar | DONE | Pi PASS 28 Dec | |
| UE07 | "..." at rest on Workload | DONE | `data-row-menu`, Pi PASS b427388 | |
| N5-23 | Template chips go on typing | WONT | owner kept chips 29 Dec (7704) | |
| N5-21 | Rank on one-project read | DONE | Pi PASS 344825b | |
| 7788 | Project Home "Rank 322 of 1" | UNCLEAR | `S/portfolio.py` rank fix was for the panel, Home not rechecked | S, Pi |
| 7789 | Delete team has no Undo | PARTLY | `settings/components/TeamsCard.tsx:35` now asks first (danger confirm). No Undo | S |
| 7790 | Workload old rows stay 5 s after team pick | OPEN | no fix noted | S |
| 7791 | Key result title cut to 120 px with panel | PARTLY | gap fixed (R4-01), still ellipsis at narrow list | S |
| 7793 | Feature "Done" at 5 of 6 tasks, label cut | OPEN | no fix noted | S |
| 7794 | "Remove member" indented 12 px | OPEN | no fix noted | S |
| 7795 | Decision peek not in URL | OPEN | no `?decision=` found | S |
| S3-14 and test data | Old `PW test` projects slow lists | OPEN | data on the Pi, owner clean-up | S, owner |
| UK05, UM09, UH17, UI18 | Need hover, blocker ticket, read-only role | UNCLEAR | not testable in Neo | S, Pi |

## 2. Neo and Playwright 30 Dec, projects, work, docs, chat (7910-8242)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| F1, F13 | Ticket Type field | DONE | Type with Task, Story, Bug, Test, Epic, Decision after Set up quality (8241) | |
| F2 | Preset milestones shown before create | OPEN | no change found | S |
| F3, F22 | One task count rule (sub-tasks) | OPEN | Home 14 vs Roadmap 12 not changed | M, owner: do sub-tasks count |
| F4 | Chat opens on last channel, Project on New channel | PARTLY | Project field done (8240). Open on last channel not found | S |
| F5, F6 | Add people chips shift list, mention reorders words | OPEN | no fix noted | S each |
| F7 | Owner picker "Over" vs 0/10 in project | OPEN | no fix noted | S |
| F8 | Priority picker order | OPEN | no fix noted | S |
| F9 | Caret leaves editor after page link, hotkeys fire | PARTLY | `W/features/docs/editor/PageEditor.tsx:85,94` trailing paragraph. Shortcuts ignore keys in dialogs (BX). Click below table still failed at 60f3033 (9689) | S, Pi |
| F10, UL18, docs title clip | Title line-height and growth | DONE | ResizeObserver (AV), Pi PASS 168 px at 255 chars | |
| F11 | `@` picker shows e-mail | UNCLEAR | pages path line done (BX), people rows not rechecked | S |
| F12 | Notes empty copy says upload only | OPEN | no change found | S |
| F14 | Project at 100 percent cannot read complete | DONE | `planning/ProjectPanel.tsx` "Complete project" and "Reopen project", Pi PASS ea6e142 | |
| F15, F18 | KR with no target takes a check-in, shows Missed | PARTLY | `planning/CheckInPage.tsx:77` "Set a target first" with test. Panel Start row and "Missed" with no target not shown fixed | M, none |
| F16 | Last task done collapses group, circle opens menu | OPEN | no fix noted | S |
| F19 | Duplicate error toasts block composer | OPEN | no dedupe found | S |
| F20 | KR inline edit eats digits, Done after refresh | OPEN | no fix noted | S |
| F21 | Complete project | DONE | see F14 | |
| F23 | Warn when Done with open blocker | OPEN | no code found (grep of Done and blocker) | M, owner: warn or block |
| F24 | Bulk Done writes 14 activity lines | OPEN | no change | S |
| F25 | Insights repeated alert, "of 50" | DONE | `planning/InsightsPage.tsx:147` single `summary` | |
| F26 | Archived channel pane blank | DONE | `chat/components/ConversationView.tsx:206` banner | |
| UG21 | Member sees Delete task | OPEN | `useMessageActions.ts` only covers messages. No task rule. Go not built | M, Go | 
| UD05, UD18 | 98 x 40 buttons on Home at 390 | OPEN | not located | S |
| NF35 | Gone guest page link | OPEN | `guest/GuestIntakePage.tsx:31` EmptyState, no link | S |
| UE13 | Touch size on Objectives, lists | DONE | `components/okr.tsx:63-66` `touch:min-w-11`, `components/lists.tsx:115` `touch:w-11` | |
| Tickets 390 title cut | Ticket title cut to one letter | UNCLEAR | `intake/ticketsPeek.test.tsx:71`, not seen on Pi | S, Pi |
| Phone panel head, no Back, crumb cut | Task and KR panel head | PARTLY | PD13 pass by screenshot, crumbs still cut | S |
| Docs: Tab in last cell | adds a row | DONE | `PageEditor.tsx`, `tabCompletion.ts`, Pi PASS 6abc02a | |
| Docs: table 100 percent | width | PARTLY | `index.css` rule, 96 percent seen at 6abc02a (9156) | S |
| Docs: no caret below table | trailing paragraph | PARTLY | `PageEditor.tsx:85`, but 60f3033 FAIL (9689), builder BX fix not on that build | S, Pi |
| Docs: callout emoji | line icon | DONE | Pi PASS ab39751 | |
| Docs: block menu Duplicate, Move | | DONE | `editor/blockActions.ts`, hints visible after `menu-wide` | |
| Docs: slash menu off screen right, flat list | | PARTLY | Templates group done. Edge flip not shown | S |
| Docs: Link a page popover, inline | | PARTLY | inline link done. `PageEditor.tsx:522` href is still `window.location.origin`, opens new tab | S |
| Docs: `@` pages | | DONE | `pageMentions.ts`, Pi PASS de2ade1 | |
| Docs: Move to submenu click and search | | OPEN | no change | S |
| Docs: comments panel narrows page, scroll to text | | OPEN | no change | M |
| Docs: 768 no doc list button | | OPEN | no change found | M |
| Docs: 390 checklist box, table scroll | | PARTLY | 44 px hit area (AX), table wrap not shown | S |
| Docs trash: lands on a real page | | DONE | stays on `/docs` (BL, `DocsPage.test.tsx`), Pi PASS 60f3033 | |
| Docs trash: red Delete forever on every row | | OPEN | no change | S |
| Docs: Untitled rows show first line | | OPEN | no change (grep for Untitled in tree found none) | S |
| Chat header icons off screen | | DONE | Pi PASS 4 widths (9000) | |
| Chat search row text | | DONE | `SearchPane.tsx`, `SearchResult.test.tsx`, Pi PASS 6abc02a | |
| Chat global search has no Messages group | | OPEN | no change found | M |
| Chat delete warns about replies, Undo 10 s | | OPEN | no change | S |
| Chat emoji search ranks thumbs down first | | OPEN | no change found | S |
| Chat context menu names (Reply vs thread) | | OPEN | no "Quote reply" string | S |
| Chat 768 toolbar hidden, 390 placeholder, taps | | PARTLY | 44 px "..." done (BX, BL). Menu rows 32 px (9688) | S |
| Chat channel delete | | WONT | archive only by design | owner |
| Work row height, 390 columns | | DONE | `h-row` (BK), Pi PASS de2ade1 for height. 390 clipping PARTLY (9687) | S |
| Work header 8 controls | | PARTLY | "..." menu below 1024 (AW) | S |
| Quick add milestone chip | | OPEN | no change | S |
| Task panel title grows, 255 cap | | DONE | Pi PASS ea6e142 | |
| Full page vs panel wording | | DONE | Backlog, Sub-tasks (AN, AF), `subTaskWords.test.ts` | |
| Full page red Delete | | DONE | "More actions" and Move to trash (AF, BF). Pi 8956 FAIL was an old build | |
| Board one scroller | | DONE | BF, `BoardView.test.tsx` | |
| Team filter on Projects | | DONE | `S/portfolio.py` team param, Pi PASS ea6e142 | |
| Quality setup Before and After table | | OPEN | no change | S |
| Settings URL highlights Work | | OPEN | no change | S |
| Status names "In Progress" Title Case | | OPEN | `G/internal/tasks/meta_projects.go:30`, `G/cmd/orbit/seed.go:42` | S, owner: change seeds and old projects |
| Layout diag UE13 chevrons, UA02 | | DONE | see UE13 above, UA02 PARTLY | |
| Doc tab title, Workload tab title | | DONE | Pi PASS | |

## 3. Re-checks and Projects header 30 Dec (8940-9735)

| Id | Title | Status | Evidence | Size, decision |
|---|---|---|---|---|
| Header 1 | Filter labels "All objectives" | DONE | `planning/ObjectiveChips.tsx:81`, `ObjectivesFilters.tsx:42`, Pi PASS 60f3033 | |
| Header 2a | Objective menu counts from all rows | DONE | `S/portfolio.py` objectives `projects` count (BB) | |
| Header 2b | Menu sorted by count, 0 rows last | OPEN | no sort by count found in `planning/ObjectivePicker.tsx` | S |
| Header 2c | List shows loading while filter loads | DONE | "Updating..." Pi PASS (9679) | |
| Header 2d | Filter row jumps 26 px when badge shows | OPEN | no change | S |
| Header 3 | Lead avatar stack | PARTLY | `planning/LeadStack.tsx`, 6 px overlap, dim not seen (9677) | S |
| Header 3b | "1 projects" plural | DONE | Pi PASS "1 project" (9677) | |
| Header 4 | Sticky block under 120 px | OPEN | 88 px alone, 126 with chip at 1280, 164 at 1024 and 768 (9680). `index.css:1165` | M, none |
| Header 4b | Tabs row stays pinned | OPEN | 160 px total at 1280 | M |
| Header 4c | Sticky shadow softer | PARTLY | `stuck-shadow` exists, wider than board | S |
| Header 5 | Phone sheet footer count, row layout | PARTLY | footer fixed (9682). Phone row 84 px, "Showing" wraps | S |
| Header 6 | First page is rank 1 up | DONE | `S/portfolio.py` ranked order, `test_portfolio_order.py`, Pi PASS 6abc02a | |
| Header 7 | Move to top | PARTLY | works. `planning/ProjectsHeader.tsx:254` `undo: undefined`, 24 s slow, no optimistic move | M, API needs "go to rank N" |
| Header 7b | Archive leaves project page | OPEN | `ProjectPanel.tsx:70` navigate only for links | S |
| Header 8 | Empty filtered state "No projects match" | DONE | Pi PASS de2ade1 | |
| Header 9 | "Still working..." | DONE | `SlowHint.tsx`, Pi PASS 6abc02a | |
| Header 10 | Filters in URL | DONE | Pi PASS | |
| Header 11 | Insights "N of M" | DONE | Pi PASS "13 of 417" | |
| Header 12 | Vietnamese pieces | PARTLY | "No due date" key exists (`vi.ts:668`). Lead word, "Loading n more", sheet Close not checked | S |
| No objective count | 417 vs 404 vs 48 | OPEN | no one source found | S |
| Cold /projects 12-21 s | Slow first load | PARTLY | warm thread has no `make_base` so reads nothing (`S/portfolio.py` shortcut note). Go `milestones/query` route now exists (`G/internal/tasks/routes_meta.go:43`) and Python calls it | L, owner: service credential |
| Batch BW | All milestones route | DONE | `G/internal/tasks/routes_meta.go:43`, `meta_milestones_query_test.go:30`, `S/objectives.py` `milestones_of`. Not seen on Pi | |
| Batch BX/BG | Insights, chat dots, `@` path, search time | DONE | tests named in notes | |
| Docs vi 8b | Slash group labels English | WONT | BlockNote matches on them (9488) | S, owner |
| Docs vi 8d, 8f, 8g | aria labels, "Da xoa" wording, language control | PARTLY | label reworded "Show the app in English" (`vi.ts:1478`). Per-person Account language not built | M, owner |
| Docs link href relative | | OPEN | see section 2 | S |
| Roadmap 390 names | | DONE | `TimelineView.tsx:18` `w-48`, Pi PASS 768 and 390 | |
| UE13 badge hit area | | DONE | `::after` 120 x 45 (9698) | |
| Release UD08 Open coverage | | DONE | `release/ReleasePage.test.tsx:182-184` | |
| KR lower is better | | PARTLY | `planning/KeyResultPanel.tsx:622` hint when target below start. No explicit field | S, owner |
| Voice 11 player shows length | | DONE | `notes/AudioPlayer.tsx:18,25` `preload=metadata`, sets length on load | |
| Voice settings Ask mic | | OPEN | `settings/VoiceSettingsPage.tsx:269` comment: hidden until Ask has mic. No `getUserMedia` in `ask/` | L, owner |
| Real speech to text | | UNCLEAR | `S/voice.py`, `S/transcript.py`, `service/tests/test_transcript.py`, `test_voice.py`, `docs/build/WHISPER-LOCAL-TEST-31-Dec.md` exist. No real model run recorded in my read | L, owner |
| Go rich-text copy | | OPEN | `G/internal/collab/doc/blocknote.go` exists but colour and table loss not shown fixed | M, Go build |
| Test plan template | | PARTLY | `docs/templates/qaTemplates.test.ts:9,70` pins headings, entry and exit, sign-off rows. Tables not confirmed | S |
| Weekly quality summary in Inbox | | OPEN | `S/retention.py:91` calls `S/quality.py:586 weekly`, no Inbox item | M |
| Nudge on blockers | | OPEN | no "Nudge" in `W/circleai/release` | S, owner |
| Make private or Move a note | | OPEN | `notes/NotePage.tsx` only shows chip and delete | S |
| Self-host audit leaks (CF) | Tailscale IP, key path tracked | OPEN | `e2e/playwright/run.sh:6`, `docs/build/GAPS.md` lines named in 9313 | S, owner before public release |

## Top 15 OPEN, most valuable first

| Rank | Item | Why | Files to touch | Size, decision |
|---|---|---|---|---|
| 1 | Real speech to text run (Voice) | no voice feature is proven end to end | `S/voice.py`, `S/transcript.py`, `docs/build/WHISPER-LOCAL-TEST-31-Dec.md` | L, owner: model and key |
| 2 | Cold Projects load 12-21 s | every Pi user waits. Warm thread reads nothing | `S/portfolio.py` (`start_warm`), `S/objectives.py`, Pi run | L, owner: service credential |
| 3 | Sticky Projects block over 120 px | 126 to 164 px of fixed header at 1280 and below | `planning/ProjectsHeader.tsx`, `index.css:1165` | M |
| 4 | Warn on Done with open blocker (F23) | cross-team work can finish wrongly | `features/tasks` status change, `work/links.ts` | M, owner |
| 5 | Move to top: Undo and instant move | 24 s with no feedback, no way back | `ProjectsHeader.tsx:254`, `S/portfolio.py` rank | M |
| 6 | Weekly quality summary in Inbox | job runs, nobody sees it | `S/retention.py:91`, `S/quality.py:586`, inbox service | M |
| 7 | Member can delete a task (UG21) | permission hole | `G/internal/tasks` route, `work/ItemPage.tsx` | M, Go build |
| 8 | KR with no target (F15, F18, panel) | red "Missed" for a value | `planning/KeyResultPanel.tsx`, `S/objectives.py` | M |
| 9 | One task count rule (F3, F22) | Home and Roadmap disagree | `S/portfolio.py`, `work/MilestoneList.tsx` | M, owner |
| 10 | Objective menu order and "No objective" count | wrong numbers visible | `planning/ObjectivePicker.tsx`, `S/portfolio.py` | S |
| 11 | Roadmap labels with panel (R6-06) | 8 of 19 labels cut | `work/TimelineView.tsx:18,40` | S |
| 12 | Doc link href relative, same tab | breaks on host change | `features/docs/editor/PageEditor.tsx:522`, `taskMentionItems.tsx:19` | S |
| 13 | Ask microphone | setting is hidden until it exists | `ask/AskPage.tsx`, `settings/VoiceSettingsPage.tsx:269` | L, owner |
| 14 | Duplicate error toasts block composer (F19) | blocks the button for 1 minute | `components/ui` toast, `planning/KeyResultPanel.tsx` | S |
| 15 | Archive leaves the archived project page | user stays on a dead page | `planning/ProjectPanel.tsx`, `home/HomePage.tsx` | S |
