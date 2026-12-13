# Critique: Insights.md (critic F3, 2026-12-03)

Method: read the spec line by line against rules 2, 4, 8, 13, 17, 18, 19, 20, 28, 29, 33 and rulings D76, D77, D96, D156, D158, D170. Checked its dates, counts and pixel sums by hand. No board exists, so no screenshot was judged. I could not fetch Linear or Asana pages today (usage limit), so I cite no new rival URL and make no rival claim of my own.

## 1. "Waiting for Hana Kimura on 3" is wrong, it is 5. Severity: major. Verdict: CHANGE
Spec line: "`insights-lead-1440` (Maya: 6 rows and 'Waiting for Hana Kimura' on 3)".
Evidence: section 4 gives "Link objective" to owner, admin and the project's lead, and "Link project" to owner and admin. Q1 planning is led by Hana (`FACTS-F.md` section 1), and O2 is Hana's. So Maya cannot press the button on I1 or I2. Add P2, P3 and I3 (typed key results owned by Hana) and the count is 5 of 6 rows, not 3. The spec also never says what a reader sees where the button is not theirs on I1 and I2 (only "Update value" has the "Waiting for" rule).
Fix: state one rule, "a row whose button the reader may not press shows 'Waiting for <name>' in its place", and make the board say 5.

## 2. (D176 and D177 stop the pace before day 14 and before a first value, but day 64 still applies.) Two of the 3 problems are made by the straight-line pace on a target of 2. Severity: major. Verdict: CHANGE
Spec: P2 "0 of 2 ... 70% of the quarter gone", P3 "1 of 2 (50%)". Designer admits the pace is a choice (`_cross-F.md` section 10).
Evidence: with a target of 2, 1 of 2 is 20 points under at day 64, so any integer target under 5 sits "At risk" for most of the quarter. The sample page therefore shows 2 of 3 problems that are rounding. A 5-person team learns to ignore the page by week 2 (rule 29 team).
Alternative, same size: compare the actual with the whole number of units that should exist, floor(target x pace). 70% of 2 is 1.4, floor 1, so P3 (1 of 2) is on track and P2 (0 of 2) stays behind. 3.2 (4 of 6, floor 4.2 is 4) stays on track. Use it for count and number units, keep the 10-point rule for money and percent.

## 3. The button on P2 and P3 does not start the fix. Severity: minor. Verdict: CHANGE
Spec: P2 and P3 button "Update value".
Evidence: a key result that is behind is not fixed by typing the same value again. The row says "behind", the action says "bookkeeping". Rule 20 asks for the one decision; the decision is "who hires, who signs".
Alternative: button "Open key result" (panel shows the linked project, the owner and "New value"). Keep "Update value" only on I3 (stale), where typing is the fix.

## 4. The AI line on I3 reads candidate interview notes into a page every member sees. Severity: major. Verdict: CHANGE (sample)
Spec: "The project Hiring holds 5 interview notes ... Set to 5". `FACTS-F.md` section 1: "Every member can open all 4 projects."
Evidence: interview notes about candidates are the most sensitive text a 9-person studio has (rule 2, rule 28 "responsibilities"). D77 only protects what the reader may open, so the sample opens it to all. A privacy-first demo should not model Hiring as open to everyone.
Fix: in FACTS-F make Hiring "Hana and its members only". Then add a board where Maya (not a member) sees P2 and I3 without the AI line and without the project name, because "a project the reader cannot open is in no row" (spec section 7). That board tests D77 properly.

## 5. SETTLED by D173 (money follows the account role, "Leads and admins" replaced). Not pursued. Verdict: KEEP ruling
Original point, now closed:
Spec/cross: O2 "Visible to: Leads and admins" holds KR 2.1 "Invoiced in Q4 $122,400 of $180,000"; the role table gives a lead money only "their project".
Evidence: Daniel (lead of Lumen only) gets studio revenue on Objectives and, through P3 and any money key result, on Insights. Cross-F section 5 line 4 only warns "the person decides", but the sample default is the leak.
Fix: either make O2 "Owners and admins" (add that third choice, it is one more menu word) or state in the role table that a money key result is hidden from leads whatever the objective says. The second is smaller.

## 6. Cross-spec stale line: "Rule checks stand". Severity: minor. Verdict: CHANGE
Spec header and `_cross-F.md` section 7 say `Assistant.md` "Rule checks" "Stands". D158 cut those 4 checks and names section F's insights as their new home. So Insights is the only home of rule-based checks; the spec should say so and `Assistant.md` should lose the row, not "stand".

## 7. Page line and header for a team without objectives. Severity: minor. Verdict: CHANGE
Spec: page line C10a "Projects, Objectives, Insights 3" for everyone; `_cross-F.md` section 8: "only owners and admins see the link Objectives".
Evidence: the two conflict. For Priya in a workspace with no objectives, `insights-no-objectives-1440` does not say whether the "Objectives" tab is drawn. Rule 8 and the 5-person team want it hidden.
Fix: draw the "Objectives" tab only when an objective exists or the reader is owner/admin; say so under Controls.

## 8. Period menu applies to 5 of the 8 rules, not all. Severity: minor. Verdict: CHANGE
Rules 1 to 3 and 8 (project at risk, due date passed, no lead) do not depend on a quarter, but the menu "Q4 2026" sits in the headline. Switching to 2027 will change nothing in P1 and look broken. Fix: the headline reads "Problems now" fixed, the period menu moves into the "Improvements" section header, which is the only part it governs (rules 4 to 7).

## 9. Pace mark disappears inside the fill. Severity: minor. Verdict: CHANGE (cross to C72)
Spec/C72: fill and mark are both `--text`. KR 1.2 (83% fill, mark at 70%) and KR 2.1 (68% fill, mark at 70%, a 1.9 px gap on a 96 px bar) draw the mark as stubs or merge with the fill end. Fix: give the mark a 1 px `--bg` outline, one line of CSS.

## 10. Row markup is not a valid ARIA grid. Severity: minor. Verdict: CHANGE
C73 markup: `role="row"` on a div whose children are plain spans with no `role="gridcell"`, and no `role="grid"` parent given. Screen readers drop it. C70 and C71 do use gridcell but no container is specified either. Add `role="grid"` on the list and `gridcell` on every C73 cell (rule 17 spirit, accessibility).

## 11. Count in the page line mixes two readers. Severity: minor. Verdict: KEEP with a note
"Insights 3" counts problems only, headline says "3 problems, 3 improvements". Fine, and it is the right call (a count that grows from ignored advice nags). Add the one-line reason on screen as a tooltip, not only in the spec.

## Sums and facts checked (no fault found)
Row sums 56+68+2x52+6x60 = 588 and 6x68 = 408, 636; usable widths 1132 and 716; P/I row order (70 then 20 points behind); Priya's "2 problems, 2 improvements" (O2 hidden removes P3 and I2); dates and weekdays; 17 and 7 day counts. All correct.

## What the designer got right
One fixed rule list, so AI-off is full and honest (D76). "No score, no summary paragraph" and no per-person ranking suit sensitive teams (rule 28). Every row has a number, an owner and one button. The guest gets nothing, not an empty page.
