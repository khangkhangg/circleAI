# Insights

Section F, 2026-12-03, round 2, after the critic and rulings D172 to D216. Rule 33: "see what is the problems or key improvement". Parts are from `design/COMPONENTS.md`, `_cross-E2.md` (C56) and `_cross-F.md` section 6. Facts are from `FACTS-F.md` section 6. The 9 rules are in `_cross-F.md` section 4. The default boards show Hana Kimura (D189). Answers to the critic are in `response/Insights.md`.

This page is the one home of rule checks across projects. D158 cut the assistant's 4 "Rule checks" and named this page for them (D199).

1. **Who.** Hana opens it on Monday on her laptop, when the page link reads "Insights 3". Maya and Daniel open it for the rows about their projects. The one decision is "what do I fix first, and who owns it".

2. **First screenful.** Three short lists: "Problems 3", "Improvements 2" and "Due soon 1". Each row is 1 sentence, the numbers behind it, the owner, and 1 button that starts the fix or the name of the person who can. Hana's 6 rows end at 694 px at 1440 and at 742 px at 1024, and a member's 5 rows at 625 and 665 px, from measured row heights (`FACTS-F.md` section 8). Every row is a rule in code, so the page reads the same with the AI off (D76).

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Page header | The workspace pages | C10a | "Projects", "Objectives", "Insights 3". No primary button |
| 2 | Headline | Say how much there is, for which period | `--t-h2`, C4 | "3 problems, 2 improvements, 1 due soon", and the period menu "Q4 2026" |
| 3 | Problems | What is late, stuck or behind | C31, a `role="grid"` of C73 rows | "Problems", "3". Rows P1 to P3 |
| 4 | Improvements | What is missing in the set-up | C31, C73 | "Improvements", "2". Rows I1 and I2 |
| 5 | Due soon | Projects that end in 14 days or fewer with open tasks | C31, C73 | "Due soon", "1". Row D1 |
| 6 | Panel | The thing a row is about | C19 | The project panel of `Portfolio.md` or the key result panel of `Objectives.md` |

**Rows, exact words, for Hana.**

| # | Sentence | Line 2 | Owner | Button |
| --- | --- | --- | --- | --- |
| P1 | Meridian patient portal is at risk | 2 tasks overdue and 1 blocked in M3 Booking flow, and a date change is proposed. It feeds 1 key result: M3 Booking flow tasks done. | MO | Open project |
| P2 | People hired is behind | 0 of 2. 1 was expected by today. Its project Hiring is on track by its tasks, 2 of 8. | HK | Add a value |
| P3 | Invoiced in Q4 is behind | $122,400 of $180,000. $125,217 was expected by today. | HK | Add a value |
| I1 | Q1 planning serves no objective | 3 of 4 projects serve an objective in Q4 2026. | HK | Link objective |
| I2 | Engineer interviews held has no new value for 17 days | Last value 4 of 6, typed by Hana Kimura on Mon 16 Nov. | HK | Add a value |
| D1 | Lumen brand refresh is due in 8 days | 8 days left, 4 tasks open. | DR | Open project |

**Order.** Problems: projects at risk in rank order, then key results by how far the actual is under the expected value, as a share of the target. Improvements: in the order of the rules. Due soon: the nearest date first. No model sorts the list.

**One cause, one row.** "M3 Booking flow tasks done" is at risk because Meridian is. It is a line in P1 and not a fourth problem.

**P2 is the row this page exists for.** The project Hiring is "On track", because none of its tasks is late. Its key result is at 0 of 2 hires, and 1 was expected by now. The project page cannot show that gap, and the Objectives page shows it without the project. The row puts both numbers in 1 sentence.

**"Behind" means under the expected value (D194, D214).** The expected value is the target times the share of the quarter gone, rounded down. "New clients signed" at 1 of 2 meets its expected value of 1 and is no row. Money follows the same rule, so "Invoiced in Q4" at $122,400 against $125,217 is a row, 2% of its target short. It stands under "People hired", which is 50% short.

**P3 is Hana's alone.** A money key result shows to owners and admins only (D173). So Hana reads 3 problems and "Insights 3", and every other member reads 2 problems and "Insights 2".

**"Due soon" is not a state (D187).** Lumen brand refresh stays "On track", and the row says only what a rule can count: days left and tasks open. The section is not counted in the page link.

**The button.** The row itself opens the panel of the project or the key result. A typed key result that is behind or old has the button "Add a value", which opens that panel with "New value" in focus (D201). When the reader may not take the step, the button's place holds "Waiting for Hana Kimura" in `--text-2` (D193). The rule is the role table of `_cross-F.md` section 5: only the owner of a key result types its value, and only an owner, an admin or the project's lead links a project.

**What each reader gets.**

| Reader | Rows | "Waiting for Hana Kimura" |
| --- | --- | --- |
| Hana | 6 | 0 |
| Maya, Priya | 5, no P3 | 3 of 5: P2, I1, I2 |
| Daniel, Tomás and the other 4 members | 5, no P3. P2 ends after "1 was expected by today." I1 reads "2 of 3 projects". No line names Hiring (D195, D209) | 3 of 5: P2, I1, I2 |

**Lines the AI adds** (C56, with the C13 badge). They show on `insights-ai-1440`.

| Under | Line | Button | Shown to |
| --- | --- | --- | --- |
| P1 | "'Connect clinic calendar API' has been blocked for 7 days. No task asks for the keys." Source: the task, and "Searched 76 tasks for API keys. 1 found." | Open in Ask | Members of Meridian |
| I2 | "AI suggests 5 of 6. The project Hiring holds 5 interview notes, the newest of Wed 2 Dec." | Set to 5, for Hana | Hana, Maya, Priya |
| I1 | "No objective of Q4 2026 fits. Q1 planning plans the year 2027." Source: its doc "Project brief" | Needs none, for Hana | Everyone |

Each line reads the memory of 1 project and shows only to a reader who can open its sources at that moment (D77, D147). Interview notes about job candidates are among the most sensitive text a studio has, so Hiring is open to its 3 invited people only, Hana, Maya and Priya, and Daniel gets no line from it (D195, D209). The AI changes nothing. "Set to 5" is Hana's click, it makes a check-in in her name that reads "from an AI suggestion", and Undo removes it.

An AI line that finds nothing is not drawn. There is no summary paragraph, no score for the workspace and no "top 3 priorities" written by a model.

Left out: charts, trends over time, a weekly email (D48), filter chips, assigning a row to a person, and insights about people, such as who is late most often (rule 28).

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Period | C4 menu in the headline | Which projects and objectives every rule reads (D201) | The current quarter |
| Row | Row | Opens the panel of the project or the key result | Closed |
| Open project | Secondary button | Goes to the project home | Everyone who may open it |
| Add a value | Secondary button | Opens the key result panel with "New value" in focus | The owner of a typed key result |
| Link objective | Secondary button with a C4 menu | Ticks what the project serves. The last entry is "Needs none" | Owner, admin, the project's lead |
| Link project | Secondary button with a C4 menu | Links a project to the objective | Owner, admin |
| Button on an AI line | Secondary button | As the line says | The person the role table names |
| More | C2 on each improvement | "Needs none" or "Hide until next quarter" | Owner, admin, the project's lead |

5. **Interactions.** A fixed row leaves the list at once, the headline counts again, and a C21 toast offers "Undo": "Q1 planning now serves Hire for a fourth project." A problem cannot be hidden, because it ends when its rule ends. An improvement can: "Needs none" on I1 stores that this project needs no objective, and rule 4 skips it from then on. Hidden rows are 1 quiet link at the foot, "1 hidden", which opens them with "Show again".

The period menu governs every rule. "2027" shows the projects that run into 2027 and the objectives of that year, so P1 stays, because Meridian is at risk and ends on Fri 12 Feb 2027, and the rows about Q4 key results go.

The count in the page link, "Insights 3" for Hana, is the reader's problems in the current quarter. Its label for a screen reader is "Insights, 3 problems". Improvements and "Due soon" are not counted, so a team that ignores them sees no number grow. The link is not drawn for a reader with no row at all (`_cross-F.md` section 8).

The list is a `role="grid"`: arrows move between rows, `Enter` opens the panel, and the button is the next stop.

| Usable width | C73 template | Moves |
| --- | --- | --- |
| 1132 and 716 | `24px 1fr 44px auto` | Line 2 wraps to 2 lines at 716 when it is longer than 620 px |
| 692 and 512 (panel open) | `24px 1fr auto` | The avatar hides, and the owner's name joins line 2 |

Rows with 2 lines are 69 px with a mouse and 77 px on touch.

6. **State boards.** `insights-default-1440` (Hana, the 6 rows), `insights-default-1024`, `insights-ai-1440` (the 3 AI lines), `insights-ai-off-1440` (the 6 rows and no AI line, D76), `insights-panel-kr-1440` ("People hired" open with "New value" in focus), `insights-panel-1024`, `insights-link-menu-1440` (I1 with the 3 objectives and "Needs none"), `insights-fixed-1440` (after the link: "3 problems, 1 improvement, 1 due soon" and the toast), `insights-maya-1440` (5 rows, "Insights 2", Hiring named, the AI line on I2 with no button, "Waiting for Hana Kimura" on 3 rows), `insights-member-1440` (Priya: the same), `insights-daniel-1440` (D195, D209: no Hiring name, no AI line on I2, I1 reads "2 of 3 projects", "Waiting for Hana Kimura" on 3 rows), `insights-2027-1440` (P1 and the improvements of 2027), `insights-no-objectives-1440` (a workspace with none: P1 and D1 only, and 2 page links), `insights-hidden-1440` ("1 hidden" open), `insights-clear` (C24: "Nothing needs you today", "No project is at risk and no key result is behind.", no button), `insights-loading`, `insights-error`, `insights-no-access` (guest).

7. **Edge cases.** With 1 row the headline reads "1 problem". With 500 rows each section shows 10 and a link such as "All 260 problems". A sentence with a 60-letter name wraps to 2 lines. With text 40 percent longer the button goes under the sentence at 716. A key result that is both behind and old is 1 problem row, and line 2 ends with "No new value for 17 days." A typed key result with no value at all is never a problem (D176). After day 14 it is an improvement: "People hired has no value yet". A row about an objective or a project that the reader may not see is not drawn and not counted. A project that serves only a hidden objective makes no row for that reader (D174). Two projects at risk for the same blocked client are 2 rows, because no rule joins projects (D77).

8. **Data.** The 6 rows, the counts per reader and the 3 AI lines are in `FACTS-F.md` section 6. The expected values are in section 3. The blocked task and the search count are in `FACTS-B.md` section 3 and `FACTS-E3.md` section 8.

9. **Rival row.** Orbit: none, the app has no such screen. The nearest file is `web-home.webp`, with "Overdue" in its sidebar. Paca: `paca-live/home-1440.png`, for its "Waiting tasks" list.

Orbit lists my overdue tasks across projects. Paca lists open tasks by how long they had no activity, across projects, under "Sorted by last activity".

CircleAI is better in 3 ways. It reads projects against objectives, so it finds a project that is on track while its key result is not, and neither rival has objectives, key results or value (D191). Each row names its numbers and has 1 button, or the name of the person who can press it. The AI line shows its source and changes nothing (rules 4 and 5).

Paca is better in 1 way. "Waiting tasks" finds work that nobody touched, and no rule here does. A tenth rule, "no task done in a project for 14 days", is the first to add.

Beyond the 2 rivals: Linear's Pulse writes "a daily or weekly update" (`_cross-E3.md` section 10), and this page writes no summary.

10. **Rejected.** A summary that a model writes for the whole workspace, because it would read every project in 1 call and D77 forbids that. A health score per project, because a score hides which rule failed. Folding this page into chips on the other 2 pages, as critic F2 asked: the row P2 needs a project and a key result in 1 sentence, and neither list has that row.

11. **Backend.**

From the base app: projects, tasks, milestones, members.

From the CircleAI service: the 9 rules, run when a source changes, with the result stored per reader group. `GET /insights?period=2026-Q4` answers with the rows the reader may see and, per row, whether this reader may press its button. The page link count comes from the same store. `POST /insights/{id}/hide`, `DELETE /insights/{id}/hide`. AI lines are jobs per project on the language queue (D161), 1 at a time, and each is stored with its source IDs (D160).

**Guest.** No page, no link and no palette result.
