# Project home

Round 2. Parts are from `design/COMPONENTS.md`. Facts are from `FACTS.md`, `FACTS-B.md` and `FACTS-C.md`. Roles follow `_cross-A.md` section 4.

1. **Who.** Maya opens it on Monday planning and before each client call, on her laptop or on an iPad in the meeting. Lukas opens it about once a week on an iPad. The one decision is "are we on track, and what must I settle today" (rule 12).

2. **First screenful.** The status block, the milestones and the 1 change that waits for Maya fit in 900 px of height at 1440 and in 768 px at 1024. Counts come first, because Teams users ask who verifies an AI summary (research 03, S53). No model writes any line of the status block.

3. **Sections in order.** The page is 1 column, 960 px wide at most.

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Status block | Answer "where are we" in 3 lines | `--t-h2` text, full-width C14, C12 | "41 of 76 tasks done (54%)", "Launch 12 Feb 2027, in 71 days". Then "At risk" and "2 tasks overdue and 1 blocked in M3 Booking flow, and a date change is proposed". Then the link "Scope: 6 in, 3 out, 2 changed" |
| 2 | Milestones | Progress per stage | C31, C9, C30 | "Milestones", "2 of 5 done". "Done 2" is 1 closed group. M3 reads "18 Dec", "14 of 22", "At risk", with a second line "Proposed 22 Dec" and a quote chip. M4 reads "Started", M5 "Not started" |
| 3 | Needs a decision | The change that waits for this reader (rule 20) | C31, 1 C16 row | "Move M3 Booking flow from 18 Dec to 22 Dec", "Lukas named Mon 21 Dec. The AI proposes the next day.", chip "Lukas, 10:27", "Accept change", "Edit", "Decline", link "2 more in Inbox" |
| 4 | Slipping | Late and stuck work, with owner | C31, 5 C7 rows | "Slipping", "2 overdue, 3 blocked". A row reads "Booking confirmation email", "Tomás Silva", "Overdue 3 days" |
| 5 | Scope | In, out, changed | C31, 3 lists of rows | "Changed 2", "In scope 6", "Out of scope 3". Each changed row has its date and a quote chip |
| 6 | Since the last meeting | What was decided and done since Tue 1 Dec, 10:42 | C31, 5 rows | 3 decision rows with chips "Lukas, 10:35", "Maya, 10:10", "Tomás, 10:15", and 2 rows of tasks done. Links "All decisions" and "All activity" |

The "At risk" rule is code (D33). A project is "At risk" when a task in the current milestone is overdue or blocked, or when a proposal to move a milestone date is open. Otherwise it is "On track". The current milestone is the first one that is not done. The reason always stands beside the word, and nobody sets the word by hand. Linear lets a person pick the word (https://linear.app/docs/initiative-and-project-updates), and CircleAI computes it so that it cannot go stale.

Each fact below the status block appears once. Decisions live in section 6 and nowhere else, and the M3 date change lives in the M3 row and in section 3.

Rows replace Paca's 4 stat cards (`home-dashboard-project-list.png`), because rule 13 asks for rows, and a row holds the number, the owner and the proof. Milestones sit on this page because Orbit hides them in project settings (study 04 section 7).

Left out: charts, a burndown, a team list, a written AI summary and any filter.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Milestone row | Row | Opens C19 with the date, its history with proof, its open tasks and a comment box | Closed |
| Accept change | Primary button, the only one | Sets M3 to 22 Dec | Shown when a proposal waits for the reader |
| Edit, Decline | Secondary, quiet | Edits the date first, or declines | |
| Quote chip | Chip | Opens C15 in the panel | |
| Slipping row | Row with C43 | Opens the task in C19 | |
| Share | Secondary button in the header | Opens C41 | Lead, owner, admin |
| More | Icon button in the header | "Edit milestones", "Edit scope", "View as guest" | Lead, owner, admin |

5. **Interactions.** After "Accept change" the row reads "Accepted. M3 is now due 22 Dec." with "Undo" until Maya leaves the page (D36). The M3 row then shows 22 Dec. The milestone panel keeps "Undo change" in its date history after that. The badge is computed again and stays "At risk", because 2 tasks are still overdue.

`Enter` on a row opens the panel. A link in the status block jumps to its section.

| Usable width | C30 template | Scope lists |
| --- | --- | --- |
| 960 (1440, panel closed) | `1fr 96px 200px 140px`, name 464 px | 3 side by side |
| 716 (1024, panel closed) | same, name 220 px | 3 side by side |
| 692 (1440, panel open) | `1fr 88px 80px 120px`, name 344 px. The bar hides and "14 of 22" stays | Stacked |
| 512 (1024, panel open) | same, name 164 px, on 2 lines | Stacked |

6. **State boards.** `home-default-1440`, `home-default-1024`, `home-recording-1024` (C17 on top, section 3 still above 768 px), `home-panel-m3-1440` (milestone panel with the 10:27 proof), `home-panel-1024`, `home-accepted-1440`, `home-on-track` (no sections 3 and 4, badge "On track"), `home-no-milestones` (C24: "Add the milestones of this project", "Type a name and a date for each stage. Progress shows here.", primary "Add milestone"), `home-scope-proposed` (section 3 holds "Scope from Meridian kickoff, 8 lines" with "Accept all 8", D25), `home-hosted-empty` (adds the hosted C18 text), `home-loading`, `home-error`, `home-guest-1024`, `home-no-access`.

7. **Edge cases.** With 1 milestone the count "1 of 1" still shows. With 500 slipping tasks, section 4 shows 5 rows, oldest first, and the link "All 500 in Tasks". Section 6 shows the 3 newest decisions when a meeting gave more, and "All decisions" opens `Activity.md` with the "Decisions" chip. A milestone name of 60 letters wraps to 2 lines. Text 40 percent longer moves "in 71 days" to its own line.

8. **Data.** 41, 76, 54% and the milestone rows are in `FACTS.md`. The 71 days, the state and the slipping rows are in `FACTS-B.md` sections 1 and 3. The times are in `FACTS.md` and `FACTS-C.md`. Section 6 uses `FACTS-B.md` section 6.

9. **Rival row.** Orbit: none, the app has no such screen. The nearest is `web-home.webp`. Paca: none, the app has no such screen. The nearest is `home-dashboard-project-list.png`. Orbit's home lists my tasks and unread items across projects. Paca's home has 4 stat cards and a project list.

CircleAI is better in 3 ways. The page exists, and both studies say neither rival has one (04 section 6, 05 section 6). Each scope change, decision and date change shows who said it and when (rule 5). The reader settles the waiting change on the page.

Paca is better in 1 way. Its "Waiting tasks" list finds stale work, and section 4 here finds only late and blocked work.

10. **Rejected.** A dashboard of tiles and a burndown chart, because rule 8 asks for fewer blocks. A state word set by hand, as Linear has, because it goes stale between updates.

11. **Backend.**

From the base app: tasks, statuses, milestones with their counts and dates, members.

From the CircleAI service: proposals, scope lines, decisions, the history of each milestone date with its proof, the "At risk" rule, and the reader filter for guests. The page joins the 2 by milestone ID, and no base table changes (ruling 5).

**Guest (D37).** Lukas sees the counts and the launch date in section 1, with no sentence about overdue or blocked work. He sees section 2, then "Waiting on you" with item 6 and "Accept task", then scope, then "Decided in meetings you joined" with 3 rows. Each proof gives him the quote and the clip, and the note name is plain text. He does not get sections 4 and "All activity".
