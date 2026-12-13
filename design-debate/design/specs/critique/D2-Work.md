# Critique, second pass: Work

Critic, section D, 2026-12-03, after rulings D80 to D94. Line numbers are those of `design/specs/Work.md`. The first critique is `critique/Work.md` and stays as it is. Orbit code paths are relative to `research/clones/orbit/`.

This pass tests the spec against D75, D76 and rules 26 to 32, which the spec does not cite. It drops every objection that D80 to D94 settle.

## Settled by the lead, so not argued here

The spec on disk still has the old text for these 8 lines. The designer must bring it in line, and I raise no new objection.

| Ruling | Line in `Work.md` that must change |
| --- | --- |
| D80, the AI may propose features | Line 34 context and `_cross-D.md` line 59, "Never" |
| D80, multi-select or drag into a feature | Line 34, "drag to move a task between features" in "Left out". Item 5 below says how |
| D86, tree grid | Line 52. It also limits item 7 below |
| D87, a chip opens every milestone with a match | Lines 14 and 24 |
| D87, the timeline keeps its tasks | Line 17. Item 4 below covers what D75 still asks |
| D88, "Work" for members and "Tasks" for a guest | Line 83 says "under the link 'Work'" for Lukas |
| D89, an overdue task makes "At risk" in any milestone | Line 22 sort order, and `_cross-D.md` section 2 |
| D92, the 3 words and template names | Line 30, "Read the PRD" |

The 3 verdicts my brief asked for are settled by D88, D89 and D92. I accept all 3. One point under D89 stays open as item 12, and one under D92 as item 13.

## The owner's test

| The owner asked for | Does `Work.md` give it? |
| --- | --- |
| Features or tasks under a milestone | Yes (line 22) |
| A breakdown of what needs doing | Yes in the table |
| Full-screen mode with sub-tasks and a PRD or BRD | Yes, by "Open full page" and `Shift Enter` (lines 47 and 52) |
| Progress at every level | Milestone, feature and task. The project's "41 of 76" is not on this page (item 16) |
| A product for any kind of work | Partly (item 13) |
| List, board and timeline close to Orbit's (D75) | No. Items 2 to 8 |
| Every flow works with the AI off (D76) | No. Item 1 |
| Fast set-up from a template (rules 28 and 29) | No. Item 9 |

## D76 and rules 28 and 29

1. Lines 28, 49 and 63: "Feature suggested", "Add to feature", `work-feature-suggested-1440`, and the empty state "record a meeting and CircleAI adds the tasks people take on".
   - Objection. The spec has no state for the AI switched off. D76 says each screen that shows an AI suggestion also has a board for "AI off". With the AI off the empty state promises a thing that will not happen.
   - Evidence. D76 and rule 29. Scenario: Maya's client is a clinic that forbids AI on its data. She opens Work on her iPad, reads "CircleAI adds the tasks people take on", records a meeting and gets no task.
   - Alternative. Add 3 boards. `work-ai-off-1440`: no AI badge, no "Feature suggested", and item 2 is a plain stand-alone task. `work-ai-off-suggested`: a rule in code suggests a feature when the task title holds a feature's name, as "Slot picker" sits in "Error states for slot picker". The line reads "Suggested because the title names this feature", with the same "Add to feature" button. `work-empty-ai-off`: "No work yet", "Add a task or a feature, or start from a template.", "New task". State that every other row, count and state word on this page is computed without the AI, which is already true of the spec.
   - Severity: blocker. Verdict: CHANGE.

9. Lines 45 and 46: "New task" and "New feature". (Numbered 9 so that the D75 items stay together below.)
   - Objection. Neither offers a template, so rule 28 fails on this page. "New feature" gives a name field and nothing more. The template choice sits 2 clicks deeper, in the empty doc of `FeaturePage.md`, and a template there fills headings only. So a person who sets up the same kind of work each week types every task again. A task also has no quick row: each task is 3 clicks through the panel, while a sub-task has an "Add sub-task" row where `Enter` adds and stays (`_cross-D.md` line 111).
   - Evidence. Rule 28: "Setting up, creating a ticket and filling it out must be easy". Rule 29: "preset templates that speed up tasks, with or without AI". D82 gives a task the same templates as a feature, and line 45 has no place to pick one. Scenario: Maya, AI off, adds "Staff admin" with 3 tasks on her iPad. That is 1 tap and a name, then 3 times 3 taps, then 2 taps to reach the doc template: 12 taps. Orbit's dialog stays open for the next task with `Ctrl+Shift+Enter` (study 04 line 142). I found no task template in Orbit's `NewTaskDialog.tsx`. Linear's issue templates were not fetched.
   - Alternative. After the name, the "New feature" row shows a "Template" menu on the same row: "Blank", "PRD", "BRD", and the workspace's own. A template holds the doc headings and a starting list of tasks, and it works with the AI off. An open feature ends with a "New task" row like "Add sub-task", where `Enter` adds a task with me as owner and stays. The new-task panel gets the same "Template" menu under the title. The 12 taps become 3 taps and typing. Add the boards `work-new-feature-template-1440` and `work-new-task-row-1024`.
   - Severity: blocker. Verdict: CHANGE.

## D75: every place the 3 views depart from Orbit

I opened `web-list.webp`, `web-board.webp`, `web-roadmap.webp` and `web-detail.webp` in this pass. D75 says layout, grouping, row content, display options, keyboard and drag follow Orbit, and that Orbit wins over D32, D34, D58 and D59 unless rule 10 or rule 17 breaks.

| # | Orbit | `Work.md` | Reason in the spec | Verdict |
| --- | --- | --- | --- | --- |
| a | Header: project menu, "Search tasks", "Filter", "Display", "New task" | 4 chips, "Mine", view switch, "New task" | None after D75 | Item 2 |
| b | "Display" groups by 8 fields and has sub-grouping, ordering and "show empty groups" (study 04 line 192) | Fixed grouping by milestone. "Group by" is in "Left out" | Rule 8, written before D75 | Item 2 |
| c | Board: 1 column per status, cards, drag between columns | "4 lists of 2-line C7 rows" | Rule 13 | Item 3 |
| d | Timeline: group header with "0/8" and a summary bar, Week, Month, Quarter, "Today", "No dates (6)", drag | 1 row per feature, 2 zoom steps | None | Item 4 |
| e | Rows can be selected, with a bulk toolbar. Rows drag | Neither is drawn | D80 now asks for both | Item 5 |
| f | Nested rows indent 16 px with a 1 px guide line per level | 24 px per level, no guide | None | Item 6 |
| g | Keys: `J` and `K`, `S`, `A`, `Shift+D`, `C`, `F` (study 04 line 41) | Arrows, `Enter`, `Shift Enter` | None | Item 7 |
| h | Row: priority, ID, status, title, labels, project, date, then avatar last | Name, owner, due, progress | Rule 8 for ID, priority and labels | Item 8 |
| i | A row click opens the task as a full page | A row click opens the panel | Rules 13 and 23 | KEEP. The owner asked for the panel as the quick look |
| j | Chevron slot 16 px, rows at least 40 px | Chevron 44 px, rows `--row-h` | Rule 10 | KEEP. D75 allows it |
| k | Group header: chevron, icon, name, count | Milestone header: name, "5 features, 3 tasks", date, bar and count | Rule 24 | KEEP. It is Orbit's header with the timeline's count added |

2. Lines 14 and 34: the filter line, and "a 'Group by' menu, a filter by feature" in "Left out".
   - Objection. Orbit's header has "Filter" and "Display", and D75 names "the display options" as a thing to follow. The spec keeps the round 2 filter line and gives no reason that is newer than D75. Maya cannot answer "what is Tomás carrying across M3 and M4" in the Work list, because grouping by owner does not exist.
   - Evidence. `web-list.webp`, header. `packages/api/src/generated/types.gen.ts` line 3385: `GroupBy` is `'status' | 'assignee' | 'priority' | 'project' | 'label' | 'milestone' | 'cycle' | 'none'`. `apps/web/src/features/tasks/pages/TasksPage.tsx` line 255, `show_empty_groups`.
   - Alternative. Keep the 4 chips, because they answer the first question with no menu. Add 1 quiet "Display" button at the right end of the filter line, as Orbit places it. It holds "Group by" (Milestone and feature, Status, Owner, None), "Order by" (Risk, Due, Owner) and "Show empty groups". The default is today's tree. That is 1 more control, and it replaces the sort-by-header rule of D59.
   - Severity: major. Verdict: CHANGE.

3. Line 16: the board is "4 lists of 2-line C7 rows under C9 headers".
   - Objection. Orbit's board is columns of cards that drag (`web-board.webp`, `components/TaskBoard.tsx` line 169). The spec carries the round 2 board over without a word about D75. Rule 13 is not 1 of the 2 exceptions that D75 allows.
   - Evidence. D75: "Orbit's pattern wins unless it breaks rule 10 (iPad) or rule 17 (contrast)."
   - Alternative. One column per status, each a list of cards in CircleAI's light look: title on 2 lines at most, then the feature name, then owner avatar and due date. A card drags between columns, and the status button stays on each card, so no action needs a drag on the iPad (rule 10, D58). "Group by" in "Display" can add 1 lane per feature. Rule 13 and D75 collide here, so the lead must say which wins.
   - Severity: major. Verdict: CHANGE.

4. Line 17: the timeline, beyond what D87 settled.
   - Objection. It still departs from Orbit in 4 ways: 2 zoom steps where Orbit has 3, no "Today" button, no row for items with no date, and no drag. D75 lists D34 as a ruling that Orbit overrules where they differ.
   - Evidence. `web-roadmap.webp`: left column with group headers "Backlog 0/8" and a thin summary bar, a diamond for a task with 1 date, "No dates (6)", "Week", "Month", "Quarter", "Today". Launch is 71 days away (`FACTS-D.md` line 155), so "Quarter" is the step that shows M3 to M5 on 1 screen.
   - Alternative. Orbit's layout with CircleAI's levels. The milestone header shows "14/22" and a summary bar to its due date. A feature is a sub-group row with its own summary bar and "4/6", and it opens to its tasks. A task is a diamond on its due date, because a CircleAI task has 1 date. Add "Quarter", "Today" and a closed row "No dates". A diamond drags to a new date and then asks "Why?" as the date field does. The date field stays the path with no drag.
   - Severity: major. Verdict: CHANGE.

5. Line 34: how the multi-select and drag of D80 look.
   - Objection. D80 says what, and the spec must say how. A box on every row that shows only on hover fails on the iPad (rule 10).
   - Evidence. Orbit: `pages/TasksPage.tsx` lines 344 and 345 ("rows can be selected in the list only (it has the bulk toolbar)"). `bulkUpdates.ts` has status, owner, due date and milestone updates. `components/TaskList.tsx` line 288 and `TaskRow.tsx` line 86 for drag.
   - Alternative. A task row drags onto a feature row. The row's More menu gets "Select", which shows a box on each task row and a bar with "Move to feature", "Set owner", "Set due date" and "Set status". Six tasks into a feature is then 9 clicks, against 18 today. Add `work-select-1024`.
   - Severity: major. Verdict: CHANGE.

6. Line 61: "A task under a feature has 24 px less for its name, and a sub-task 48 px less."
   - Objection. Orbit indents 16 px per level and draws a 1 px guide line per level, which shows where a long open feature ends. The spec uses 24 px and no guide, with no reason. The narrow name column pays for it: at 512 px a task under a feature has 256 px, and "Fix the timezone bug in slot picker" needs about 255 px before its AI badge and "2 of 3".
   - Evidence. `components/TreeGutter.tsx` lines 22 to 30. `TaskRow.tsx` line 116: "only the status + title area indents", which the spec already does.
   - Alternative. 16 px per level and Orbit's guide line in `--border`. At 512 px a task under a feature also drops the 32 px owner cell.
   - Severity: minor. Verdict: CHANGE.

7. Line 52: the keys.
   - Objection. D75 names "the keyboard" and the spec has arrow keys only. D50 bans single-letter keys in the Inbox, not in the work list.
   - Evidence. Study 04 line 41: `C`, `J`, `K`, `S`, `A`, `Shift+D`, `F`. `_cross-D.md` section 7 prints "4, or 1 with keys" for Orbit against 3 for CircleAI.
   - Alternative. On a marked row: `J` and `K` move, `S` opens the status menu, `A` the owner menu, `Shift+D` the date, `C` makes a new task in the marked feature. None of these is a tree grid key, so D86 holds. Each key also has a control on screen, so the iPad loses nothing (rule 10).
   - Severity: minor. Verdict: CHANGE.

8. Line 15: columns "Name", "Owner", "Due", "Progress".
   - Objection. None on what is left out. IDs, priority and labels break rule 8. Orbit puts the date before the avatar, and the spec puts the owner first without saying why.
   - Evidence. `web-list.webp`.
   - Alternative. State the reason: a wrong owner is the first complaint about AI tasks (research 03 section 3), so the owner sits beside the title.
   - Severity: minor. Verdict: KEEP, with the reason added.

## Other open points

10. Lines 69 and 71: "Orbit groups a flat list by status", "Its milestones are in project settings", and "neither rival has a level between milestone or sprint and task in its list".
    - Objection. All 3 claims are wrong in the code, so the first reason why CircleAI is better falls. The first critique said this from the ring alone, and the code says more.
    - Evidence. Orbit can group the list by milestone (`types.gen.ts` line 3385). The group header of a milestone carries a late mark (`components/TaskList.tsx` line 339, `MilestoneLate`. I did not read what it draws). The list nests sub-issues with a chevron and guide lines (`components/TreeGutter.tsx`, and `TaskRow.tsx` line 57: "Nested list only: indentation, guides and the chevron slot").
    - Alternative. Claim what is true: "Orbit nests sub-issues under a parent and can group by milestone. The parent is a task like any other. It has no doc of its own, no reason for being late, and its count is not kept out of the milestone total." That claim I accept.
    - Severity: major, because rule 21 asks for a true rival row. Verdict: CHANGE.

11. Line 79: "a sub-task is a sub-issue of that task or a checklist line in its text".
    - Objection. Still open after the rulings, and D87 now decides it. A sub-task with an owner must show in that person's "My tasks", and a checklist line has no owner.
    - Evidence. D87. Orbit stores a sub-issue as a task with `parent_task_id` (`apps/mobile/scripts/api-check-tasks.ts` lines 130 to 133), and its server counts every task per milestone (`apps/mobile/src/data/tasks.ts` line 302), so M3 would read 27 or more in Orbit's own surfaces.
    - Alternative. A sub-task is a sub-issue. List the Orbit surfaces that must leave features and sub-tasks out of totals.
    - Severity: major. Verdict: CHANGE.

12. Line 7, under D89: M4 and M5 are "closed under it with their own bars".
    - Objection. On the default board M4 is closed, so its 2 blocked tasks show only inside the chip "Blocked 3". D89 keeps a blocked task in a later milestone from making it "At risk", which I accept, but the fact should not vanish.
    - Evidence. `FACTS-D.md` lines 52, 53 and 66.
    - Alternative. A closed milestone header shows "2 blocked" in `--text-2` after "3 features, 2 tasks".
    - Severity: minor. Verdict: CHANGE.

13. Lines 15, 28, 46, 48, 49 and 63, under D92: the word for the level.
    - Objection. "New feature", "5 features, 3 tasks", "Feature suggested", "Add to feature", "No feature" and "Group tasks into features" are fixed words in the spec. `Work.md` never says they follow the project's word.
    - Alternative. One sentence in section 3: these 6 strings take the project's word in singular and plural. The "Workstream" board of D92 can be a Work board.
    - Severity: minor. Verdict: CHANGE.

14. Line 63, `work-empty`, and line 46: a project with no milestone.
    - Objection. "New feature" is the last row of an open milestone, so such a project has no place to add a feature, yet the empty state says "Add a task or a feature". No ruling covers it.
    - Evidence. `_cross-D.md` line 11 gives a feature a milestone. The board `Home-no-milestones-1440` exists.
    - Alternative. A feature may have no milestone and sits in a group "No milestone", as a task can. Draw `work-no-milestones`.
    - Severity: major. Verdict: CHANGE.

15. Lines 7, 15 and 26: 3 small points from the first critique that no ruling covers.
    - The "Due" cell of a feature shows a date nobody set. "Booking form and confirmation" reads "30 Nov", 3 days gone. Leave the cell empty in the list and show "Last task due" in the panel. Minor, CHANGE.
    - The sub-task count "2 of 3" is a button of about 40 px by 20 px, under 44 points (rule 10). Give it a 44 px hit area. Minor, CHANGE.
    - Line 7 says "12 rows, 13 with the 'New feature' row" and cites `FACTS-D.md` section 3, which has no such count. Line 7 shows 3 tasks under the features at risk, and line 24 shows 4, because "Slot picker" also holds Priya's task due 4 Dec. My count from `FACTS-D.md` lines 34 to 39 is 11 rows, 12 with "New feature" and 13 with the M3 header. Minor, CHANGE.

16. Line 7: "progress at 3 levels".
    - Objection. Rule 24 names 4 levels, and the project's "41 of 76" is not on the page. Only the chips "Open 35" and "Done 41" hint at it.
    - Alternative. Say in the spec that the chips are the project level, or add the count to the header.
    - Severity: minor. Verdict: KEEP, with the sentence added.

17. Line 30 against `_cross-D.md` section 3, point 6: "Panel and page show the same fields in the same order."
    - Objection. The feature panel has no "From meetings" and no activity, which `FeaturePage.md` has as sections 5 and 6. The 512 px template is `44px 1fr 32px 96px` here and `44px 1fr 32px 88px` on the feature page for the same rows.
    - Alternative. The panel adds 1 row, "From meetings 2", that opens the page at that section. Use 1 template in both specs.
    - Severity: minor. Verdict: CHANGE.

18. Section 11, under D77: project memory.
    - Objection. The backend list does not say that features, their state and their counts feed the project's memory.
    - Evidence. D77: "built from that project's notes, transcripts, tasks, features, docs and decisions".
    - Alternative. One line in section 11.
    - Severity: minor. Verdict: CHANGE.

## What the designer got right

- Features and stand-alone tasks in 1 list at 1 level, with shape and not colour as the difference. Orbit's nested list mixes parents and leaves the same way.
- Counts that mean 1 thing at every level, and a filter that does not change a feature's count (line 24).
- A feature at risk gives its reason in words beside the badge.
- The 44 px chevron cell and the stated widths for 4 layouts (D40).
- "New feature" as a row, which keeps 1 primary button.
- The rival row admits 4 ways the rivals are better.

## Not checked

- I did not run Orbit. Its "Display" popover, bulk toolbar and nested list are read from code and from study 04, not seen on screen.
- What `MilestoneLate` draws, and whether drag works by touch in iPad Safari.
- Linear's issue templates and the W3C tree grid page were not fetched in this pass.
- No Work board exists yet, so every size is the spec's own arithmetic.
