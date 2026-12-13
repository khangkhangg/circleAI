# Critique: ProjectHome-F.md (critic F3, 2026-12-03)

Checked against rules 2, 8, 12, 13, 17, 19, 20, 33, rulings D96, D110, D104 and `ProjectHome.md`, `ProjectHome-D.md`. No board exists. I could not fetch rival pages today (usage limit), so I add no rival claim.

## 1. The money section sits in the scroll path to "Since the last meeting". Severity: blocker. Verdict: CHANGE
Spec: "The new section sits after 'Scope' and before 'Since the last meeting'" and "below the fold on purpose". The spec itself says a project home is "opened in client meetings on an iPad".
Evidence: "Since the last meeting" is the part Maya shows a client (decisions and what moved, `ProjectHome.md` section 6). To reach it she scrolls past "Value $240,000, Cost $150,000, ROI 60%". Below the fold only hides money until the first scroll. The client sees the studio's cost and margin on their own project. Rule 2.
Alternatives, pick one: (a) put "Objectives and value" last, after "Since the last meeting"; (b) draw the money rows folded behind one "Show value and cost" link that closes again on leaving the page; (c) keep the section only for owners and admins on the home and give the lead the "Serves" and "Feeds" rows without money. (a) costs nothing and is my pick; (c) is safest. "View as guest" is a good extra, but a remembered step before a call is not a control.

## 2. The "Why it matters" text is a free-text money loophole. Severity: major. Verdict: CHANGE
Spec: members read the 120-letter text; the sample reads "First healthcare client. A launch on time brings the phase 2 contract."
Evidence: nothing stops a lead typing "$240k contract" into a field every member can read. The sample already hints at a contract to engineers. The money rule (owner/admin/lead only) is bypassed by a text box.
Fix: show the text to owner, admin and lead only, same as money, or add a one-line hint under the field "Visible to every member. No amounts." The first is smaller and needs no wording.

## 3. SETTLED by D174 ("Not shown to you", never "No objective"). Not pursued.
Original point, now closed:
Spec table "When there is less to show" lists no objective, no workspace objective, no value, nothing. It misses: the project serves O2 (Visible to: Leads and admins) and the reader is a member.
Evidence: a member would read "Serves: no objective" (false) or a link to a page they cannot open. Cross-F says an unseen objective is "no row and no count", but the project home is a third place.
Fix: add the row: hide the whole "Serves" link and "Feeds" rows for that reader, and draw no "no objective" text.

## 4. Counted key result in a not-started year says "At risk". Severity: major. Verdict: CHANGE
Evidence: `FACTS-F.md` Y1.2 "Meridian patient portal launched" is counted from the project and "At risk, as the project", while `_cross-F.md` section 2 defines "Not started: the period has not begun" and every other 2027 result says "Not started". The "Feeds" section would show an "At risk" badge for a period that starts in 29 days. Also a result named "launched" with "41 of 76 tasks" at 54% reads as launched-or-not but shows a percentage.
Fix: "Not started" wins before the period begins, for counted results too; rename the result "Meridian patient portal tasks done".

## 5. Line numbering is wrong, so "adds no height" rests on a wrong base. Severity: minor. Verdict: CHANGE
Spec says "Line 3 of the status block already holds the link Scope". `ProjectHome.md` section 3 row 1: line 3 is "At risk and ... a date change is proposed"; the Scope link comes after it. `_cross-F.md` section 7 repeats "Line 3". Builders will put "Serves" on the At-risk line. Say "the line with the Scope link" in both. At a panel-open width of 512 px the two links (about 520 px) wrap too; only 716 px is discussed.

## 6. "Leaves the rest as is" breaks 2 references. Severity: minor. Verdict: CHANGE
`ProjectHome.md` ("Decisions live in section 6 and nowhere else") and `ProjectHome-D.md` (the receipt "lives in 3 places", section 6) point at "Since the last meeting". After F it is section 7 and section 6 is money. Add both lines to the `_cross-F.md` section 7 table.

## 7. Empty-state rows contradict each other for a team with no OKRs. Severity: minor. Verdict: CHANGE
Row "no value": an owner or admin sees a quiet "Add value" button. Row "nothing at all": section not drawn. For a studio with no objectives and no value both apply. Rule 8 and `_cross-F.md` section 8 point 5 say nothing is added. Decide: no button on the project home; the owner finds "Add value" in the Portfolio panel.

## 8. ROI is computed from a 6-week-old typed forecast with no label. Severity: minor. Verdict: CHANGE
Value "typed Mon 19 Oct", the project's start day, and the text is about a future contract. "ROI 60%" reads as achieved. Insights flags a stale key result after 14 days but never a stale value. Fix: the formula line says "Value minus cost, over cost. Expected, typed Mon 19 Oct." Same word on Portfolio.

## 9. Lumen shows 42.9% in one place, 43% in another. Severity: minor. Verdict: CHANGE
`FACTS-F.md` section 5 text "42.9%" and the table "43%". Rule 18. Use whole percents everywhere or one decimal everywhere. The 60% for Meridian is exact, so whole percents.

## 10. Checked and fine
Role table matches `_cross-F.md` section 5 (guest none, member no money, lead own project). The "View as guest" entry exists (`ProjectHome.md` More menu). 44-point targets on the quiet buttons. Sum 620 + 20 = 640 at 1024 is inside 768 for the first screenful. Dates and counts match `FACTS.md` and `FACTS-B.md` (Maya 5 + 3 tasks).

## What the designer got right
It rejected value in the status block and a sixth link, kept the page's one decision first, and put the money under the same visibility as the lead's own project. The page adds no primary button.
