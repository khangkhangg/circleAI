# Critique: Project home, changes from section D

Critic, section D, 2026-12-03. Line numbers are those of `design/specs/ProjectHome-D.md`. I rendered `project/Home-accepted-1440.dc.html` with headless Edge at 1440 by 900 and looked at it.

What I saw on the first draft: the heading "Needs a decision", 1 row "Accepted. M3 is now due 22 Dec.", "Undo" as grey text at the far right, and "22 Dec" on the M3 row with no trace of 18 Dec. The 5 faults in the spec's table are all real. The receipt fixes each of them, so it is better in facts. It is not yet clearly better to read, for the reasons in items 1 to 7.

1. Lines 32 to 37: the receipt is a title, a headline, a line and 3 label rows.
   - Objection. It is about 70 words and 5 rows for 1 date change, with 3 pairs of numbers to compare: "19, not 15", "31, not 35", "18 to 22". The owner asked for "nicer". This is more complete and heavier.
   - Evidence. Rule 8: fewer blocks. The first draft was 1 row of 48 px. The receipt is about 216 px at 1440 and 236 px at 1024 by the spec's own sum.
   - Alternative. 3 rows. Row 1: "M3 Booking flow moved", then "Fri 18 Dec", the arrow icon, "Tue 22 Dec", "4 days later", and "Undo". Row 2: "Told: Daniel Reyes, Priya Nair, Tomás Silva. Not told: Lukas Brandt", with "Tell Lukas". Row 3: "Nothing else moved. M4 stays Fri 22 Jan 2027 and launch stays Fri 12 Feb 2027." The line "Accepted by you today at 09:02" stays under row 1.
   - Severity: major. Verdict: CHANGE.

2. Line 68: "Focus goes to 'Undo'."
   - Objection. The receipt takes the place of the proposal row, and focus lands on the button that reverses it. A second `Enter` or a double tap on "Accept change" undoes the accept. Maya on the iPad then reads "Undone" and thinks the accept failed.
   - Evidence. Scenario: Maya, iPad at 1024, double tap. The spec swaps the row "in place, with no move of the rows above it".
   - Alternative. Focus goes to the headline, which gets `tabindex="-1"`. "Undo" is the next stop. The live message stays.
   - Severity: major. Verdict: CHANGE.

3. Line 68: after "Undo" the "3 rows go".
   - Objection. If Maya pressed "Tell Lukas" and then "Undo", the client holds an email about 22 Dec and the page no longer says so. "Undo" tells the 3 members and not the guest.
   - Evidence. Line 62 ("tells the same 3 people") and line 63. D48 forbids an automatic email.
   - Alternative. The undone state keeps the row "Who was told": "Lukas Brandt was told about 22 Dec at 09:03. He has not been told it is 18 Dec again.", with "Tell Lukas".
   - Severity: major. Verdict: CHANGE.

4. Line 37: "so it has 31 days after M3, not 35".
   - Objection. D10 says "The date-change row makes no claim about later milestones, because milestones have no links." This is a claim about M4, even if it is arithmetic.
   - Evidence. D10.
   - Alternative. This needs the lead. I would allow date arithmetic and still forbid a forecast, because the 4 lost days are the answer to "what else moved". Until the lead rules, the row reads "M4 stays Fri 22 Jan 2027. Launch stays Fri 12 Feb 2027."
   - Severity: major. Verdict: CHANGE, or a new ruling.

5. Line 36: "Daniel Reyes, Priya Nair and Tomás Silva, in their Inbox."
   - Objection. `_cross-D.md` line 56 says "the Inbox stays a list of decisions about people and dates". A line that only informs is not a decision, and `Inbox.md` has no such row. The Inbox counts of 3 people also change, and no board of theirs shows it.
   - Evidence. `_cross-D.md` line 56. D16 gives the Inbox mentions and comments as its second tab. Rule 18.
   - Alternative. Say where the line lands and how it looks: a row in the "Mentions" tab with no buttons, "Maya Okafor moved M3 Booking flow to Tue 22 Dec". Add it to `Inbox.md` and to `FACTS-D.md` with each person's new count.
   - Severity: major. Verdict: CHANGE.

6. Line 51: "For the rest of the visit it is the receipt."
   - Objection. Maya still has 2 changes to decide, and the page hides them behind a link until she leaves and comes back. She opened the page before a call at 09:10.
   - Evidence. Rule 20: the first screenful holds the decision the role came to make. `home-after-visit-1440` shows that the next change belongs here.
   - Alternative. At 1440 the receipt stands first and the next waiting change follows under "Needs a decision". My sum is about 780 px with the 3-row receipt, which fits 900. At 1024 the receipt folds to its headline once the next change shows.
   - Severity: major. Verdict: CHANGE.

7. Line 72: at 1024 "the page sum is about 756 px".
   - Objection. The screen is 768 px before Safari's bars. `_cross-D.md` line 238 says the bars were not measured. The earlier critique of `ProjectHome.md`, item 4, already found the default state too tall with the bars. The last receipt row falls under the fold on the iPad that Maya holds in the meeting.
   - Evidence. `critique/ProjectHome.md` item 4. `_cross-D.md` line 238. I did not measure the bars either.
   - Alternative. The 3-row receipt of item 1 saves about 72 px. Measure Safari on an iPad before the board is called done.
   - Severity: major. Verdict: CHANGE.

8. Line 32: the title "Change accepted" with the link "2 more in Inbox".
   - Objection. Under this title "2 more" reads as 2 more accepted changes. They are 2 changes that wait.
   - Evidence. Rule 15, plain words. The link was written for the title "Needs a decision".
   - Alternative. "2 more to decide".
   - Severity: minor. Verdict: CHANGE.

9. Line 13: an open M3 shows "Slot picker", "4 of 6", "At risk".
   - Objection. The reason is missing. The same row in `Work.md` reads "At risk", "1 task overdue".
   - Evidence. D33: the page shows the reason beside the word. `ProjectHome.md` line 20: "The reason always stands beside the word."
   - Alternative. Add the reason in `--text-2` after the badge. The row is 1132 px wide, so it fits.
   - Severity: minor. Verdict: CHANGE.

10. Line 51: the trace on the M3 row stays "until the next recorded meeting of this project".
    - Objection. The limit has no tie to the change. A meeting 1 hour later removes the trace on the same day.
    - Evidence. Scenario: Maya accepts at 09:02 and records the client call at 09:10.
    - Alternative. The second line stays until M3 is done. It is 1 line and it is the proof of the date (rule 5).
    - Severity: minor. Verdict: CHANGE.

11. Line 63: "Tell Lukas" sends "1 email with a sign-in link and no meeting content".
    - Objection. The spec does not give the words. It is not clear whether the new date may stand in the email.
    - Evidence. D48: an email says that an item waits and gives a link.
    - Alternative. Write the subject and the 2 lines of the email in the spec, with no date in them, and say so in the receipt: "by email, with a link".
    - Severity: minor. Verdict: CHANGE.

12. Line 74: `home-after-visit-1440` shows item 6 as the next change.
    - Objection. Item 5 was said first, at 10:19, and item 6 at 10:31. The spec gives no order.
    - Evidence. `FACTS.md` line 66.
    - Alternative. State the order: the nearest due date first. Then item 6 (7 Dec) before item 5 (10 Dec) is right.
    - Severity: minor. Verdict: CHANGE.

13. Line 18: milestone rows are closed by default.
    - Objection. None. Open rows would push the waiting change under the fold at 1024, and the spec gives the sum.
    - Verdict: KEEP.

14. Line 45: the badge stays "At risk" after the accept.
    - Objection. None. 2 tasks are still overdue and 1 is blocked, so D33 holds.
    - Verdict: KEEP.

15. Line 84: "Paca is better in 1 way."
    - Objection. None. The row is honest.
    - Verdict: KEEP.
