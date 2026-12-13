# Project home: changes from section D

Section D, round 3, 2026-12-03. This changes 3 things in `ProjectHome.md` and leaves the rest as it is: milestone rows open to show features (rule 24, D71), "Needs a decision" moves above "Milestones" while something waits (D110), and the "change accepted" state is redesigned (rule 25, D74, D83). Parts are from `design/COMPONENTS.md` and `_cross-D.md` section 5. Facts are from `FACTS.md`, `FACTS-B.md` and `FACTS-D.md` sections 3, 8 and 11. Rulings D80 to D110 are applied.

1. **Who.** Maya, on her laptop on Monday and before a client call, and on an iPad in the meeting. The one decision is still "are we on track, and what must I settle today". Right after she accepts a date change, her question is "what did I just change, and who knows".

2. **First screenful.** The status block comes first, then "Needs a decision" while something waits for the reader, then "Milestones" (D110). So no open milestone can push the decision below the fold, at 1440 or at 1024. After "Accept change", the receipt stands where the proposal stood, and the next change that waits follows under it, so the page still holds the decision Maya came for (rule 20). When nothing waits, "Milestones" follows the status block as before.

3. **Sections that change.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 2 | Needs a decision, now second | The change that waits, the change just accepted, or both | C31, C16, C49 | Before: as today, with the link "2 more to decide". After: the receipt, then item 6 with "Accept task", and the link "1 more to decide" |
| 3 | Milestones, now third | Progress per stage, and per feature when open | C31, C30 with a chevron, C46 with the owner hidden | Open M3: "Booking form and confirmation", "At risk", "1 task overdue", "3 of 4". "Slot picker", "At risk", "1 task overdue", "4 of 6". "Clinic calendar sync", "At risk", "1 task blocked", "2 of 3". "SMS reminders", "1 of 2". "Reschedule and cancel", "3 of 4". Then "3 tasks with no feature", "1 of 3" |

**Milestones.** Each milestone row gets a chevron button in a first cell of 44 px. An open milestone lists its features with the C46 row of the work list, with the owner cell hidden: the feature icon, the name, the badge and its reason in `--text-2`, then the bar with the count. A feature row has no date on this page, because the milestone row above it shows a deadline in that column and a computed date under it reads as one too. The order is at risk first, then by the last open task's due date, so "SMS reminders" (8 Dec) stands before "Reschedule and cancel" (11 Dec). A feature row opens the feature panel, and "Open full page" leads to `FeaturePage.md`. Stand-alone tasks are 1 line with a count, which opens the work list. The words "feature" and "features" follow the project's word (D109). The link "Open timeline" stays.

Rows are closed by default. Each person's open rows on this page are remembered, apart from the open rows of the work list, so opening M3 in the list changes nothing here. The folded row "Done 2" opens to the 2 milestone rows of M1 and M2, and each has its own chevron.

| Usable width | Milestone row | Feature row under it | Feature row height |
| --- | --- | --- | --- |
| 960 (1440, panel closed) | `44px 1fr 96px 200px 140px`, name 408 px | `44px 1fr 200px`, name cell 668 px | 40 px, 1 line |
| 716 (1024, panel closed) | `44px 1fr 88px 144px 120px` with a 64 px bar, name 248 px | `44px 1fr 144px`, name cell 480 px | 48 px, 1 line. 2 lines with text 40 percent longer |
| 692 (1440, panel open) | `44px 1fr 88px 80px 120px`, bar hidden, name 288 px | `44px 1fr 80px`, name cell 520 px | 40 px, 1 line |
| 512 (1024, panel open) | The same, name 108 px on 2 lines | `44px 1fr 80px`, name cell 340 px | 56 px, 2 lines: the name, then the badge and its reason |

"Booking form and confirmation" needs about 200 px, the badge 70 px and "1 task overdue" 100 px, so the 3 fit 480 px on 1 line. These are estimates at 14 px Inter, not measurements.

Open, M3 adds 6 rows: 240 px at 1440 and 288 px at 1024. The sample page with M3 open ends its milestone section at about 770 px at 1440. At 1024 the last milestone row is below 768 px, and the decision is above it.

**What was wrong with the first draft (D74, and what I saw on `Home-accepted-1440`).**

| Fault | Fix |
| --- | --- |
| The heading still said "Needs a decision" over a thin line "Accepted. M3 is now due 22 Dec." | The receipt has its own title, "Change accepted", and its first row shows both dates |
| The M3 row showed "22 Dec" with no trace of 18 Dec | The M3 row has a second line: "Was Fri 18 Dec. Moved today by Maya Okafor", with the chip "Lukas, 10:27" |
| Nothing said who was told | Row 2 names the 3 people who got a mention and says what Lukas got |
| Nothing said what else moved | Row 3, "Not changed" |
| "Undo" was plain grey text at the far right | "Undo" is a secondary button on row 1 |

**The receipt (C49), exact words. 3 rows (D83).**

- Title: "Change accepted".
- Row 1, with the check icon: "M3 Booking flow moved", "Fri 18 Dec", the arrow icon, "Tue 22 Dec", "4 days later". Button: "Undo". Under it: "Accepted by you today at 09:02".
- Row 2, "Told": "Daniel Reyes, Priya Nair and Tomás Silva, under Mentions in their Inbox. Lukas Brandt got no message. He sees the new date on his project home." Button: "Tell Lukas".
- Row 3, "Not changed": "M4 stays Fri 22 Jan 2027. Launch stays Fri 12 Feb 2027. No task date moved."

That is about 45 words in 3 rows, against 70 words in 5 rows in round 2. The only number is "4 days later", which is about M3 itself. Row 3 states what the system left alone and makes no claim about what the move does to M4 (D10).

"Told" means that a person got something (D98). The 3 owners of open tasks in M3 each get 1 mention, "Maya Okafor moved M3 Booking flow to Tue 22 Dec", in the "Mentions" tab of their Inbox. No email goes out (D48, D64). Lukas is a guest and gets no mention. He learns of it when he opens his project home, or by the email of "Tell Lukas".

The email has the subject "Maya Okafor has an update for you in Meridian patient portal" and 2 lines: "A milestone date changed in Meridian patient portal." and "Sign in to see it." with the link. It carries no date and no meeting content (D48). After it, row 2 ends "Lukas Brandt was told by email today at 09:03, with a link."

**The rest of the page after the accept.**

| Place | Before | After |
| --- | --- | --- |
| Status block, reason | "2 tasks overdue and 1 blocked in M3 Booking flow, and a date change is proposed" | "2 tasks overdue and 1 blocked in M3 Booking flow". The badge stays "At risk" (D33, D89) |
| Under the receipt | | The next change that waits: "Give Lukas Brandt a task: Confirm the list of clinic test users, due 7 Dec", with "Accept task". The nearest due date comes first, so item 6 (7 Dec) stands before item 5 (10 Dec) |
| Link of the section | "2 more to decide" | "1 more to decide" |
| M3 row, date | "18 Dec" | "22 Dec" |
| M3 row, line 2 | "Proposed 22 Dec" with the chip | "Was Fri 18 Dec. Moved today by Maya Okafor" with the same chip. From the next day it reads "Moved Thu 3 Dec by Maya Okafor" |
| Sidebar | "Inbox 3" | "Inbox 2" |
| Since the last meeting | 5 rows | 1 new row on top: "Date change", "M3 Booking flow moved to Tue 22 Dec", chip "Lukas, 10:27", "Today" |

At 1440 the receipt and the next change both show in full: the status block, 3 receipt rows, the item 6 row and the closed milestones end at about 780 px. At 1024 the receipt folds to row 1 once the next change shows under it, and a tap on row 1 opens it again.

**What the section becomes when nothing waits.** While Maya stays, the receipt stands. After she leaves the page, the section shows her next waiting change, or it is gone if nothing waits, as on `home-on-track`. An empty box with "Nothing to decide" is 1 more block and is left out (rule 8). The trace then lives in 3 places. The second line of the M3 row stays until M3 is done, because it is 1 line and it is the proof of the date (rule 5). The row in "Since the last meeting" stays until the next meeting. The date history in the milestone panel keeps "Undo change" (`ProjectHome.md` section 5).

**With the AI off (D76, D97).** No proposal exists, so "Accept change" never shows, and section 2 is absent when nothing waits. Maya moves M3 by hand in the milestone panel, where the date field asks "Why?" in 1 line. The page then shows the same receipt with the title "Date changed", the line "Changed by you today at 09:02" and the same rows 2 and 3. The M3 row reads "Was Fri 18 Dec. Moved today by Maya Okafor" with no chip, and the reason she typed as plain text: "Clinic staff test is on Mon 21 Dec". Every count, state word and feature row on this page is computed with no model.

Left out: a toast, because the receipt is on the page. A dialog before the accept, because Undo exists (C20). A struck-through date, because the design system has no strike-through. An automatic email to Lukas, because D48 and D64 keep email to what a member sends. Arithmetic about M4 (D10).

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Milestone chevron | Button, 44 px | Shows the features of that milestone | Closed. Remembered per person for this page |
| Feature row | Row | Opens the feature panel | |
| "3 tasks with no feature" | Row | Opens `Work.md` at M3 | |
| Undo | Secondary button on row 1 | Sets M3 back to Fri 18 Dec. The 3 mentions are replaced by 1 that says the date is back | For the visit (D36). Later in the milestone panel |
| Tell Lukas | Secondary button on row 2 | Sends the email above (D17, D48) | Shown when a guest said or owns the change |
| "1 more to decide" | Link | Opens the Inbox | |
| Accept task | Primary button on the next waiting change | As in `ProjectHome.md` | The 1 primary button |

5. **Interactions.** "Accept change" swaps the C16 row for the receipt in place. The receipt is read out as a live message: "Accepted. M3 Booking flow moved to Tue 22 Dec." Focus goes to row 1 of the receipt, which is not a button, and "Undo" is the next stop (D83). So a second `Enter` or a double tap on the place of "Accept change" undoes nothing. The next waiting change slides in under the receipt after 400 ms, so its "Accept task" is never under the same finger.

After "Undo", row 1 reads "Undone. M3 Booking flow is due Fri 18 Dec again." with "Restore", row 3 goes, and every "After" value in the table above goes back. If Lukas was told by email first, row 2 stays and reads "Lukas Brandt was told about a change at 09:03. He has not been told the date is back." with the button "Tell Lukas the date is back" (D83).

When Maya edits the date first, row 1 uses her date and the line reads "Accepted by you with a new date". When the change is to scope, the receipt has the same 3 rows with scope words (`_cross-D.md`, C49).

6. **State boards.** `home-accepted-1440` (replaces the first draft: receipt, then item 6), `home-accepted-1024` (receipt folded to row 1, item 6 under it), `home-accepted-told-1440` (09:03, after "Tell Lukas"), `home-accepted-undone-1440` ("Undone", "Restore"), `home-accepted-undone-told-1440` ("Tell Lukas the date is back"), `home-after-visit-1440` (no receipt, section 2 shows item 6, the M3 row keeps "Was Fri 18 Dec"), `home-accepted-edited-1440` (Maya chose Wed 23 Dec, "5 days later"), `home-date-changed-ai-off-1440` (title "Date changed", no chip, the typed reason), `home-ai-off-1440` (no section 2, no AI badge, reason "2 tasks overdue and 1 blocked in M3 Booking flow"), `home-default-1440` and `home-default-1024` (redrawn with section 2 above "Milestones"), `home-m3-open-1440` (5 features and 1 line under M3), `home-m3-open-1024`, `home-feature-panel-1440` (Slot picker in the panel beside the open M3), `home-all-open-1440` (the "Done 2" row, then 5 milestone rows, 15 feature rows and 4 lines for stand-alone tasks: 24 rows), `home-guest-1024` (no chevrons, as today). All other boards of `ProjectHome.md` stand, with the new section order.

7. **Edge cases.** A milestone with no feature has no chevron. A milestone with 40 features shows the first 8, at risk first, and "32 more in Work". A change that tells 12 people reads "12 people, under Mentions in their Inbox" with the names in the milestone panel. A change with no guest has no "Tell" button and no sentence about one. When 2 changes are accepted in 1 visit, the newest receipt is open and the older one folds to row 1 with "Undo". With text 40 percent longer, row 1 wraps and "Undo" goes under it. A date moved on the last day of the year shows the year on both dates.

8. **Data.** The dates, "4 days later", the 3 names, 09:02, 09:03, "Inbox 2", the order of the next changes, the edited date and the mention counts are in `FACTS-D.md` section 8. The features and counts are in section 3. The "AI off" sample is in section 11. The quote time is in `FACTS.md`.

9. **Rival row.** Orbit: no project home. For the open milestone, 2 nearer things exist. `ProjectMilestonesCard.tsx` lists milestones with progress counts in project settings (study 04 line 177, no screenshot). The group header in `web-roadmap.webp` has a chevron on the left, the name, and "11/11" on the right, and Orbit's list can group by milestone (D106). Paca: no project home and no milestones. The nearest are `home-dashboard-project-list.png` and `activity-diff-dialog.png`, whose "View diff" shows the old and the new value of a change, with "Revert" (study 05 section 6).

The open milestone here is Orbit's group header pattern with 2 departures. The count is a bar with "14 of 22" where Orbit has "11/11" (rule 15, plain words). The group is a milestone on the project's home page where Orbit groups a task list (rule 12).

CircleAI is better in 3 ways. The receipt says who was told and who got no message, and neither rival shows that for a date change. The old date stays on the milestone row with the words that caused the move (rule 5). A feature under a milestone has its own doc and a count kept out of the milestone total, where Orbit's parent task is a task like any other (D106).

Paca is better in 1 way. Its diff and revert work for any field and any person's change, on the item itself, for as long as the item lives. This receipt is for milestone and scope changes only.

10. **Rejected.** A banner or a toast that says "Accepted", as the first draft nearly was, because it goes away and takes the trace with it. The receipt with 5 rows and the day counts of round 2, because it was 70 words where 1 row stood, and its line about M4 broke D10.

11. **Backend.**

From the base app: milestones with dates, tasks, members, mentions and notifications.

From the CircleAI service: features and their counts per milestone, the proposal and its accept, the mention to each owner of an open task in the milestone, whether and when a guest was told, the date history with proof or with a typed reason, and each person's open rows for this page. The receipt needs `POST /proposals/{id}/accept`, and `PUT /milestones/{id}/date` for a change by hand, to answer with the people mentioned and the dates left alone. Milestone dates and their history feed the project's memory (D77).

**Guest (D37, D55, D91).** Lukas's milestone rows have no chevron and show no feature, unless a member shared that milestone or a feature in it. He never sees a receipt, because only the lead decides a milestone date (D3). At 09:10 his M3 row reads "22 Dec" with "Was Fri 18 Dec" and his own quote of 10:27.
