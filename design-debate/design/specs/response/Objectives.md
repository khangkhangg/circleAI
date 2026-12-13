# Response to the critique of `Objectives.md`

Section F designer, round 2, 2026-12-03. 23 objections (item 24 is praise): 21 accepted, 0 rejected, 2 countered. Rulings D172 to D179, D184, D188, D191, D194 and D196 settle items 5, 6, 7, 9, 10, 12, 13, 19, 20 and 22. Section numbers are those of the round 2 file.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | Owner and "Set by" vanish at 1024 and beside the panel | ACCEPT (D175) | Below 1132 px every key result has a second line: "Typed Mon 23 Nov by Hana Kimura." Rows are then 77 px on touch, measured |
| 2 | The bar and the pace mark vanish on the iPad | ACCEPT | The template at 716 and 692 px is `1fr 96px 176px 96px`, with the bar. The name is 264 and 240 px |
| 3 | The 512 px row cannot hold its content, and `grid-column:1 / 5` is wrong for 3 templates | ACCEPT | Template `1fr 96px 96px`, name 248 px. Line 2 holds share, pace, "Set by" and the reason. All second lines use `grid-column:1 / -1`. The sums are redone: 657 px at 1440 and 849 px at 1024, which is over the 768 px screen and the spec says so |
| 4 | Typed rows had a pace mark and counted rows had none | ACCEPT | Every bar has the mark |
| 5 | The 10-point rule flags every new key result on day 10, and a target of 2 moves in steps of 50 | ACCEPT (D176, D194) | No "At risk" before day 14. No value reads "No value yet". Whole units use the expected value, rounded down. "New clients signed" at 1 of 2 is now "On track" |
| 6 | The end of a quarter was not designed | ACCEPT (D172) | A "Close quarter" button, a dialog with a final value per key result, "Achieved" or "Missed", the headline "Q4 2026: 4 achieved, 2 missed", "Reopen" for 14 days. 3 boards and `FACTS-F.md` section 10 |
| 7 | A counted target is frozen or live, and the spec did not say | ACCEPT (D178) | Live. The panel says "Target: all tasks of M3 Booking flow, 22 today". When it grows, line 2 says "Total grew from 22 to 24, so the share is 58%, not 64%." Board `objectives-total-grew-1440` |
| 8 | "Deliver on the promised dates" is measured by a task count, not a date | COUNTER | The 2 key results are renamed "M3 Booking flow tasks done" and "Lumen brand refresh tasks done", so the name says what is counted. The date is in the state: a counted key result is "At risk" when its source has late work. A fourth source, "Milestones done by their date", is added for a team that wants the date as the number. I kept the 2 sample numbers, because they are the ones on the project home (rule 18) |
| 9 | "Not started" contradicted Y1.2 "At risk", and the year sum had 1 quarter | ACCEPT (D196) | "Not started" wins before a period begins. Y1.2 is renamed "Meridian patient portal tasks done". Y2.1 reads "Sum of quarters" with "1 quarter key result exists: Invoiced in Q1, target $170,000." |
| 10 | Weekly typing cost 4 or 5 clicks per value | ACCEPT (D177) | The "Actual" cell is a number field in the row. 1 click and `Enter` on the page, 3 clicks from any page. 4 values cost 6 clicks from any page |
| 11 | The 6-click preset count did not add up | ACCEPT | A preset fixes the kind of count, so only the project and the milestone are picked. The count is 7 clicks and 1 field, against 10 and 3 by hand |
| 12 | "Leads and admins" is not a role, and a lead of 1 small project reads the studio's income | ACCEPT (D173) | "Visible to" is "Everyone" or "Owners and admins". A money key result shows to owners and admins only. I did not add "Chosen people", because 2 choices cover the sample and rule 8 asks for fewer controls |
| 13 | Leaks around a hidden objective: mentions, sums, links, a member as owner | ACCEPT (D174) | 4 rules in `_cross-F.md` section 5 point 3: the mention list and the owner menu hold only people who may see it, a sum over a hidden key result is hidden, a hidden year objective draws no "Serves" line, and the address shows no name |
| 14 | The money warning came too late and covered 1 case | ACCEPT | With D173 no warning is needed. A C56 line under "Unit" says "Only owners and admins see a money key result." It also shows after the preset "Grow income" |
| 15 | The AI value suggestion had no board here, and "Set by" hid where the number came from | ACCEPT | Board `objectives-ai-value-1440`. "Set by" reads "Typed Thu 3 Dec, from an AI suggestion" |
| 16 | "Suggest key results" had no project to read | ACCEPT | It is drawn when exactly 1 project serves the objective. With more it asks "From which project?" With none it is not drawn (D77) |
| 17 | Row order contradicted itself | ACCEPT | A new objective goes last and the list scrolls to it |
| 18 | The More menu and its entries were missing, with no delete | ACCEPT | 2 More menus in the controls table, with "Move up", "Move down", "Copy to Q1 2027" and "Delete". A delete dialog that says what goes. Boards `objectives-more-menu-1024` and `objectives-delete-dialog-1440` |
| 19 | Period controls differed across the 3 pages, and "At risk" had no filter | ACCEPT (D184) | 1 period menu on all 3 pages, with quarters and years in it. A view menu "All key results 6", "At risk 2". "Mine" is a switch. 3 controls |
| 20 | Two ways to link the same thing | COUNTER (D179) | D179 keeps "Serves" as the only link and "Counts from" as a source line. To stop double work, a C56 line offers "Link it" when a key result counts from a project that does not serve the objective |
| 21 | Does a reached key result count as on track? | ACCEPT | Yes. The spec says so in sections 3 and 5 |
| 22 | 4 of 5 presets had no content and were outside Templates | ACCEPT (D188) | All 5 presets have 2 key results each, with unit and source. They are listed on the Templates page as a sixth kind |
| 23 | The rival row ignored Orbit's Cycles and overstated Linear | ACCEPT (D191) | Cycles are named as the nearest thing to a quarter. The Linear claim is cut to what I fetched. Asana's weights are marked as a search result |

Open after this round: questions 2 and 6 in `_cross-F.md` section 11, on what D178 means for the bar and whether money should use the expected value too.
