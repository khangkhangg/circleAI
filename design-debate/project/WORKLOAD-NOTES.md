# Workload: where it lives, who sees it, what is missing

Sample data: today is Thu 3 Dec 2026, Harbor & Finch, 9 members (FACTS.md). Boards are `Workload-*.dc.html` in this folder. Numbers are invented but tie to FACTS and FACTS-B (Priya has 7 open tasks, Maya 8, 2 overdue in total).

## Where it lives

1. A "Workload" tab in the workspace header, after Insights. This is the team page: one row per member, load bar against capacity, overdue, blocked, and a Late/Thu to Wed strip of points due per day. Filters: project, team, range, sort. At 1024 the strip folds into the member panel. At 390 it is a card list with Rebalance fixed at the bottom.
2. A member panel (440 px, 400 below 1200) that opens from a row. It holds capacity (edit in place), open tasks grouped by overdue, this week, next week, and per task a due date button, a "Move to" button and a drag grip. At 1024 it lies over the list, at 390 it is a full page with a bottom sheet for "Move to".
3. Rebalance dialog, from the header button or a row button on an over-capacity member. It suggests moves ("Move 3 tasks to Tomás Silva (40% free)") with before and after percentages, Accept, Edit, Skip, and a toast with Undo.
4. A "Team load" block on project Home for managers: 3 most loaded, 3 with most room, link to the page.
5. For every member: a "Your load" card at the top of My tasks with capacity, the week strip and an "Ask for help" button that sends the lead the tasks the member picks.
6. Range switcher on the team page: Sprint, Week, Month, Quarter, Year, plus a date button. Capacity scales with the range (10 pts a week, 20 a sprint, 44 a month, 130 a quarter, 520 a year). The Quarter state (`Workload-team-quarter-1440`) adds Features done, Objectives ("3 of 4 on track" with a mini progress strip) and a sparkline of the last 6 quarters. Overdue, Blocked and Features done are links.
7. A "Team load | Objectives" sub tab pair under Workload. Objectives (`Workload-objectives-1440`) is a matrix of members by objectives with a status dot, percent and a Nudge button.
8. The member panel has 3 tabs: Workload (as before), Objectives (key results with progress, pace chip, Nudge) and Delivery (features done by month as bars, list with title, project, date, size and an open-task link, filters for project and range).
9. Drill down: clicking "12" under Features done opens the member panel on Delivery with a filter chip, "From the team table: Features done, Q4 2026" (`Workload-drill-1440`). Overdue and Blocked would open the Workload tab the same way (not drawn).
10. Ask for help: a dialog from the load card (also from a task row menu and the task page, not drawn) with "A teammate" or "A manager", the tasks to hand over, the effect on both loads and a message (`Workload-help-dialog-1440`). The recipient sees it in Inbox with Accept and Decline and the before and after load (`Workload-help-inbox-1440`).
11. Settings, Workspace, Workload card: estimate unit (Points or Hours), default capacity, what counts as a feature, who can see workload (`Workload-settings-1440`). The bulk "Set capacity" dialog lists everyone with a Points or Hours toggle (`Workload-capacity-1440`). The hours view is `Workload-team-hours-1440`.

## Why

A lead needs 3 answers fast: who is over, who has room, what moves. Those come before any chart. Putting it beside Insights keeps one place for the manager. The Home block makes the first look cost no click. The member card stops a person from hiding overload until it is late.

## Who sees what

| Role | Workload tab and team page | Member panel | Rebalance and capacity edit | My load card |
| --- | --- | --- | --- | --- |
| Owner and admin | Everyone in the workspace | Any member | Yes | Yes |
| Project lead (a member who leads a project) | Members of projects they lead, tasks of those projects only | Same | Rebalance inside their projects, no capacity edit | Yes |
| Member | No tab. Direct link shows a no-access page | Own only, through My tasks | No | Own load, can ask for help. Objectives and Delivery are visible to the member for their own panel only |
| Guest | No tab, no-access page | No | No | No |

Management views by range, objectives and drill down follow the same rows: owner and admin see everyone, a project lead sees the members of projects they lead and only the tasks and key results tied to those projects. The Objectives matrix shows a member's key results only to people who can already open them.

One rule: tasks from a project a viewer cannot open show as "Private task, 1 pt" with no title. 1:1 notes never feed load.

## Data needed

Checked in `service/circleai`: tasks have `owner_id` and a due date, and roles owner, admin, member, guest exist (`reader.role`). I found no estimate field, no capacity field, and no project lead field (FACTS lists Maya as lead of Meridian, but the code did not show it).

| Need | Today | Proposal |
| --- | --- | --- |
| Estimate per task | Does not exist | `tasks.estimate_points`, nullable integer. Null counts as 1 point. Default and wording are the owner's call: points or hours |
| Capacity per member | Does not exist | `members.capacity_points`, nullable. Null uses the workspace default of 10 points per 7 days (2 per working day). Banner shows when none is set |
| Project lead | Not found in code | `projects.lead_id`, or a role on project membership |
| Status for the stacked bar | Exists (to do, in progress, blocked) | Use as is |
| Done date and type | Tasks have a status and dates. Whether a task has a type or label "Feature" and a completed date was not checked | Features done = tasks of type (or label) Feature with a `completed_at` in the range. Needs `tasks.completed_at` if it is missing and a workspace setting for what counts as a feature |
| Objectives per member | Okr boards exist in design, not checked in code | Key result owner per member, progress, status (on track, at risk, achieved) and last check-in date. Nudge writes an Inbox item |
| Range capacity | Does not exist | Computed: weekly capacity times weeks in the range. Never stored |
| Estimate unit | Does not exist | `workspace.estimate_unit` points or hours. Changing it does not convert estimates. Default 10 pts or 40 h per person per week |
| Time off | Does not exist | Not in v1. Capacity is edited by hand for a week |

## Backend needed

1. `GET /workload?from=&to=&project=&team=` returns per member: capacity, points by status, overdue, blocked, points per day. Reads only, one query.
2. `POST /tasks/move` with task ids, new owner and an undo token (reuse the undo used for proposals). Must write an activity row naming the actor.
3. `PATCH` for capacity and estimate, with the audit row.
4. `POST /workload/suggest` returns moves. First version: sort over-capacity members by overage, move 1 point tasks first, same project, to the member with most room, stop at 100%. No AI needed.
5. `POST /help-requests` for "Ask for help", which lands in the lead's Inbox as a proposal.
6. Role checks from the table above on every call, plus the private task rule.

Answers to your three questions: yes, management can see member workload by sprint, week, month, quarter and year (range switcher); yes, they can see whether each member meets their objectives (Objectives column, matrix and panel tab); yes, they can drill from Features done to the list of features each member has done, with title, project, date and size. All of it depends on the data above, which does not exist yet.

## Backend added by this round

7. `GET /workload` takes `range=sprint|week|month|quarter|year` and a date, and returns capacity scaled to the range, planned, done, features done, objectives on track and a 6 period trend.
8. `GET /workload/members/{id}/delivery?from=&to=&project=` returns features done by month and the list. `GET /workload/members/{id}/objectives` returns key results.
9. `POST /objectives/{id}/nudge` writes an Inbox item to the member and an activity row.
10. `POST /help-requests/{id}/accept` and `/decline`. Accept moves the tasks (reusing `POST /tasks/move` with its undo) and notifies the asker.
11. `PATCH /workspace/workload-settings` for unit, default capacity, feature definition and project lead visibility. Owner and admin only.

## Open questions for the owner

1. Decided: the workspace chooses points or hours, default points. Still open: when a workspace switches unit, are old estimates left as they are (boards assume yes)?
2. Decided: capacity is per person. Boards use 10 pts or 40 h per week, part-time members set by hand in the bulk dialog.
3. Does a project lead count as a "manager" here, or only owner and admin?
4. Should a move ask the new owner to accept (like a proposal) or just happen with Undo? Boards show just happen.
5. Should overdue tasks count in the load? Boards count them, in the "Late" column.
6. Rebalance suggestions: same project first (boards) or skills first?
7. The brief's example named "Linh". She is not in FACTS, so the boards use Tomás Silva (60% load, 40% free).
8. Should Nudge be visible to the member as a reminder only, or also show in the activity log that a manager sent it? Boards show it in Inbox only.
9. For Features done, is it type Feature or a label? The Settings card lets the owner choose.
10. Does "meets objectives" mean on track (boards) or a score at the end of the range? Boards use on track, at risk and achieved at check-in time.

## Invented values

Quarter numbers (planned, done, features, trend), all key results and percents, objective names beyond the three in the Okr boards, the 12 features Priya finished in Q4, hours data (the points data times 2) and the part-time capacities (Hana 32 h, Clara 24 h) are made up for the boards. Overdue and blocked counts match FACTS.

## Not checked

Boards were rendered in headless Edge at their widths and read by me. The new boards exist at 1440 only, except the updated team and member panel boards, which also exist at 1024. The 390 boards were not updated: they have no range switcher, Objectives or Delivery view. Nothing was run in BrowserOS Neo or on the Pi, and the app has none of this yet. Drag, hover and keyboard behaviour are drawn, not tested.
