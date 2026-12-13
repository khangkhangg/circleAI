# Cross-screen patterns for section E1

Round 2, 2026-12-03, after critic E1. Section E1 covers `WorkViews.md`: the list, board and timeline of the page "Work". New facts are in `FACTS-E1.md`. It applies rule 27 and rulings D75, D80 to D122 and D139. Parts C50 to C55 belong to this section (D111). Section 4 lists every earlier line that changes.

## 1. One view state for 3 layouts

A view is 1 record with 2 parts, as in Orbit (`features/views/viewState.ts:37`).

| Part | Holds |
| --- | --- |
| Filter | Conditions on Status, Owner, Due, Milestone, Feature, Source and Priority, joined by "and" |
| Display | Layout, grouping, sub-grouping, ordering and direction, show, completed tasks, show empty groups, properties |

Rules.

1. A switch of layout keeps the filter. Grouping and ordering are kept per layout, so the board can group by status while the list groups by milestone. The timeline has no ordering.
2. Each person's last state is saved per project with no button. A named view is saved only by "Save as new view" or "Update view".
3. A view never widens what a reader may see. The reader filter of `_cross-A.md` section 4 runs after the view's filter (rule 19).
4. A named view is private until its maker ticks "Show to everyone in this project". Orbit's client has the 2 values "personal" and "workspace" (`features/views/ViewsPage.tsx:54`), so the private state is in the base app. Guests get no named views.
5. Its maker may update, rename and delete a view. The project lead and an admin may do so for a view shown to everyone (D121).
6. A count counts tasks. Features and sub-tasks are in no count (`FACTS-D.md` section 1, D102). A count on a view is the number of task rows that the view shows, so "All work" has none.
7. A draft and a proposed task are in no view and no count (D15). They wait in the Inbox.
8. A narrowed view opens every milestone and feature that holds a match (D87).
9. Every string with "feature" follows the project's word (D109).

## 2. Drag, and the path with no drag

A drag needs a mouse in version 1 (D118). It is Orbit's HTML drag in the list and on the board, and Orbit's mouse drag on the timeline. Nothing is built or promised for touch.

| Drag, with a mouse | Changes | Path with no drag, also by touch | Who may |
| --- | --- | --- | --- |
| List row to another group | The group's field: milestone, status, owner or feature | The panel field, the selection bar, or `Shift+M`, `S`, `A`, `Shift+F` | Members |
| List row, or several marked rows, onto a feature | The task's feature | "Feature" in the panel or in the selection bar | Members |
| List row within a group, ordering "Manual" | The order | "Move up" and "Move down" in the selection bar | Members |
| Board item to another column | Status | C43 on the item (D58) | Members |
| Board item to another lane | The lane's field | The panel field | Members |
| Timeline bar or edge | The date range | The "Due" picker in the panel | Members |
| Milestone date, feature line | Not possible | The lead changes a milestone date in its panel (D44) | |

A guest has the list only and drags nothing (D112). A guest changes the status of a task the guest owns with C43.

Every drag shows a toast with "Undo" for 10 seconds, as `Tasks.md` section 5 does for a removed task. The toast is the same with the AI off (D97). A drag by a person on a task the AI applied is an edit by a person, so the AI's "Undo" ends (D18). The AI never drags, reorders or regroups.

## 3. Parts to add to `COMPONENTS.md`

New icons for section 1 of that file:

| Name | Paths inside the wrapper |
| --- | --- |
| filter | `<path d="M4 6h16M7 12h10M10 18h4"/>` |
| display | `<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>` |
| grip | `<path d="M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01"/>` |

"Select" uses the check icon that C10b already has.

### C50 Display popover

A popover under the "Display" button, 320 px wide, on `--surface` with `--r-panel` corners and `--shadow-float`. Each setting is 1 row: a label of 120 px and a C4 menu button. At 1024 it is a C40 sheet.

```html
<div role="dialog" aria-label="Display" style="width:320px;padding:var(--s-3);background:var(--surface);border:1px solid var(--border);border-radius:var(--r-panel);box-shadow:var(--shadow-float);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <div style="min-height:var(--row-h);display:grid;grid-template-columns:120px 1fr;align-items:center;gap:var(--s-3)">
    <span style="color:var(--text-2)">Grouping</span>
    <!-- C4 menu button: Milestone -->
  </div>
  <!-- the same row for: Sub-grouping, Ordering (C4 and a C2 direction button), Show, Completed tasks -->
  <div style="min-height:var(--row-h);display:grid;grid-template-columns:1fr auto;align-items:center">
    <span style="color:var(--text-2)">Show empty groups</span>
    <!-- C6 switch -->
  </div>
  <div style="padding-top:var(--s-2);border-top:1px solid var(--border)">
    <div style="font-size:var(--t-caption);color:var(--text-2);padding:var(--s-2) 0">Properties</div>
    <div role="group" aria-label="Properties" style="display:flex;flex-wrap:wrap;gap:var(--s-2)">
      <button aria-pressed="true" style="height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--text);border-radius:var(--r-control);background:var(--surface);color:var(--text);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);display:inline-flex;align-items:center;gap:var(--s-1);cursor:pointer"><!-- check icon --> Owner</button>
      <button aria-pressed="false" style="height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--border-strong);border-radius:var(--r-control);background:transparent;color:var(--text-2);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);cursor:pointer">Milestone</button>
    </div>
  </div>
</div>
```

| State | Look |
| --- | --- |
| Setting that does not apply | The menu is disabled, and a `--text-2` line under it says why: "Features nest only under milestones." |
| Board | "Show" offers "Tasks only" |
| Timeline | The "Ordering" row is not drawn |
| "Workstream" or "Deliverable" project | "Workstreams and tasks", "Workstreams only", the chip "Workstream" (D109) |
| The AI off, and all tasks from 1 source | The chip "Source" is not drawn, so 6 chips |
| Changed from the saved view | No mark in the popover. "Reset", "Save as new view" and "Update view" show on the filter line |

The 7 chips are Owner, Due, Feature, Milestone, Sub-tasks, Source and Priority. "Milestone" and "Priority" are off by default (D119). A chip that is on has a check icon, as C10b, so "on" does not rest on a border colour (rule 17).

### C51 Condition chip

One filter condition. It is 3 buttons in 1 edge: the field, the operator and the value, then a remove button.

```html
<span role="group" aria-label="Filter: Owner is Priya Nair" style="display:inline-flex;align-items:center;height:var(--control-h);border:1px solid var(--border-strong);border-radius:var(--r-control);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <span style="padding:0 var(--s-2) 0 var(--s-3);color:var(--text-2)">Owner</span>
  <button aria-label="Operator: is. Change" style="height:100%;padding:0 var(--s-2);border:0;background:transparent;color:var(--text-2);font:inherit;cursor:pointer">is</button>
  <button aria-haspopup="menu" style="height:100%;padding:0 var(--s-2);border:0;background:transparent;color:var(--text);font:inherit;font-weight:var(--w-medium);cursor:pointer">Priya Nair</button>
  <button aria-label="Remove filter Owner" style="width:var(--control-h);height:100%;border:0;border-left:1px solid var(--border);background:transparent;color:var(--text-2);cursor:pointer"><!-- close icon --></button>
</span>
```

The filter line holds the chips, then a quiet C1 "Add filter". At the right end it holds a quiet C1 "Reset", a quiet C1 "Save as new view" and a secondary C1 "Update view" (D121). "Update view" is drawn only on a saved view that the person may change. The line is absent when no filter is on and nothing changed. At 512 px the 3 buttons wrap to a second line.

### C52 Board item

Orbit's order: line 1 has the status and the avatar, line 2 the title, line 3 the feature and the date.

```html
<div role="listitem" style="padding:0 var(--s-3) var(--s-3) 0;background:var(--surface);border:1px solid var(--border);border-radius:var(--r-control);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <div style="display:flex;align-items:center;gap:var(--s-2);min-height:44px">
    <!-- C43 status button, 44 px -->
    <!-- C13 AI badge -->
    <span style="margin-left:auto"><!-- C11 Avatar PN --></span>
  </div>
  <button type="button" aria-label="Fix the timezone bug in slot picker. Open" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;width:100%;padding:0 0 0 var(--s-3);border:0;background:transparent;text-align:left;font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);color:var(--text);cursor:pointer">Fix the timezone bug in slot picker</button>
  <div style="padding:var(--s-1) 0 0 var(--s-3);display:flex;align-items:center;gap:var(--s-2);font-size:var(--t-small);color:var(--text-2);font-variant-numeric:var(--num)">
    <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Slot picker</span>
    <span style="flex:none">Fri 4 Dec</span>
    <span style="flex:none">2 of 3</span>
  </div>
</div>
```

The column is a tray, as Orbit's (`TaskBoard.tsx:499`, D115):

```html
<section aria-label="In progress, 9 tasks" style="background:var(--sunken);border-radius:var(--r-control);padding:0 var(--s-2) var(--s-2)">
  <!-- C9 header, 38 px, or 44 px at 1024 -->
  <div role="list" style="display:grid;gap:var(--s-2)"><!-- C52 items --></div>
</section>
```

The item itself takes no focus. Its 2 focus stops are the C43 button and the title button, which opens the panel. It has no `aria-roledescription`.

| State | Look |
| --- | --- |
| Hover | Edge `--border-strong` |
| Open in the panel | Ground `--selected`, `box-shadow:inset 2px 0 0 var(--accent)` |
| Focus | `--focus` ring on the title button or on C43 |
| Lifted in a drag, mouse | The same item at 90% opacity under the pointer, with `--shadow-float` |
| Overdue | C12 badge "Overdue 3 days" in place of the date on line 3 |
| "Priority" chip on | The priority icon and word on line 1, before the avatar |
| Done | Title in `--text-2` |
| Empty column, "Show empty groups" on | The tray with "No tasks" in `--text-2` |
| Reader may not change it | No drag. The status icon is shown without a button, as C43 |

### C53 Timeline marks

C45 changes: the strip of a task row holds 1 of these marks.

```html
<!-- bar: a task with a date range. left and width are days times the zoom step -->
<button type="button" aria-label="Fix the timezone bug in slot picker, Tue 1 Dec to Fri 4 Dec. Open" style="position:absolute;left:560px;width:64px;top:8px;bottom:8px;display:flex;align-items:center;gap:var(--s-1);padding:0 var(--s-2);background:var(--sunken);border:1px solid var(--border-strong);border-radius:var(--r-control);font:var(--t-small)/var(--lh-small) var(--font);color:var(--text);white-space:nowrap;overflow:hidden;cursor:pointer"><!-- status icon --> Fix the timezone bug</button>
<!-- summary line: a feature. Not a control -->
<span role="img" aria-label="Slot picker, Mon 9 Nov to Fri 4 Dec, 4 of 6 done, dates from tasks" style="position:absolute;left:208px;width:416px;top:50%;height:4px;margin-top:-2px;background:var(--text-2);border-radius:var(--r-full)"></span>
<!-- late stripe: from the due date to today -->
<span aria-hidden="true" style="position:absolute;left:560px;width:40px;top:8px;bottom:8px;background:var(--danger-tint)"></span>
```

The diamond, the hollow "Proposed" diamond and the today line stay as C45 has them. The milestone bar now spans its tasks. The sample pixels are for "Month" (16 px per day) with the track starting on Tue 27 Oct. The stripe is the one of "Booking confirmation email", from the end of Mon 30 Nov to the today line.

After a mark, in the track, stand the avatar, the "AI" badge and "Overdue 3 days". After a feature line stands "4 of 6, dates from tasks" (D116).

| State | Look |
| --- | --- |
| Overdue bar | Edge and status icon in `--danger`. The words "Overdue 3 days" follow the bar |
| Done bar | Ground transparent, text `--text-2` |
| Bar narrower than its title | The title sits after the bar |
| Feature with an open task past the last due date | The line, then the late stripe to today |
| Hover or focus, fine pointer | A grip of `--s-2` width at each end, cursor `ew-resize` |
| In a drag, mouse | Edge `--accent`, and a small label above it: "Thu 3 Dec to Thu 10 Dec" |
| Touch | No grips. A tap opens the panel with the "Due" picker |

### C54 Selection bar

A bar pinned to the bottom centre of the list while rows are selected, as Orbit's (`TaskList.tsx`, line 523).

```html
<div role="toolbar" aria-label="Selected tasks" style="position:fixed;bottom:var(--s-5);left:50%;transform:translateX(-50%);height:calc(var(--control-h) + var(--s-3));padding:0 var(--s-2) 0 var(--s-4);display:flex;align-items:center;gap:var(--s-2);background:var(--surface);border:1px solid var(--border);border-radius:var(--r-panel);box-shadow:var(--shadow-float);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <span style="font-weight:var(--w-semibold);font-variant-numeric:var(--num)">3 selected</span>
  <!-- 4 quiet C1 with a C4 menu: Status, Owner, Due, Feature -->
  <!-- only with ordering "Manual": 2 C2 icon buttons, "Move up" and "Move down" -->
  <!-- quiet C1: Clear -->
</div>
```

The bar has no delete and no primary button. A bulk change shows 1 toast, "3 tasks moved to Slot picker.", with "Undo". "Feature" also takes a typed new name (D80).

### C55 Drop marks

Drawn for a mouse drag only (D118).

| Mark | Look | Used |
| --- | --- | --- |
| Slot line | 2 px `--accent` line across the list, with `--r-full` ends | List, ordering "Manual" |
| Group outline | `box-shadow:inset 0 0 0 2px var(--accent)` on the group header and its rows | List, any other ordering, and a drop on a feature |
| Slot box | A box of the item's height with a 1 px dashed `--accent` edge and `--r-control` corners | Board |

A mark is never the only signal. A live region reads "Over Booking form and confirmation" while a row is carried (rule 17).

### Changes to existing parts

| Part | Change |
| --- | --- |
| C4 | May be the view menu. A menu row may end with a 44 px C2 "More" button |
| C8 | The headers "Due" and "Owner" are buttons that set the ordering (D59). The one in use shows an arrow-up or arrow-down icon and has `aria-sort` |
| C9 | Sticks to the top of its scroll area. Its last cell may hold a 44 px C2 "+" with the label "New task in M3 Booking flow". On the board it is 38 px high, or 44 px at 1024 |
| C10b | Not used as view chips any more (D117) |
| C44 | The words are "List", "Board", "Timeline". Under 544 px of usable width it is 1 C4 menu button |
| C45 | Task rows take a C53 mark. The name cell holds C43 and the title only. The zoom control has 3 steps and sits in the header strip with "Today". Row targets stay `--row-h` |
| C46 | Its last cell is followed by the same C2 "+" as C9. It is a drop target |
| C7 | A row is a drag source for a mouse. In "Select" mode a first cell of 44 px holds a C6 checkbox. Right and left arrows move between its cells (D86) |
| C28 | "Do" gains "Change layout", "Save view" and "Show keyboard shortcuts" |

## 4. Lines in earlier specs that this changes

| File | Line now | Becomes |
| --- | --- | --- |
| `Work.md` section 3, row 2 | "All work 76", "Mine 5", "Overdue 2", "Blocked 3", then "List", "Board", "Timeline", then "Filter", "Display" | "All work", then "List", "Board", "Timeline", then "Filter", "Display", "Select" (D117). The 4 presets are entries of the view menu |
| `Work.md` section 2 | "The chip 'All work 76' and the closed 'Done' rows carry the project level" | "All work" has no count (rule 18). Question 1 below |
| `Work.md` section 2 | "At 1024 the 13 rows of M3 fit 768 px" | They need 768 px. A real iPad shows about 11 |
| `Work.md` section 3, the rule for a filter | "A view chip or a filter condition" | "A view or a filter condition". The rule itself stands and is now in `WorkViews.md` |
| `Work.md` section 3, the panel | "Start" under "Due" (D100) | 1 field "Due" whose picker takes a day or a range (D116). "Priority" follows it (D119) |
| `Work.md` section 3, grouping by hand | "With a mouse or a long press, a drag" | With a mouse (D118). By touch it is "Select" and "Feature" |
| `Work.md` section 3, "Left out" and section 9 | Priority is left out. "Orbit has priority, labels" | Priority is an optional field. Labels stay out |
| `Work.md` section 5 | The table of 5 differences | All 5 are applied in `WorkViews.md` (D139), so the table can go |
| `Work.md` section 6 | `work-blocked-1440` (chip "Blocked 3") | The view "Blocked 3" in the view menu. The board stands |
| `Tasks.md` section 3, "Left out" | "saved views, a Display menu, column sorting, start dates, drag on the timeline" | Withdrawn |
| `Tasks.md` section 10 | "A filter builder with a Display menu, as Orbit has" is rejected | Withdrawn (D75) |
| `Tasks.md` section 3 | "The board has no card boxes, only rows (rule 13)" | A board item is a card in a tray column (D95, D115) |
| `Tasks.md` section 3 | "Months draws 6 px per day and Weeks draws 24 px per day" and "opens with today one third from the left" | 44, 16 and 5 px per day, and today in the centre, as Orbit (D75) |
| `MyTasks.md` | A fixed table | No change in this round |
| `Shell.md` section 5, C28 | Palette group "Do" | Gains "Change layout", "Save view" and "Show keyboard shortcuts" |
| `_cross-A.md` section 4 | Role table | 3 new rows. Save a view (owner, admin, lead, member). Update, rename or delete a view shown to everyone (its maker, lead, admin). Drag a task (owner, admin, lead, member) |
| `_cross-D.md` section 7 | "Add a task to a feature: 3" | 1 click on "+" or the key `C`, plus the typed title |
| `_cross-E2.md` section 3 | C50 Suggestion line | C56 (D138). `WorkViews.md` uses it for "Set start to today" |
| `_cross-E2.md` question 6 | Does E1 keep Orbit's `C`? | Yes. `C` opens the quick "New task" row (D140) |

Nothing changes in sections A and C, in `FeaturePage.md`, `TaskPage.md` or `ProjectHome-D.md`.

## 5. Click counts (D4, plans, no screen exists)

| Flow | CircleAI at 1440, mouse | At 1024, touch | Orbit, from code |
| --- | --- | --- | --- |
| Switch from list to board | 1 | 1 | 2 (Display, Board), or `Mod+B` |
| Open the view "Blocked" | 2 (view menu, "Blocked 3") | 2 | Not checked. Orbit has no "blocked" preset (`viewState.ts:41`) |
| Group the list by status | 3 (Display, Grouping, Status) | 3 | 3 |
| Move a task to "Done" on the board | 1 drag, or 2 clicks | 2 taps | 1 drag, or 2 clicks. Its drag by touch was not tested |
| Put a task in a feature from the list | 1 drag | 3 taps in the panel | 1 drag onto a parent |
| Add a task in a feature | 1 ("+" or `C`), then the title and `Enter` | 1, then the title | 1 key (`Mod+Shift+O`, `commands.ts:76`), then the title |
| Move a task's dates by a week | 1 drag | About 3 taps (bar, "Due", the day) | 1 drag with a mouse. About 3 taps by touch, in the task (D114) |
| Change the owner of 3 tasks | 6 ("Select", 3 rows, "Owner", the person) | 6 | 5 with hover checkboxes |
| Save the current filter as a view | 2 ("Save as new view", "Save") and a typed name | 2 | 2 |
| Update a saved view | 1 ("Update view") | 1 | 1 |

The count for 3 owners is 6 in CircleAI and 5 in Orbit. The extra click is the "Select" button, which is the price of no hover (rule 10). With keys it is `X` 3 times, `A`, and `Enter`.

## 6. Research outside the study files

The 5 web pages were fetched on 2026-12-03 by the first designer. I did not fetch them again.

| Claim | Source | Result |
| --- | --- | --- |
| Display options are Layout, Grouping, Sub-grouping, Ordering, Sub-issues, Show empty groups and Display properties. `Cmd/Ctrl B` switches list and board | https://linear.app/docs/display-options | Orbit's popover is Linear's. The page lists no "completed issues" setting for issue views, so that one is Orbit's own |
| A single-key shortcut needs 1 of 3: a way to turn it off, a way to remap it, or it works only on focus | https://www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts.html | CircleAI has the switch, and its keys work only while a work view has focus |
| "All functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging", level AA. Its board example pairs the drag with a menu of target columns | https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html | Supports section 2 and D58 |
| A Notion timeline has a table at its left, and edges that drag to change dates | https://www.notion.com/help/timelines | Supports the name column and the edge pull. The page names no zoom steps and no grouping |
| Arrow right opens a closed row and then moves into its cells. Arrow left goes back and then closes the row | https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/ | Supports the arrow keys of D86. The page does not define `Enter` on a row, so "open the panel" is CircleAI's choice and Orbit's |

Orbit source that I read in this round, at commit `484b74f`:

| Claim | Where |
| --- | --- |
| 17 filter fields | `features/views/viewState.ts:9` |
| Views are "personal" or "workspace", with an owner and `can_change_visibility` | `features/views/ViewsPage.tsx:54`, `:55`, `features/views/testUtils.tsx:26`, `:33` |
| "Reset", "Save as new view", "Update view" | `features/views/components/ViewChanges.tsx:56`, `:62`, `:66` |
| The board and the timeline draw "Nested" as "Flat" | `features/views/components/DisplayPopover.tsx:250` |
| A project's timeline can have 1 section per milestone | `features/views/components/DisplayPopover.tsx:134` |
| The list and the board use HTML drag | `features/tasks/components/TaskList.tsx:288`, `TaskBoard.tsx:169` |
| The board column is a tray | `features/tasks/components/TaskBoard.tsx:499` |
| The timeline drag skips a touch pointer | `features/tasks/timeline/useTimelineDrag.ts:42` |
| The row hides 4 chips under 1100 px | `features/tasks/components/TaskRow.tsx:151` to `:172` |
| A settings page for shortcuts exists | `features/settings/pages/ShortcutsPage.tsx` |
| "Add sub-issue" is `Mod+Shift+O` | `shortcuts/commands.ts` |

## 7. Not verified

- Orbit was not run. Its drag, its keys and its popover were read in code and never used. `research/06-orbit-live.md` says why.
- Whether Orbit's HTML drag works with a finger in iPad Safari was not tested by anyone. The critic cites caniuse for Safari on iOS 15, and I did not fetch that page. This spec does not rely on it (D118).
- I did not read Orbit's server. So I do not know whether a "workspace" view is limited to the members of the view's project.
- I did not open `ShortcutsPage.tsx`. I only saw that the file exists, so I make no claim that Orbit can turn single keys off or remap them.
- Orbit's 5 priority values are from the critic and from Linear's model. I did not read them in code.
- The line numbers `TaskRow.tsx:105`, `:117`, `:165`, `TaskList.tsx:95`, `:143`, `:240`, `:343`, `:460`, `:523`, `TaskBoard.tsx:51`, `:160`, `:254`, `:492`, `TimelineHeader.tsx:9`, `TaskTimeline.tsx:29` and `timelineLib.ts:8` are from the first designer and the critic. I did not open them again.
- Paca's 3 images were not opened in either round. The lines about Paca are from study 07.
- No board was rendered in either round. All sizes, heights and click counts are plans. The 5 toolbar widths, the board item height of 96 px and the widths of line 3 are estimates.
- Safari's bars on an iPad were not measured, so "about 11 rows" is an estimate.
- ClickUp, Asana and Jira were not fetched. This file makes no claim about them.
- The 3 new icon paths were written by hand and not drawn.

## 8. Questions for the lead

1. "All work" has no count now, because the view shows 39 rows and not 76. `Work.md` section 2 uses "All work 76" as the project level of rule 24. Should the Work page show "41 of 76 tasks done" in some other place, or is the project home enough?
2. "Select" is the fifth toolbar control. The critic wanted it inside "Display". I kept it on the toolbar because, with no touch drag (D118), it is the only way to move several tasks on an iPad. Is that accepted?
3. Drafts and proposed tasks are in no layout, and the sidebar's "Inbox 3" is their only sign. The critic asked for a count line on the board. Is the Inbox enough?
4. Priority is an ordering, a filter field, a property chip and the key `P`, and not a grouping. Should "Priority" also be a grouping, as in Orbit?
5. A view shown to everyone uses Orbit's "workspace" value. Should the service hide it from workspace members who are not in the project, as this spec says?
6. `Work.md` has 8 lines that this round changes again (section 4). Who edits them: section D's designer or the lead?
7. The Orbit comparison table has 27 rows, as it had before this round. The task that started me names 24. Should 3 rows be merged?
