# FACTS-D: sample facts added by section D

Round 3, 2026-12-03. These add to `design/FACTS.md`, `FACTS-A.md`, `FACTS-B.md` and `FACTS-C.md` and change no number in them. "Derived" rows are arithmetic on those files. "New" rows are invented sample data. Boards show Thursday 2026-12-03 at 09:00 for Maya Okafor unless a board names another person or moment (D1, D26). Changes from rounds 1 and 2 are in `design/LOG.md`. Rulings D80 to D110 are applied. Start dates are in `FACTS-E1.md` section 4 and template contents in `FACTS-E2.md`, and this file repeats neither.

## 1. What counts (D71)

| Level | Counted as | Sample |
| --- | --- | --- |
| Project | Done tasks over tasks | 41 of 76 (54%) |
| Milestone | Done tasks over tasks in its features, plus its stand-alone tasks | M3: 14 of 22 |
| Feature | Done tasks over its tasks | Slot picker: 4 of 6 |
| Task | Its own status. It also shows done sub-tasks over sub-tasks | "Fix the timezone bug in slot picker": In progress, 2 of 3 |
| Sub-task | Done or not done | |

A feature is not a task and a sub-task is not a task. Neither is in the 76. So every count in the earlier files stays as it is.

## 2. Features per milestone (new)

| Milestone | Features | Tasks in features | Stand-alone tasks | Sum | `FACTS.md` |
| --- | --- | --- | --- | --- | --- |
| M1 Discovery | 2 | 9 | 2 | 11 | 11 |
| M2 Design system | 3 | 16 | 0 | 16 | 16 |
| M3 Booking flow | 5 | 19 | 3 | 22 | 22 |
| M4 Records and messaging | 3 | 16 | 2 | 18 | 18 |
| M5 Launch | 2 | 8 | 1 | 9 | 9 |
| Sum | 15 | 68 | 8 | 76 | 76 |

M1 has "Clinic interviews" (5 of 5) and "Project brief and scope" (4 of 4). M2 has "Tokens and type" (5 of 5), "Core components" (8 of 8) and "Booking patterns" (3 of 3). All 5 are done.

## 3. M3 Booking flow: 5 features and 3 stand-alone tasks (new grouping of the 22)

| Feature | Owner | Done | Open tasks (`FACTS-B.md` section 3) | State | Last open task due |
| --- | --- | --- | --- | --- | --- |
| Booking form and confirmation | Daniel Reyes | 3 of 4 | Booking confirmation email (Tomás, overdue 3 days) | At risk, 1 task overdue | 30 Nov |
| Slot picker | Priya Nair | 4 of 6 | Error states for slot picker (Daniel, overdue 2 days). Fix the timezone bug in slot picker (Priya, 4 Dec) | At risk, 1 task overdue | 4 Dec |
| Clinic calendar sync | Tomás Silva | 2 of 3 | Connect clinic calendar API (Tomás, blocked, 15 Dec) | At risk, 1 task blocked | 15 Dec |
| SMS reminders | Maya Okafor | 1 of 2 | Write SMS reminder copy (Maya, 8 Dec) | In progress | 8 Dec |
| Reschedule and cancel | Priya Nair | 3 of 4 | Build reschedule and cancel screens (Priya, 11 Dec) | In progress | 11 Dec |
| Stand-alone tasks | | 1 of 3 | Send revised booking screens to Lukas (Daniel, today). Set up staging data for clinic staff test (Tomás, 9 Dec) | | |
| Sum | | 14 of 22 | 8 open | 3 at risk, 2 in progress | |

Checks. Done: 3 + 4 + 2 + 1 + 3 + 1 = 14. Open: 1 + 2 + 1 + 1 + 1 + 2 = 8. In progress 5, blocked 1 and to do 2 are the same 8 tasks as in `FACTS-B.md` section 2.

The order in the table is the default order on screen, which `WorkViews.md` calls "Needs action": at risk first, the longest overdue on top, then by the last open task's due date, then stand-alone tasks. So "SMS reminders" (8 Dec) stands before "Reschedule and cancel" (11 Dec).

"Last open task due" shows in the feature panel and on the feature page only. The list leaves the "Due" cell of a feature empty.

The 2 tasks done since the last meeting sit in features. "Booking form validation" is in "Booking form and confirmation", and "Slot picker loading state" is in "Slot picker". The done stand-alone task is "Write the M3 kickoff notes" (Maya).

Rows on the default work board, with the chip "Open" on (new, a plan until `WorkViews.md` fixes the row heights):

| Row | Count |
| --- | --- |
| M3 header | 1 |
| 5 feature rows | 5 |
| Open tasks of the 3 features at risk, which are open | 4 |
| 2 open stand-alone tasks | 2 |
| "New feature" row | 1 |
| M4 and M5 headers, closed | 2 |
| Sum | 15 rows |

With a 56 px page header, the 48 px toolbar of `WorkViews.md` and a 32 px column header, 15 rows of 40 px end at 736 px at 1440. At 1024 the header and the toolbar are 56 px each and the rows 48 px, so the 13 rows of M3 end at 768 px and the 2 closed headers are below.

The closed M4 header reads "3 features, 2 tasks" and "2 blocked". The closed M5 header reads "2 features, 1 task".

With the chip "Blocked 3" on, M3 and M4 are open and 3 task rows show: "Connect clinic calendar API" under "Clinic calendar sync", "Patient records API contract" under "Patient records view" and "Message retention rules" under "Secure messaging" (D87).

## 4. M4 and M5 (new grouping)

| Milestone | Feature | Owner | Tasks | In progress | Blocked | To do | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M4 | Patient records view | Priya Nair | 0 of 7 | 2 | 1 | 4 | In progress, "Blocked 1" |
| M4 | Secure messaging | Tomás Silva | 0 of 6 | 1 | 1 | 4 | In progress, "Blocked 1" |
| M4 | Staff admin | Daniel Reyes | 0 of 3 | 1 | 0 | 2 | In progress |
| M4 | Stand-alone tasks | | 0 of 2 | 0 | 0 | 2 | |
| M4 | Sum | | 0 of 18 | 4 | 2 | 12 | as `FACTS.md` (D10) |
| M5 | Launch readiness | Maya Okafor | 0 of 5 | 0 | 0 | 5 | Not started |
| M5 | Client handover | Maya Okafor | 0 of 3 | 0 | 0 | 3 | Not started |
| M5 | Stand-alone tasks | | 0 of 1 | 0 | 0 | 1 | |
| M5 | Sum | | 0 of 9 | 0 | 0 | 9 | as `FACTS.md` |

Named tasks from `FACTS-B.md` section 4: "Records list view", "Draft the records view test cases" and "Patient records API contract" are in "Patient records view". "Message thread view" and "Message retention rules" are in "Secure messaging". "Plan the M4 kickoff" is a stand-alone task in M4. "Launch checklist review" is in "Launch readiness" and "Client sign-off meeting" is in "Client handover".

The 8 feature names of M3 and M4 map to the 6 scope lines in `FACTS.md`. Booking has 3 features, and the other 5 lines have 1 each.

D89 makes a feature and its milestone "At risk" for an overdue task in any milestone, and for a blocked task in the current milestone only. No task in M4 or M5 is overdue: the 2 overdue tasks are both in M3. So M4 stays "Started" and its 2 blocked tasks show "Blocked 1" on their feature. The first M4 date to pass is "Patient records API contract" on Mon 21 Dec.

The sample at 09:00 cannot show the widened rule, so 1 board is a what-if. `feature-later-milestone-overdue-1440` shows Tue 22 Dec: "Patient records API contract" is still blocked and is overdue 1 day, so "Patient records view" reads "At risk", "1 task overdue", and M4 reads "At risk" too.

## 5. The feature every feature board uses: Slot picker (new)

| Fact | Value |
| --- | --- |
| Owner | Priya Nair |
| Milestone | M3 Booking flow, due Fri 18 Dec |
| Added | Mon 9 Nov by Maya Okafor |
| Progress | 4 of 6 tasks done |
| State | At risk, 1 task overdue |
| Last open task due | Fri 4 Dec |
| Doc | "Product requirements (PRD)", from the feature template "Product feature" of `Templates.md`, written by Daniel Reyes, last edited Wed 25 Nov by Daniel Reyes |
| Start of item 1 | Tue 1 Dec (`FACTS-E1.md` section 4) |
| Requirements with a task | 4 of 5: requirements 1, 3, 4 and 5 |

| Task | Owner | Due | State | Added by |
| --- | --- | --- | --- | --- |
| Error states for slot picker | Daniel Reyes | Tue 1 Dec | To do, overdue 2 days | Maya, from requirement 4 of the PRD |
| Fix the timezone bug in slot picker | Priya Nair | Fri 4 Dec | In progress, 2 of 3 sub-tasks | AI, item 1 |
| Slot picker loading state | Priya Nair | Wed 2 Dec | Done, Wed 2 Dec, 11:05 | Priya, from requirement 3 |
| Keyboard and screen reader pass for slot picker | Daniel Reyes | Fri 27 Nov | Done | Daniel, from requirement 5 |
| Load free slots from test data | Priya Nair | Fri 20 Nov | Done | Priya, from requirement 1 |
| Slot picker layout | Daniel Reyes | Fri 13 Nov | Done | Daniel |

Requirement 2 has no linked task at 09:00. Item 1 is the work for it, and its description says so in words. The AI suggests the link on item 1: "AI suggests a link to requirement 2 of the PRD: both name the clinic's timezone." with the button "Link to requirement". When Priya takes it, the header reads "5 of 5". With the AI off there is no suggestion, and Priya links by hand from the task's More menu.

The PRD on the boards, in full:

> **Problem.** Patients book by phone today. They cannot see free times, so they call again when a time does not suit.
>
> **Who it is for.** Patients of Meridian Clinic, on a phone. Front desk staff see the booking in their calendar.
>
> **Goal.** A patient picks a free time in 3 taps or fewer.
>
> **Not in this feature.** Reschedule and cancel, which is its own feature. Billing, which is out of scope.
>
> **Requirements.**
> 1. Show free slots for the next 14 days.
> 2. Show every time in the clinic's timezone, and say so under the list.
> 3. Show a loading state while slots load.
> 4. Show an error state when slots cannot load, and when a slot was taken a moment ago.
> 5. The picker works with a screen reader and at 200% text size.
>
> **Open questions.** Which time does a slot show on the day the clocks change?

Requirement 2 carries a proof chip, which Daniel made on Wed 25 Nov with "Link a decision". It comes from the second decision of the weekly sync of Tue 24 Nov: "Slots show in the clinic's timezone", said by Lukas at 10:22 as "Show every slot in the clinic's time, not the patient's." That meeting has 2 decisions in `FACTS-B.md` section 8, and the other one added SMS reminders to scope. The words and the time 10:22 are new.

"From meetings" on the feature page has 2 rows: the sync of Tue 1 Dec with 1 task (item 1, Priya, 10:14), and the sync of Tue 24 Nov with 1 decision (Lukas, 10:22).

The feature's activity uses 4 lines that are already in `FACTS-B.md` section 10: Maya's comment (Wed 2 Dec, 16:20), "Slot picker loading state" done (Wed 2 Dec, 11:05), "Error states for slot picker" became overdue (Wed 2 Dec, 00:00), and the AI added item 1 (Tue 1 Dec, 10:49).

Moving "Slot picker" to M4 is the sample for the move dialog. It would read "M3 goes from 14 of 22 to 10 of 16. M4 goes from 0 of 18 to 4 of 24."

## 6. The task every task-page board uses (new sub-tasks)

"Fix the timezone bug in slot picker", Priya Nair, In progress, due Fri 4 Dec, feature "Slot picker". Proof and times are in `FACTS.md` and `FACTS-C.md`.

| Sub-task | State | Who and when |
| --- | --- | --- |
| Reproduce the bug with a clinic in another timezone | Done | Priya, Tue 1 Dec |
| Store slot times in the clinic's timezone | Done | Priya, Wed 2 Dec |
| Check the daylight saving case | Not done | Added by Priya on Wed 2 Dec at 16:35, after Maya's comment of 16:20 |

All 3 sub-tasks have the task's owner, Priya. No sub-task in the sample has another owner, so no "My tasks" count changes (D87).

Sub-task changes are logged on the task only. They add no line to the project feed, so the 13 lines in `FACTS-B.md` section 10 stand.

The description on the board reads: "Slots show in the patient's phone timezone. A patient who books from another timezone sees the wrong hour. Requirement 2 of the PRD says every time is in the clinic's timezone." It is plain text with no template. The board `task-page-doc-1440` is a what-if: "Connect clinic calendar API" with the task template "Bug" of `Templates.md`, whose headings are "What happens", "What should happen" and "Steps to see it", and whose 3 starter sub-tasks are "Reproduce it", "Fix it" and "Test the fix".

Maya, Daniel and every reader but Priya read the proof of item 1 as "Applied by AI. Priya said this about her own work." and "Undo ended when Priya started the task." (D101).

## 7. Where the AI put the tasks it made (new)

| # | Item | Feature | How |
| --- | --- | --- | --- |
| 1 | Fix the timezone bug in slot picker | Slot picker | Applied with the task. Priya said "slot picker" |
| 2 | Send revised booking screens to Lukas | None yet | Stand-alone in M3. The AI suggests "Booking form and confirmation" and says "It also fits Slot picker" |
| 3 | Write SMS reminder copy | SMS reminders | Applied with the task. Maya said "SMS reminder copy" |
| 4 | Set up staging data for clinic staff test | None | Stand-alone in M3. No feature fits, so the AI suggests none |
| 5 | Review accessibility of the booking form | Booking form and confirmation | Part of the proposal. The Inbox panel shows the line "Feature: Booking form and confirmation" |
| 6 | Confirm the list of clinic test users | None | Part of the proposal: "No feature. A stand-alone task in M3 Booking flow." |
| 7 | Move M3 Booking flow to 22 Dec | Not a task | |
| 1:1 | Draft the records view test cases (Priya) | Patient records view | Applied with the task. Priya said "records view" in the 1:1 of Mon 30 Nov |
| 1:1 | Plan the M4 kickoff (Maya) | None | Stand-alone in M4 |

The suggestion on item 2 is a line on the task. It is not an Inbox item, so Maya's Inbox stays at 3 (`FACTS-C.md` section 4, D94).

What a reader outside the 1:1 sees (D12, D81). Daniel, Tomás and Hana see the row "Draft the records view test cases" in the breakdown of "Patient records view", with "From a private 1:1" where the quote would be. "From meetings" on that feature has no row for the 1:1 and its count leaves it out: Maya and Priya read "From meetings 1", and Daniel reads no section, because the 1:1 is the only note behind this feature. The activity line reads "AI added a task from a private 1:1" with no title of the note and no quote.

No proposal to make a feature waits at 09:00 (D80). The board `work-no-features-1440` is a what-if: the same 22 tasks of M3 with no feature, and the AI proposes 5 features as 5 rows, the first one "Group 6 tasks as Slot picker".

The boards `work-feature-proposed-1440` and `feature-proposed-1440` show the first of those 5, with its 6 task titles from section 5 and the reason "All 6 titles name the slot picker".

No breakdown from a doc waits at 09:00. 2 boards are what-ifs. On `feature-breakdown-proposed-1440` Tomás pressed "Propose tasks" on "Clinic calendar sync", which has 3 tasks. 2 rows are proposed, "Show a notice when the calendar is out of date" and "Try a failed sync again after 5 minutes", each with "Accept task" and no "Accept all". The line reads "1 requirement already has a task."

On `feature-breakdown-proposed-empty-1440` Maya added the feature "Booking accessibility" to M3 with a PRD and no task, and pressed "Propose tasks". The 4 proposed tasks have no owner and no date: "Give every field a visible label", "Read errors out to a screen reader", "Make the form work at 200% text size" and "Show errors with more than colour". The button reads "Accept all 4", and the line under it reads "M3 goes from 14 of 22 to 14 of 26." (D90). This feature is in no count on any other board.

## 8. The "change accepted" board (what-if, like the declined board in `FACTS-C.md`)

In `FACTS-A.md` Maya accepts item 7 at 14:00 in the Inbox. The board `home-accepted-1440` shows what the project home looks like if she accepts it there at 09:02, before Lukas's visit of 09:10. Counts stay as on every board (D26). It is Maya's board only, and no other person's board shows this moment.

| Fact | Value | Kind |
| --- | --- | --- |
| Accepted | By Maya Okafor, Thu 3 Dec, 09:02 | what-if |
| M3 due date | Was Fri 18 Dec, now Tue 22 Dec, 4 days later | `FACTS.md` |
| Task dates moved | 0 of the 8 open tasks in M3 | derived. A milestone date change moves no task |
| M4 and launch | M4 stays Fri 22 Jan 2027. Launch stays Fri 12 Feb 2027 | `FACTS.md`. The receipt makes no other claim about M4 (D10, D83) |
| Who is told | Daniel Reyes, Priya Nair and Tomás Silva, the 3 owners of open tasks in M3 besides Maya. Each gets 1 mention: "Maya Okafor moved M3 Booking flow to Tue 22 Dec" | D98 |
| Inbox of each of the 3 on this what-if | "Mentions" goes from 0 to 1. "To decide" does not change, so the sidebar number stays and the dot shows (`Shell.md` section 3) | `FACTS-C.md` section 4 plus 1 |
| Activity on this what-if | 14 lines: the 13 of `FACTS-B.md` section 10 and "Maya Okafor moved M3 Booking flow to Tue 22 Dec", Thu 3 Dec, 09:02, on top | derived |
| Emails sent at 09:02 | 0 | D48, D64 |
| Lukas Brandt at 09:02 | Got no message. The receipt offers "Tell Lukas" | D17 |
| Lukas Brandt at 09:03, on `home-accepted-told-1440` | Told by 1 email, after Maya pressed "Tell Lukas" | what-if |
| Lukas Brandt at 09:10, with or without the email | His project home shows M3 at 22 Dec, "Was Fri 18 Dec", with his quote of 10:27 | D37, D45 |
| `home-accepted-edited-1440` | Maya edits the date to Wed 23 Dec before she accepts. Row 1 reads "Fri 18 Dec", "Wed 23 Dec", "5 days later" | what-if, derived |
| `home-accepted-undone-told-1440` | Maya pressed "Tell Lukas" at 09:03 and "Undo" at 09:04. Row 2 reads "Lukas Brandt was told about a change at 09:03. He has not been told the date is back." | what-if, D83 |
| Maya's Inbox after the accept | 2 (items 5 and 6) | derived |
| Next change that waits for Maya | Item 6, due Mon 7 Dec, then item 5, due Thu 10 Dec. The nearest due date comes first | derived from `FACTS.md` |
| Project state after the accept | At risk, "2 tasks overdue and 1 blocked in M3 Booking flow" | D33, D89 |

The email of "Tell Lukas" has the subject "Maya Okafor has an update for you in Meridian patient portal" and 2 lines: "A milestone date changed in Meridian patient portal." and "Sign in to see it." with the link. It has no date and no meeting content (D48). The board `home-accepted-told-1440` shows 09:03.

## 9. What Lukas sees of features (D91)

No milestone and no feature is shared with Lukas at 09:00, so every guest board in sections B and C stays true. He sees milestones with counts, as before, and no feature name.

The board `feature-guest-1024` is a what-if: Maya shared "Slot picker" with him. He then sees its name, "4 of 6 tasks done" with the line "You see 1 of the 6 tasks.", the badge "At risk" with no reason (D55), the PRD as plain text with no chips (D104), and item 1, which he already sees under D45. He does not see the overdue task, "From meetings" rows outside his meetings, comments, live carets or activity.

The board `task-page-guest-owner-1024` is a what-if at 09:10, after Lukas accepted item 6. He sees the title, status, owner, due date, the proof, the body, 0 comments with the comment box and its paperclip, and no sub-tasks or activity. "After sharing" counts from Tue 1 Dec, 10:50, when Maya pressed "Tell Lukas", and no comment was made on item 6 since.

## 10. The word for the level (D92, new)

| Project | Word |
| --- | --- |
| Meridian patient portal | Feature (the default) |
| Lumen brand refresh | Deliverable |
| Hiring | Workstream |
| Q1 planning | Feature |

The 9 strings that change with the word:

| String | Feature | Deliverable | Workstream |
| --- | --- | --- | --- |
| Field label | Feature | Deliverable | Workstream |
| Count | 5 features | 5 deliverables | 5 workstreams |
| None | No feature | No deliverable | No workstream |
| New row | New feature | New deliverable | New workstream |
| Suggestion mark | Feature suggested | Deliverable suggested | Workstream suggested |
| Button | Add to feature | Add to deliverable | Add to workstream |
| Palette group | Features | Deliverables | Workstreams |
| Delete | Delete feature | Delete deliverable | Delete workstream |
| Header text | 5 features, 3 tasks | 5 deliverables, 3 tasks | 5 workstreams, 3 tasks |

The longest, "5 deliverables, 3 tasks", is 23 letters and about 160 px at 14 px, inside the 280 px name column.

The board `work-table-workstream-1024` shows the Hiring project for Priya (new). Hiring has no milestone, so its 2 workstreams sit in the group "No milestone". "Engineer hiring" has 2 of 5 tasks done and holds Priya's "Review 2 engineer applications", due Wed 9 Dec (`FACTS-B.md` section 5). "Designer hiring" has 0 of 3 and reads "Not started". The project has 2 of 8 tasks done.

The board `feature-workstream-1024` shows "Engineer hiring" for Priya, with "Workstream" in the field label and "New task" unchanged.

## 11. The "AI off" boards (D76, D97, what-if)

Each "AI off" board shows Thu 3 Dec at 09:00 as if no model had ever run in this workspace.

| Fact | With the AI off |
| --- | --- |
| Tasks | The same 76, and the same counts at every level |
| Items 1 to 4 | Typed by Maya after the meeting, on Tue 1 Dec at 10:55. Each reads "Added by Maya Okafor". No AI badge, no quote chip, no proof block |
| Items 5 to 7 | Do not exist. Maya's Inbox shows 0 to decide, and the project home has no "Needs a decision" |
| Project state | "At risk", "2 tasks overdue and 1 blocked in M3 Booking flow" (D33, D89) |
| Features of items 1 and 3 | "Slot picker" and "SMS reminders", set by Maya. The same rows as on every board |
| Item 2 | A plain stand-alone task. Its title names no feature, so no rule suggests one |
| Rule-based suggestion | The board `work-ai-off-suggested-1440` adds 1 hand-made task, "Test the slot picker on a small phone" (Daniel, no feature). It reads "Suggested because the title names this feature." with "Add to Slot picker". It is in no count |
| "From meetings" on "Slot picker" | The decision of Tue 24 Nov, which Daniel typed into the note and linked by hand, with no quote time. No row for Tue 1 Dec |
| The M3 date | Maya moves it by hand on `home-date-changed-ai-off-1440` at 09:02, with the reason "Clinic staff test is on Mon 21 Dec". The same 3 people get the mention |
| "Propose tasks" | Makes 1 proposed task per requirement line, with the line as its title |

## 12. Templates on section D boards (D99)

`Templates.md` and `FACTS-E2.md` own the templates. Section D boards use 3 of them and add none.

| Board | Template | What it fills |
| --- | --- | --- |
| `work-new-feature-template-1440` | Feature template "Product feature" on a new feature in M4 | The PRD outline and 4 starter tasks: "Design", "Build", "Test", "Write the release note" |
| `feature-new-1440` | The buttons "Product feature", "Business request", "Control", "Blank" | Nothing yet |
| `task-page-doc-1440`, `task-page-empty-body-1440` | Task template "Bug", and the buttons "Bug", "Review", "Client request", "More templates" | 3 headings and 3 sub-tasks, as in section 6 |

The new feature on `work-new-feature-template-1440` is a what-if and is in no count. With its 4 starter tasks M4 would read "0 of 22".

## Sample task links

New sample data for D236. The tasks, owners, dates and states are the ones already in this file and `FACTS-E1.md`. No count or status changes.

| # | Blocker (due) | Blocks (due) | Note |
| --- | --- | --- | --- |
| 1 | Connect clinic calendar API (Tue 15 Dec) | Fix the timezone bug in slot picker (Fri 4 Dec) | The blocker is due later, so it reads "Due after this task" |
| 2 | Fix the timezone bug in slot picker (Fri 4 Dec) | Set up staging data for clinic staff test (Wed 9 Dec) | |
| 3 | Fix the timezone bug in slot picker (Fri 4 Dec) | Build reschedule and cancel screens (Fri 11 Dec) | |

Chips: "Fix the timezone bug" reads "Waits on 1" and "Blocks 2". "Connect clinic calendar API" reads "Blocks 1". The other 2 tasks read "Waits on 1".

What-if boards. On `TaskPage-links-private-1440`, Priya may not see the blocker of link 1. On `TaskPage-links-add-1440`, Priya searches "screen" under "Blocked by", and "Build reschedule and cancel screens" would make a loop.
