# Critique, second pass: FACTS-D

Critic D2, 2026-12-03. Line numbers are those of `design/specs/FACTS-D.md` as I read it at 16:25. The file changed on disk at 16:27 and I did not read it again. I read D80 to D94 first. The first critic's 7 items stand, and this file does not repeat them.

Checked and found right: the 5 sums of section 2 (15 features, 68 and 8 tasks, 76). The 3 members of line 156 against the owners of the 8 open M3 tasks. The weekdays of the 6 dates in section 5 and of the 4 dates in section 8. The arithmetic of section 8 (4 days, 19 and 15, 31 and 35, 71).

1. Section 8: facts for 1 of the 6 accepted boards only.
   - Objection. `ProjectHome-D.md` line 78 says its numbers are in this section. 3 are not. "09:03", the time Lukas was told, is not here. The board `home-accepted-edited-1440` uses Wed 23 Dec, and its numbers are not here: 5 days later and 20 days left. The board `home-after-visit-1440` shows item 6 as the next change, and no line gives that order.
   - Evidence. Rule 18. The 2 numbers for 23 Dec are my own arithmetic.
   - Alternative. 3 more rows in the table, and 1 line that says the next waiting change is the one with the nearest due date.
   - Severity: major. Verdict: CHANGE.

2. Line 156: "Members who get 1 Inbox line".
   - Objection. D94 says a line that needs no decision goes to Activity. So this row is out of date, and line 157 "Emails sent 0" then means that nobody got anything.
   - Evidence. D94, D64. `D2-ProjectHome-D.md` item 1.
   - Alternative. After the lead rules, state where the line lands and each person's count after 09:02. If it lands in Activity, the feed has 14 lines and not 13 on this what-if board.
   - Severity: major. Verdict: CHANGE.

3. The whole file: no fact for the AI off and none for templates.
   - Objection. D76 asks for an "AI off" board on every screen with an AI suggestion. Those boards need to know which of the 7 items exist when no model ran, and what the "Feature" field of items 1 and 3 reads. Rule 29 asks for preset templates, and the file names only the doc template "PRD".
   - Evidence. D76, rule 29, `D2-_cross-D.md` items 1 and 2.
   - Alternative. A new section, "With the AI off": the 76 tasks stand, the 7 items were typed by Maya after the meeting, no row has the AI badge or a quote chip, and item 2 has the rule-based suggestion. A second new section with 2 sample templates and their starting tasks.
   - Severity: major. Verdict: CHANGE.

4. Lines 37 and 38: "Reschedule and cancel" (11 Dec) stands above "SMS reminders" (8 Dec).
   - Objection. Line 44 says the order on screen is "then by the last open task's due date". By that rule "SMS reminders" comes first.
   - Evidence. Rule 18. `Work.md` line 20 and `ProjectHome-D.md` line 13 copy the wrong order.
   - Alternative. Swap the 2 rows here and in both specs.
   - Severity: minor. Verdict: CHANGE.

5. Section 8, line 158: "Lukas Brandt: Not told yet."
   - Objection. Line 146 says Lukas visits at 09:10. No fact says what his project home shows then. `ProjectHome-D.md` line 94 says "22 Dec" with "Was Fri 18 Dec".
   - Evidence. Rule 18 and D37.
   - Alternative. 1 row: "Lukas at 09:10 sees M3 due 22 Dec, was Fri 18 Dec, with his quote of 10:27. He got no message."
   - Severity: minor. Verdict: CHANGE.

6. Line 66 after D89: no sample shows the widened rule.
   - Objection. D89 makes a milestone "At risk" when it holds an overdue task in any milestone. The sample has 2 overdue tasks, both in M3, so no board can show the new case.
   - Evidence. D89. `FACTS-B.md` section 1 has "Overdue 2".
   - Alternative. 1 what-if row for the board `feature-later-milestone-1440`: on Tue 22 Dec "Patient records API contract" (due 21 Dec, blocked) is overdue 1 day, and "Patient records view" and M4 read "At risk".
   - Severity: minor. Verdict: CHANGE.
