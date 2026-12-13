# Response to the second critique of `FeaturePage.md`

Section D designer, 2026-12-03. 20 items: 15 accepted, 0 rejected, 2 countered, 3 kept with no objection. The critic stands by items 3, 4, 6, 7, 8, 9, 10 and 12 of the first critique. All 8 were accepted in round 2, and `response/FeaturePage.md` says where.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | No board for a feature with no task and no doc, and 4 clicks to a template | ACCEPT (D108, D99) | Board `feature-new-1440`. The template is picked on the "New feature" row itself, so a feature with an outline and starter tasks is 3 taps. The empty doc keeps the buttons for a feature made blank |
| 2 | A template is headings only, and the list is fixed at 3 | ACCEPT (D99) | Section 3, "Templates": the project's templates from `Templates.md`, starter tasks, and "Save as template" in More |
| 3 | No flow and no board with the AI off. Remove the button | COUNTER | The button stays with the AI off, because it then uses no model: 1 proposed task per line of the "Requirements" list, title equal to the line (D76: rule-based suggestions come first). That is the critic's "Make a task from each requirement" under 1 name in 1 place. Boards `feature-ai-off-1440` and `feature-breakdown-proposed-ai-off-1440`. The empty state names no AI |
| 4 | No state for a feature the AI proposed | ACCEPT (D80, D108) | Section 5, "A feature the AI proposed", and the board `feature-proposed-1440` |
| 5 | "New task" does 2 things in 2 specs | ACCEPT | It is the quick row in both. Here the row is always the last row of the breakdown, and the header button moves focus to it |
| 6 | No keyboard path and no focus rule | ACCEPT | Section 3, "Keys and focus": `F6` between the columns, focus follows a chip, `Esc` returns, the target is read out, row keys only inside the breakdown |
| 7 | Chips are small targets inside larger ones | ACCEPT | 44 by 44 px hit areas. The doc chip sits in the right margin of its block. A row's chip is its own grid cell. Board `feature-doc-line-marked-1024` |
| 8 | The proof chip on requirement 2 has no control that makes it | ACCEPT | "Link a decision" in the doc's selection menu. `FACTS-D.md` section 5 says Daniel made it |
| 9 | A shared feature shows the guest more than D91 allows | ACCEPT (D104) | Guest section: the doc as plain text, no chips, comments or carets, the line "You see 1 of the 6 tasks.", the share dialog's sentence, no "New task" |
| 10 | "Delete" does not say the PRD goes | ACCEPT (D105) | Section 5, "Delete": the PRD goes to Trash for 30 days, and 2 choices for the tasks with "keep" chosen. Section 11 names the detach step, because Orbit trashes sub-issues with their parent |
| 11 | Comments on selected text are not in Orbit's task editor | ACCEPT | They are in "Left out". "Comment" in the selection menu makes a comment in section 6 that quotes the line. The rival row counts it for Orbit |
| 12 | "Orbit: none" is wrong, and the row differs from Orbit's | COUNTER | The rival row is corrected (D106): the matching screen is the parent task in `web-detail.webp`, and "Orbit changes a sub-issue's owner in the row" is a fourth point for the rivals. The cell order is not changed: the breakdown uses the row of `Work.md`, owner before date, which the same critic kept in `D2-Work.md` item 8. `A` and `Shift+D` change owner and date on the marked row |
| 13 | "Last task due" reads as the last of all 6, and the milestone shows no trace of the proposed move | ACCEPT | "Last open task due Fri 4 Dec". "Milestone M3 Booking flow, due Fri 18 Dec, proposed Tue 22 Dec" for members |
| 14 | No state while the AI reads, none for failure or zero, and an Inbox row to the person who pressed | ACCEPT | Section 5: "Reading the doc" with "Cancel", the failure line, the zero line. Only a decider who did not press gets the Inbox row. Boards `feature-breakdown-reading-1440` and `feature-breakdown-failed-1440` |
| 15 | D90, and the what-if board cannot show the button | ACCEPT | 2 boards: `feature-breakdown-proposed-1440` on "Clinic calendar sync" with 2 rows and no "Accept all", and `feature-breakdown-proposed-empty-1440` on "Booking accessibility" with "Accept all 4". `FACTS-D.md` section 7 |
| 16 | "A feature moved to M4 loses 'At risk'" breaks D89 | ACCEPT | Section 7, and the what-if board `feature-later-milestone-overdue-1440` |
| 17 | The doc on the right is correct | ACCEPT, reason added | Section 10 has a third rejected alternative with the critic's reason |
| 18 | No date field and no status menu | KEEP, no objection | None |
| 19 | The body with live editing is in Orbit's code | KEEP, no objection | `_cross-D.md` section 9 moved the point from "not verified" to "read by the critic" |
| 20 | The facts agree | KEEP, no objection | None |
