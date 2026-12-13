# FACTS-E1: sample facts added by section E1

Round 2, 2026-12-03, after critic E1 and rulings D112 to D122. These add to `design/FACTS.md`, `FACTS-A.md`, `FACTS-B.md`, `FACTS-C.md` and `FACTS-D.md` and change no number in them. "Derived" rows are arithmetic on those files. "New" rows are invented sample data. Boards show Thursday 2026-12-03 at 09:00 for Maya Okafor unless a board names another person (D1, D26).

## 1. View menu (derived)

The views are entries of 1 menu button on the toolbar (D117). A count is the number of task rows that the view shows (rule 18).

| View | Count | How |
| --- | --- | --- |
| All work | none | The project has 76 tasks (`FACTS.md`). With "Completed tasks: Past week" the list draws 35 open and 4 done tasks, which is 39 rows, so the entry has no count |
| Mine | 5 for Maya, 6 for Priya | `FACTS-B.md` section 5, open tasks in Meridian |
| Overdue | 2 | `FACTS.md` |
| Blocked | 3 | `FACTS.md` |
| M3 by owner | 8 | A view saved by Maya on Mon 30 Nov and shown to everyone (new). Board, grouping "Owner", filter "Milestone is M3 Booking flow", completed tasks "None" |

The columns of "M3 by owner" are Daniel Reyes 2, Maya Okafor 1, Priya Nair 2 and Tomás Silva 3. They are the 8 open tasks of `FACTS-B.md` section 3.

## 2. Default display per layout (new)

| Setting | List | Board | Timeline |
| --- | --- | --- | --- |
| Grouping | Milestone | Status | Milestone |
| Sub-grouping | None | None | None |
| Ordering | Needs action | Due date, ascending | No setting. Rows are in date order, by start and then by due date |
| Show | Features and tasks | Tasks only | Features and tasks |
| Completed tasks | Past week | Past week | Past week |
| Show empty groups | Off | Off | Off |
| Properties | Owner, Due, Feature, Sub-tasks, Source | The same | Owner, Source |

"Past week" is the 7 days that end today: Fri 27 Nov to Thu 3 Dec.

The 7 property chips are Owner, Due, Feature, Milestone, Sub-tasks, Source and Priority. "Milestone" and "Priority" are off (D119). No sample task has a priority, so every task reads "No priority" in the panel.

The toolbar has 5 controls (D117). Their planned widths are 140 px for the view menu, 240 px for the layout switch, 88 px for "Filter", 100 px for "Display" and 88 px for "Select", with 4 gaps of 8 px. The sum is 688 px. With icons only for the last 3 it is 544 px, and with the layout switch as 1 menu button of 80 px it is 384 px. All are estimates.

## 3. Board columns (counts from `FACTS.md`, new names marked)

Each column is in due date order. An item's third line starts with its feature, or with the milestone for a stand-alone task. An overdue item shows "Overdue 2 days" or "Overdue 3 days" in place of its date.

**To do 23.** The first 7 items, which fill the column at 1440 by 900:

| Task | Owner | Due | Feature | Kind |
| --- | --- | --- | --- | --- |
| Error states for slot picker | Daniel Reyes | Tue 1 Dec, overdue 2 days | Slot picker | `FACTS-B.md` |
| Write SMS reminder copy | Maya Okafor | Tue 8 Dec | SMS reminders | `FACTS-B.md` |
| Plan the M4 kickoff | Maya Okafor | Mon 14 Dec | M4 Records and messaging | `FACTS-B.md` |
| Draft the records view test cases | Priya Nair | Wed 16 Dec | Patient records view | `FACTS-B.md` |
| Staff role list screen | Daniel Reyes | Fri 18 Dec | Staff admin | new |
| Message composer | Tomás Silva | Mon 21 Dec | Secure messaging | new |
| Invite staff flow | Daniel Reyes | Tue 22 Dec | Staff admin | new |

The 2 new "Staff admin" tasks are its 2 "To do" tasks in `FACTS-D.md` section 4. "Message composer" is 1 of the 4 "To do" tasks of "Secure messaging".

**In progress 9.**

| Task | Owner | Due | Feature | Kind |
| --- | --- | --- | --- | --- |
| Booking confirmation email | Tomás Silva | Mon 30 Nov, overdue 3 days | Booking form and confirmation | `FACTS-B.md` |
| Send revised booking screens to Lukas | Daniel Reyes | Thu 3 Dec | M3 Booking flow | `FACTS-B.md` |
| Fix the timezone bug in slot picker | Priya Nair | Fri 4 Dec | Slot picker | `FACTS-B.md` |
| Set up staging data for clinic staff test | Tomás Silva | Wed 9 Dec | M3 Booking flow | `FACTS-B.md` |
| Build reschedule and cancel screens | Priya Nair | Fri 11 Dec | Reschedule and cancel | `FACTS-B.md` |
| Staff admin layout | Daniel Reyes | Thu 17 Dec | Staff admin | new |
| Records access log | Tomás Silva | Fri 18 Dec | Patient records view | new |
| Message encryption at rest | Tomás Silva | Tue 5 Jan | Secure messaging | new |
| Records list view | Priya Nair | Fri 8 Jan | Patient records view | `FACTS-B.md` |

Checks. M3 has 5 and M4 has 4, as in `FACTS-B.md` section 2. "Patient records view" has 2, "Secure messaging" 1 and "Staff admin" 1, as in `FACTS-D.md` section 4. No new task belongs to Maya or Priya, so their counts of 5 and 6 stand.

**Blocked 3.** Connect clinic calendar API (Tomás Silva, Tue 15 Dec, Clinic calendar sync). Patient records API contract (Priya Nair, Mon 21 Dec, Patient records view). Message retention rules (Maya Okafor, Wed 23 Dec, Secure messaging). All from `FACTS-B.md` section 3.

**Done 41.** 4 were done in the past week, newest first. Under them is the row "37 older".

| Task | Owner | Done | Feature | Kind |
| --- | --- | --- | --- | --- |
| Booking form validation | Daniel Reyes | Wed 2 Dec, 15:40 | Booking form and confirmation | `FACTS-B.md` section 6 |
| Slot picker loading state | Priya Nair | Wed 2 Dec, 11:05 | Slot picker | `FACTS-B.md` section 6 |
| Write the M3 kickoff notes | Maya Okafor | Mon 30 Nov, 09:20 | M3 Booking flow | The day and time are new |
| Keyboard and screen reader pass for slot picker | Daniel Reyes | Fri 27 Nov | Slot picker | The done day is new and equals its due date |

The 2 tasks done since the last meeting are still the 2 of Wed 2 Dec. The other 2 were done before that meeting.

## 4. Date ranges (new)

A start is the first day of the range in the "Due" picker (D116). A person sets it, by picking a range or by pressing "Set start to today". No rule fills it. The 6 starts in M3 keep the days of round 1.

| Task in M3 | Start | Due | On the timeline |
| --- | --- | --- | --- |
| Booking confirmation email | Mon 23 Nov | Mon 30 Nov | Bar of 8 days in `--danger`, stripe to today |
| Connect clinic calendar API | Tue 24 Nov | Tue 15 Dec | Bar of 22 days, "Blocked" |
| Build reschedule and cancel screens | Thu 26 Nov | Fri 11 Dec | Bar of 16 days |
| Fix the timezone bug in slot picker | Tue 1 Dec | Fri 4 Dec | Bar of 4 days |
| Send revised booking screens to Lukas | Wed 2 Dec | Thu 3 Dec | Bar of 2 days |
| Set up staging data for clinic staff test | Wed 2 Dec | Wed 9 Dec | Bar of 8 days |
| Error states for slot picker | none | Tue 1 Dec | Diamond in `--danger`, stripe of 2 days |
| Write SMS reminder copy | none | Tue 8 Dec | Diamond |

Bar lengths count both end days. "Connect clinic calendar API" was started 2 days before Tomás set it to "Blocked" on Thu 26 Nov (`FACTS-B.md` section 3).

M4 has 7 bars. The 4 tasks in progress were started, and their owners planned the 3 "To do" tasks as ranges. All 7 starts are new.

| Task in M4 | Status | Start | Due | Bar |
| --- | --- | --- | --- | --- |
| Staff admin layout | In progress | Mon 30 Nov | Thu 17 Dec | 18 days |
| Records list view | In progress | Mon 30 Nov | Fri 8 Jan | 40 days |
| Records access log | In progress | Tue 1 Dec | Fri 18 Dec | 18 days |
| Message encryption at rest | In progress | Wed 2 Dec | Tue 5 Jan | 35 days |
| Staff role list screen | To do | Mon 14 Dec | Fri 18 Dec | 5 days |
| Message composer | To do | Mon 14 Dec | Mon 21 Dec | 8 days |
| Invite staff flow | To do | Wed 16 Dec | Tue 22 Dec | 7 days |

So the timeline has 13 bars: 6 in M3 and 7 in M4. Every other open task with a due date is a diamond.

The M3 header bar spans its tasks, from Mon 9 Nov to the milestone's date, Fri 18 Dec. That is 40 days, or 640 px at "Month". Its last task is due on Tue 15 Dec, which is before the milestone's date. The M3 diamond in the header lane stays on Fri 18 Dec, with the hollow diamond "Proposed 22 Dec" beside it. The milestone bars of the project home keep the dates of `FACTS-B.md` section 7.

Feature lines, from the first start to the last due date of their tasks. Each reads its count and then "dates from tasks", for example "4 of 6, dates from tasks". The line of "Booking form and confirmation" ends on Mon 30 Nov with 1 task open, so a late stripe runs on to today, Thu 3 Dec.

| Feature | From | To | Count |
| --- | --- | --- | --- |
| Slot picker | Mon 9 Nov | Fri 4 Dec | 4 of 6 |
| Booking form and confirmation | Mon 16 Nov | Mon 30 Nov | 3 of 4 |
| Clinic calendar sync | Tue 17 Nov | Tue 15 Dec | 2 of 3 |
| Reschedule and cancel | Mon 23 Nov | Fri 11 Dec | 3 of 4 |
| SMS reminders | Wed 25 Nov | Tue 8 Dec | 1 of 2 |

No line starts before the M3 header bar, because that bar starts with the first task on Mon 9 Nov. "Slot picker" was added on that day (`FACTS-D.md` section 5).

"No dates (2)" sits under M5 Launch. 2 of its 9 "To do" tasks have no due date yet: "Write the release notes", in "Launch readiness", and "Plan the launch retro", the 1 stand-alone task of M5. Both are owned by Tomás Silva (new).

## 5. Timeline sizes (derived)

The project is 117 days (`FACTS-B.md` section 1).

| Zoom | Pixels per day | Whole project | Days in an 852 px track (1440) | Days in a 516 px track (1024) |
| --- | --- | --- | --- | --- |
| Week | 44 | 5,148 px | 19 | 11 |
| Month | 16 | 1,872 px | 53 | 32 |
| Quarter | 5 | 585 px | 117, all of it | 103 |

The pixel steps are Orbit's (`features/tasks/timeline/timelineLib.ts`, line 8).

The project runs from Mon 19 Oct 2026 to Fri 12 Feb 2027 (`FACTS-B.md` section 1). At 1024 "Quarter" opens at Mon 19 Oct and its 103 days end on Fri 29 Jan. The other 3 track widths are 492 px (1440, panel open) and 352 px (1024, panel open), which show 98 and 70 days at "Quarter".

The timeline's name cell holds the 44 px status button and the title. The title has 236 px in a 280 px column, 156 px in 200 px and 116 px in 160 px.

## 6. The drag every drag board uses (what-if, new)

| Board | Move | Result |
| --- | --- | --- |
| `worklist-drag-1440` | Maya drags "Send revised booking screens to Lukas" onto "Booking form and confirmation" | The task joins the feature the AI suggested (`FACTS-D.md` section 7). The feature would read "3 of 5" |
| `workboard-drag-1440` | Priya drags "Fix the timezone bug in slot picker" from "In progress" to "Done" | The slot shows above "Booking form validation". Counts on the board do not change until the drop |
| `workboard-blocked-reason-1440` | Tomás drops "Set up staging data for clinic staff test" on "Blocked" | The field asks "What is it waiting for?" |
| `worktimeline-drag-1440` | Tomás moves the bar of "Set up staging data for clinic staff test" by 1 day | Start Thu 3 Dec, due Thu 10 Dec. Toast: "Due date moved to Thu 10 Dec." |
| `worktimeline-set-start-1440` | Maya sets "Write SMS reminder copy" to "In progress" today | The panel shows "This task is in progress and has no start date." and "Set start to today". After the press the diamond is a bar of 6 days, Thu 3 Dec to Tue 8 Dec |
| `workboard-status-menu-1024` | Priya opens the status button on "Fix the timezone bug in slot picker" on her iPad | The C43 menu lists the 4 statuses. This is the move by touch (D58, D118) |

All drag boards are at 1440 with a mouse (D118). No count on any other board changes (D26).

"Error states for slot picker" was due on Tue 1 Dec and has no start. If Daniel starts it today, "Set start to today" is not offered, because the start would be after the due date. It stays a diamond with its stripe of 2 days.

## 7. Filter board (derived)

`worklist-filter-1440` shows "Owner is Priya Nair" for Maya. It lists Priya's 6 open tasks in Meridian (`FACTS-B.md` section 5) and "Slot picker loading state", done in the past week. Maya is in the 1:1 with Priya, so she sees the quote on "Draft the records view test cases". Tomás, with the same filter, sees that task with "From a private 1:1".

## 8. The "AI off" boards (what-if, from `FACTS-D.md` section 11)

`worklist-display-ai-off-1440`, `workboard-ai-off-1440` and `worktimeline-ai-off-1440` show Thu 3 Dec at 09:00 as if no model had ever run. The 76 tasks, the 4 column counts and the 13 bars are the same. No row, item or bar has the "AI" badge. Every task is typed, so "Source" is not drawn: "Display" has 6 property chips and "Filter" has 6 fields. The hollow diamond "Proposed 22 Dec" is absent, because items 5 to 7 do not exist. The sidebar reads "Inbox" with no count.

## 9. The guest and "no access" boards (derived)

`worklist-guest-1024` shows Lukas the 7 rows of `Tasks.md` section "Guest": the C16 row "Confirm the list of clinic test users" with "Accept task", his 4 open tasks, and items 5 and 7 with the "Proposed" badge. The link reads "Tasks" (D88). No toolbar, no feature name and no layout switch are drawn (D91, D112).

`worklist-guest-view-link-1024` shows the same 7 rows under the line "This view is for project members. These are your tasks."

`workviews-no-access` shows Tomás a link to a view that Maya did not show to everyone. It reads "This view is private." with the button "Open All work". The view's name is not shown. This private view is new and has no name on any board.

## 10. The "Workstream" board (from `FACTS-D.md` section 10)

`worklist-display-workstream-1440` shows the Hiring project with the popover open. "Show" reads "Workstreams and tasks", "Grouping" offers "Workstream", and the chip reads "Workstream".
