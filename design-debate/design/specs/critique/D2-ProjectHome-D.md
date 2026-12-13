# Critique, second pass: Project home, changes from section D

Critic D2, 2026-12-03. Line numbers are those of `design/specs/ProjectHome-D.md` (file time 16:12, not yet revised). I read D80 to D94 first. D83 settles the first critic's items 1 to 4, and this file does not repeat them. I rendered `project/Home-accepted-1440.dc.html` and `project/Home-default-1440.dc.html` with headless Edge at 1440 by 900, and I opened Orbit's `web-roadmap.webp`.

1. Line 36: "Daniel Reyes, Priya Nair and Tomás Silva, in their Inbox."
   - Objection. D94 now says the Inbox holds decisions and mentions only, and a line that needs no decision goes to Activity. So the receipt's "Who was told" is false as written. With D64 no email goes out either. The 3 people who own open M3 tasks learn of a 4-day move only if they open Activity, and the receipt would still say they were "told".
   - Evidence. D94, D64, D83 (which keeps the row "Who was told"). Scenario: Tomás, laptop, Thursday. His task "Connect clinic calendar API" is blocked with 15 Dec. He does not open Activity and plans for 18 Dec.
   - Alternative. The lead must rule between 2 options. Option 1: the change is a row in the "Mentions" tab of each of the 3 people, which D94 allows, and the row reads "Daniel Reyes, Priya Nair and Tomás Silva, in their Inbox under Mentions". Option 2: it is a line in Activity only, and the row reads "Shown in Activity. Nobody got a message." with the button "Tell the team". I prefer option 1, because "told" must mean that the person got something.
   - Severity: major. Verdict: CHANGE.

2. The whole spec: no line and no board for "AI off".
   - Objection. D76 says every flow works with the AI off, and every screen with an AI suggestion gets an "AI off" board. With the AI off no proposal exists, so "Accept change" never shows. Maya moves M3 by hand in the milestone panel, and the spec does not say whether she gets the receipt.
   - Evidence. D76 and rule 29. A search of this spec for "AI off", "D76" and "rule 29" finds nothing. The words "Accepted by you" (line 34) and the chip "Lukas, 10:27" (line 25) both need a proposal.
   - Alternative. The same C49 after a date change by hand, with the title "Date changed", the line "Changed by you today at 09:02." and the rows D83 allows. The M3 row reads "Was Fri 18 Dec. Moved today by Maya Okafor" with no chip, and a "Reason" line that Maya types takes the place of the quote. Add the board `home-date-changed-ai-off-1440`. Say that section 3 is absent when the AI is off and nothing waits.
   - Severity: major. Verdict: CHANGE.

3. Line 18: "Each person's open rows are remembered."
   - Objection. This undoes the reason on the same line. Maya opens M3 on Monday, and on Thursday at 1024 the page loads with M3 open and the waiting change ends at about 908 px, below the 768 px screen.
   - Evidence. Rule 20, and the spec's own sum on line 18 (6 rows of 48 px, 288 px).
   - Alternative. Open rows are remembered, but at 1024 the page loads them closed while a change waits for the reader. At 1440 they stay open, because my sum from the board is about 818 px of 900 (the waiting change ends at about 530 px, plus 288).
   - Severity: major. Verdict: CHANGE.

4. Line 16: a feature row has "the same template as the milestone row".
   - Objection. The spec gives no width for the new 44 px chevron cell or for the 24 px indent, at any of the 4 widths. At 716 px the name column of a milestone row is 220 px (`ProjectHome.md` line 47). A feature name then has about 140 px after the chevron cell, the gap and the indent. "Booking form and confirmation" has 29 letters and needs about 200 px at 14 px. This is my estimate, not a measurement.
   - Evidence. D40: every board must be drawable, with widths at 1440 and 1024, panel open and closed. Rule 10 for the iPad. `home-m3-open-1024` and `home-feature-panel-1440` are listed on line 74.
   - Alternative. A table of 4 widths as `ProjectHome.md` has. At 716 px and narrower a feature row has 2 lines, the name on line 1 and the reason with the count on line 2, at 56 px. Then give the new sum for line 18.
   - Severity: major. Verdict: CHANGE.

5. The first critic's item 9: put the reason "after the badge", because "the row is 1132 px wide".
   - Objection. That fix does not fit. The home page is 960 px wide and the badge cell is 140 px (`ProjectHome.md` line 46). "At risk" plus "1 task overdue" needs about 170 px.
   - Evidence. `ProjectHome.md` lines 44 to 49. D33 still needs the reason beside the word.
   - Alternative. The reason follows the name in `--text-2`, as C46 has it in the work list. At 716 px it goes on line 2 (item 4).
   - Severity: minor. Verdict: CHANGE.

6. Line 16: the date cell of a feature row is "the last open task's due date".
   - Objection. The milestone row above it shows a deadline, "18 Dec". The feature row under it shows "30 Nov" in grey for "Booking form and confirmation". One column has 2 meanings, and a past date stands there without the word "overdue".
   - Evidence. Rule 15 and rule 18. `FeaturePage.md` line 14 needs the label "Last task due" to make the same value clear.
   - Alternative. On the home page a feature row has no date. The reason "1 task overdue" says what the date tried to say, and the 96 px go to the name.
   - Severity: minor. Verdict: CHANGE.

7. Line 13: "Reschedule and cancel" stands before "SMS reminders".
   - Objection. The stated order is at risk first, then by the last open task's due date. "SMS reminders" has 8 Dec and "Reschedule and cancel" has 11 Dec, so the 2 rows are in the wrong order.
   - Evidence. `FACTS-D.md` line 44 against its lines 37 and 38. `Work.md` line 20 has the same fault.
   - Alternative. Swap the 2 rows in the 3 files.
   - Severity: minor. Verdict: CHANGE.

8. Line 36: "Lukas Brandt has not been told", with "Tell Lukas".
   - Objection. Lukas opens his project home at 09:10 (`FACTS-D.md` line 146) and reads "22 Dec" with "Was Fri 18 Dec" (line 94). So he learns of the change 8 minutes later with no email. The row lets Maya think he knows nothing until she presses the button.
   - Evidence. Lines 36 and 94 of the spec, read together. D83 keeps this row.
   - Alternative. "Lukas Brandt got no message. He sees the new date on his project home."
   - Severity: minor. Verdict: CHANGE.

9. Line 74: `home-all-open-1440` shows "5 milestones open, 15 features".
   - Objection. On the board, M1 and M2 are 1 folded row, "Done 2  M1 Discovery, M2 Design system". The spec does not say how that row opens to features. It would be 3 levels of chevrons.
   - Evidence. I saw the folded row on `Home-accepted-1440`. Rule 8.
   - Alternative. "Done 2" opens to the 2 milestone rows as today, and each has its own chevron. State the row count of the board: 5 milestones, 15 features and 4 lines for stand-alone tasks, which is 24 rows and 1,152 px.
   - Severity: minor. Verdict: CHANGE.

10. Line 80: "Orbit: none, the app has no such screen. The nearest is `web-home.webp`."
   - Objection. For the open milestone, 2 nearer Orbit things exist. Orbit's `ProjectMilestonesCard.tsx` shows milestones with progress counts (study 04, line 177), and it has no screenshot (line 240). Orbit's group header in `web-roadmap.webp` has a chevron on the left, the name, and the count "11/11" on the right. The spec's open milestone is that pattern, and it does not say so.
   - Evidence. Rule 21 and D75. I opened `web-roadmap.webp`.
   - Alternative. Name both in the rival row. State the 2 departures and their reasons: the count is a bar with "14 of 22" where Orbit has "11/11" (rule 15, plain words), and the group is a milestone where Orbit groups by status (rule 22).
   - Severity: minor. Verdict: CHANGE.

11. Line 25: "Was Fri 18 Dec. Moved today by Maya Okafor".
   - Objection. The line stays past the visit (line 51), and "today" is false on Friday.
   - Evidence. D63 gives the date form.
   - Alternative. From the next day it reads "Moved Thu 3 Dec by Maya Okafor".
   - Severity: minor. Verdict: CHANGE.

12. The owner's asks and rule 28, tested on this page.
   - Objection. None. Features show under a milestone with a count after 1 click, and stand-alone tasks have their own line and count (rule 22). Progress shows at project, milestone and feature level (rule 24). A feature row leads to the full page in 2 clicks (rule 23). The page creates nothing, so rule 28 is a matter for `Work.md`.
   - Verdict: KEEP.

13. Line 18: rows closed by default at both widths.
   - Objection. None. At 1440 an open M3 fits in the default state (about 818 px), but with the receipt in place it does not, even at the 3 rows of D83.
   - Verdict: KEEP.

## The board `Home-accepted-1440`: is the new state clearly better?

No board of the new state exists. The file on disk has the time 15:57 and the spec has 16:12. What I rendered is the first draft: the heading "Needs a decision", the row "Accepted. M3 is now due 22 Dec.", "Undo" as grey text at the right edge, and "22 Dec" on the M3 row with no second line. So I judged the new state from the spec, the C49 markup and D83, not from a picture.

In facts it is clearly better. All 5 faults in D74 are fixed, and a row that names who was told and who was not is something neither rival shows for a date change.

In look it is better only with D83 applied. As the spec stands, the receipt is 5 rows and about 70 words where 1 row of 48 px stood. With D83 it is 3 rows and focus lands on the headline. 2 things are still open after D83. The "Who was told" row must be true under D94 (item 1). The next waiting change must show under the receipt, so the page still holds the decision Maya came for (the first critic's item 6, which D80 to D94 do not settle).
