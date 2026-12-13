# Work views: list, board and timeline

Section E1, round 2, 2026-12-03, after critic E1. It applies rule 27 and ruling D75 to the 3 views of the page "Work". Rulings D80 to D145 are applied, above all D112 to D122 and D139. Parts are from `design/COMPONENTS.md`, `_cross-D.md` section 5 and `_cross-E1.md` section 3 (C50 to C55, D111). Facts are from `FACTS.md`, `FACTS-B.md`, `FACTS-D.md` and `FACTS-E1.md`. Roles follow `_cross-A.md` section 4. The answers to the critique are in `response/WorkViews.md` and `response/_cross-E1.md`.

Orbit was read in source at commit `484b74f` and in 5 images: `web-list.webp`, `web-board.webp`, `web-roadmap.webp`, `web-detail.webp` and `ipad-02-tasks.png`. Orbit did not run on this machine (`research/06-orbit-live.md`), so every Orbit behaviour below is from code. Source paths are relative to `research/clones/orbit/apps/web/src/`.

**Who owns what (D75, D100).** This spec owns the layout of the list, the board and the timeline: the toolbar, the view menu, "Filter", "Display", "Select", the keys, the drag, the board items and the timeline marks. `Work.md` owns the model: the levels, the counts, the states, the rows of the default list, the panel, and the states for no features and no milestone. `Create.md` owns the quick "New task" row.

## 0. Orbit, CircleAI and the reason for each difference

The table has 27 rows.

| Part | Orbit does | CircleAI does | Why any difference |
| --- | --- | --- | --- |
| Toolbar | 5 controls in 1 header row: project menu, search field, "Filter", "Display", "New task" (`web-list.webp`) | 5 controls in 1 row under the project links: the view menu, the layout switch, "Filter", "Display", "Select" (D117). "New task" stays in the header | Search is the command palette in the shell, so the field would be a second search (rule 8). "Select" takes its place, because Orbit's checkbox shows only on hover (rule 10) |
| Layout switch | Inside the Display popover, or `Mod+B` (`features/views/components/DisplayPopover.tsx`) | 3 joined buttons on the toolbar (C44), and `Mod+B` | 1 click in place of 2. The owner named the 3 views, so they are the page's main choice |
| Grouping | Status, Assignee, Priority, Project, Label, Milestone, Cycle, No grouping (`DisplayPopover.tsx:34`). The default is Status. Milestone is offered on a project's page (`:199`) | Milestone, Status, Owner, Feature, No grouping. The default is Milestone in the list and on the timeline, and Status on the board | Rule 24 asks for progress per milestone and feature first. It is Orbit's project list with 1 setting changed. CircleAI has no label or cycle field |
| Sub-grouping | A second level of groups, and swim lanes on the board | The same, with the same 5 choices | None |
| Sub-issues | "Nested", "Flat", "Hidden" (`viewState.ts:21`). The board and the timeline draw "Nested" as "Flat" (`DisplayPopover.tsx:250`) | "Features and tasks", "Tasks only", "Features only", in the project's word (D109). The list and the timeline nest. The board is flat | The same 3 modes with the words of D71. The nested timeline and the tree that hides level 3 and counts tasks only are fork work (D102, D122, section 11) |
| Ordering | Manual, Priority, Created, Updated, Title, Due date, Estimate, with a direction button. The timeline has no ordering | Needs action, Due date, Manual, Owner, Priority, Title, Updated, with the direction button. The timeline has no ordering | "Needs action" is the order of `FACTS-D.md` section 3: late and blocked work first. No estimate field exists |
| Completed tasks | All, Past week, Past month, None | The same 4 | None |
| Show empty groups | Switch | The same switch | None |
| Display properties | 13 toggle chips: ID, Status, Assignee, Priority, Project, Milestone, Cycle, Estimate, Due date, Labels, Created, Updated, Sub-issue progress (`viewState.ts:43`) | 7 chips: Owner, Due, Feature, Milestone, Sub-tasks, Source, Priority. "Priority" is off by default (D119) | Only fields that exist. "Source" shows the AI badge and is on by default (rule 5) |
| List row | At 1440: priority, ID, status, title, label chips, project, due date, avatar, which is 8 items in a 40 px row. Under 1100 px it hides labels, project, milestone and cycle (`TaskRow.tsx:151`, `:170`), so 6 at 1024. `ipad-02-tasks.png` shows 4 | A plain row has 4 items: status button, title, owner, due date. The fullest sample row, "Booking confirmation email", has 6: status, title, "AI", "Overdue 3 days", owner, due date. Rows are 40 px high at 1440 and 48 px at 1024 | Counted the same way, the rows are level at 1024 and CircleAI has 2 fewer at 1440 (D114). The height is rule 10: Orbit's row is 40 px on an iPad |
| Group header | Sticky. Chevron, icon, name, count, and a "+" that adds a task in the group (`TaskList.tsx:343`). Counts include nested rows (`TaskList.tsx:143`) | The same, with the progress bar and count of `Work.md`. The "+" is a 44 px button and is always visible. Counts are tasks only (D102) | Rule 24 for the bar. Rule 10 for the size |
| Row selection | A checkbox that shows on hover, `X`, `Shift+J`, `Mod+A`, and a floating bar with bulk actions (`TaskRow.tsx:105`, `TaskList.tsx:460`) | The same keys and the same bar. "Select" on the toolbar shows a 44 px checkbox in every row. There is no hover checkbox | A checkbox on hover cannot be reached on an iPad (rule 10) |
| Drag in the list | HTML drag (`TaskList.tsx:288`). A row moves to another group and changes that field. With manual order a line marks the slot. A drop on a row nests it | The same code, with a mouse. A drop on a feature row puts the task in that feature. A task cannot be dropped on a task | A sub-task is made in the task and not by a drop (D71). Nothing is built for touch (D118) |
| Board column | A filled tray: `rounded-md bg-muted/40`, 320 px wide, 38 px header with icon, name and count, "No tasks" when empty (`TaskBoard.tsx:51`, `:254`, `:499`) | The same tray on `--sunken` with `--r-control` corners (D115). Columns are `minmax(264px, 1fr)` | 4 columns then fill 1132 px with no sideways scroll. At 320 px Orbit shows 3.4 |
| Board item | A card with an edge (`rounded-md border bg-card`, `TaskBoard.tsx:160`). Line 1: status, ID, avatar, priority. Then the title. Then labels, project, due date (`web-board.webp`) | A card with a 1 px edge and no shadow (D95). Line 1: status button, badges, avatar. Line 2: the title. Line 3: the feature name, then the due date or "Overdue 3 days", then "2 of 3" | Orbit's order. No ID and no labels exist. The status is a 44 px button, so the status changes with no drag (D58) |
| Board drag | HTML drag (`TaskBoard.tsx:169`). A dashed box holds the slot (`TaskBoard.tsx:492`) | The same code and the same look, with a mouse (D118) | None. On touch the status button moves the item in 2 taps |
| Timeline zoom | "Week", "Month", "Quarter" at 44, 16 and 5 px per day, and `Ctrl` with the wheel (`timelineLib.ts:8`) | The same 3 steps, the same pixels and `Ctrl` with the wheel. The buttons are the only zoom on touch | D75 puts Orbit's 3 steps over the 2 of D34. At 5 px the whole 117-day project is 585 px wide. It fits the 852 px track at 1440 with the panel closed |
| Timeline rows | 32 px high, 280 px name column, group header with a summary bar over its rows and "11/11". Rows are flat (`TaskTimeline.tsx:29`, `web-roadmap.webp`) | 40 and 48 px rows. The name column is 280 px, 200 px or 160 px. The group bar spans its tasks, as Orbit's. The count reads "14 of 22". Rows nest: milestone, feature, task | Rule 10 for the height. Rule 15 for the words. Rule 24 for the nesting, which is fork work (D122) |
| Bars and diamonds | A bar for a task with a date range, a diamond for 1 date, "No dates (6)" as a folded row. The "Due date" picker takes a day or a range (`web-detail.webp`) | The same 3 forms and the same picker (D116) | None. No rule fills a start date |
| Timeline drag | Move a bar, pull an edge, or draw a range on an empty row, with a mouse. Days snap. `Esc` cancels. A touch pointer is ignored (`useTimelineDrag.ts:42`), so on touch the dates are edited in the task | The same 3 moves, with a mouse. On touch a tap on a bar opens the panel with the "Due" picker | None (D114). About 3 taps in both |
| Today | A 1 px line, a pill with the day number, a "Today" button, the key `T` | The same | None |
| Milestones on the timeline | Diamonds in a lane of the header (`TimelineHeader.tsx:9`). A project's timeline can have 1 section per milestone (`DisplayPopover.tsx:134`) | The same lane and the same sections. The section header carries the group bar and the count | None |
| Saved views | Filter, grouping and layout are saved by name. A view is personal or for the workspace (`ViewsPage.tsx:54`). Changes show "Reset", "Save as new view", "Update view" (`ViewChanges.tsx:56` to `:66`) | The same 3 buttons (D121). Views are in the view menu on the toolbar, with "Rename" and "Delete" | Orbit lists views in its sidebar and on a Views page. CircleAI's sidebar holds projects and pages (`Shell.md`) |
| Filter | A field menu with 17 fields (`viewState.ts:9`), a chip per condition with an operator, and groups joined by "and" or "or" | A field menu with 7 fields and a chip per condition, all joined by "and" | The 7 fields answer the 4 personas. Groups with "or" are left out (rule 8) |
| Keys | `J` `K` `O` `X` `F` `Shift+V` `Mod+S` `Mod+B` `T` `S` `A` `I` `Shift+D` `Shift+M` `C` `P` `?` and more (`shortcuts/commands.ts`). A settings page lists them (`ShortcutsPage.tsx`) | Those 17 keys, and `Shift+F` for "Change feature". 1 switch turns the single keys off (D120) | `L`, `Shift+C` and `Shift+E` have no field. A key that changes something opens its menu first, so `I` opens the owner menu with my name marked (D120) |
| Opening a task | A full page replaces the list | The side panel, with "Open full page" (D8, D72) | D75 keeps the panel |
| Empty | "No tasks found", "No tasks match the current filters. Try clearing a filter or create a new task." (`TaskList.tsx:240`) | "No work matches these filters." with the button "Clear filters" | A button costs 1 click. Orbit's line gives no control |

## 1 to 3. The page

1. **Who.** Maya opens the list on her laptop when the project home says "At risk", and the board on an iPad in the weekly sync. Priya opens the board to pick her next task. Hana opens the timeline to see if the launch date stands. The one decision is "which task needs action next, and who owns it".

2. **First screenful.** The list, grouped by milestone, with M3 open. It shows the 15 rows of `Work.md` section 2, so progress shows at 3 levels with no click (rule 24). At 1440 by 900 the page needs 736 px: 56 header, 48 toolbar, 32 column header and 15 rows of 40 px. At 1024 the rows are 48 px and the header and toolbar are 56 px each, so the 13 rows of M3 need 768 px. In a 768 px high window they fit with 0 px to spare. Safari's bars on an iPad were not measured, so a real iPad shows about 11 of the 13 rows. The board and the timeline are 1 click away and are remembered per person and project.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Header | Project links and the 1 primary button | C10a, C1 | "Home", "Work", "Notes", "Activity", "New task" |
| 2 | Toolbar, 1 row, 5 controls | Pick a view, a layout, a filter, the display, and select rows | C4 menu button, C44, 3 secondary C1 | "All work", then "List", "Board", "Timeline", then "Filter", "Display", "Select" |
| 2b | Filter line, only when a filter is on or the view was changed | Show and change each condition, and save | C51 | "Owner is Priya Nair", "Add filter", "Reset", "Save as new view", "Update view" |
| 3a | List | Read progress, change status, move work | C8, C9, C46, C7 with C43, C47 | See 3a |
| 3b | Board | Move work between states | C52 in tray columns under C9 headers | See 3b |
| 3c | Timeline | See dates against milestones | C9, C45, C53 | See 3c |
| 4 | Panel | Quick look and every field | C19 | As in `Work.md` section 3 |
| 5 | Selection bar, only with rows selected | Change several tasks | C54 | "3 selected", "Status", "Owner", "Due", "Feature", "Clear" |

**The view menu.** The first control is 1 menu button that names the view in use. Its menu lists the 4 preset views, "All work", "Mine 5", "Overdue 2" and "Blocked 3", then a line, then the saved views, "M3 by owner 8". They are Orbit's preset views (`viewState.ts:41`: mine, overdue, due soon) and its saved views in 1 menu, as Orbit's own project menu is. A saved view that the person may change has a 44 px "More" button with "Rename", "Delete" and "Show to everyone in this project" (D121). "Delete" shows the toast "View deleted." with "Undo" for 10 seconds.

A count in the menu is the number of task rows that the view shows (rule 18). "All work" has no count: it shows 35 open tasks and the 4 done in the past week, and "76" would not match those 39 rows. The Display option "Completed tasks" shows the rest. The project's "41 of 76 tasks done" stays on the project home.

**Which groups a filter opens (D87, D139).** With "All work" on, the current milestone is open and an open feature shows its open tasks. A view or a filter condition that narrows the list opens each milestone and each feature that holds a match and hides the features that hold none. So "Blocked 3" shows 3 task rows, 1 in M3 and 2 in M4. A feature's count still reads "4 of 6", because it is the feature's progress. The timeline keeps its tasks under a filter in the same way.

**The project's word (D92, D109, D139).** Every string with "feature" in these views takes the project's word, in singular and plural. In a "Workstream" project the strings read "Workstreams and tasks", "Workstreams only", "Workstream" in grouping, sub-grouping, filter, properties and the selection bar, "Change workstream" for `Shift+F`, "Workstreams nest only under milestones." and "This view filters on a workstream that no longer exists." This spec writes "feature" for all 3 words.

**Drafts and proposals.** A draft that waits for names and a proposed task are not tasks (D15, `Tasks.md` section 5). They are in no layout and in no count. They wait in the Inbox, and the sidebar shows "Inbox 3" beside every layout. A proposed milestone date is the 1 proposal that these views draw: the hollow diamond "Proposed 22 Dec" on the timeline. A proposed feature is the C16 row of `Work.md` above the list, for the lead.

**With the AI off (D76, D97, D113, D124).** All 3 layouts, the view menu, "Filter", "Display", "Select", the keys and the drag work the same. No row, item or bar has the "AI" badge, and no line says "turn the AI on". "Source" has 3 values: "From a meeting", "From a template" and "Typed". The "Source" property chip and filter field are drawn only when the project holds tasks from 2 or more sources. In the sample with the AI off from the start, every task is typed, so "Display" has 6 chips and "Filter" has 6 fields. In a project where the AI was switched off later, the old tasks keep their badge, their proof and "From a meeting" (D145). The suggestion "Set start to today" is a rule and shows with the AI off.

### 3a. List

The default is grouping "Milestone" with "Features and tasks". The rows, their words and their order are those of `Work.md` section 3. The list is a tree grid (D86). It adds 4 things.

1. Group headers stick to the top while their rows scroll, as in Orbit.
2. A milestone header and a feature row end with a 44 px "+" button. The "+" opens the quick "New task" row of `Create.md` as the last row of that group, with the title in focus (D99, D140). The row is not drawn until "+" or `C`, so the first screenful keeps its 15 rows. `Enter` makes the task and opens the next row. The row's "Done" button or `Esc` closes it (D132). The "New feature" row of `Work.md` stays.
3. A tap on the column header "Due" or "Owner" sets the ordering (D59). It is the same setting as "Ordering" in the popover, and the header shows an arrow.
4. A row can be dragged with a mouse.

With grouping "Status" the list is Orbit's list: "To do 23", "In progress 9", "Blocked 3", "Done 41" as headers, and tasks under them. The feature name is then a `--text-2` cell after the title, because a feature has no status and cannot sit in a status group (`_cross-D.md` section 1). "Features and tasks" is off for the groupings Status, Owner and Feature, and the popover says "Features nest only under milestones."

"Features only" shows 15 feature rows and 0 task rows. It is the progress report of the project in 1 screen. A feature or a task with no milestone sits in a last group, "No milestone", which shows only when it holds something (D108).

A task with sub-tasks shows "2 of 3" after its title. The count is a button with a 44 by 44 px target (D103). A sub-task is in no count, and a sub-task with another owner shows in that person's "My tasks" (D102, D142).

Drag rules, for a mouse. A row dragged to another group takes that group's value: a new milestone, status or owner. A drop on a feature row, or between its tasks, puts the task in that feature. With ordering "Manual" a 2 px `--accent` line marks the slot. With any other ordering the target group gets an `--accent` outline and the row lands in its sorted place, as Orbit does. A move that changes the milestone of a task in a feature shows the toast "Moved to M4 Records and messaging. It left Slot picker." with "Undo". A drop on "Blocked" asks for the reason in 1 line before it saves. Features drag between milestones in the same way and take their tasks along. Several marked rows drag as 1 (D80).

On touch no row drags (D118). "Select", then the rows, then "Feature", "Status", "Owner" or "Due" in the selection bar does every move. With ordering "Manual" the bar also has "Move up" and "Move down".

### 3b. Board

Columns are the 4 statuses: "To do 23", "In progress 9", "Blocked 3", "Done 41". A column is a tray on `--sunken` with `--r-control` corners, as Orbit's, so an empty column still shows where to drop (D115). Each header has the status icon, the name, the count and a "+" button. The default ordering is "Due date", so the late work is on top of each column. The "Done" column shows the 4 tasks done in the past week and the row "37 older", which sets "Completed tasks" to "All".

Decisions.

1. A feature is not an item on the board, because it has no status. Its name is on line 3 of each item. Sub-grouping "Feature" turns the features into swim lanes. A lane header is the C46 feature row with its count and bar, and it folds.
2. Sub-tasks are not items. An item shows "2 of 3".
3. An item is a card with a 1 px `--border` edge, `--r-control` corners, a `--surface` ground and no shadow at rest (D95). A lifted card has `--shadow-float`. The item opens the side panel and stays in view.
4. A drag works with a mouse, with Orbit's HTML drag (D118). The C43 status button on each item changes the status in 2 clicks or 2 taps with no drag (D58). No "Move to" button is added.

Item, in Orbit's order. Line 1: the C43 status button, then the badges "AI" and "New", then the priority chip when that property is on, and the avatar at the right end. Line 2: the title, on up to 2 lines. Line 3: the feature name in `--text-2`, cut with an ellipsis, then at the right the due date and "2 of 3". On an overdue item "Overdue 3 days" stands in place of the date, as the rows of `Work.md` do, so line 3 does not wrap at 271 px. An item is 96 px high with a 1-line title. The height and the widths are a plan, and no board was rendered.

### 3c. Timeline

Rows nest as the list does: a milestone header, then its features, then the tasks of each open feature, then stand-alone tasks, then "No dates (2)" as a folded row. Within a group the rows are in date order, by start and then by due date. The timeline has no "Ordering" setting, as in Orbit. The header strip has 3 lines: months, day numbers, and the lane with a diamond per milestone. The zoom buttons and "Today" sit in that strip over the name column, so the toolbar keeps 5 controls.

| What | Drawn as | Words |
| --- | --- | --- |
| Milestone header | A `--s-2` high bar over its tasks, from the first start to the milestone's date or the last due date, whichever is later. The milestone's date is the diamond in the header lane | "14 of 22" after the bar |
| Feature | A `--text-2` line from the first start to the last due date of its tasks. While a task is open and the last due date has passed, a `--danger-tint` stripe runs on to today | "3 of 4, dates from tasks" after the line (D116) |
| Task with a start and a due date | A bar with the status icon and the title inside | The title sits after the bar when the bar is narrower than the title |
| Task with a due date only | A diamond on that day, then the status icon and the title | |
| Overdue task | The bar or diamond with a `--danger` edge and icon, and a `--danger-tint` stripe from the due date to today | "Overdue 3 days" after the mark (rule 17) |
| Proposed date | A hollow diamond with a `--border-strong` edge | "Proposed 22 Dec" (item 7) |
| Today | A 1 px `--accent` line with a pill | "3", and the label "Today, 3 Dec" for a screen reader |

The name cell holds the status button and the title only. The avatar, the "AI" badge and "Overdue 3 days" stand after the mark in the track, where Orbit writes the title. So "Booking confirmation email" has 236 px for its title at 1440, 156 px at 1024 and 116 px beside the panel.

**Dates (D100, D116).** A task has 1 date field, "Due". Its picker takes 1 day or a range, as Orbit's does, and the first day of a range is the start. No rule fills a start. When a task goes to "In progress" and has no start, the panel shows a rule-based suggestion line under "Due": "This task is in progress and has no start date." with the button "Set start to today". The line is the suggestion line of `_cross-E2.md` (C56, D138). It shows only while the start is empty, and it is not offered when today is after the due date. A person's range is never changed by a rule. In the sample 13 tasks are bars: 6 in M3, and 7 in M4 that their owners planned or started (`FACTS-E1.md` section 4).

A drag on a bar moves both dates by whole days. A pull on an edge changes 1 date. A drag on an empty row draws a bar. All 3 need a mouse. After the drop a toast says "Due date moved to Thu 10 Dec." with "Undo" and "Add a reason". The reason field is the one of `Tasks.md` section 4. A milestone's date cannot be dragged, because a date change of a milestone is a proposal for the lead (D44) and the panel holds the reason. A feature's line cannot be dragged, because its dates are computed.

The timeline opens with today in the centre. "Month" is the default. At 1440 the track is 852 px, which is 53 days at "Month", 19 days at "Week" and the whole project at "Quarter". At 1024 the track is 516 px and "Quarter" shows 103 of the 117 days, so it opens at the project's start, Mon 19 Oct.

Left out of all 3 views: task IDs, labels, estimates, cycles, grouping by priority, filter groups with "or", dependency lines on the timeline, a calendar view, a table with free columns, more than 2 levels of grouping, a drag by touch and a pinch to zoom.

## 4. Controls

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| View menu | C4 menu button, 1 on | Filter, grouping, ordering and layout together | "All work" |
| "More" on a saved view | Icon button, 44 px, in the menu row | "Rename", "Delete", "Show to everyone in this project" | Only on a view the person may change |
| Layout | 3 joined buttons (C44) | List, board or timeline | List |
| Filter | Secondary button with a C4 menu | Adds a condition on Status, Owner, Due, Milestone, Feature, Source or Priority | None |
| Condition chip | C51: field, "is" or "is not", value, remove | That condition | |
| Display | Secondary button with the C50 popover | The 7 settings below | |
| Grouping | Menu | Milestone, Status, Owner, Feature, No grouping | Milestone (list and timeline), Status (board) |
| Sub-grouping | Menu | The same choices, without the one in use, and "None" | None |
| Ordering, direction | Menu and 1 icon button. Not on the timeline | Needs action, Due date, Manual, Owner, Priority, Title, Updated | Needs action (list), Due date (board) |
| Show | Menu | Features and tasks, Tasks only, Features only | Features and tasks. The board has "Tasks only" |
| Completed tasks | Menu | All, Past week, Past month, None | Past week |
| Show empty groups | Switch (C6) | Keeps headers with 0 rows, so a task can be dropped there | Off |
| Properties | 7 toggle chips | Owner, Due, Feature, Milestone, Sub-tasks, Source, Priority | All on but Milestone and Priority |
| Reset | Quiet button at the end of the filter line | Back to the saved state | Shown only after a change |
| Save as new view | Quiet button beside it | A dialog with 1 name field and "Show to everyone in this project" | Shown only after a change |
| Update view | Secondary button beside it, and `Mod+S` | Saves the change into the view in use | Only on a saved view the person may change |
| Select | Secondary button on the toolbar | Shows a 44 px checkbox cell in each row and the selection bar | Off |
| "+" on a header or feature | Icon button, 44 px | Opens the quick "New task" row in that group | |
| Zoom | 3 joined buttons in the timeline's header strip. 1 menu button at 1024 | Week, Month, Quarter | Month |
| Today | Quiet button in the same strip | Scrolls today to the centre | |
| Single-key shortcuts | Switch (C6) at the foot of the keys list | Turns the single keys of the 3 work views off or on for this person | On |
| Status button, New task, New feature, panel fields | As in `Work.md` section 4 | | |

The Display popover has 7 settings where Orbit has 8, and no setting is new.

Who may change a saved view. Its maker may update, rename and delete it. For a view shown to everyone, the project lead and an admin may too. Every other member sees "Reset" and "Save as new view" only, as Orbit's `canEdit` does.

**Priority (D119).** Priority is an optional field with Orbit's 5 values: "Urgent", "High", "Medium", "Low" and "No priority". It is a field in the task panel, a property chip that is off by default, an ordering, a filter field and the key `P`. Each value is an icon with its word, so colour is not the only signal (rule 17). It is not in quick create, and labels are left out of version 1.

## 5. Interactions

**Keys.** Single keys work only while the list, the board or the timeline has focus, and never in a text field, the panel or the doc editor (D86, D120). `Mod+S` and `Mod+B` follow the same rule, so they do not take the browser's "Save" or the editor's "Bold". A key that changes something opens its menu first, and `Enter` applies the marked entry. The Inbox has no single keys (D50).

| Key | Does |
| --- | --- |
| `J`, `K`, arrow down, arrow up | Move the marked row. On the board, arrow left and right change the column |
| Arrow right | On a closed row it opens the row. On an open row or a task row it moves into the row's cells: status button, title, owner, due date, "+" |
| Arrow left | In a cell it moves 1 cell back, and from the first cell to the row. On an open row it closes the row. On a closed row or a task row it moves to the parent row |
| `Enter` or `O`, `Shift+Enter` | Open the panel, open the full page. In a cell, `Enter` presses that cell's control |
| `X`, `Shift+J`, `Shift+K`, `Mod+A` | Select, extend, select all |
| `Esc` | Closes 1 thing per press, in this order: an open menu, a drag, the quick "New task" row, the selection, the panel |
| `S`, `A`, `I`, `Shift+D`, `Shift+M`, `Shift+F`, `P` | Open the menu for status, owner, owner with my name marked, due date, milestone, feature, priority. Each acts on the selection |
| `C` | Opens the quick "New task" row in the marked row's group (D140) |
| `F`, `Shift+V`, `Mod+B`, `Mod+S`, `T` | Filter, Display, next layout, update or save the view, today |
| `?` | The list of keys, with the switch "Single-key shortcuts" |

The arrow keys are the full pattern of the W3C tree grid (https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/), and no single key uses an arrow (D86, D139). The keys list also opens from the command palette, "Show keyboard shortcuts", so a person who turned the keys off can turn them on. The switch meets WCAG 2.1.4. Version 1 has no remapping.

A drag can always be done with no drag: status by C43, milestone and feature by the panel menus or `Shift+M` and `Shift+F`, dates by the "Due" picker, order by "Move up" and "Move down" (WCAG 2.5.7, D58). A change of display or filter saves itself for that person and project. "Save as new view" and "Update view" are only for a named view.

**Toolbar widths (D117).** The 5 controls are planned at 140, 240, 88, 100 and 88 px with 4 gaps of 8 px. That is 688 px, which fits the 716 px of 1024 on 1 row. Under 716 px "Filter", "Display" and "Select" keep their icons and their `aria-label` and lose their words, which gives 544 px for the 692 px beside the panel at 1440. Under 544 px the layout switch becomes 1 C4 menu button, which gives 384 px for 512 px. These widths are estimates and were not rendered.

The list uses the 4 templates of `Work.md` section 5.

| Usable width | Board | Timeline name column and track |
| --- | --- | --- |
| 1132 (1440, panel closed) | 4 columns of 271 px | 280 and 852 px |
| 716 (1024, panel closed) | 2 columns of 350 px, and the others scroll with snap | 200 and 516 px |
| 692 (1440, panel open) | 2 columns of 338 px | 200 and 492 px |
| 512 (1024, panel open) | 1 column of 264 px and 232 px of the next | 160 and 352 px |

## 6. State boards

List: `worklist-1440`, `worklist-1024`, `worklist-status-1440` (grouping "Status", Orbit's list), `worklist-features-only-1440`, `worklist-view-menu-1440` (the menu open: 4 presets, "M3 by owner 8" with its "More" menu), `worklist-display-open-1440` (C50), `worklist-display-workstream-1440` (Hiring: "Workstreams and tasks", grouping "Workstream"), `worklist-filter-1440` ("Owner is Priya Nair", 7 task rows, "Reset", "Save as new view"), `worklist-select-1024` (checkbox cells, 3 selected, C54), `worklist-drag-1440` (item 2 over "Booking form and confirmation", outline on the feature), `worklist-cell-focus-1440` (focus on the owner cell of a task row), `worklist-panel-1440`, `worklist-panel-1024`, `worklist-display-ai-off-1440` (no badge, 6 property chips in the open popover). `Work.md` section 6 keeps `work-blocked-1440`, `work-new-task-row-1024` and `work-ai-off-1440`, which now show the view "Blocked 3", the quick row after "+" with "Done", and the list with no badge.

Board: `workboard-1440`, `workboard-1024`, `workboard-lanes-1440` (sub-grouping "Feature", filter "Milestone is M3"), `workboard-drag-1440` (dashed slot in "Done"), `workboard-blocked-reason-1440` (drop on "Blocked", 1 field "What is it waiting for?"), `workboard-status-menu-1024` (C43 open on an item, the path by touch), `workboard-panel-1024`, `workboard-owner-1440` (the saved view "M3 by owner": Daniel 2, Maya 1, Priya 2, Tomás 3, with "Reset", "Save as new view", "Update view"), `workboard-empty-column` (the tray of "Blocked" with "No tasks" and "Show empty groups" on), `workboard-private-1on1` (Tomás sees "From a private 1:1" on an item), `workboard-ai-off-1440`.

Timeline: `worktimeline-month-1440`, `worktimeline-quarter-1440`, `worktimeline-quarter-1024` (opens at Mon 19 Oct, 103 days), `worktimeline-week-1024`, `worktimeline-drag-1440` (bar of "Set up staging data" moved, toast with "Undo" and "Add a reason"), `worktimeline-panel-1024` (touch: the "Due" picker with a range in the panel), `worktimeline-set-start-1440` (what-if: "Write SMS reminder copy" in progress, "Set start to today"), `worktimeline-ai-off-1440`.

All 3: `workviews-save-dialog-1440`, `workviews-view-deleted-1440` (toast "View deleted." with "Undo"), `workviews-empty-filter` ("No work matches these filters.", "Clear filters"), `workviews-empty` (C24 of `Work.md`), `workviews-loading` (C22 in the form of the chosen layout), `workviews-error`, `workviews-keys-1440` (the `?` list with the switch), `workviews-no-access` (Tomás opens a link to a view that is private to Maya: "This view is private.", "Open All work"), `worklist-guest-1024` (Lukas: the link reads "Tasks", the list only, no toolbar), `worklist-guest-view-link-1024` (Lukas opens a link to the timeline: his list, with the line "This view is for project members. These are your tasks.").

Rival row for each: `web-list.webp` and `ipad-02-tasks.png` for the list boards, `web-board.webp` for the board boards, `web-roadmap.webp` for the timeline boards. Paca: `paca-live/task-table-1440.png`, `paca-live/sprint-board-1440.png`, `paca-live/timeline-1440.png`, and the 1024 files of the same names. Orbit has no "AI off" state and no guest list to show, and those rows say so.

## 7. Edge cases

One task shows 1 group with 1 row, 1 board item and 1 diamond. With 500 tasks all 3 views are virtual lists, as in Orbit (`TaskList.tsx:95`). A title of 500 letters is cut on 1 line in the list and on 2 lines on the board. With text 40 percent longer, a board item cuts the feature name first and keeps the date. A task with no due date is in "No dates" on the timeline and last in its group in the list. A brand-new feature with no task reads "No tasks yet" in the list and draws no line on the timeline (D108).

A start can never be after its due date, because the picker takes a range. A task with a due date in the past and no start stays a diamond with its late stripe, and "Set start to today" is not offered. A bar is never shorter than 1 day. A feature whose tasks have no start draws its line from the first due date.

A view saved by Maya with "Owner is Priya Nair" shows Tomás only the tasks he may see, and a task from a private 1:1 keeps its line "From a private 1:1" with no title and no quote (rule 19, D81). A saved view whose feature was deleted shows "This view filters on a feature that no longer exists." and "Reset". A view that was deleted while a person has it open stays on screen as unsaved changes of "All work". Two people who drag the same item see the last drop, and the first person gets the toast "Priya Nair moved this to Done."

## 8. Data

Menu counts, the board columns, the 13 date ranges and the track sizes are in `FACTS-E1.md`. List rows are in `FACTS-D.md` sections 3 and 4. Status counts are in `FACTS.md` and `FACTS-B.md` section 2. The "AI off" sample is `FACTS-D.md` section 11.

## 9. Rival row

Orbit: the 5 files named at the top. It has all 3 layouts on 1 task set, with the Display popover, saved views and single keys that this spec copies. Paca: `paca-live/task-table-1440.png`, `sprint-board-1440.png`, `timeline-1440.png`. Its table groups by sprint, its board showed 2 full columns at 1440, and its timeline said "No tasks to display" with 13 dated tasks (study 07).

Orbit has milestones and nested sub-issues. Its list draws a tree gutter and the sub-issue progress of a parent (`TaskRow.tsx:117`, `:165`), and on a project's page it groups by milestone (D106). CircleAI is better in 4 ways.

1. The level under a milestone has its own doc and a progress roll-up that counts tasks only. Orbit has no level with its own doc and a roll-up (D106), and its header counts include nested rows.
2. Every target is 44 px at 1024, and selection needs no hover. Orbit's rows are 40 px and its checkbox shows on hover (`TaskRow.tsx:105`). Neither product drags by touch.
3. The popover has 7 settings with 7 property chips, against 8 settings and 13 chips. The rows are level: 6 items against 6 at 1024.
4. A task that came from a meeting shows it in all 3 views, and "Source is From a meeting" filters on it. Orbit has 1 link field.

Orbit is better in 5 ways. It has labels, estimates and cycles, and priority on every row. Its filters take groups with "or" and 17 fields. Its sub-issues nest to any depth. Its views are on a page of their own, with a list for the whole workspace. It exists and is tested, and this is a plan.

Linear's display options are the model for Orbit's and so for these: Layout, Grouping, Sub-grouping, Ordering, Sub-issues, Show empty groups and Display properties are all on its help page (https://linear.app/docs/display-options). Notion's timeline has a table at its left and edges that drag (https://www.notion.com/help/timelines). Both were fetched on 2026-12-03 by the first designer and not again in this round.

## 10. Rejected

1. Orbit's default, a flat list grouped by status, as the first screen. It is 3 clicks away, and the first screenful must answer "where are we" per milestone and feature (rules 12 and 24).
2. A second drag engine on pointer events with a 300 ms press for touch. The status button and the selection bar already do every move by touch (D58, D118).
3. Orbit's 32 px timeline rows and hover checkbox. Both break rule 10.
4. A start date that a rule fills on the first "In progress". 1 field would then hold the planned start and the real start, and all 23 "To do" tasks would be diamonds (D116).
5. A read-only board or timeline for a guest. A board shows feature names and a timeline shows the team's start days (D112).

## 11. Backend

From the base app: the view state (`filter` and `display` with layout, group, sub-group, order, sub-issue mode, completed tasks, empty groups, properties), saved views with autosave and the 2 visibility values "personal" and "workspace", the preset views, collapsed groups per person, manual order, the "Due date" field with 1 day or a range, priority, the virtual lists, the HTML drag of the list and board, the mouse drag of the timeline with its zoom, a timeline with 1 section per milestone, and the key bindings.

What the CircleAI client must change in Orbit (fork work, D122):

- The list tree. Orbit draws 3 levels and counts nested rows in its headers. CircleAI draws level 3 as the "2 of 3" count, and every header counts tasks only (D102).
- The nested timeline. Orbit's timeline is flat. CircleAI nests features and tasks under each milestone section, with the feature line.
- Grouping and sub-grouping by feature, the "Needs action" order, and the "Source" filter field and property.
- The view menu on the toolbar in place of Orbit's sidebar list, and "Select" mode with its checkbox cells.
- The switch "Single-key shortcuts", the menu-first rule for `I`, and the keys `Shift+F`.
- The project's word in every string of "Display" and "Filter".
- 48 px rows and 44 px targets at 1024.

From the CircleAI service: the reason of a date change, counts that leave features and sub-tasks out, the suggestion "Set start to today", the reader filter on every view for guests and 1:1 items, and the rule that hides a shared view from a person who is not in its project. Whether Orbit's server already limits a "workspace" view to the members of the view's project was not read.

What this replaces: `Tasks.md` sections 3b, 3c and the board and timeline lines of section 5. `Work.md` follows this spec on layout (D100). `_cross-E1.md` section 4 lists the lines of `Work.md` that this round changes again.

**Guest (D11, D45, D88, D91, D112).** Lukas's link reads "Tasks". He gets the list only: no board, no timeline, no toolbar, no saved views and no keys. His rows are the guest list of `Tasks.md`: the C16 row "Confirm the list of clinic test users" with "Accept task", the 4 open tasks from meetings he spoke in, and items 5 and 7 with the "Proposed" badge. No row has a feature cell or a feature name, unless a member shared that feature with him. He can change the status of a task he owns and nothing else.
