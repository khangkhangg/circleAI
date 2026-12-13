# Tasks

Round 2. Parts are from `design/COMPONENTS.md`. Facts are from `FACTS.md`, `FACTS-B.md` and `FACTS-C.md`. Roles follow `_cross-A.md` section 4. This is the task list of 1 project. A person's own list across projects is `MyTasks.md`.

1. **Who.** Maya opens it when the project home says work is slipping. Priya opens it from a project to see the team's work around hers. The one decision is "which task needs action next, and who owns it".

2. **First screenful.** The table shows the 8 open tasks of M3, late ones first, with M4 and M5 closed under them. A table is the default because rule 13 asks for rows. Orbit's list (`web-list.webp`) proves the form but carries 8 items per row.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Header | Project links and the 1 primary button | C10a, C1 | "Home", "Tasks", "Notes", "Activity", "New task" |
| 2 | Filter line, 1 row | Narrow the list, pick a view | C10b, C6 switch, C44 | "Open 35", "Overdue 2", "Blocked 3", "Done 41", then "Mine", then "Table", "Board", "Timeline" |
| 3a | Table | Read, scan, change status | C8, C9, C7 with C43 | Columns "Task", "Owner", "Due". Groups "M3 Booking flow, 8 open, due 18 Dec", "M4 Records and messaging, 18 open", "M5 Launch, 9 open" |
| 3b | Board | See work by state | 4 lists of 2-line C7 rows under C9 headers | "To do 23", "In progress 9", "Blocked 3", "Done 41" |
| 3c | Timeline | See due dates against milestones | C9 milestone headers with C45 rows under them | "Weeks", "Months", "Today, 3 Dec", "Proposed 22 Dec" |
| 4 | Task panel | Check, change, undo | C19 with C5, C4, C15, C29 | See below |

The filter line is 1 row, so the first task starts 56 px lower than the header at 1440, and 2 rows of tabs are gone.

On the board the chips are "All 76" and "Overdue 2", because the 4 lists already split by state. The "Done" list shows the 5 newest and the link "All 41". The board has no card boxes, only rows (rule 13).

The timeline has 1 row per task under its milestone header (D34). Each task has a diamond on its due date, and each milestone has a bar with its count. "Months" draws 6 px per day and "Weeks" draws 24 px per day. The strip scrolls sideways and opens with today one third from the left. A tap on a row opens the panel, and dates change there, where the reason is stored.

A task the reader has not opened shows "New" after its title. With "Mine" on, new tasks sort first.

The task panel shows, from the top: the title, then "Status", "Owner", "Due" and "Milestone", then the proof, then "Details", then comments. For item 1 the proof reads "Applied by AI. You said this about your own work.", the quote "I'll fix the timezone bug in the slot picker by Friday.", "Priya Nair, Tue 1 Dec, 10:14", "Meridian weekly sync", "Play 10 seconds", "Undo" and "Undo removes this task." Under "Due" the help line says "by Friday: Fri 4 Dec".

Left out: task IDs, priority, labels, sub-tasks, saved views, a Display menu, column sorting, start dates, drag on the timeline and Scrum words.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Filter chips | Chips, 1 on | Which tasks show | Open |
| Mine | Switch | Only my tasks, joined with the chip | Off |
| View switch | 3 joined buttons | Table, board or timeline | Table |
| Zoom | 2 joined buttons, timeline only | Weeks or months | Months |
| Status button | C43 in each row, 44 px | The status, in 2 clicks | |
| Group header | Toggle | Shows a milestone's rows | The first milestone with open tasks is open |
| New task | Primary button | Opens the panel with an empty title in focus. Owner is me | |
| Owner, Milestone | Menus in the panel | That field, saved at once | |
| Due | Date field | The date. A change asks "Why?" in 1 optional line | |
| Undo | Quiet button in the proof | Removes the AI's task or change | Owner and lead, until a person edits or finishes the task (D18) |
| More | Icon button in the panel | "Share with guest", "Delete" | |

5. **Interactions.** A click on a row opens the panel and marks the row. Arrow keys move through rows, `Enter` opens the panel. On the board a mouse can drag a row to another list, and every pointer can use the status button in the row. "Undo" removes the task at once and shows the toast "Task removed." with "Restore" for 10 seconds. "Restore" also stays in the Activity list.

| Usable width | Table template | What hides |
| --- | --- | --- |
| 1132 (1440, panel closed) | `44px 1fr 160px 150px`, title 718 px | Nothing |
| 716 (1024, panel closed) | `44px 1fr 140px 130px`, title 342 px | Nothing |
| 692 (1440, panel open) | `44px 1fr 32px 130px`, title 426 px | Owner name. The avatar stays |
| 512 (1024, panel open) | `44px 1fr 32px 120px`, title 256 px | Owner name. An overdue row shows its badge in place of the date |

Board lists are 240 px wide at least and scroll sideways. 4 lists show at 1440, 2 full lists show at 1024 with the sidebar open, and 2 show beside the panel. The timeline's name column is 280 px with the panel closed and 200 px with it open.

6. **State boards.** `tasks-table-1440`, `tasks-table-panel-1440`, `tasks-table-1024`, `tasks-table-panel-1024`, `tasks-status-menu-1024` (C43 open on a row), `tasks-board-1440`, `tasks-board-1024`, `tasks-timeline-months-1440`, `tasks-timeline-weeks-1024`, `tasks-mine-overdue` (switch on, chip "Overdue 0", "No overdue tasks of yours."), `tasks-proof-private` (Tomás opens "Draft the records view test cases" and reads "From a private 1:1"), `tasks-drafts-waiting` (line above the table: "7 drafts wait for names", link "Open note"), `tasks-undone` ("Undone by Priya Nair, 3 Dec", "Restore"), `tasks-clips-deleted`, `tasks-empty` (C24: "No tasks yet"), `tasks-loading`, `tasks-error`, `tasks-guest-1024`.

7. **Edge cases.** One task shows 1 group with 1 row. With 500 rows the list is virtual and groups stay closed except the first. A long title is cut on 1 line in the table, its badges stay, and the panel shows it in full. With text 40 percent longer, the overdue badge drops its day count at 512 px. A task with no owner shows "No owner" in `--warn` with the alert icon. A 12-month project is 2,190 px wide in "Months" and scrolls.

Drafts that wait for names are not tasks. They stay out of the table and out of every count until names are confirmed (D15).

8. **Data.** Chip counts are in `FACTS.md` and `FACTS-B.md` section 1. The 8 rows are in `FACTS-B.md` section 3. The quote is in `FACTS-C.md` and 10:14 in `FACTS.md`. Bar dates are in `FACTS-B.md` section 7.

9. **Rival row.** Orbit: `web-list.webp`, `web-board.webp`, `web-roadmap.webp`, `web-detail.webp`. Paca: `task-table-backlog.png`, `board-sprint-sidebar-shell.png`, `timeline-roadmap.png`, `task-detail.png`, `activity-diff-dialog.png`. Orbit has 3 views on 1 data set and a full-page task with a 280 px rail. Paca has saved view tabs per sprint and a task page with an activity pane.

CircleAI is better in 3 ways. The clicked row stays in view, where both rivals replace the list with a page. Each AI task shows the words, the speaker, the time and 10 seconds of audio, where Orbit has 1 "Source" link field (`web-detail.webp`). A row has 4 items against Orbit's 8, and no sprint or story point words.

The rivals are better in 5 ways. Orbit's timeline drags, has a third zoom step and shows start and end dates. Orbit has single-key shortcuts. Paca adds a task in 1 click under each board list. Paca reverts any change, by a person or the AI, with a diff, on the open task (D20). Notion and Orbit sort and save views.

10. **Rejected.** A full-page task, as both rivals have, because rule 13 asks that the row stays visible. A filter builder with a Display menu, as Orbit has, because 4 chips and 1 switch answer what the personas ask.

11. **Backend.**

From the base app: tasks, the 4 statuses (Orbit has statuses per project), owners, due dates, milestones, comments. Deleting and restoring a task go through Orbit's API.

From the CircleAI service, keyed by the task's ID: the proof (note, transcript line, quote, speaker, time, clip), who applied it, the blocked reason, the reason for a date change, which tasks a reader has opened, and the reader filter for 1:1 items and guests. Undo is a call to the service, which then removes the task through Orbit's API.

**Guest.** Lukas's table starts with a C16 row, "Confirm the list of clinic test users", with "Accept task". Under it are the 4 open tasks from meetings he spoke in, and items 5 and 7 with the "Proposed" badge and no buttons. He has no "New task", no "Mine" switch and no Timeline.
