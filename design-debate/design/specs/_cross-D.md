# Cross-screen patterns for section D

Round 3, 2026-12-03. Section D covers `Work.md`, `FeaturePage.md`, `TaskPage.md` and `ProjectHome-D.md`. New facts are in `FACTS-D.md`. It applies rules 22 to 33 and rulings D71 to D110. Section 6 lists every line in the section A, B and C specs that this model changes. Answers to the 2 rounds of critique are in `response/`.

`WorkViews.md` (area E1) owns the layout of the list, the board and the timeline: toolbar, grouping, row content, display options, keys and drag follow Orbit (D75, D100). `Create.md` and `Templates.md` (area E2) own quick create, fill rules and templates. Section D owns the model, the counts, the states, the 2 full pages and the project home. `Work.md` section 5 names the 5 points where `WorkViews.md` and section D still differ.

## 1. The model (D71)

Project, milestone, feature, task, sub-task. An item under a milestone is a feature or a stand-alone task.

| Level | Has | Does not have | Made by |
| --- | --- | --- | --- |
| Feature | Name, owner, a milestone or none, a body (the doc), its tasks | A status field, a due date, a parent feature | A person. The AI may propose one and never makes one alone (D80) |
| Task | Status, owner, due date, an optional start date (D100), feature or none, proof, a body that can be a doc (D82), sub-tasks | | A person, or the AI by rule 4 |
| Sub-task | Title, done or not, an owner if it differs from the task's | Status words, due date, proof, sub-tasks of its own | A person |

Three choices keep this as simple as Notion (rule 8).

1. The tree has 1 fixed depth. A feature holds tasks, and a task holds sub-tasks. Notion's help describes a count of sub-items on the parent and a tree (https://www.notion.com/help/tasks-and-dependencies). I chose 1 depth so that every count has 1 meaning.
2. A feature has no status field and no date field. Both are computed from its tasks, by the same reasoning as D33: a word set by hand goes stale.
3. The doc is the feature's own body, as a Notion row is a page. It is not a second record. So the 9 docs and 34 notes in `FACTS.md` stand, and a feature cannot lose its doc. A task's body works the same way (D82).

The level has 1 word per project: "Feature", "Deliverable" or "Workstream" (D92). The lead picks it in the "New project" dialog and can change it in project settings. A fixed list keeps plurals and translations right in the 9 strings of `FACTS-D.md` section 10. Doc templates have their own names and do not change with the word. Every fixed string on every section D screen takes the project's word in singular and plural (D109). This file says "feature" for all 3.

A template carries structure, not only headings (D99). A feature template gives the doc outline and starter tasks. A task template gives the body headings and starter sub-tasks. A project can save its own with "Save as template". All of it works with the AI off.

## 2. Progress and state at every level (rule 24)

Progress is always done tasks over tasks (`FACTS-D.md` section 1). One unit at every level means the numbers add up: the 5 features and 3 stand-alone tasks of M3 sum to 14 of 22.

Sub-tasks never roll up. A task with 3 of 3 sub-tasks done is still "In progress" until a person sets "Done". Linear makes this automatic only as a team setting (https://linear.app/docs/parent-and-sub-issues). CircleAI has no such setting in version 1, because a task often needs a check after its steps.

Feature state is a rule in code. Nobody sets it.

| State | Rule | Shown as |
| --- | --- | --- |
| Not started | Every task is "To do", or the feature has no task | C12 "Not started" |
| In progress | At least 1 task is not "To do", and not all are done | No badge in a list. The count says it |
| Done | Every task is done, and there is at least 1 | C12 "Done", bar in `--ok` |
| At risk | The feature has an overdue task, in any milestone. Or it has a blocked task and is in the current milestone (D89) | C12 "At risk" with the reason beside it: "1 task overdue" |

A milestone follows its features and stand-alone tasks by the same rule, and the project follows by D33. An overdue task is a missed date wherever it sits. A blocked task with a future date has missed nothing, so in a later milestone it shows the fact, "Blocked 1", on its feature. In the sample no task of M4 is overdue, so M4 stays "Started" (`FACTS-D.md` section 4).

A feature whose last open task is due after its milestone's date shows the reason "1 task due after the milestone date". The sample has none.

## 3. Quick look and full page (rule 23, D72)

1. A click on a row opens the side panel. The row stays marked (rule 13, D8).
2. The panel header has the button "Open full page", with words (C19 change below). `Shift Enter` does the same from a list.
3. A full page has a breadcrumb of 3 levels. "Back" returns to the list at the same scroll position with the same groups open and the row marked.
4. On a full page, a click on a task row opens the same side panel beside the breakdown. So rule 13 holds inside a full page too.
5. The panel shows 5 sub-tasks at most, then "All 12 on the full page". The full page shows all.
6. Panel and page show the same parts in the same order at every width: title, proof, then fields (D70, D84). At 1440 the page puts the fields in a rail beside the proof, which is level with it and not above it.

Notion opens a table row in a side peek by default and has a full page mode (https://www.notion.com/help/views-filters-and-sorts). This is the same pair.

## 4. Where rules and the AI sit in the model (rules 3, 4, 5, 29)

Every row works with the AI off (D76). The rule-based way comes first and the AI adds to it.

| Job | With the AI off | What the AI adds | Applied or proposed |
| --- | --- | --- | --- |
| Put a new task in a feature | The task joins the feature whose row is marked, or the feature page it was made on | A speaker's own task joins the feature its words name. The "Feature" field has the help line "Chosen by AI." | Applied with the task (rule 4). 1 change of the field reverses it |
| The feature is not clear | The task is stand-alone. When its title holds a feature's name, a rule shows "Suggested because the title names this feature." and "Add to feature" | A suggestion by meaning, with its reason, and the same button (`Create.md` section 4) | A line on the task, not in the Inbox (D94) |
| Start a feature or a task fast | A template fills the outline and the starter tasks or sub-tasks (D99) | Nothing | Made at once. 1 "Undo" clears what the template added |
| Tell people of a changed milestone date | Each owner of an open task in the milestone gets 1 mention (D98) | Nothing | Sent on the change, by hand or by an accepted proposal |
| Link a doc line to a decision | "Link a decision" in the doc's selection menu | Nothing | By a person |
| A proposed task, which lands on another person | Does not exist | The proposal carries the feature as 1 more editable field | Proposed (D3) |
| Group tasks into features | A person selects rows and picks "Move to feature", or drags them onto a feature row with a mouse (D80) | "Group 6 tasks as Slot picker": 1 C16 row per feature, with the task titles under it and the reason | Proposed to the lead. "Undo" removes the feature and frees its tasks |
| A meeting task that fits no feature | The task is stand-alone | "New feature for this task: Waiting list", with the quote | Proposed to the lead. The task itself is applied by rule 4 |
| Break a feature down from its doc | "Propose tasks" makes 1 task per line of the "Requirements" list that has no task. The title is the line | The AI also reads the other sections and writes shorter titles | Proposed, after a person presses the button. No owner and no date |
| Link a task to a doc line | "Link to requirement" in the task's More menu, or "Make task" on selected text | "AI suggests a link to requirement 2", with the reason | A line on the task |
| Rename a feature, move a task between features, tick a sub-task, set a feature's owner | A person | Nothing | Never by the AI |

"Accept all" exists in 2 places only: the first scope set of a project (D25), and a breakdown proposed into a feature with no task (D90). The button states the count and the line under it states the numbers: "Accept all 4", "M3 goes from 14 of 22 to 14 of 26." One "Undo" removes all 4. A feature that already has tasks gets 1 decision per row.

Proof for a task from a doc is the doc line as it read when the task was made, its author and that day. The link stores the block's ID and that text. When the line was edited later, the panel shows the stored line, the words "Edited since" and the new text. It uses C15 with no "Play 10 seconds".

The lead decides a feature proposal. The feature's owner or the lead decides a breakdown proposal (`_cross-A.md` section 4, section 6 below). Both are decisions, so both show in the Inbox as 1 row that opens the page (D94). A decider who pressed the button gets no row.

Every section D screen has an "AI off" board (D97): `work-ai-off-1440`, `feature-ai-off-1440`, `task-page-ai-off-1440`, `home-ai-off-1440` and `home-date-changed-ai-off-1440`. `FACTS-D.md` section 11 says what they hold. Every count, state word and row on the 4 screens is computed with no model.

The proof names its speaker for each reader (D101). Only the speaker reads "You said this about your own work." Every other reader reads "Priya said this about her own work."

## 5. Parts to add to `COMPONENTS.md`

New icon for section 1 of that file:

| Name | Paths inside the wrapper |
| --- | --- |
| feature | `<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>` |

### The work list is a tree grid (D86)

The work list, the breakdown on a feature page and the open milestones on the project home are `role="treegrid"`, not `role="grid"`. C7's key rule in `COMPONENTS.md` stays for flat lists.

| Key | In a tree grid |
| --- | --- |
| Up, Down | Move to the row above or below |
| Right on a closed row | Opens the row |
| Right on an open row, or on a row with no children | Moves focus to the row's first cell, then along the cells |
| Left in a cell | Moves back along the cells. In the first cell it returns to the row |
| Left on an open row | Closes it. On a closed row it moves to the parent row |
| Enter | Opens the side panel |
| Shift Enter | Opens the full page |
| Space on a sub-task row | Ticks it |

This is the W3C pattern (https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/, fetched by the critic on 2026-12-03). The 4 arrow keys, `Enter`, `Shift Enter`, `Space` and `F6` (between the 2 columns of a feature page) are the only keys this section takes. The 16 single keys that `WorkViews.md` copies from Orbit act on the marked row and use none of these. They work only while focus is in a list, so none types into a doc.

A nested row is indented 16 px per level, with a 1 px guide line in `--border` per level, as Orbit's `TreeGutter.tsx` draws it.

### C46 Feature row

A feature row is a tree grid row with a chevron in the first cell and a C14 bar in the last. The chevron shows the feature's tasks under it. The rest of the row opens the panel.

```html
<div role="row" aria-level="2" aria-expanded="true" tabindex="-1" style="min-height:var(--row-h);padding:0 var(--s-3);display:grid;grid-template-columns:44px 1fr 160px 120px 176px;align-items:center;gap:var(--s-3);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text);cursor:pointer">
  <span role="gridcell"><button aria-label="Hide tasks of Slot picker" tabindex="-1" style="width:44px;height:var(--row-h);margin-left:calc(-1 * var(--s-3));border:0;border-radius:var(--r-control);background:transparent;color:var(--text-2);display:inline-flex;align-items:center;justify-content:center;cursor:pointer"><!-- chevron-down icon --></button></span>
  <span role="gridcell" style="display:flex;align-items:center;gap:var(--s-2);min-width:0">
    <!-- feature icon, color:var(--text-2), flex:none -->
    <a href="#" tabindex="-1" style="flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:var(--w-semibold);color:var(--text);text-decoration:none">Slot picker</a>
    <!-- C12 badge "At risk", flex:none -->
    <span style="flex:none;font-size:var(--t-small);color:var(--text-2)">1 task overdue</span>
  </span>
  <span role="gridcell" style="display:inline-flex;align-items:center;gap:var(--s-2)"><!-- C11 Avatar PN --> Priya Nair</span>
  <span role="gridcell"></span>
  <span role="gridcell"><!-- C14 with width:96px: 4 of 6 --></span>
</div>
```

| State | Look |
| --- | --- |
| Closed | chevron-right, `aria-expanded="false"` |
| At risk | C12 "At risk" and the reason in `--text-2` |
| Blocked task in a later milestone | C12 "Blocked 1", no "At risk" |
| Done | C12 "Done", bar fill `--ok`, name in `--text-2` |
| No tasks | Count reads "No tasks yet" in `--text-2`, and there is no bar |
| Open in the panel | As C7: `--selected`, accent bar, `aria-selected="true"` |
| A drag is over it | `--selected` ground and a 2 px `--accent` outline. The row is a drop target for task rows (D80) |

The "Due" cell of a feature is empty, because nobody set a date and a computed date under that header reads as a deadline. "Last task due Fri 4 Dec" stands in the panel and on the page, where it has its label.

Rows under a feature add 16 px of left padding per level: `padding-left:calc(var(--s-3) + 16px)` for a task and `calc(var(--s-3) + 32px)` for a sub-task. The columns to the right stay in line, because the name column is `1fr`.

On the project home the same row is used with the owner and date cells hidden (`ProjectHome-D.md` section 3). On screen the menu entry is "No feature", and the home line reads "3 tasks with no feature". "Stand-alone" is a word of the specs only.

### C47 Sub-task row

```html
<div role="row" aria-level="4" tabindex="-1" style="min-height:var(--row-h);padding:0 var(--s-3) 0 calc(var(--s-3) + 32px);display:grid;grid-template-columns:44px 1fr 32px 44px;align-items:center;gap:var(--s-3);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <label style="width:44px;height:var(--row-h);margin-left:calc(-1 * var(--s-3));display:inline-flex;align-items:center;justify-content:center;cursor:pointer"><input type="checkbox" checked aria-label="Done: Store slot times in the clinic's timezone" style="width:16px;height:16px;accent-color:var(--accent)"></label>
  <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text-2)">Store slot times in the clinic's timezone</span>
  <span><!-- C11 Avatar, only when the owner differs from the task's owner --></span>
  <button aria-label="More for Store slot times in the clinic's timezone" aria-haspopup="menu" style="width:44px;height:var(--row-h);border:0;border-radius:var(--r-control);background:transparent;color:var(--text-2);display:inline-flex;align-items:center;justify-content:center;cursor:pointer"><!-- more icon --></button>
</div>
```

A done sub-task has a ticked box and `--text-2` text, with no strike-through. The last row of the list is "Add sub-task", a C7 row with the plus icon and a text input. `Enter` adds the row and keeps focus for the next one. On a full page and in a panel the left padding is `var(--s-3)`, because the task is the page.

The More cell is a 44 px target (D103). Its menu has "Rename", "Set owner", "Make it a task" and "Delete". With a mouse a click on the title edits it in place. On touch a tap on the title does nothing, so a scroll never opens the keyboard.

A sub-task is stored as a sub-issue and is in no total (D102). A sub-task whose owner is not the task's owner shows in that person's "My tasks", under its project, as a row with a box, the sub-task's title, the task's name in `--text-2` and the task's due date (D87). It is outside the count in the header and the sidebar, because those count tasks. The sample has none.

### C48 Section links

Section links jump to the sections of 1 long page. They are a `nav` of links, not tabs, because nothing is hidden (https://www.w3.org/WAI/ARIA/apg/patterns/tabs/). They are used on the feature page at 1024 px and narrower, where the page is 1 column. The task page has 4 short sections and does not use them.

```html
<nav aria-label="On this page" style="position:sticky;top:0;height:var(--control-h);padding:0 var(--s-5);display:flex;align-items:center;gap:var(--s-4);background:var(--bg);border-bottom:1px solid var(--border);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font)">
  <a href="#breakdown" aria-current="true" style="color:var(--text);text-decoration:underline;text-underline-offset:4px">Breakdown 4 of 6</a>
  <a href="#doc" style="color:var(--text-2);text-decoration:none">PRD</a>
  <a href="#meetings" style="color:var(--text-2);text-decoration:none">From meetings 2</a>
  <a href="#activity" style="color:var(--text-2);text-decoration:none">Activity</a>
</nav>
```

The link of the section now in view is underlined and `--text`.

### C49 Change receipt

A change receipt confirms 1 changed milestone date or scope line (rule 25, D74). It has 3 rows at most (D83) and no arithmetic about another milestone (D10).

```html
<section aria-label="Change accepted" style="border-top:1px solid var(--border);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <div tabindex="-1" style="min-height:var(--row-h);padding:var(--s-2) var(--s-3);display:grid;grid-template-columns:24px 1fr auto;gap:var(--s-2) var(--s-3);align-items:center">
    <span style="color:var(--ok);display:inline-flex"><!-- status-done icon --></span>
    <span style="display:flex;align-items:center;gap:var(--s-2);flex-wrap:wrap">
      <span style="font-weight:var(--w-semibold)">M3 Booking flow moved</span>
      <span style="color:var(--text-2);font-variant-numeric:var(--num)">Fri 18 Dec</span>
      <span style="color:var(--text-2);display:inline-flex" role="img" aria-label="to"><!-- chevron-right icon at 12px --></span>
      <span style="font-weight:var(--w-semibold);font-variant-numeric:var(--num)">Tue 22 Dec</span>
      <span style="color:var(--text-2)">4 days later</span>
    </span>
    <!-- C1 secondary with undo icon: Undo -->
    <span></span>
    <span style="font-size:var(--t-small);color:var(--text-2)">Accepted by you today at 09:02</span><span></span>
  </div>
  <div style="min-height:var(--row-h);padding:var(--s-2) var(--s-3) var(--s-2) calc(var(--s-3) + 32px);display:grid;grid-template-columns:104px 1fr auto;gap:var(--s-3);align-items:center;border-top:1px solid var(--border)">
    <span style="color:var(--text-2)">Told</span>
    <span>Daniel Reyes, Priya Nair and Tomás Silva, under Mentions in their Inbox. Lukas Brandt got no message. He sees the new date on his project home.</span>
    <!-- C1 secondary: Tell Lukas -->
  </div>
  <div style="min-height:var(--row-h);padding:var(--s-2) var(--s-3) var(--s-2) calc(var(--s-3) + 32px);display:grid;grid-template-columns:104px 1fr;gap:var(--s-3);align-items:center;border-top:1px solid var(--border)">
    <span style="color:var(--text-2)">Not changed</span>
    <span>M4 stays Fri 22 Jan 2027. Launch stays Fri 12 Feb 2027. No task date moved.</span>
  </div>
</section>
```

| State | Look |
| --- | --- |
| Told | Row 2 ends "Lukas Brandt was told by email today at 09:03, with a link." The button reads "Tell Lukas again", quiet |
| The day after | The line under row 1 reads "Accepted by Maya Okafor, Thu 3 Dec, 09:02" for every reader who opens the milestone panel, where the receipt then lives |
| Undone | Row 1 reads "Undone. M3 Booking flow is due Fri 18 Dec again." with "Restore". Row 3 goes |
| Undone after the guest was told | Row 2 stays: "Lukas Brandt was told about a change at 09:03. He has not been told the date is back." with "Tell Lukas the date is back" (D83) |
| Next change shows under it, at 1024 | The receipt folds to row 1 |
| Could not save | The C16 row stays, with its `--danger` line. No receipt shows |
| Scope change | Row 1: "Insurance card upload moved to phase 2". Row 3: "6 lines stay in scope." |
| Changed by hand, with the AI on or off (D97) | The title is "Date changed" and the line reads "Changed by you today at 09:02". Rows 2 and 3 are the same |

The receipt has no primary button. The check icon is the one `--ok` mark, and the word "moved" carries the meaning without it (rule 17). After the swap, focus goes to row 1, which is not a button, and "Undo" is the next stop. So a second `Enter` or a double tap undoes nothing.

### Changes to existing parts

| Part | Change |
| --- | --- |
| C2 | No change. "Open full page" is not a sixth icon-only action |
| C7 | A task row with sub-tasks shows the count after the title, "2 of 3". The count is a button with `min-width:44px;height:var(--row-h)`, so its target is 44 by 44 px on touch (rule 10). It shows the sub-task rows under the task. In a tree grid the row has `aria-level` and the keys above |
| C9 | A milestone group header uses the list's column template. Its last cell is a C14 bar with the count, and its date cell is the due date. The text after the name reads "5 features, 3 tasks" |
| C15 | New state "From a doc": the quote is the stored doc line, the caption is "Daniel Reyes, Wed 25 Nov" and the link "Slot picker PRD". No play button. "Edited since" and the new text show when the line changed |
| C16 | A proposal that makes a feature lists its task titles under the sentence. In a list of breakdown proposals every row has a secondary "Accept task", so the button under the finger never changes kind |
| C19 | The header's open-page icon button becomes a quiet C1 with the open-page icon and the words "Open full page". Order: label, then "Open full page", More, Close. It fits a 400 px panel with 86 px free, and 32 px free with text 40 percent longer |
| C27 | The third level may be a feature or a task. A stand-alone task has the milestone as its middle level. On a full page a 44 px back arrow (C2, "Back") stands before the breadcrumb, as on Orbit's iPad task page |
| C29 | Comments keep Orbit's replies and files: "Reply" under each comment and a paperclip in the comment box (D107) |
| C15 | The line above the block names the speaker for each reader (D101) |
| C30 | A milestone row gets a chevron button in a first 44 px cell. Open, it shows its features as C46 rows with the owner and date cells hidden, and 1 line for tasks with no feature. Widths are in `ProjectHome-D.md` section 3 |
| C9 | A closed milestone header also shows "2 blocked" in `--text-2` when it holds blocked tasks |
| Selection menu of the doc editor | 3 new entries on selected text in a feature's or a task's doc: "Make task", "Link a decision" and "Comment" |

## 6. Lines in the section A, B and C specs that this model changes

| File | Line now | Becomes |
| --- | --- | --- |
| `Shell.md` section 3, `COMPONENTS.md` C10a, every member board | Project links "Home", "Tasks", "Notes", "Activity" | "Home", "Work", "Notes", "Activity" for a member. A guest keeps "Home" and "Tasks", because he sees a flat table of his tasks (D88). "My tasks" keeps its name |
| `Shell.md` section 5, C28 | Palette groups: Do, Go to, Tasks, Notes, Said in meetings | "Features" is added after "Tasks", with the project's word. "Do" gains "New feature" |
| `_cross-B.md` section 3 | Tasks: primary button "New task" | Work: the same. "New feature" is a row at the end of each open milestone |
| `Tasks.md` | The whole screen for a member | Replaced by `Work.md` and `WorkViews.md`. Its guest table stands |
| `Tasks.md` section 3, rows 2, 3b and 3c | 4 chips, "Mine", rows on the board, 2 zoom steps | Orbit's toolbar, "Filter", "Display", board items, 3 zoom steps, keys and drag, as `WorkViews.md` section 0 lists part by part with the reason for each difference (D75, D95, D100) |
| `Tasks.md` section 3 "Left out" | Task IDs, priority, labels | Still left out (rule 8). "A Display menu", "saved views", "column sorting", "start dates" and "drag on the timeline" are withdrawn by `WorkViews.md` |
| `ProjectHome.md` section 3, order | Status, Milestones, Needs a decision | Status, Needs a decision, Milestones, while something waits (D110) |
| `COMPONENTS.md` C15, `Tasks.md` section 3, `MyTasks.md` | "Applied by AI. You said this about your own work." for every reader | That line for the speaker only. "Priya said this about her own work." for others (D101) |
| `Inbox.md` section 3, "Mentions" tab | Mentions and comments | Also 1 row per changed milestone date for each owner of an open task in it: "Maya Okafor moved M3 Booking flow to Tue 22 Dec" (D98) |
| `MeetingNote.md`, task rows in the side panel | No chip (round 2 boards) | Each row has its quote chip (D93). The chip plays the 10 seconds in place, and the row opens the task panel |
| `ProjectMemory.md`, `Assistant.md` | Sources of the memory | Features, their doc lines, their breakdown, tasks, sub-tasks and milestone dates are sources. Every answer goes through the reader filter, so a guest's answer leaves out what is not shared (D77, D91) |
| `Create.md`, `Templates.md` | Quick create and templates | Section D uses their rows, menus and names and adds none (D99) |
| `Shell.md`, the Projects list | 4 projects | D96 adds a portfolio level above projects. Section D's model starts at the project and changes nothing there |
| `Tasks.md` section 3 "Left out" | "sub-tasks" | Removed from the list |
| `Tasks.md` section 10 | "A full-page task ... because rule 13" | Withdrawn (D72) |
| `Tasks.md` section 9 | "The clicked row stays in view, where both rivals replace the list with a page" | True for the panel only. Reworded in `Work.md` and `TaskPage.md` |
| `_cross-B.md` section 1, point 2 | "No B screen opens a record as a full page, except 'Open note' and 'Open doc'" | Features and tasks also open as a full page |
| `_cross-B.md` section 5 | "Create a task by hand for a person: 3" | Stays 3. The feature is filled from the row where "New task" was pressed |
| `ProjectHome.md` section 3, row 2 | Milestones as flat C30 rows | Rows open to features (`ProjectHome-D.md`) |
| `ProjectHome.md` section 3, row 3 | Link "2 more in Inbox" | "2 more to decide" |
| `ProjectHome.md` section 3, the "At risk" rule | D33 | D89 added: an overdue task in any milestone |
| `ProjectHome.md` section 5, first paragraph | "After 'Accept change' the row reads 'Accepted. M3 is now due 22 Dec.'" | Replaced by C49 (`ProjectHome-D.md`) |
| `COMPONENTS.md` C16, state "Accepted" | 1 line with "Undo" | Stays for the Inbox and the note. On the project home it is C49 |
| `COMPONENTS.md` C7, key rule | `role="grid"`, left and right move between controls | Stays for flat lists. Tree lists use the tree grid above (D86) |
| `MyTasks.md` section 3 and 5 | Last column "Milestone" | The header reads "In". The cell reads "Slot picker", or "M3 Booking flow" for a stand-alone task. A sub-task with me as owner is a row too (D87) |
| `Inbox.md` section 4 | "Edit" opens title, owner and due date | Also "Feature". The panel's "what will change" gains 1 line, as in `FACTS-D.md` section 7. 2 new row kinds: a feature proposal and a breakdown proposal (D80, D90). A line that needs no decision is not in the Inbox (D94) |
| `MeetingNote.md` section 4 | Rows show sentence, owner, date | A row also names the feature after the date, as plain text |
| `Activity.md` | Lines about tasks, docs, decisions | New line kinds: "Maya Okafor added the feature Slot picker", "moved a task to a feature" and "moved M3 Booking flow to Tue 22 Dec". Sub-task changes are not in the feed. A line from a 1:1 has no note title for a reader outside it (D81) |
| `_cross-A.md` section 4 | Role table | 4 new rows. Make, edit or delete a feature: owner, admin, lead, member. Share a milestone or a feature with a guest: owner, admin, lead. Decide a feature proposal: the lead. Decide a breakdown proposal: the feature's owner, the lead |
| `_cross-A.md` section 5 | What a guest sees | No feature name by default. A shared milestone shows its features with counts and docs. A shared feature shows its name, count, state word and doc. On a task the guest owns: description, comments made after sharing, a comment box and the status (D91) |
| `Flows.md` flow 10 | Create a task by hand | Same clicks. Pressed inside a feature, the task joins it |
| `Journeys.md`, Maya, Monday | She opens Tasks when work slips | She opens Work and reads 5 features, 3 at risk |
| Overview and rival boards | CircleAI as a meeting tool | A tool to manage product or any work (D73). This file gives the model in section 1 |

Nothing in `Record.md`, `Onboarding.md`, `PrivacySettings.md`, `PhoneCapture.md` or `NotesList.md` changes. The phone keeps 3 entries (D22), and a task on the phone shows its feature name and sub-task count in the C40 sheet. The chips on task rows in the meeting's side panel are D93 and belong to section C.

## 7. Click counts (D4, plans, no screen exists)

| Flow | CircleAI at 1440 | At 1024 | Orbit | Paca |
| --- | --- | --- | --- | --- |
| See the progress of every feature in the current milestone | 1 (the "Work" link) | 1 | 3: Tasks, "Display", group by milestone. A parent task then shows a ring with closed over total (study 04 line 179, D106) | No such view. Epics are on the timeline, which was empty in the live run (study 07) |
| See a feature's tasks without leaving the list | 1 (chevron) | 1 | Not checked | Not checked |
| Read a feature's doc beside its tasks | 2 (row, "Open full page"), or `Shift Enter` | 2. At 1024 the doc is under the breakdown | Not possible. Tasks and docs are 2 areas (study 04 section 7) | Not possible in 1 view |
| Tick a sub-task from the list | 2 (count, box) | 2 | Not checked | Not checked |
| Add a task to a feature | 1 ("+" on the feature row, or `C`), then type and `Enter`. 3 for another person | The same | 4, or 1 with keys. `Ctrl+Shift+Enter` keeps the dialog open (study 04 line 142) | 3 |
| Make a feature with a doc outline and 4 tasks, AI off | 3: "New feature" row, "Template" menu, a template | 3 | A parent task, then 4 sub-issues by hand. No task template found in `NewTaskDialog.tsx` (critic) | No such level |
| Group 68 tasks into 15 features by hand | 15 times: select rows, "Move to feature", pick or name it | The same | Not checked | Not checked |
| The same with the AI on | 15 accepts, 1 per proposed feature | The same | No such flow | No such flow |
| Share 5 features of a milestone with a guest | 2 ("More" on the milestone, "Share with guest"), then 1 to confirm | The same | Not checked | Not checked |

## 8. Research outside the 2 study files

Fetched on 2026-12-03.

| Claim | Source | Result |
| --- | --- | --- |
| A table row opens in a side peek by default, and "Full page" is the third way | https://www.notion.com/help/views-filters-and-sorts | Supports panel plus page |
| Sub-items show "nested in toggle" in table, list and timeline views, and a parent shows the number of sub-items | https://www.notion.com/help/tasks-and-dependencies | Supports the chevron tree. The page does not state a depth limit |
| Sub-issues inherit the parent's team, priority and project. Closing the parent when all sub-issues are done is a team setting | https://linear.app/docs/parent-and-sub-issues | Supports "no automatic done" as the default |
| A project has "Overview" and "Issues" as 2 tabs. A person selects start and target dates | https://linear.app/docs/projects (also fetched by the critic) | `FeaturePage.md` shows both at 1440. The dates are why the list leaves a feature's "Due" cell empty |
| Milestone progress is a percent that starts when an issue is started | https://linear.app/docs/project-milestones | CircleAI counts done tasks only, to match `FACTS.md` |
| "Epic is the default name, but you can rename it" | https://support.atlassian.com/jira-software-cloud/docs/what-is-an-epic/ | Supports a word per project |
| Productboard names 4 levels: product, component, feature, subfeature | https://support.productboard.com/hc/en-us/articles/360056354514-Understand-the-product-hierarchy | The words are on the page. What a feature's detail shows is not |
| Tree grid roles and keys | https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/ | Fetched by the critic, not by me. Applied in section 5 |

## 9. What the base app stores, and what was not verified

The critic read Orbit's code. A task has `parent_task_id`, and the API test rejects a parent cycle, so more than 1 level is stored (`research/clones/orbit/apps/mobile/scripts/api-check-tasks.ts` lines 130 to 133). The server sends `task_count` and `completed_count` per milestone (`apps/mobile/src/data/tasks.ts` line 302). I did not open these files myself.

So the storage is decided. A feature is a parent task with a type mark, a task is its sub-issue, and a sub-task is a sub-issue of that task. A checklist line in the text is not a sub-task.

Every Orbit count is then wrong for this model, because it counts features and sub-tasks as tasks. M3 would read 27 or more in place of 22. The CircleAI service recounts, and these Orbit surfaces must show its numbers or be hidden: milestone counts, the "My tasks" lists, search results, the palette, the project settings of the phone app, and the MCP tools (study 04 line 220, about 60 tools).

The second critics read 4 more things in Orbit's code, and I opened none of them. A task's text is a BlockNote editor with live editing (`TaskDescriptionEditor.tsx`, `lazyEditor.tsx`), so a feature's and a task's body can be that text. It has no comment threads on selected text, which are in Docs only. Trashing a parent also trashes its sub-issues (`subIssuesLib.ts` lines 73 to 78), so the service detaches tasks before it deletes a feature. The list can group by milestone, and nests sub-issues with guide lines (`types.gen.ts` line 3385, `TreeGutter.tsx`).

Not verified:

- Which blocks Orbit's task editor leaves out, and whether BlockNote keeps a block's ID when a list item moves. Doc links rest on that ID.
- What Orbit's `MilestoneLate` mark draws.
- ClickUp. Both help pages I asked for returned 403, so this section makes no claim about ClickUp.
- Linear's page for project documents returned 404. Whether Linear makes issues from text in a document is not checked.
- How Jira and Productboard draw a feature's progress is not checked.
- If a template needs a block the task editor does not take, the body is a docs page linked by ID and hidden from the Notes list, and the panel shows its first 96 px.
- No screen exists, so all sizes and click counts are plans. Safari's bars on an iPad were not measured, so every "fits 768 px" in this section is a sum of row heights.
- I rendered 4 boards with headless Edge and looked at them: `Home-default-1440`, `Home-accepted-1440`, `Tasks-table-1440`, `Tasks-table-panel-1440`. I opened Orbit's `web-detail.webp` and Paca's `paca-live/task-detail-1440.png`. I did not open the other rival images again.

## 10. Questions for the lead

The 6 questions of round 1 are settled by D88 to D92, and the main points of round 2 by D95 to D110. These are still open.

1. `Work.md` section 5 lists 5 points where `WorkViews.md` differs from D86, D87, D99, D106 and D109. Should E1 change its file on all 5?
2. D99 asks for a quick "New task" row in each feature. In the work list I open it on "+" or `C`, and draw it always only on the feature page, so that the first screenful keeps 15 rows. Is a row that opens on "+" enough?
3. A feature proposal goes to the lead only. Should the owners of the tasks it regroups also be able to decline it?
4. A sub-task with another owner is a row in that person's "My tasks" and outside its count, as the second critic proposed. D87 says only that it shows. Is "outside the count" right?
5. D91 shows a guest "comments made after sharing" on a task he owns. I count from the moment he was told (item 6: Tue 1 Dec, 10:50), not from his accept. Is that the right moment?
6. On the project home, milestones stay closed by default, though D110 removed the reason of round 2. Open by default would show feature progress with no click (rule 24) and put the last milestone row below 768 px at 1024. Which is wanted?
7. The "AI off" boards show a workspace where no model ever ran. A workspace that switched the AI off later keeps old proofs. Is 1 board for that second case needed?
