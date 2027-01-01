# Gaps still open, 2 Jan 2027

Built from the refreshed `GAPS-STATUS-A/B/C1/C2-31-Dec.md` after a read of the working tree on 1 Jan 2027. Only rows whose status is OPEN, PARTLY or NEEDS OWNER are listed. Ids are the ids used in those files; the letter is the file (A, B, C1, C2). Rows whose code was read but never run on the Pi are not in here if the code exists; they are marked done in the status files.

Medium and low Neo rows of file A (207 rows) were never checked one by one and are not in this list.

| Group | Rows |
|---|---|
| Needs owner decision, key or action | 40 |
| Needs the Pi, a browser run, a model key or a second person | 45 |
| Needs Go work (write, compile or patch) | 7 |
| Needs web or service work (Python or React) | 108 |
| Total | 200 |

## Needs owner decision, key or action

| File | Id | Status | Title | Note |
|---|---|---|---|---|
| A | 123,124,134,145,195,262 | NEEDS OWNER | Rows that need a real model key (minutes, decisions, 2 voices, Ask answers) | needs a real model key  |
| A | 3359 | NEEDS OWNER | Chat card stays in step when ticket moves; thread replies as comments; Create a channel | bot sender for chat card and Go chat change  |
| A | 668,671 | NEEDS OWNER | Monthly export, debate, "Read everything again", "Download the source list" | no monthly export or debate code; scope is an owner call  |
| A | 504 | NEEDS OWNER | Context AI proposals, "Conflicts with", Memory section | no proposal or conflict code; AI cost and model are an owner call  |
| A | 502 | NEEDS OWNER | Decisions from meetings with quote and "Play 10 seconds" | needs a real model key  |
| A | 484 | NEEDS OWNER | 24-hour note reminder and guest emails | no reminder job; mail rules are an owner call  |
| B | RL04, RH08, RK12 | NEEDS OWNER | Blockers list has a Nudge button | no Nudge in release; keep or drop is an owner call  |
| B | UF07, UF11 | NEEDS OWNER | Rebalance and team row vs board | how close to the board is an owner call  |
| B | Q03 | NEEDS OWNER | /release with tracking off: Home or text | spec and app disagree; pick behaviour  |
| B | C50 | NEEDS OWNER | Objectives h1 size | owner picks the title text  |
| B | UE09, UE14, UE15 | NEEDS OWNER | h1 sizes, Settings two sidebars and shadows, Project access list | Settings layout is an owner call  |
| B | Voice 2 | NEEDS OWNER | Real transcript and proposals | needs the model and key  |
| B | Voice 8 | NEEDS OWNER | Ask finds notes with no model | needs the model and key  |
| B | Real microphone, Vietnamese | NEEDS OWNER | Not tested anywhere | owner has the microphone  |
| B | Private files left | NEEDS OWNER | Two test notes 5911977d and 5e3e7b91 | owner removes the two test notes on the Pi  |
| B | UG21 | NEEDS OWNER | Delete task is creator, admin or owner | who may delete a task is an owner call, then Go work  |
| C1 | UG20 | NEEDS OWNER | Bug page when no quality fields | owner ruling  |
| C1 | UG21 | NEEDS OWNER | May a plain member delete another person's task | owner ruling, then Go  |
| C1 | UI08 | NEEDS OWNER | Toast look (dark pill) | toast look  |
| C1 | UI11 | NEEDS OWNER | "1,5" with a comma | comma as decimal mark  |
| C1 | UI17 | NEEDS OWNER | Section head 12 or 14 px | heading size rule  |
| C1 | X03, X44, C05, B10 | NEEDS OWNER | Rebalance past the range, panel groups, wording, backups off | owner questions  |
| C1 | N2-04 | NEEDS OWNER | Switch workspace in the avatar menu | owner choice  |
| C1 | N4-09, N7-11 | NEEDS OWNER | Home header 16 px, three sizes | owner picks 16 or 14 px  |
| C1 | N5-13 | NEEDS OWNER | Page options keys, Rename | owner picks keys  |
| C1 | N5-15, N7-23 | NEEDS OWNER | Boxed cards, two blue buttons | design call  |
| C1 | WG01 | NEEDS OWNER | Two overdue numbers (108 against 6) | one overdue rule  |
| C1 | UF03 | NEEDS OWNER | Rebalance past the visible range | owner question 14  |
| C1 | UF07, UF11 | NEEDS OWNER | Rebalance and team row vs the board | owner judgement  |
| C1 | UF21 | NEEDS OWNER | Help dialog list order | needs ruling  |
| C1 | UF24 | NEEDS OWNER | Two launch dates | which launch date  |
| C1 | G01, G02, G03, G05, G07, G08 | NEEDS OWNER | Strain, time off, suggest assignee, My week, digest, KR load | new features, owner decides scope  |
| C1 | Pi leftovers | NEEDS OWNER | 885 MB database copies, `db_backups` 4.1 GB | needs the owner's yes before delete  |
| C2 | S3-14 and test data | NEEDS OWNER | Old `PW test` projects slow lists | owner cleans Pi data  |
| C2 | F23 | NEEDS OWNER | Warn when Done with open blocker | warn or block is an owner call  |
| C2 | UG21 | NEEDS OWNER | Member sees Delete task | owner ruling, then Go  |
| C2 | Status names "In Progress" Title Case | NEEDS OWNER | Status names "In Progress" Title Case | change Go seeds and old projects, owner call  |
| C2 | Real speech to text | NEEDS OWNER | Real speech to text | needs the model and key  |
| C2 | Nudge on blockers | NEEDS OWNER | Nudge on blockers | keep or drop Nudge  |
| C2 | Self-host audit leaks (CF) | NEEDS OWNER | Tailscale IP, key path tracked | owner before public release  |

## Needs the Pi, a browser run, a model key or a second person

| File | Id | Status | Title | Note |
|---|---|---|---|---|
| A | 84-93 | OPEN | Components gallery rows (10 boxes) | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 83,144,146,158,170-172,216,241-244,285 | OPEN | Guest, declined, mentions, private 1:1, only-lead-accepts checks | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 181-188 | OPEN | Record bar, tab silent, Safari, phone recording (microphone) | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 175 | OPEN | Header "waiting N days, first due in N days" | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 223 | OPEN | Setup privacy, file download | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 229,230 | PARTLY | Hosted sign-up and self-host setup |  |
| A | 231,232 | OPEN | Fresh server data check, invite email | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 288 | OPEN | Recording in iPad Safari | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 1263 (103) | OPEN | Final finding lists same row twice | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 1571-1574,1610-1613,1641,1642,1667-1669,1713,1744,1818 (171, | OPEN | Left edge, bar and count x positions, blue link counts | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 1580,1818 (180,267) | OPEN | Home takes 11 s to load | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | 3526-3556 (C01,C37,C39,C41,C42,C45,C46,C67,C69,Close quarter | OPEN | Polish rows: optimistic add, 44 px targets at 390, inline edit, double Save, delete twice 404 | needs Pi, browser, key or a second person (was UNCLEAR)  |
| A | Medium and low Neo rows (207 rows, lines 1136-3556) | OPEN | Layout, wording and polish rows | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | DF3 | OPEN | Wide doc table squeezed | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | DF1, DF2, DF8, DF9, DF10 | OPEN | Docs width, full-width default, empty first paragraph, chips, MarkdownText | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | RJ17, RJ18 | OPEN | 390 sheets for picker and scope | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | UD05, UD04 | OPEN | Home and Release at 390 wrap | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | UF02, UF18 | OPEN | Home Team load vs Workload numbers, decimals | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | B5 | OPEN | "No objective" count in menu | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | 10153 finding 11 | OPEN | At-risk line missing a space | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | UB03 | OPEN | Emoji in Add icon, Add cover | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | UB05-UB10 | OPEN | Doc quote contrast, 10 px text, sidebar aria, tooltips, template ellipsis, callout slot | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | UA01, UD10 | OPEN | Panel close X off screen at 1024 and 390 | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | UA20 | OPEN | @mention suggestions in a comment | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | UE24, UE25, UE26 | OPEN | Chat list cap, My tasks load, project panel Value | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | PD12, PD13 | OPEN | 44 px link and phone title | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | Voice 9, 10152 | PARTLY | Ask microphone | ask/AskMic.tsx exists and AskPage.tsx uses it; real microphone run not done  |
| B | PV-7, 10144 | PARTLY | Test with a sample |  |
| B | 10151 | OPEN | Notes list chip cuts title at 390 | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | W | OPEN | Doc block edits | needs Pi, browser, key or a second person (was UNCLEAR)  |
| B | BT | OPEN | Pi spec `zz-verify-6abc02a` | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C1 | N4-14, N4-15, N4-20 | OPEN | Task title at 390, "Overdue 25d" word, C key before a click | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C1 | UL11 | PARTLY | One icon style on table menus |  |
| C1 | N7-12 | OPEN | Chat title cut while search box is wide | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C1 | N4-01 | OPEN | Objectives rows overlap at 390 | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C1 | N4-05 | OPEN | 11 px text on board and timeline | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C1 | N4-17 | OPEN | Progress column drops without a note | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C1 | f99695f 11, 13 | OPEN | Speaker links column, two pinned tiles both "P" | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C2 | 7788 | OPEN | Project Home "Rank 322 of 1" | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C2 | UK05, UM09, UH17, UI18 | OPEN | Need hover, blocker ticket, read-only role | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C2 | F9 | PARTLY | Caret leaves editor after page link, hotkeys fire |  |
| C2 | F11 | OPEN | `@` picker shows e-mail | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C2 | Tickets 390 title cut | OPEN | Ticket title cut to one letter | needs Pi, browser, key or a second person (was UNCLEAR)  |
| C2 | Docs: no caret below table | PARTLY | trailing paragraph |  |
| C2 | Voice settings Ask mic | PARTLY | Voice settings Ask mic | ask/AskMic.tsx exists; settings gate and real microphone run not checked  |

## Needs Go work (write, compile or patch)

| File | Id | Status | Title | Note |
|---|---|---|---|---|
| B | DF4 | PARTLY | RichField drops blocks |  |
| B | DF5-DF7 | PARTLY | Go copy and export drop colour, page and database blocks | collab/doc/blocknote.go handles backgroundColor and textColor; Go not compiled  |
| C1 | Audit CSV guard, Go | PARTLY | Tab, CR, BOM |  |
| C1 | UF27 | PARTLY | Release scope dialog |  |
| C1 | Assign picker | OPEN | Lists people who cannot see the project, server answers 422 |  |
| C2 | Header 7 | PARTLY | Move to top |  |
| C2 | Go rich-text copy | PARTLY | Go rich-text copy | blocknote.go handles colour; Go not compiled  |

## Needs web or service work (Python or React)

| File | Id | Status | Title | Note |
|---|---|---|---|---|
| A | 1265,1267 (105,107) | PARTLY | Check-in popover per row; launch date click to edit | Home launch date is a button (HomePage.tsx); check-in popover per row not found  |
| A | 1411,1476 (140,151,153) | PARTLY | Ask and search find decisions, tasks, Context |  |
| B | NF45 | PARTLY | Matrix table runs past the edge |  |
| B | HM01-HM06 | PARTLY | Project Home milestones, sizes, hierarchy |  |
| B | WB01-WB10 | PARTLY | Walbox slices (motion tokens, tick animation, one-line titles, tab pills, stat tiles, row chips |  |
| B | RC13, NF31, PW41, NF46 | PARTLY | Slow pages, many statuses calls |  |
| B | RJ01-RJ05 | PARTLY | Gate look vs board (detail lines, chips, links underlined, risk phrase) |  |
| B | RJ07, RJ08, RK16 | PARTLY | Linked tasks look and menu order |  |
| B | RJ14 | PARTLY | Release picker, Scope, Ship it |  |
| B | UD22, RH13, RI06 | PARTLY | Quality card flips without reload |  |
| B | NF67, NF68, NF69, NF70 | PARTLY | Workload 504, Your load card, Accept and Decline 400, hand-over list empty |  |
| B | UF08, UF09, UF10, UF13 | OPEN | Workload header sentence, project filter, columns, 390 filters |  |
| B | UF15-UF17 | PARTLY | Member panel inputs at rest, Esc twice, objectives matrix status dot | UF15 done (MemberPanel border-transparent); UF16, UF17 not found  |
| B | UF19, UF21, UF23 | OPEN | Capacity focus, Ask for help list, duplicate request rows |  |
| B | UF31 | OPEN | Date in task title rewritten |  |
| B | A13, N2, N3 | PARTLY | Not aligned count cut at 200, 200 buttons |  |
| B | N5, N6, N8, N9, N11 | PARTLY | Panel overlay width, 390 header, card height, count line, two score measures | AlignmentPage.tsx count line done; panel width and score measures not  |
| B | B3, N10 | OPEN | Projects sticky block over 120 px |  |
| B | B16, B17, N1 | PARTLY | 429 on cold load replaces whole page |  |
| B | 10149 finding 7 | PARTLY | Objectives: List and Timeline toggle, pace marker | pace marker exists (components/okr.tsx PaceBar); List and Timeline toggle not found  |
| B | 10203 | OPEN | 390 title column 100 px |  |
| B | UC02, UC03, UC06, UC07 | PARTLY | KR edit saves on blur, check-in shows at once, direction field, add flow | direction up or down is in planning/api.ts and KeyResultPanel draft; blur save not re-read  |
| B | N4-02 | OPEN | Work list under overlay panel at 1024 |  |
| B | UI13, UE13, UM14 | PARTLY | 390 and 1024 touch size and shift |  |
| B | UB01, UB02, UE01, UE02, UD21, UC01 | PARTLY | Slow cold loads, skeleton |  |
| B | UB04, UE23 | PARTLY | Saved or Saving at rest |  |
| B | UA02, UA03, UA05, UA06 | PARTLY | Work list columns with panel, property layout, headings, order |  |
| B | UE04, UE05 | PARTLY | Palette focus return, bolded match | UE05 bolded match done (CommandPalette highlightSegments); UE04 focus return not found  |
| B | UE07, UE08 | OPEN | `...` and "No date" at rest in All tasks, row opens a peek |  |
| B | UE16, UE17 | OPEN | Inbox rows and bell count |  |
| B | UG01-UG10 | PARTLY | Panel overflow, Esc, headings, sub-task rows, keys |  |
| B | PD09, PD10 | PARTLY | Reserved People block, quiet Saved tick |  |
| B | R6-04 | OPEN | Workload cold 12 s |  |
| B | R6-05, R6-06, R6-08 | OPEN | KR title cut with panel, roadmap labels cut, feature label cut |  |
| B | N5-09 | PARTLY | Ticket row at 390 two-line title |  |
| C1 | UG15, PW11-1, N4-02 | OPEN | Feature name cut to "P" with the peek open |  |
| C1 | UI13 | PARTLY | Layout shift at 1024 |  |
| C1 | UK12 | PARTLY | Thread on PanelShell |  |
| C1 | UL09 | PARTLY | Mention picker placement |  |
| C1 | UL12 | PARTLY | Table grips and Undo |  |
| C1 | UL18, PW11-4 | PARTLY | Doc title 24 px at 390 |  |
| C1 | f99695f 3, 4, 17 | PARTLY | Ticket panel title, "..." menu, expand |  |
| C1 | N8-04, N9-01 | PARTLY | Workload project search |  |
| C1 | N8-07 | PARTLY | Releases tab and empty state |  |
| C1 | f99695f 16 | OPEN | Note page has no Ask tab |  |
| C1 | N7-20 | OPEN | Context Add link in section header |  |
| C1 | N7-21 | OPEN | My tasks rows 48 px, checkbox and status circle |  |
| C1 | N7-22 | OPEN | Quote icon reused, shared document icon |  |
| C1 | UF12 | PARTLY | Member rows with the panel open |  |
| C1 | UF32 | PARTLY | Build input at 390 |  |
| C1 | G09 | OPEN | "Visible to you and managers" line |  |
| C1 | N10-03 (member) | OPEN | Member sees only own load in the strip |  |
| C1 | N10-04 | OPEN | Strip lags 6 s after a points edit |  |
| C1 | N10-11 | OPEN | Strip arrives 25 s after cards |  |
| C1 | N12-03 | OPEN | List header 13 pts, strip 12 |  |
| C1 | N12-05, N12-06, N12-08, N12-09 | PARTLY | Who chip text, toolbar wrap, repeated owner on lane cards, phone lanes | N12-05 and N12-08 done (whoHint, no repeated owner); N12-06 and N12-09 not found  |
| C1 | Pi deploy script | OPEN | Keep only the newest 2 `orbit.before-*` copies |  |
| C2 | R6-06 | OPEN | Roadmap bar labels cut with a panel open |  |
| C2 | UI13, UA02 | PARTLY | Objectives list squeezed when a panel opens |  |
| C2 | R4-18 | PARTLY | Activity row names the task |  |
| C2 | 7789 | PARTLY | Delete team has no Undo |  |
| C2 | 7790 | OPEN | Workload old rows stay 5 s after team pick |  |
| C2 | 7791 | PARTLY | Key result title cut to 120 px with panel |  |
| C2 | 7793 | OPEN | Feature "Done" at 5 of 6 tasks, label cut |  |
| C2 | 7794 | OPEN | "Remove member" indented 12 px |  |
| C2 | F2 | OPEN | Preset milestones shown before create |  |
| C2 | F3, F22 | OPEN | One task count rule (sub-tasks) |  |
| C2 | F5, F6 | OPEN | Add people chips shift list, mention reorders words |  |
| C2 | F7 | OPEN | Owner picker "Over" vs 0/10 in project |  |
| C2 | F8 | OPEN | Priority picker order |  |
| C2 | F15, F18 | PARTLY | KR with no target takes a check-in, shows Missed |  |
| C2 | F16 | OPEN | Last task done collapses group, circle opens menu |  |
| C2 | F19 | OPEN | Duplicate error toasts block composer |  |
| C2 | F20 | OPEN | KR inline edit eats digits, Done after refresh |  |
| C2 | F24 | OPEN | Bulk Done writes 14 activity lines |  |
| C2 | UD05, UD18 | OPEN | 98 x 40 buttons on Home at 390 |  |
| C2 | Phone panel head, no Back, crumb cut | PARTLY | Task and KR panel head |  |
| C2 | Docs: table 100 percent | PARTLY | width |  |
| C2 | Docs: slash menu off screen right, flat list | PARTLY | Docs: slash menu off screen right, flat list |  |
| C2 | Docs: Link a page popover, inline | PARTLY | Docs: Link a page popover, inline |  |
| C2 | Docs: Move to submenu click and search | OPEN | Docs: Move to submenu click and search |  |
| C2 | Docs: comments panel narrows page, scroll to text | OPEN | Docs: comments panel narrows page, scroll to text |  |
| C2 | Docs: 768 no doc list button | OPEN | Docs: 768 no doc list button |  |
| C2 | Docs: 390 checklist box, table scroll | PARTLY | Docs: 390 checklist box, table scroll |  |
| C2 | Docs trash: red Delete forever on every row | OPEN | Docs trash: red Delete forever on every row |  |
| C2 | Docs: Untitled rows show first line | OPEN | Docs: Untitled rows show first line |  |
| C2 | Chat global search has no Messages group | OPEN | Chat global search has no Messages group |  |
| C2 | Chat delete warns about replies, Undo 10 s | OPEN | Chat delete warns about replies, Undo 10 s |  |
| C2 | Chat emoji search ranks thumbs down first | OPEN | Chat emoji search ranks thumbs down first |  |
| C2 | Chat context menu names (Reply vs thread) | OPEN | Chat context menu names (Reply vs thread) |  |
| C2 | Chat 768 toolbar hidden, 390 placeholder, taps | PARTLY | Chat 768 toolbar hidden, 390 placeholder, taps |  |
| C2 | Work header 8 controls | PARTLY | Work header 8 controls |  |
| C2 | Quick add milestone chip | OPEN | Quick add milestone chip |  |
| C2 | Quality setup Before and After table | OPEN | Quality setup Before and After table |  |
| C2 | Settings URL highlights Work | OPEN | Settings URL highlights Work |  |
| C2 | Header 2d | OPEN | Filter row jumps 26 px when badge shows |  |
| C2 | Header 3 | PARTLY | Lead avatar stack |  |
| C2 | Header 4 | OPEN | Sticky block under 120 px |  |
| C2 | Header 4b | OPEN | Tabs row stays pinned |  |
| C2 | Header 4c | PARTLY | Sticky shadow softer |  |
| C2 | Header 5 | PARTLY | Phone sheet footer count, row layout |  |
| C2 | Header 7b | OPEN | Archive leaves project page |  |
| C2 | Header 12 | PARTLY | Vietnamese pieces |  |
| C2 | No objective count | OPEN | 417 vs 404 vs 48 |  |
| C2 | Cold /projects 12-21 s | PARTLY | Slow first load |  |
| C2 | Docs vi 8d, 8f, 8g | PARTLY | aria labels, "Da xoa" wording, language control |  |
| C2 | Docs link href relative | OPEN | Docs link href relative |  |
| C2 | KR lower is better | PARTLY | KR lower is better |  |
