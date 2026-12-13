# Project home: changes from section F

Section F, 2026-12-03, round 2, after the critic and rulings D172 to D216. This adds 2 things to `ProjectHome.md` and `ProjectHome-D.md`: 1 link that names the objective this project serves, and 1 last section, "Objectives and value" (rule 33, D96, D192). Parts are from `design/COMPONENTS.md` and `_cross-F.md` section 6. Facts are from `FACTS.md` and `FACTS-F.md` sections 3 to 5. Boards show Maya Okafor (D1). Answers to the critic are in `response/ProjectHome-F.md`.

1. **Who.** Maya, on her laptop on Monday and before a client call. Her one decision is still "are we on track, and what must I settle today". The new question, asked a few times a quarter, is "what is this project for, and is it worth what it costs".

2. **First screenful.** It gains 1 link and no height. The status block of `ProjectHome.md` ends with a line that holds the link "Scope: 6 in, 3 out, 2 changed". The link "Serves: Deliver on the promised dates" stands 24 px after it on that same line. So the sums of `ProjectHome.md` and `ProjectHome-D.md` stand: 620 px at 1024, and about 756 px with the change receipt.

The new section is the last one on the page, after "Since the last meeting" (D192). Maya shows that section to a client, and she must not scroll past cost and ROI to reach it (rule 2).

3. **Sections that change.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Status block, the line with the scope link | Say what the project is for | C3 | "Scope: 6 in, 3 out, 2 changed", then "Serves: Deliver on the promised dates" |
| 7 | Objectives and value (new, last) | The objectives it serves, the key results it feeds, and what it is worth | C31, label rows with the grid of C49, C71 | See below |

Sections 1 to 6 keep their numbers. So "Decisions live in section 6" in `ProjectHome.md` and the 3 places of the trace in `ProjectHome-D.md` stay true (D200).

**Objectives and value, exact words for Maya, the lead.** The label column is 120 px.

| Label | Text |
| --- | --- |
| Serves | "Deliver on the promised dates", "Q4 2026", "1 of 2 key results on track". Second row: "Clinics trust us with patient data", "2027", "Starts Fri 1 Jan 2027" |
| Feeds | 2 C71 rows: "M3 Booking flow tasks done", "14 of 22", "64%", "At risk". "Meridian patient portal tasks done", "41 of 76", "54%", "Not started", with "Starts Fri 1 Jan 2027" |
| Why it matters | "First healthcare client. A launch on time brings the phase 2 contract." |
| Value | "$240,000" |
| Cost | "$150,000" |
| Expected ROI | "60%", then in `--text-2`: "Value minus cost, over cost. Both were typed by Hana Kimura on Mon 19 Oct, so this is a plan." |
| Rank | "1 of 4, set by Hana Kimura on Mon 30 Nov" |

Under the last money row, 1 line with the lock icon: "Only you, owners and admins see why it matters, value, cost and ROI."

Maya reads "1 of 4", because she may open all 4 projects (D181, D209). Daniel reads "2 of 3" on Lumen brand refresh. Maya does not see "Grow client income", which this project also serves, because money follows the account role (D173). Her "Serves" rows hold the 2 names she may see and no other line (D174). Hana reads 3 "Serves" rows, the third with "1 of 2 key results on track", and "1 of 4".

The section header has 1 link on the right, "All projects", which opens `Portfolio.md`.

"Feeds" repeats no number that is not already on this page. "14 of 22" is the M3 row and "41 of 76" is the status block (rule 18). The first badge takes its state from M3, so it cannot differ from the M3 row. The second reads "Not started", because 2027 has not begun (D196).

**What each reader gets (D192, D197).**

| Reader | Link in the status block | Section 7 |
| --- | --- | --- |
| Hana (owner and admin) | Yes | All 7 labels, with 3 objectives under "Serves" |
| Maya (lead of this project) | Yes | All 7 labels, with the 2 objectives she may see |
| Priya (member) | Yes | Title "Objectives". The 2 objective names she may see, each with its period. Nothing else |
| Lukas (guest) | No | No section |

**When there is less to show.**

| Case | Link | Section 7 |
| --- | --- | --- |
| The project serves no objective, and the reader may see at least 1 objective of the period | "Serves: no objective", for the lead a link that opens the "Serves" menu | "Serves" reads "No objective for Q4 2026." with the button "Link objective" for the lead |
| The project serves only objectives the reader may not see | None | No "Serves" and no "Feeds" row. A member then has no section (D174) |
| The workspace has no objective | None | No "Serves" and no "Feeds" row |
| No value and no cost typed | | No money row and no button. An owner or admin types a value in the panel of the Projects page |
| Nothing to show | None | The section is not drawn |

So a studio with no objectives and no money sees the project home of `ProjectHome.md`, with nothing added (rule 8).

Left out: a chart of cost over time, hours and rates, an invoice list, a forecast of ROI at launch, money in the status block, and a button that asks for a value.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| "Serves: ..." | Link | Jumps to section 7 | |
| Objective name in "Serves" | Link | Opens `Objectives.md` with that objective marked | |
| Change | Quiet button at the end of the "Serves" label row, 44 px on touch | A C4 menu with a tick per objective of the period | Lead, owner, admin |
| Key result row in "Feeds" | Row | Opens the key result panel beside the page | Lead, owner, admin |
| Why it matters | Text field, 120 letters, saved on blur | The line | Lead, owner, admin |
| Value, Cost | Money fields | The numbers, and the ROI | Owner and admin. The lead reads them |
| All projects | Link in the section header | Opens the Projects page | |

The page gains no primary button.

5. **Interactions.** A change of "Serves" shows a C21 toast, "This project now serves Hire for a fourth project too.", with "Undo", and adds 1 line to Activity for readers who may see that objective. A change of value or cost recomputes the ROI in place and adds 1 row to the audit log, not to Activity. "View as guest" in the More menu hides the link and the section.

| Usable width | The "Serves" link | Section 7 |
| --- | --- | --- |
| 960 and 716 | On the line of the scope link | Label rows `120px 1fr`. "Feeds" uses the C71 template for 716 px |
| 692 (1440, panel open) | The same | The same |
| 512 (1024, panel open) | The 2 links are about 520 px, so "Serves" wraps under the scope link and the block grows by 20 px | "Feeds" uses the C71 template for 512 px |

With text 40 percent longer, the link also wraps at 716 px. The page sum is then 640 px, inside 768.

6. **State boards.** `home-value-1440` (Maya, scrolled to the end), `home-value-1024`, `home-default-1440` and `home-default-1024` (redrawn with the "Serves" link, nothing else moves), `home-serves-wrap-1024` (the panel open at 512 px), `home-value-owner-1440` (Hana: 3 objectives, "1 of 4", the 2 money fields), `home-value-member-1440` (Priya: "Objectives", 2 names), `home-no-objective-1440` (Q1 planning for Hana: "Serves: no objective", "Link objective"), `home-no-value-1440` (Hiring for Hana: cost only, "Expected ROI" reads "No value, so no ROI."), `home-kr-panel-1440` ("M3 Booking flow tasks done" open beside the page), `home-value-ai-off-1440` (the same as `home-value-1440`, because no line here is from a model, D76), `home-guest-1024` (as today, with no link and no section). All other boards of `ProjectHome.md` and `ProjectHome-D.md` stand.

7. **Edge cases.** A project that serves 2 objectives in the quarter shows the first in the link with "and 1 more", and all in the section. A project that feeds 6 key results shows 3 and "3 more in Objectives". An objective name of 60 letters is cut in the link and whole in the section. A value with no cost shows "Expected ROI: no cost, so no ROI." A cost above the value shows "Expected ROI: minus 20%" with no red, because a loss can be a choice. After the change receipt of `ProjectHome-D.md`, section 7 does not change: a moved milestone date changes no key result number.

8. **Data.** The objectives, the 2 key results and their numbers are in `FACTS-F.md` sections 3 and 4. Value, cost, ROI, the line of text and the ranks per reader are in sections 1 and 5. "14 of 22" and "41 of 76" are in `FACTS.md`.

9. **Rival row.** Orbit: none, the app has no such screen. The nearest file is `web-home.webp`. Paca: none, the app has no such screen. The nearest is `paca-live/project-settings-1024.png`, which I did not open.

Neither rival has a project page (`ProjectHome.md` section 9), and neither has objectives, key results or value (D191).

CircleAI is better in 2 ways. The project page says what the project is for and links to the numbers that show it. Money shows by account role, at the end of the page, and never to a guest.

The rivals are better in no way on this point. Linear shows a project's initiatives on the project (fetched in round 1), which is the same link without key results.

10. **Rejected.** Value and ROI in the status block, because the block is the first screenful on an iPad in a client meeting. A "Value" link in the project header, because a sixth link breaks rule 8. Money rows folded behind a "Show value and cost" link, which the critic offered: the last place on the page does the same with no control.

11. **Backend.**

From the base app: nothing new.

From the CircleAI service: `GET /projects/{id}/objectives` answers with the links the reader may see, the key results fed and, for the roles of `_cross-F.md` section 5, the text and the money. `PUT /projects/{id}/serves`, `PATCH /projects/{id}/value`. The guest filter drops the whole answer.

**Guest (D37).** Lukas's project home is the one of `ProjectHome.md`. He sees no "Serves" link, no section 7 and no rank.
