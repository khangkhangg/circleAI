# My tasks

New in round 2 (D35). Parts are from `design/COMPONENTS.md`. Facts are from `FACTS-B.md` sections 3 to 5 and `FACTS-C.md`. Roles follow `_cross-A.md` section 4. The boards show Priya Nair on Thu 3 Dec at 09:00.

1. **Who.** Priya opens it each morning on her laptop, and on her phone for a quick check. It is where a member lands when the Inbox has nothing to decide. The one decision is "is this mine, and what do I do first" (`_cross-A.md` section 1).

2. **First screenful.** Tasks that came from meetings in the last 7 days are on top, each with its quote and "Undo". Under them are her other open tasks by project. New tasks lead because wrong owners are the first complaint about these tools (research 03, section 3), and Priya should catch one before she starts work.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Header | Name the page, 1 primary button | `--t-h2` title, C1 | "My tasks", "7 open", "New task" |
| 2 | From meetings | Check what the AI gave me | C31, 2-line C7 rows with C13, C15 chip and "Undo" | "From meetings this week", "2". Row 1: "Draft the records view test cases", "New", "Applied by AI", chip "You, Mon 30 Nov", "16 Dec", "Undo". Row 2: "Fix the timezone bug in slot picker", "Applied by AI", chip "You, 10:14", "4 Dec", "Undo" |
| 3 | By project | Everything else I owe | C9 per project, C7 rows with C43 | "Meridian patient portal, 4 more", "Hiring, 1" |
| 4 | Task panel | Check, change, undo | C19 | Same panel as `Tasks.md` |

A task shows once. The 2 tasks in section 2 are not repeated in section 3, so 2 plus 4 plus 1 is the 7 in the header and in the sidebar.

Rows in section 3 are ordered overdue first, then by due date. Each row has the status button, the title, the due date and the milestone. There is no owner column, because every row is mine.

Left out: filters, chips, views, a "Done" list and a calendar. Done tasks are in the project's `Tasks.md` under "Done".

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Status button | C43, 44 px | The status, in 2 clicks | |
| Undo | Quiet button on each row of section 2 | Removes the AI's task. 1 click, because the item is on screen (D4) | Until a person edits or finishes the task (D18) |
| Quote chip | Chip | Opens the proof in the panel | |
| Row | Row | Opens the task panel | Closed |
| New task | Primary button | Opens the panel with an empty title. Owner is me, and "Project" is a required menu | |
| Project header | Toggle | Shows that project's rows | All open |

5. **Interactions.** "Undo" removes the task and shows the toast "Task removed." with "Restore". Opening a task clears its "New" mark. After 7 days, or once a person edits it, a task moves from section 2 to its project in section 3.

| Usable width | Section 3 template | What hides |
| --- | --- | --- |
| 1132 (1440, panel closed) | `44px 1fr 150px 220px`, title 670 px | Nothing |
| 716 (1024, panel closed) | `44px 1fr 130px 180px`, title 314 px | Nothing |
| 692 (1440, panel open) | `44px 1fr 130px`, title 470 px | Milestone |
| 512 (1024, panel open) | `44px 1fr 120px`, title 300 px | Milestone |

Rows in section 2 keep the title on line 1 and put the badge, the chip, the date and "Undo" on line 2 at every width.

6. **State boards.** `mytasks-default-1440`, `mytasks-default-1024`, `mytasks-panel-1440` (item 1 with full proof), `mytasks-panel-1024`, `mytasks-undone` (toast with "Restore"), `mytasks-maya-1440` (8 open in 2 projects, section 2 holds "Write SMS reminder copy" and "Plan the M4 kickoff"), `mytasks-none-from-meetings` (no section 2), `mytasks-empty` (C24: "Nothing on your list", "Tasks you take on in a meeting show here with the words you said."), `mytasks-loading`, `mytasks-error`, `mytasks-guest-1024` (Lukas: "Waiting on you 1" with a C16 row and "Accept task", then "No tasks yet"), `mytasks-phone-390` (sections 2 and 3 as 2-line rows, panel as C40, C39 at the bottom).

7. **Edge cases.** One task shows 1 row under its project. With 500 tasks the list is virtual and projects after the first 3 start closed. A long title is cut on 1 line and its badges stay. With text 40 percent longer, line 2 of a section 2 row wraps and "Undo" moves to a third line.

A task from a 1:1 shows its quote to its owner, because she is 1 of the 2 people. A task the lead accepted for me shows "Accepted for you by Maya Okafor" and "Undo" (D3).

8. **Data.** Priya's 7 tasks, her 0 overdue and the "New" mark are in `FACTS-B.md` sections 4 and 5. Maya's 8 are in section 5. The time 10:14 is in `FACTS.md`.

9. **Rival row.** Orbit: none as its own screenshot. The nearest is `web-home.webp`, which lists "Due this week", and the "My tasks" entry in `web-list.webp`. Paca: `home-dashboard-project-list.png`. Orbit has "My tasks", "This week", "My week", "Overdue" and "Due soon" as 5 saved lists. Paca's home has "My Tasks", "Waiting tasks" and a "Due Soon" column (study 05 section 6).

CircleAI is better in 2 ways. A task from a meeting shows the words that made it mine and can be undone in 1 click from the list, and neither rival has a source for a task. It is 1 list where Orbit has 5.

The rivals are better in 2 ways. Orbit's 5 lists answer "what is due this week" directly. Paca's "Waiting tasks" shows my stale work.

10. **Rejected.** The project's task table with the "Mine" switch as the only personal view, because Priya works in more than 1 project. A row of chips for "Today", "This week" and "Later", because the due order already says it.

11. **Backend.**

From the base app: my open tasks across projects, with status, due date, milestone and project.

From the CircleAI service: which of them came from a meeting in the last 7 days, their proof, their "New" mark, and proposals that wait for me as a guest.
