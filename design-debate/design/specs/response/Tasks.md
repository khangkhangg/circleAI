# Response to the critique of `Tasks.md`

Section B designer, 2026-12-03. 15 items: 10 accepted, 0 rejected, 2 countered, 3 kept with no objection.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | The timeline fits only the sample and has no 44 px target | ACCEPT (D34) | It is rebuilt as C45: 1 row per task under its milestone header, a diamond on the due date, a bar per milestone, "Weeks" (24 px per day) and "Months" (6 px per day), a sideways scroll, and the whole row as the target. A tap opens the panel. |
| 2 | "Open" empties the board's Done list, and no "mine and overdue" | ACCEPT | The board's chips are "All 76" and "Overdue 2", and "Done" shows the 5 newest with "All 41". "Mine" is a switch that joins with any chip. |
| 3 | No board at 1024, and touch cannot move a row | COUNTER | The board `tasks-board-1024` is added, with lists of 240 px that scroll sideways. I did not add a "Move to" button, because D32 puts a status button in every row, and on a board the status is the list. So touch moves a row in 2 taps with the part that the table already has. |
| 4 | Status change takes 3 clicks | ACCEPT (D32) | C43, a 44 px status button in each row, opens the status menu. 2 clicks. |
| 5 | Nothing marks a task as new | ACCEPT | A task the reader has not opened shows "New". With "Mine" on, new tasks sort first. `MyTasks.md` puts tasks from meetings on top. |
| 6 | Private 1:1 proof and drafts are missing | ACCEPT (D12, D15) | Boards `tasks-proof-private` and `tasks-drafts-waiting` are added. Drafts stay out of the table and every count, and a line above the table reads "7 drafts wait for names". |
| 7 | "Undo" removes the task, and who may do it | COUNTER | Who and until when are now stated: the owner and the lead, until a person edits or finishes the task (D18), then "Delete" in "More". The word stays "Undo", because D36 names it for reversing an AI change. The toast now says "Restore", and the line "Undo removes this task." stands under the button. |
| 8 | The title gets 166 px at 1024 | ACCEPT (D40) | Point 5 has 4 templates. With the panel open the owner is the avatar alone, and an overdue row shows its badge in place of the date. The title gets 256 px at 512. |
| 9 | 176 px of header before the first task on an iPad | ACCEPT | The view switch (C44) sits at the right end of the chip line. There is 1 filter row. |
| 10 | 2 rival claims need a fix | ACCEPT (D20) | The rival row lists Paca's revert of any change with a diff, and Orbit's start and end dates. It names 5 ways the rivals are better. |
| 11 | The guest's table is empty | ACCEPT | It starts with a C16 row for item 6 with "Accept task", then the 4 open tasks from his meetings (`FACTS-B.md` section 9). |
| 12 | The backend reads as a rewrite of Orbit | ACCEPT (D39) | 2 lists. Statuses come from Orbit. Proof lives in the CircleAI service, keyed by task ID. Undo is a service call that removes the task through Orbit's API. |
| 13 | What is left out | KEEP | No change. Column sorting stays out and is question 4 in `_cross-B.md`. |
| 14 | The row stays in view | KEEP | No change. |
| 15 | "Why?" on a date change | KEEP | No change. |

`MyTasks.md` is the personal list across projects, so point 1 of this spec no longer names Priya's morning.

## Still in dispute

1. Item 3. Is the status button enough on a touch board, or does a board row need its own "Move to" button?
2. Item 7. The same question as item 7 of the `COMPONENTS.md` critique.
