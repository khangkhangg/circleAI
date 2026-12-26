# Work board: who has what, re-assign, load (review, 26 Dec 2026)

Scope: `/projects/<id>/work?view=board`. Boards are in `design-debate/project/` and on `canvas.json` Screens page at y 84000 and 85200:
`Board-assign-1440`, `Board-assign-lanes-1440`, `Board-assign-picker-1440`, `Board-assign-states-1440`, `Board-assign-390`.
This builds on `WORKLOAD-gaps.md` (G03, G04, G06). Those gaps stay valid, this review adds the board design.

Method: code read (`WorkPage.tsx`, `BoardView.tsx`, `components/work.tsx`), live board observed read-only with Playwright as admin on the Pi (load average 1.79, under 3), desktop and 390 px. Boards render in headless Chromium. `support.js` is missing in this folder, so boards were rendered as static HTML, not through the x-dc runtime.

## What the board does today

- Four columns by status. A card shows title, "No updates in N days", the feature name, and (when the data has them) points, due date, overdue chip, owner avatar. It never shows load.
- The live project I opened (PW sim Construction renovation) has no owners, points or dates, so every card is a title and a grey stale chip. The board gives no sign that assignment exists.
- Drag moves a card between status columns only (`onMove` sets `status_id`). Keyboard: Space picks up, arrows choose a column.
- Group by on the Display menu has Owner and Milestone, and `byOwner` is used by the list only. The board ignores it.
- No Mine filter or key. Owner filter exists in Filter. Owner change exists only in the row menu (Owner submenu) and the Select bar, both list-first. The Select bar has Owner, Due, Status, Labels, Priority, Delete, and it works on the board too.
- Orbit accepts `assignee_ids` on task update, with `expected_version` for bulk and Undo (`bulkUndo`, `undoToast` exist).
- Load exists in the service: `GET /workload`, `GET /workload/member/{id}`, `PUT /workload/capacity`, unit points or hours in settings, `POST /workload/rebalance/apply` and `/undo`.
- On a phone the board scrolls sideways and snaps. The cards are about 100 px tall, the owner is hidden.

## Findings

| ID | Finding | Evidence |
| --- | --- | --- |
| BA01 | A member cannot see "my tasks" on the board without opening Filter, Owner, one name. | `WorkPage.tsx` filter menu, no Mine |
| BA02 | Cards hide owner and effort when a project has none, so a lead cannot tell "nobody planned this" from "nobody owns this". | Live board screenshot |
| BA03 | Owner chip on cards uses initials, two people with the same initials collide. Overdue chip can push the owner out. | `WORKLOAD-gaps.md` bug 3 |
| BA04 | Changing owner is four clicks from the board (card, menu, Owner, name) and shows no load. | `verbs()` in `WorkPage.tsx` |
| BA05 | Column headers show a count only. Nobody sees how many points are in Todo. | `BoardView.tsx` header |
| BA06 | No lane by person, so dragging to another person is impossible. | `BoardView.tsx` |
| BA07 | No unassigned lane, unowned tasks hide among owned ones. | same |
| BA08 | Over capacity is not visible anywhere on the Work page. | Workload page only |
| BA09 | The picker has no suggestion, no leave, no handoff note (see G03). | `WORKLOAD-gaps.md` |
| BA10 | Empty, error and no-access states are the page-level ones. Nothing says "nothing is assigned to you". | `WorkPage.tsx` `EmptyState` |

## Competitors

Only public pages I could read on 26 Dec 2026. "Not verified" means I did not read the page.

| Product | What it does for assignment and load | Source | Lesson for us |
| --- | --- | --- | --- |
| Jira | Board swimlanes: Stories, Queries, Assignees, Epics, Spaces. Unassigned items sit above or below the assignee lanes. The page does not say whether dragging between lanes changes the assignee. | https://support.atlassian.com/jira-software-cloud/docs/configure-swimlanes/ | Lane per person plus an unassigned lane is the standard. Say clearly that a lane drop re-assigns. |
| Linear | Board can group by assignee. Dragging an issue into another group changes its property to match. Sub-grouping in boards makes rows like swimlanes. Group header shows count or total estimate, click to switch. | https://linear.app/docs/display-options | Points in the group header and drop to re-assign are proven. We add load against capacity, which Linear does not show. |
| Asana Workload | Bar per person, red when over. Capacity by task count, hours or points, weekly maximum. Drag tasks to change owner or date, click a person to see their tasks. | https://asana.com/features/resource-management/workload.md | Load lives on a separate page there. We put it on the board lane header. Effort unit follows the workspace setting. |
| monday.com Workload | Shows who is over or has room, drag to rebalance, schedules and time off. AI suggests who to reassign to, with a reason. | see `WORKLOAD-gaps.md` (search snippet only) | Suggestions with a reason in the picker. |
| Motion | Personal and team workload, expand a person to see tasks. | see `WORKLOAD-gaps.md` | Mine is a lens, not a separate product. |
| Notion | No workload view. Manager guide groups a board by person. | see `WORKLOAD-gaps.md` (snippet only) | Group by person is the minimum. |
| Float, Teamwork, Productive, Height, ClickUp | Pages not read for this review. Float and ClickUp are covered in `WORKLOAD-gaps.md` (Float snippet only, ClickUp 403). | Not verified | |
| Trello | Butler automation for card members. The help link redirected and I did not read the new page. | Not verified | |

Nobody I could read puts the load bar in the lane header of a board and warns on the drop caption. That is where we can be different.

## Recommended design

Decision: keep Status as the default. Add **Group by Person** as a second board mode (lanes), a **Mine** toggle (key M), a **load strip** under the toolbar, **points on cards and in column headers**, one **assignee picker** with load, and **Undo** after every re-assign.

Sizes and tokens: same as the Work page. Card 12 px side padding, 8 px gap, 8 px radius, 1 px `#E4E4DF` border, 24 px avatar, 20 px chips with 12 px text. Lane header 220 px wide. Load bar 8 px high, capacity tick at 66.67 percent (scale is 1.5 times capacity), fill `#2F56C8` done, `#A8A8A2` open, `#B42318` overdue. Status chips: over `#FCEBE9` on `#B42318`, near `#FBF0DC` on `#8A5300`, free `#E6F3EB` on `#1E7445`. Touch rows 44 px minimum, picker rows 44 px on desktop and 56 px on phone.

1. **Default board** (`Board-assign-1440`). Toolbar gains Mine and Group by. A strip "Load this week" shows each person as a 36 px pill with name and `used/capacity`, red when over. Clicking a pill filters to that person. Cards show points chip, due chip, avatar. Column header says "4 tasks, 12 pts".
2. **Lanes** (`Board-assign-lanes-1440`). One lane per person with name, "13 of 10 pts", bar, "Over by 3". Lanes fold to one 44 px row that keeps the bar. A No owner lane sits on top. While dragging, the target cell gets a 2 px primary outline and a caption: "Assign to Tomas Silva. Tomas 6 to 9 of 10 pts. Priya 13 to 10 pts."
3. **Picker** (`Board-assign-picker-1440`). Click the avatar (or press A on a focused card). People sorted by room. "Suggested" has up to 2 with a reason ("did 4 tasks in Meridian", "most room that week"). Leave is shown and the row is disabled with the reason. Keys 1 to 9 pick, Enter assigns. Optional handoff note goes to the new owner's Inbox. Footer previews both loads.
4. **Bulk** (same board). Select (or X on cards) shows the existing selection bar with "3 selected, 7 pts", Assign to, Move due date, Ask for help.
5. **Undo** (same board). Toast "Moved 3 tasks to Tomas. Priya is at 10 of 10." with Undo for 5 s. It uses the existing Undo path.
6. **States** (`Board-assign-states-1440`). Empty with Mine on, over capacity (warns, never blocks), unassigned banner, loading, load unreadable, view-only.
7. **Phone** (`Board-assign-390`). Filter chips at 44 px. Tap avatar opens a bottom sheet. By person is an accordion. No drag in lanes on touch, use the sheet.

### Rejected alternatives

| Option | Why not |
| --- | --- |
| Separate "Workload" tab inside Work | The Workload page already exists. A second one splits attention. |
| Block the drop when over capacity | Leads need to overload on purpose sometimes. Warn, show the number, allow, offer Undo. |
| Load as a single score or colour on the card | Hides the reason. Chips with words and numbers, as the strain boards already decided. |
| Hours as the default unit | The workspace setting chooses points or hours. The board follows it, nothing new. |
| Drag a card onto an avatar in the strip | Easy to miss, no keyboard path. Lanes and the picker cover it. |
| Auto-assign by rule | Not asked, and Linear shows it does not balance load. Suggest only. |

### What each person sees

| Role | Sees |
| --- | --- |
| Lead or admin | Numbers against capacity for everyone, Rebalance link, can assign anyone. |
| Member | Own load in numbers. Others as Free, Near capacity or Over. Can assign tasks in projects they belong to. |
| Guest or viewer | Owners and points on tasks they can open. No bars. No picker. One line says who can change owners. |

Notify the new owner: Inbox notice "Priya gave you Build it: Rate plans, 3 pts, due Fri 8 Jan" with the note. The old owner gets none unless they were not the one assigning. Today there is no notice.

## Data needed from the API

| Need | Today | Change |
| --- | --- | --- |
| Owner per task | `assignee_ids` on tasks, used by the page | None |
| Points per task | `estimate` on tasks, `estimateShortLabel` | None |
| Load per person for this project's people | `GET /workload` (team) and `/workload/member/{id}` | Add `?project=` filter or reuse team call and pick the people. Client side works at 6 people, add the filter above about 30 |
| Suggestion with reason | none | `GET /workload/suggest-assignee?task=` returns up to 3 `{user_id, reason, free_pts}`. Start rule: most free points this week, then did tasks in this project |
| Leave and part-time | none | G02 in `WORKLOAD-gaps.md`. Until then, no leave line, the picker still works |
| Handoff note | none | `note` on the assign event, shown in history and Inbox |
| Move many with Undo | `rebalance/apply` and `undo` exist | Generalise to `POST /tasks/move` (G06). Until then the client sends N patches with `expected_version`, as the Select bar does |
| Orbit change | `assignee_ids` already updates | No Orbit change needed. A Go decision, not a service stop |

## Implementation plan

Effort: S under 3 days, M under 2 weeks.

| Slice | Files | Test | Effort |
| --- | --- | --- | --- |
| 1 Points and owner on cards, column header points, 2 initials fix | `components/work.tsx` (`BoardItem`), `BoardView.tsx`, `WorkPage.tsx` (`card`) | `BoardView` unit test: header says "N tasks, P pts"; Playwright 3-work: card shows owner and points | S |
| 2 Mine toggle, key M, saved per project | `WorkPage.tsx`, `commands`, `useSavedViews` | unit: filter by `me`; spec: M toggles, reload keeps | S |
| 3 Load strip from `/workload` | new `work/LoadStrip.tsx`, `useWork.ts` | unit: red at over; spec: pill filters | S |
| 4 Assignee picker with load, keys A and 1 to 9 | new `work/AssignPicker.tsx`, `WorkPage.tsx` verbs | unit: sorted by room, leave row disabled; spec: pick and Undo | M |
| 5 Group by Person lanes and drag between lanes | `BoardView.tsx` (lane prop), `Display` menu | unit: drop calls `onAssign`; spec: drag and caption; keyboard move | M |
| 6 Undo and notice to new owner | `removeUndo`/`bulkUndo` path, service notice | spec: Undo restores both loads | S |
| 7 States and phone sheet | `EmptyState`, `LoadFailure`, sheet component | spec at 390 px | S |
| 8 Suggest endpoint and note | `service/circleai/workload.py` | `service/tests/` | M |

Total about 4 to 5 weeks for one person, slices 1 to 4 ship first (about 2 weeks).

Tests to add: card shows owner and points; Mine filter; picker order and disabled leave row; lane drop assigns and Undo restores; over-capacity warns but does not block; no-access user has no picker; 390 px sheet rows are 56 px.

## Questions for the owner

1. Should members see teammates' load in numbers, or as words (Free, Near, Over)? I recommend words.
2. Over capacity: warn and allow (my recommendation) or block for members and allow for leads?
3. Can any member re-assign any task in a project, or only their own and unowned ones? I recommend any, with Undo and a notice to the new owner.
4. Should the new owner have to accept (G03 question 4)? I recommend no, it just happens with Undo.
5. Is Group by Person on the board worth showing as a Display option, or should it be a fourth view tab next to Timeline?
6. Where does "Mine" live when Group by Person is on: hide other lanes or just scroll to yours? I recommend hide.

## Not verified

- Linear, Jira and Asana pages were read as short summaries, not in full. Jira's page does not say whether a lane drop re-assigns.
- Trello, Teamwork, Productive, Height, Float, ClickUp: not read for this review.
- Boards were rendered as static HTML (no `support.js`), so x-dc behaviour is not tested.
- Phone behaviour was observed on the live board at 390 px but the sheet and accordion are design only.
- I did not test a drag on the live board, and I did not look at a project that has owners and points (the project I opened has none).
