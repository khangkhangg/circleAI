# Work

Section D, round 3, 2026-12-03. This replaces the flat task table of `Tasks.md` for members (rules 22 and 24, D71). Parts are from `design/COMPONENTS.md`, `_cross-D.md` section 5 and `_cross-E1.md` section 3. Facts are from `FACTS.md`, `FACTS-B.md`, `FACTS-D.md` and `FACTS-E1.md`. Roles follow `_cross-A.md` section 4. Rulings D80 to D110 are applied.

**Who owns what (D75, D100).** `WorkViews.md` (area E1) owns the layout of the list, the board and the timeline: the toolbar, the view chips, "Filter", "Display", "Select", the keys, the drag, the board items and the timeline bars. This spec follows it on all of those and does not repeat them. `Create.md` and `Templates.md` (area E2) own quick create, the fill rules and the template list. This spec owns what the views show of the model: the levels, the counts, the states, the rows of the default list, the rule for a filter, the panel, and the states for no features, no milestone and the AI off. Section 5 names the 5 places where `WorkViews.md` and this spec still differ.

1. **Who.** Maya opens it on her laptop when the project home says work is slipping, and on an iPad in the weekly sync. Priya opens it to see the feature around her task. The one decision is "which feature is behind, and which task in it needs action next".

2. **First screenful.** The list is grouped by milestone, and M3 Booking flow is open with its 5 features, each with a count and a bar. The 3 features at risk are open and show their late or blocked task. With the "New feature" row and the closed M4 and M5 headers that is 15 rows (`FACTS-D.md` section 3). At 1440 they end at 736 px: 56 header, 48 toolbar, 32 column header and 15 rows of 40 px, as `WorkViews.md` section 2 sums it. At 1024 the 13 rows of M3 fit 768 px and the 2 closed headers are a short scroll away.

The page shows all 4 levels of rule 24. The chip "All work 76" and the closed "Done" rows carry the project level, and the milestone, feature and task rows carry the other 3. The project's "41 of 76 tasks done" stands on the project home, 1 click away.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Header | Project links and the 1 primary button | C10a, C1 | "Home", "Work", "Notes", "Activity", "New task" |
| 2 | Toolbar, 1 row | View, layout, filter, display | As `WorkViews.md` section 3 | "All work 76", "Mine 5", "Overdue 2", "Blocked 3", then "List", "Board", "Timeline", then "Filter", "Display" |
| 3a | List | Read progress, open the breakdown, change status | A tree grid of C9, C46, C7 with C43, C47 | Columns "Name", "Owner", "Due", "Progress". Group "M3 Booking flow", "5 features, 3 tasks", "18 Dec", "14 of 22" |
| 3b | Board | Move tasks between states | `WorkViews.md` section 3b (D95) | A feature is not an item. Its name is line 2 of each item |
| 3c | Timeline | Dates against milestones | `WorkViews.md` section 3c (D100) | Milestone, then its features, then their tasks, then stand-alone tasks |
| 4 | Panel | Quick look at a feature or a task | C19 | See below |

The M3 rows read, in order: "Booking form and confirmation", "At risk", "1 task overdue", "Daniel Reyes", "3 of 4". Then "Slot picker", "At risk", "1 task overdue", "Priya Nair", "4 of 6". Then "Clinic calendar sync", "At risk", "1 task blocked", "Tomás Silva", "2 of 3". Then "SMS reminders", "1 of 2", and "Reschedule and cancel", "3 of 4". Then the 2 open stand-alone tasks, then "New feature". This is the ordering "Needs action" of `WorkViews.md`: at risk first with the longest overdue on top, then by the last open task's due date, so "SMS reminders" (8 Dec) stands before "Reschedule and cancel" (11 Dec).

The owner stands before the date, where Orbit puts the date first. A wrong owner is the first complaint about tasks from meetings (research 03, section 3), so the owner sits beside the title.

The "Due" cell of a feature is empty. A feature has no date of its own, and a computed date under "Due" reads as a deadline: "Booking form and confirmation" would show "30 Nov", 3 days gone. Linear's projects carry dates that a person sets (https://linear.app/docs/projects). "Last open task due" stands in the panel and on the feature page with its label.

A closed milestone header says what a reader would else miss. M4 reads "3 features, 2 tasks", then "2 blocked" in `--text-2`, so the fact shows without the chip "Blocked 3" (D89 keeps M4 at "Started").

A feature and a stand-alone task sit at the same level, and they differ by shape: a feature has a chevron and the feature icon, and a task has the status circle (rule 17). There is no heading for stand-alone tasks, because it is 1 more block (rule 8). A nested row is indented 16 px per level with a 1 px guide line in `--border`, as Orbit's `TreeGutter` draws it, so the end of a long open feature shows.

**The project's word (D92, D109).** Every string with "feature" on this page takes the project's word in singular and plural: "New feature", "5 features, 3 tasks", "Feature suggested", "Add to feature", "No feature", "Move to feature", "Group tasks into features" and the "Feature" entries of "Display" and "Filter". The 9 base strings are in `FACTS-D.md` section 10.

**The rule for a filter (D87).** With "All work" on, the current milestone is open, and an open feature shows its open tasks. A view chip or a filter condition that narrows the list opens each milestone and each feature that holds a match and hides the features that hold none. So "Blocked 3" shows 3 task rows, 1 in M3 and 2 in M4, and the chip count equals the rows on screen (rule 18). A feature's count still reads "4 of 6", because it is the feature's progress and not the filter's result.

A task with sub-tasks shows "2 of 3" after its title. The count is a button with a 44 by 44 px target, and it shows the sub-tasks as C47 rows.

**The panel.** The feature panel shows, from the top: the name, "At risk" with its reason, the bar and "4 of 6 tasks done", then "Owner", "Milestone" and "Last open task due Fri 4 Dec", then the open tasks as rows with status buttons, then "4 done" as 1 folded row, then the first 3 lines of the doc with a link that reads "Read the" and the doc's name, then the row "From meetings 2", which opens the feature page at that section, then the comment box. The task panel is the panel of `Tasks.md` with 4 changes: "Feature" in place of "Milestone", "Start" under "Due" (D100), a "Sub-tasks" list under the proof, and "Open full page". The proof names its speaker for each reader (D101, `TaskPage.md`).

**Making work fast (rules 28 and 29, D99).** All 3 ways work with the AI off.

- "New feature" is the last row of each open milestone. After the name, `Tab` reaches a "Template" menu on the same row: the project's feature templates, then "Blank". A template gives the doc outline and the starter tasks, with the feature's owner and no date (`Templates.md` section 3). So "Staff admin" with 3 tasks is 3 taps and a name.
- A feature has a quick "New task" row. The "+" on the feature row, or `C`, opens it as the last row of the feature. `Enter` makes the task with me as owner and opens the next row, and `Esc` closes an empty one, as `Create.md` section 5 says. On the feature page the row always shows.
- "New task" in the header opens the same row, in the marked feature or at the top of the current milestone, and `Tab` goes to owner, due date and "Template". A task for another person is still 3 clicks.

**Grouping tasks into features (D80).** A team with tasks and no features has 2 ways.

- By hand: "Select" on the toolbar, mark the rows, then "Feature" in the selection bar, then pick a feature or type a new name. With a mouse or a long press, a drag of the marked rows onto a feature row does the same (`WorkViews.md` section 3a).
- With the AI on: the lead sees 1 C16 row per proposed feature above the list, "Group 6 tasks as Slot picker", with the 6 titles under it, the reason "All 6 titles name the slot picker", and "Accept", "Edit" and "Decline". "Undo" removes the feature and frees its tasks. The proposal is also 1 row in the lead's Inbox. The AI never makes a feature alone.

**Suggestions on a stand-alone task (D76).** Rules come first: when a task's title holds a feature's name, the "Feature" field shows "Suggested because the title names this feature." and "Add to feature", with the AI on or off. With the AI on, a suggestion by meaning is added: "Send revised booking screens to Lukas" carries "Feature suggested" after its badge. `Create.md` section 4 owns both lines.

What stands from `Tasks.md`: the status button (D32), the "New" mark (D60), the proof in the panel (D70), the undo rules, drafts that are not tasks (D15), and the guest table. What `WorkViews.md` replaced: the 4 filter chips, the "Mine" switch, the board, the timeline, sorting and zoom. What this spec replaced: section 3a, the sub-task line in "Left out", and the first rejected alternative.

Left out: a feature date, a feature status field, features inside features, task IDs, priority, labels, story points, and a heading for stand-alone tasks.

4. **Controls.** The toolbar, "Display", "Filter", "Select", the selection bar, the keys and the drag are in `WorkViews.md` sections 4 and 5.

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Milestone header | Toggle, C9, with the "+" of `WorkViews.md` | Shows its features and stand-alone tasks | The current milestone is open |
| Feature chevron | Button, 44 px, in C46 | Shows the feature's tasks in place | Open for a feature at risk |
| Feature row, task row | Row | Opens the panel | Closed |
| Sub-task count | Button after the title, 44 by 44 px target | Shows the sub-task rows | Closed |
| Sub-task box | Checkbox, 44 px target | Done or not done | |
| New task | Primary button | Opens the quick "New task" row | Owner is me. The feature is the marked row's feature, or none |
| New feature | Last row of each open milestone, and of "No milestone" | Adds a feature there, with the name in focus and the "Template" menu after it | Members only |
| Template | C4 menu on the new row | Fills the doc outline and starter tasks, or the headings and starter sub-tasks | "Blank" |
| Open full page | Quiet button in the panel header | Opens `FeaturePage.md` or `TaskPage.md` | |
| Feature | Menu in the task panel, and `Shift+F` | Moves the task. "No feature" is the first entry | |
| Add to feature | Secondary button under the "Feature" field | Takes the suggestion | Only on a task with a suggestion |

5. **Interactions.** The list is a tree grid (D86, `_cross-D.md` section 5). Each person's open and closed rows on this page are remembered per project, apart from the open rows of the project home.

A feature may have no milestone, as a task may. Such features and tasks sit in a last group, "No milestone", which shows only when it holds something. A project with no milestone at all, such as Hiring, has this 1 group, and "New feature" works there (D108).

Where `WorkViews.md` and this spec differ. `WorkViews.md` wins on layout (D100), and the lead should confirm the 5 points.

| # | `WorkViews.md` | This spec | Which should stand |
| --- | --- | --- | --- |
| 1 | Arrow right and left open and close a row | The full tree grid of D86: Right on an open row moves into its cells, Left returns to the row | D86. The 16 single keys of `WorkViews.md` do not touch the arrows, so both hold |
| 2 | A view chip filters. It does not say which groups open | D87: a filter opens every milestone and feature with a match | D87. `WorkViews.md` needs 1 sentence |
| 3 | Section 9, claim 1: "Orbit's list has no level between a group and a task, and its milestones are in project settings" | D106: Orbit nests sub-issues and can group by milestone | D106. The claim in section 9 below is the corrected one |
| 4 | "Features and tasks", "Feature" in grouping, filter and properties are fixed words | D109: they follow the project's word | D109 |
| 5 | The "+" on a feature row adds a task | D99 asks for a quick "New task" row per feature | Both: the "+" opens that row. The row is always drawn on the feature page and opens on "+" or `C` in the list, so the first screenful keeps its 15 rows |

Widths of the default list. `WorkViews.md` uses these 4 templates.

| Usable width | Template | Name column | What hides |
| --- | --- | --- | --- |
| 1132 (1440, panel closed) | `44px 1fr 160px 120px 176px` | 560 px | Nothing |
| 716 (1024, panel closed) | `44px 1fr 32px 120px 96px` | 352 px | Owner name, then the bar. The count stays |
| 692 (1440, panel open) | `44px 1fr 32px 120px 96px` | 328 px | The same |
| 512 (1024, panel open) | `44px 1fr 32px 96px` | 280 px for a feature | A feature's and a milestone's last cell is the count. A task's last cell is its date. A task under a feature drops the owner cell, so its name has 308 px |

The breakdown on the feature page uses the same 4 templates. At 512 px the owner of a task shows in the panel and in the row's label. "Fix the timezone bug in slot picker" is about 255 px, so it fits 308 px with the AI badge and "2 of 3" on a second line. With text 40 percent longer the title wraps to 2 lines (C7 rule 5).

6. **State boards.** The boards of the 3 layouts, the toolbar, the display popover, selection, drag and saved views are listed in `WorkViews.md` section 6 and are not repeated. These are the boards of the model.

`work-feature-panel-1440` (Slot picker), `work-task-panel-1440` (item 1 with "Sub-tasks 2 of 3", "Start" and "Open full page"), `work-task-panel-1024`, `work-all-closed-1440` (5 feature rows, no tasks), `work-subtasks-open-1440`, `work-feature-suggested-1440` (item 2's panel: "AI suggests Booking form and confirmation. It also fits Slot picker.", "Add to feature"), `work-new-feature-template-1440` (the "New feature" row under M4 with the "Template" menu open), `work-new-task-row-1024` (the quick row at the end of "Slot picker"), `work-blocked-1440` (chip "Blocked 3", M3 and M4 open, 3 task rows), `work-m4-closed-1440` (header "3 features, 2 tasks", "2 blocked"), `work-no-features-1440` (what-if: 22 flat tasks in M3 and 5 proposed features as C16 rows), `work-feature-proposed-1440` (1 proposed feature open, with its 6 titles and "Accept"), `work-no-features-ai-off-1440` (no proposal: the line "Group tasks into features to see progress per feature.", "Select" and the "New feature" row), `work-ai-off-1440` (the default list with no AI badge and no "Feature suggested"), `work-ai-off-suggested-1440` ("Test the slot picker on a small phone": "Suggested because the title names this feature.", "Add to feature"), `work-no-milestones-1440` (the group "No milestone" with the "New feature" row), `work-table-workstream-1024` (Hiring: "No milestone", 2 workstreams, "New workstream"), `work-empty` (C24: "No work yet", "Add a task or a feature, or record a meeting and CircleAI adds the tasks people take on.", "New task"), `work-empty-ai-off` ("No work yet", "Add a task or a feature, or start from a template.", "New task"), `work-loading`, `work-error`, `work-guest-1024` (Lukas: the link reads "Tasks", no features, his rows as in `Tasks.md`), `work-private-1on1` (Tomás, "From a private 1:1").

7. **Edge cases.** A milestone with 1 stand-alone task and no feature shows 1 row. With 500 tasks the list is virtual, and only the current milestone and its features at risk are open. A filter that matches in 9 milestones opens all 9. A feature with 60 tasks shows its open ones, and the page shows all. A feature name of 60 letters is cut on 1 line and its badge stays. With text 40 percent longer, the reason "1 task overdue" hides at 716 and the badge stays. A feature with no task reads "No tasks yet". A task moved to another milestone leaves its feature, and the toast of `WorkViews.md` says so with "Undo". A template with 12 starter tasks adds 12 rows and 1 toast, "12 tasks added from the template.", with "Undo".

8. **Data.** Chip counts and start dates are in `FACTS-E1.md`. Milestone counts are in `FACTS.md`. Feature names, owners, counts, states, order and the row sum are in `FACTS-D.md` sections 2 to 4. The sub-tasks are in section 6, the suggestion and the what-if proposals in section 7, the Hiring sample in section 10, and the "AI off" and template samples in sections 11 and 12.

9. **Rival row.** Orbit: `web-list.webp`, `web-detail.webp`. Paca: `paca-live/backlog-1440.png`, `paca-live/task-table-1440.png`. Orbit nests sub-issues under a parent task with a chevron and guide lines, shows a ring with closed over total on the parent (study 04 line 179), and can group its list by milestone, whose header carries a late mark (D106). Paca groups tasks by sprint, and its level above a task is the epic, which lives on a timeline that showed "No tasks to display" in the live run (study 07).

CircleAI is better in 3 ways. In Orbit the parent is a task like any other: it has no doc of its own, no reason for being late, and its count is not kept out of the milestone total. Here a feature has its doc, says why it is at risk in words, and every level counts tasks only. A feature and its tasks start from a template in 3 taps with the AI off, and I found no task template in Orbit's new-task dialog (critic, `NewTaskDialog.tsx`). The word for the level is the team's own, 1 of 3 per project, where Paca says epic, story point and sprint (study 05 section 7).

The rivals are better in 4 ways. Orbit's sub-issues can have their own status and date and nest deeper, and a CircleAI sub-task is a tick. Orbit has priority, labels and filters with "or". Paca's views save their own filters per sprint. Notion nests sub-items to any depth and rolls up any property.

10. **Rejected.** A separate "Features" page beside "Tasks", because the owner asked for features and tasks under a milestone in 1 list, and 2 pages show the same 76 tasks twice. Tasks first with the feature as a column, as Notion draws a relation, because the feature's progress would then need a second view. `WorkViews.md` keeps that form as the grouping "Status", 2 clicks away.

11. **Backend.**

From the base app: tasks with status, owner, start and due date and milestone, and Orbit's `parent_task_id`. A feature is a parent task with a type mark, a task is its sub-issue, and a sub-task is a sub-issue of that task (D102). That is 1 storage form, so a sub-task can have an owner and can become a task with its history.

From the CircleAI service: which parent is a feature, the computed state, counts that leave features and sub-tasks out of every total, the feature choice, suggestion or proposal with its reason, each person's open and closed rows per page, the project's word, the templates with their starter tasks, and the reader filter for guests and 1:1 items.

Orbit counts every task with a parent as a task, so M3 would read 27 or more. These Orbit surfaces must show the service's counts or be hidden: milestone counts, the "My tasks" lists, search, the palette, the phone app's project settings and the MCP tools (`_cross-D.md` section 9).

Features, their state, their counts and their docs feed the project's memory (D77). The memory answers through the same reader filter, so a guest's answer leaves out every feature that is not shared with him.

**Guest (D88, D91).** Lukas's link reads "Tasks" and his page is the guest list of `Tasks.md` and `WorkViews.md`. He sees no feature row and no feature name on a task, unless a member shared that feature or its milestone with him.
