# Objectives

Section F, 2026-12-03, round 2, after the critic and rulings D172 to D216. Parts are from `design/COMPONENTS.md`, `_cross-D.md` section 5, `_cross-E2.md` (C56) and `_cross-F.md` section 6. Facts are from `FACTS-F.md` sections 2 to 4 and 10. The model and the state rule are in `_cross-F.md` sections 1 and 2. The default boards show Hana Kimura (D189). Answers to the critic are in `response/Objectives.md`.

1. **Who.** Hana opens it on Monday on her laptop to type the week's numbers, and after a quarter ends to close it. Maya opens it when a key result counted from her project turns "At risk". Priya may read it and types nothing. The one decision is "which key result is behind, and whose is it".

2. **First screenful.** The headline names the key results at risk, as links. Under it the quarter's 3 objectives are open with their 6 key results. Each key result shows actual and target, a bar with the pace mark, the state, who set the number and when, and the owner. At 1440 the 9 rows end at 685 px. At 1024 each key result has a second line for "Set by" and the owner (D175) and the headline takes 2 lines, so the page needs 877 px and the last 2 key results are below the 768 px screen (`FACTS-F.md` section 8). The headline is why that is acceptable: all 3 names at risk are in it. A member's 6 rows end at 674 px at 1024 and are all in view.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Page header | The workspace pages, the 1 primary button | C10a, C1 | "Projects", "Objectives", "Insights 3", "New objective" |
| 2 | Headline | Say where the period stands, and what is behind | `--t-h2` with C3 links, 1 line of `--t-small` | "Q4 2026: 3 of 6 key results on track. At risk: M3 Booking flow tasks done, Invoiced in Q4, People hired." Then "28 days left. 70% of the quarter is gone." |
| 3 | Toolbar, 3 controls | Narrow and pick the period | C4, C6, C4 | "All key results 6", "Mine", "Q4 2026" |
| 4 | List | Objectives with their key results | C8, C9 as objective rows, C71, C72 | Headers "Key result", "Actual", "Progress", "State", "Set by", "Owner" |
| 5 | Panel | 1 key result or 1 objective | C19 with the label "Key result" | See below |

The period menu is the one of the Projects page and of Insights: "Q3 2026", "Q4 2026", "Q1 2027", "2026", "2027". A quarter and a year are 2 entries of 1 menu, so the page has no second switch.

**Rows for Q4 2026, for Hana.**

| Row | Words |
| --- | --- |
| Objective | "Deliver on the promised dates", "1 of 2 on track", "Meridian patient portal, Lumen brand refresh", MO |
| Key result | "M3 Booking flow tasks done", "14 of 22", bar "64%", "At risk", "From M3 Booking flow", MO. Line 2: "2 tasks overdue and 1 blocked in M3 Booking flow" |
| Key result | "Lumen brand refresh tasks done", "20 of 24", "83%", "On track", "From Lumen brand refresh", DR |
| Objective | "Grow client income", the lock icon with "Owners and admins", "1 of 2 on track", "Meridian patient portal, Lumen brand refresh", HK |
| Key result | "Invoiced in Q4", "$122,400 of $180,000", "68%", "At risk", "Typed Mon 30 Nov", HK. Line 2: "$122,400 of $180,000. $125,217 was expected by today." |
| Key result | "New clients signed", "1 of 2", "50%", "On track", "Typed Tue 24 Nov", HK |
| Objective | "Hire for a fourth project", "1 of 2 on track", "Hiring", HK |
| Key result | "People hired", "0 of 2", "0%", "At risk", "Typed Mon 23 Nov", HK. Line 2: "0 of 2. 1 was expected by today." |
| Key result | "Engineer interviews held", "4 of 6", "67%", "On track", "Typed Mon 16 Nov", HK |

Every bar has the pace mark at 70%, counted ones too. A typed bar that ends left of the mark is "At risk", and "Invoiced in Q4" at 68% against a mark at 70% is the close case: it is $2,817 short of the expected $125,217 (D214). A counted bar takes its state from its source, and its reason line says so.

"New clients signed" at 1 of 2 is "On track", because 2 times 70% is 1.39 and the expected value is 1 (D194). Nobody is flagged for a hire that cannot be half done.

Every other member sees 2 objectives and 4 key results, and reads "Q4 2026: 2 of 4 key results on track." (D173). Maya and Daniel are among them. Their headline names 2 key results at risk. A reader outside Hiring, such as Daniel, sees "Hire for a fourth project" with no project name (D195, D209). Maya and Priya are invited to Hiring and see its name.

An objective has no bar and no percent. Its row counts key results on track, and a reached key result counts as on track.

Rows stand in the order they were made. A new objective goes last, and the list scrolls to it. "Move up" and "Move down" are in the More menu of each row, and a mouse can drag (D118).

**Typing a value (D177).** The "Actual" cell of a typed key result is a number field for its owner. A click puts the cursor in it, and `Enter` saves the value as a check-in. Hana's 4 typed key results cost 4 clicks and 4 numbers on a Monday. A note is optional and lives in the panel.

**Year.** The 2027 page shows the year's objectives with their key results, and under each the quarter objectives that serve it as closed rows marked "Q1 2027". On Thu 3 Dec it reads "2027 starts on Fri 1 Jan, in 29 days. 3 objectives, 6 key results." Every row reads "Not started", the counted one too (D196). "Meridian patient portal tasks done" shows "41 of 76" and "54%" beside that word, as a fact about today. "Invoiced in 2027" reads "$0 of $800,000", "Sum of quarters", and its line 2 says "1 quarter key result exists: Invoiced in Q1, target $170,000."

**Closing a quarter (D172).** After the last day the headline reads "Q4 2026 ended on Thu 31 Dec. 6 key results to close." and the primary button is "Close quarter", for owners and admins. It opens a C20 dialog with 1 row per key result: the name, the last value in a field, and the word it will end as. A key result at or past its target ends as "Achieved", and any other as "Missed". "Close Q4 2026" stores the words. The headline then reads "Q4 2026: 4 achieved, 2 missed. Closed by Hana Kimura on Mon 4 Jan 2027." and the page is read only. Each row keeps its final value, share and bar beside the word, so "Missed" at 98% still shows the 98%. "Copy to Q1 2027" in the More menu of an objective makes the same objective with empty actuals. "Reopen" is in the page's More menu for 14 days. A year closes in the same way. Andy Grove graded key results yes or no (whatmatters.com, fetched), and this is that grading with the number kept.

**Key result panel**, top to bottom (proof before fields, D70): the name. The C12 badge and its reason. C72 at full width with "Pace today: 70%. Expected by today: 1." For money it reads "Expected by today: $125,217." The line that says where the number comes from: "Typed by Hana Kimura on Mon 23 Nov" or "Counted from M3 Booking flow: 14 of 22 tasks done", which is a link. For a counted key result, "Target: all tasks of M3 Booking flow, 22 today" (D178). For a typed one, the fields "New value" and "Note, optional" and the button "Save value". Then label rows "Start", "Target", "Unit", "How it is set", "Owner". Then "History": 1 row per check-in with the day, the person, the value and the note, and a row for each day a counted total grew. Then the comment box.

**Objective panel:** name, "Period", "Owner", "Visible to", "Serves" for a quarter objective, "Projects" with a C4 menu that ticks projects, and the comment box.

**Making an objective (rule 29, D188).** "New objective" adds a row at the foot with the name in focus and opens its panel. An empty objective shows 5 preset buttons where its key results will be. The same 5 are listed on the Templates page under the kind "Objective", where a workspace can edit them and save its own (D136).

| Preset | Key result 1 | Key result 2 |
| --- | --- | --- |
| Deliver on time | "Tasks done in a milestone". Counted. Asks for the project, then the milestone | "Tasks done in a project". Counted. Asks for the project |
| Grow income | "Invoiced". Money, typed. Start $0 | "New clients signed". Number, typed. Start 0 |
| Hire | "People hired". Number, typed. Start 0 | "Interviews held". Number, typed. Start 0 |
| Ship a release | "Milestones done by their date". Counted. Asks for the project | "Open bugs at release". Number, typed. Target 0 |
| Keep clients | "Clients on a retainer". Number, typed | "Projects delivered on the promised date". Number, typed |

A preset sets the name, the unit and how the number is set. A person fills the targets and picks the sources. Hana's first objective costs 7 clicks and 1 typed field from this page, against 10 and 3 by hand (`FACTS-F.md` section 9).

Three C56 lines help with no model. When a typed name holds the name of a milestone or a project: "M3 Booking flow is a milestone of Meridian patient portal.", button "Count its tasks". When a key result counts from a project that does not serve the objective: "Lumen brand refresh does not serve this objective.", button "Link it" (D179). When the unit is set to money: "Only owners and admins see a money key result." with no button (D173).

With the AI on, "Suggest key results" in the objective panel reads 1 project's brief and shows C16 rows, each with its doc line. It is drawn when exactly 1 project serves the objective. With more, it first asks "From which project?" in a C4 menu. With none it is not drawn (D77). A value that the AI suggests for a typed key result is a C56 line under its row, with "Set to 5" for the owner. After that click "Set by" reads "Typed Thu 3 Dec, from an AI suggestion", and Undo removes the check-in.

Left out: a score from 0.0 to 1.0, weights, a confidence slider, objectives per person, a team level, a tree diagram, a check-in reminder by email (D48), comments per check-in, a "stretch" mark, and a third "Visible to" choice of named people.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| New objective | Primary button | Adds a row at the foot and opens its panel | Owner and admin |
| Close quarter | Primary button, in place of "New objective" on an ended period | Opens the close dialog | Owner and admin |
| View menu | C4 | "All key results 6", "At risk 3" | All |
| Mine | Switch (C6) | Objectives and key results I own | Off |
| Period | C4 menu | The period | The current quarter |
| Objective chevron | Button, 44 px | Shows its key results | Open |
| "+" on an objective row | Icon button, 44 px | Adds a key result row | Owner and admin |
| More on an objective row | C2 with a C4 menu | "Move up", "Move down", "Copy to Q1 2027", "Delete objective" | Owner and admin |
| More on a key result row | C2 with a C4 menu | "Move up", "Move down", "Delete key result" | Owner and admin |
| Actual cell | Number field in the row | The actual, as a check-in. `Enter` saves, `Esc` leaves it as it was | The key result's owner, typed key results only |
| Row | Row | Opens the panel | Closed |
| New value, Note, Save value | Fields and a secondary button in the panel | A check-in with a note | The key result's owner |
| Unit | C4 menu | Number, Percent, Money, Done or not | Number |
| How it is set | C4 menu, then a menu for the source | Typed. Tasks done in a project. Tasks done in a milestone. Milestones done by their date. Sum of its quarter key results | Typed |
| Owner | C4 menu | The owner. It lists only people who may see the objective (D174) | The maker |
| Visible to | C4 menu | "Everyone", or "Owners and admins" | Everyone |
| Preset buttons | 5 secondary buttons | Add 2 key result rows | Shown while the objective is empty |

5. **Interactions.** A saved value moves the bar, recomputes the state and the headline, and adds a row on top of "History". A C21 toast reads "People hired is now 1 of 2." with "Undo", which removes the check-in. A typed value at or past the target reads "Done" and counts as on track. A typed key result with no value reads "No value yet" and has no reason line (D176). Before day 14 of a period no typed key result is "At risk".

A counted key result has no field. Its panel says "This number is counted. Open the project to change it." When its total grows, line 2 reads "Total grew from 22 to 24, so the share is 58%, not 64%." for 7 days (D178).

"Delete objective" opens a C20 dialog that says what goes: "This deletes Grow client income, its 2 key results and their 4 check-ins. 2 projects will no longer serve it." The safe button "Keep" has the focus. A closed period cannot be deleted from.

Changing "How it is set" from typed to counted keeps the old check-ins in "History" under the line "Typed until Thu 3 Dec".

A comment on an objective can mention only people who may see it, and a mention shows the objective's name only to them (D174).

Keys are those of the tree grid (D86). `Enter` on a row opens the panel. `Enter` in the "Actual" cell saves.

The C71 templates for 1132, 716, 692 and 512 px are in `_cross-F.md` section 6. Below 1132 px every key result has a second line with "Set by" and the owner's name. The bar and its mark stay at 716 and 692 px. At 512 px the share and the pace are words in line 2. Rows are 41 and 69 px with a mouse and 49 and 77 px on touch.

6. **State boards.** `objectives-default-1440`, `objectives-default-1024` (every key result on 2 lines, the bar in view), `objectives-edit-cell-1440` (the cursor in the "Actual" cell of "People hired"), `objectives-saved-1440` (the toast and the new state), `objectives-panel-typed-1440` ("People hired", with its expected value), `objectives-panel-money-1440` ("Invoiced in Q4", 3 check-ins), `objectives-panel-counted-1440` ("M3 Booking flow tasks done", no field, the live target line), `objectives-panel-1024` (rail, each row on 2 lines with the owner's name), `objectives-total-grew-1440` (what-if: M3 has 24 tasks), `objectives-year-2027-1440`, `objectives-year-2027-1024`, `objectives-maya-1440` (2 objectives, 4 key results, "2 of 4 key results on track", no field, "Hiring" named), `objectives-member-1440` (Priya: the same), `objectives-daniel-1440` (the same counts, no project named under "Hire for a fourth project", D209), `objectives-new-1440` (an empty objective with the 5 presets), `objectives-new-preset-1440` ("Deliver on time", 2 rows that ask for a source), `objectives-count-suggested-1440` (the C56 line, no model), `objectives-link-suggested-1440` ("Link it"), `objectives-money-line-1440`, `objectives-ai-suggest-1440` (C16 rows from the brief of Hiring), `objectives-ai-value-1440` (the C56 line "AI suggests 5 of 6" under "Engineer interviews held"), `objectives-ai-off-1440` (the same as `objectives-new-1440` with no "Suggest key results", D76), `objectives-no-value-1440` (a new key result: "No value yet"), `objectives-more-menu-1024`, `objectives-delete-dialog-1440`, `objectives-ended-1440` ("6 key results to close", "Close quarter"), `objectives-close-quarter-1440` (the dialog, Mon 4 Jan 2027), `objectives-closed-1440` ("4 achieved, 2 missed", read only), `objectives-empty` (C24: "No objectives for Q1 2027", "An objective says what you want to reach. Its key results are the numbers that show it.", "New objective"), `objectives-loading`, `objectives-error`, `objectives-no-access` (a guest, or the address of a hidden objective: "You cannot see this page.", with no name).

7. **Edge cases.** An objective with 1 key result reads "1 of 1 on track". An objective with none reads "No key results yet" and shows the presets. With 12 key results the objective row still counts them. With 500 objectives the list loads 50 at a time and all rows start closed. A name of 60 letters wraps to 2 lines. With text 40 percent longer, line 2 at 512 px wraps to 2 lines. A target equal to the start cannot be saved: "The target must differ from the start." A target lower than the start works, such as open bugs from 12 to 0. A key result whose source project was deleted keeps its last number and reads "Source deleted on Thu 31 Dec. Type the value from now on." A year key result that sums a hidden key result is hidden from the same readers. A period that ended and was never closed keeps its live states and the "Close quarter" button.

8. **Data.** All rows are in `FACTS-F.md` sections 3 and 4. The expected values, the 70%, the 28 days and the 29 days are in sections 2 and 3. The closed quarter is in section 10 and the click counts in section 9. M3's count is in `FACTS.md`.

9. **Rival row.** Orbit: none, the app has no such screen. The nearest file is `web-roadmap.webp`. Paca: none, the app has no such screen. The nearest thing is the goal text of a sprint (study 07, line 82), and I opened no image of it.

Orbit has milestones with a count per project, and Cycles, which are time boxes of tasks with a first and last day and progress counts (study 04, line 179). A cycle is the nearest thing to a quarter, and it holds tasks and no target. Paca has a line of free text per sprint. Neither rival has objectives, key results or value (D191).

CircleAI is better in 3 ways. A counted key result takes its number from the tasks, with no typing. The state is a rule with its reason beside it, so it cannot go stale (D33). Each typed number shows who typed it and when, at every width (rule 5, D175).

Others are better in 3 ways. Linear's initiatives nest and have a graph per project (fetched in round 1). Asana has goals per team and weights, and dedicated tools such as Perdoo have check-in reminders and more key result types. The last 2 are from search results that I did not read as pages.

10. **Rejected.** An averaged score per objective, as Google uses, because the average of a money share and a hiring share means nothing (rule 18). A state that the owner picks, because it goes stale between updates (D33).

11. **Backend.**

From the base app: projects, milestones, task counts, members.

From the CircleAI service: objectives, key results, check-ins, the "Serves" links, the pace, expected value and state rule, the presets, the close of a period, and the reader filter of D173 and D174. `GET /objectives?period=2026-Q4`, `POST /objectives`, `POST /key-results/{id}/check-ins`, `DELETE /check-ins/{id}` for Undo, `PATCH /key-results/{id}`, `POST /periods/2026-Q4/close`, `POST /periods/2026-Q4/reopen`. A counted key result is computed at read time from the service's own counts (`_cross-D.md` section 9), so it never differs from the project home. The service stores the total per day, so "Total grew from 22 to 24" is a fact and not a guess.

**Guest.** No page, no link and no palette result.
