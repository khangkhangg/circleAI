# Critique: Feature page

Critic, section D, 2026-12-03. Line numbers are those of `design/specs/FeaturePage.md`.

1. Lines 17 and 18: "From meetings" and "Activity" list every note and change behind the feature.
   - Objection. A private 1:1 would show to people who were not in it. "Patient records view" holds "Draft the records view test cases", which the AI took from the 1:1 of Maya and Priya on Mon 30 Nov. Daniel would read the row "Maya and Priya, Mon 30 Nov, 1 task".
   - Evidence. D12 (critic A, blocker): a 1:1 is private end to end. Rule 19. `FACTS-D.md` line 62 and `FACTS-B.md` section 4. Line 65 covers the breakdown row only.
   - Alternative. A 1:1 never has a row in "From meetings" for a reader outside it, and the count leaves it out. Activity lines of such a task read "From a private 1:1" with no name. Add the board `feature-private-1on1` for Daniel.
   - Severity: blocker. Verdict: CHANGE.

2. Line 58: at 1440 the breakdown template is `44px 1fr 32px 88px` with a title of 288 px.
   - Objection. The default board cannot show its own 2 open rows. "Fix the timezone bug in slot picker" needs about 255 px, then the AI badge and "2 of 3". "Overdue 2 days" as a badge is about 120 px and the last cell is 88 px.
   - Evidence. The widths in lines 20 and 58, and the words in line 15.
   - Alternative. Rows of 2 lines in this column, as the "From meetings" rows already are: the title on line 1, then badge, count, date and doc chip on line 2. Or a doc column of 520 px, which leaves 580 px.
   - Severity: major. Verdict: CHANGE.

3. Lines 5 and 7: the one decision is "does it match what we wrote down".
   - Objection. Nothing on the first screenful answers it. Requirement 2 has no task chip, although item 1's description says "Requirement 2 of the PRD says" (`FACTS-D.md` lines 100 and 126). The feature will turn "Done" at 6 of 6 with a requirement that no task covers.
   - Evidence. Rule 20. `FACTS-D.md` lines 82 to 87 link tasks to requirements 1, 3, 4 and 5 only.
   - Alternative. The doc header reads "5 requirements, 4 with a task". On item 1 the AI suggests the link to requirement 2 with "Link to requirement", the same pattern as "Add to feature" (rule 3).
   - Severity: major. Verdict: CHANGE.

4. Lines 47 and 52: "Propose tasks from this doc" is shown when the doc has text.
   - Objection. Three things are open. The what-if board is on "Clinic calendar sync", which already has 3 tasks, so the AI can propose a task that exists. The spec does not say who owns a proposed task or when it is due. A second press is not covered.
   - Evidence. D3: a task that lands on another person tells that person. `FACTS-D.md` line 142 and line 36.
   - Alternative. The AI skips a line that has a linked task and says "2 requirements already have a task". A proposed task has no owner and no date until a person sets them. The button reads "Propose again" after the first run and never repeats a declined line.
   - Severity: major. Verdict: CHANGE.

5. Line 52: "There is no 'Accept all' (D25)."
   - Objection and verdict are in `critique/_cross-D.md`, question 3. In short: allow it for a feature with no task, under 4 conditions.
   - Severity: major. Verdict: CHANGE.

6. Lines 26 and 81: the chip "PRD, requirement 4" and `POST /doc-links`.
   - Objection. The number goes stale when a line is added above it, and the proof changes when the line is edited. A task then shows words that nobody wrote when the task was made.
   - Evidence. Rule 5: every AI task shows the quote and the time it came from. `_cross-D.md` line 61 makes the doc line the proof.
   - Alternative. The link stores the block ID and the text at that moment. The chip reads "From the PRD", and the panel shows the stored line, with "Edited since" and the new text when they differ.
   - Severity: major. Verdict: CHANGE.

7. Line 83 against `FACTS-D.md` line 166.
   - Objection. The spec says a guest sees "the state word without a reason he may not know". The facts and the board `feature-guest-1024` say he sees "In progress" and not "At risk". These are 2 different rules, and the second shows a client a better state than the lead sees.
   - Evidence. D55: a guest sees "At risk" with only the reason the guest may know.
   - Alternative. Follow D55. Lukas sees "At risk" with no reason when the reason is an internal task. He already sees "At risk" on the project home.
   - Severity: major. Verdict: CHANGE.

8. Lines 20 and 71: "The doc and the breakdown are on 1 page" as the first rival claim.
   - Objection. At 1024 the page is 1 column, so the iPad shows the breakdown first and the doc below. The designer's reason against tabs in line 75, "1 of the 2 is then hidden", is true of this layout too.
   - Evidence. Rule 9 makes the iPad a full layout. Rule 21.
   - Alternative. Limit the claim to 1440. At 1024 the chip of a requirement says the task's state, "1 task, to do", so the doc can be read alone.
   - Severity: minor. Verdict: CHANGE.

9. Line 28: at 1440 the task panel takes the place of the doc.
   - Objection. The chip "PRD, requirement 4" in the panel then points at a doc that is not on screen, and the spec does not say what a tap does.
   - Evidence. Line 26 gives the tap a meaning only while the doc shows.
   - Alternative. In the panel the proof is the C15 "From a doc" state, which holds the line itself. Its link "Slot picker PRD" closes the panel and marks the line.
   - Severity: minor. Verdict: CHANGE.

10. Line 52: "Only the first row has the primary button, and 'New task' turns secondary while proposals wait."
    - Objection. The primary button moves to the next row after each accept, under the same finger. A double tap on the iPad accepts 2 tasks.
    - Evidence. Scenario: Tomás on an iPad at 1024 with 4 proposals. D50 and D65 took row buttons off the Inbox for a like reason.
    - Alternative. Every row has the secondary "Accept task". "New task" stays the 1 primary button.
    - Severity: minor. Verdict: CHANGE.

11. Line 30: the buttons "PRD", "BRD", "Blank".
    - Objection. "BRD" is jargon for Hana and for a team that does hiring or planning (rule 15, rule 24). The names also stay when the project's word is "Deliverable".
    - Evidence. Rule 15. The workspace has the projects "Hiring" and "Q1 planning" (`FACTS.md` line 9).
    - Alternative. Keep the owner's 2 words and spell them out once: "Product requirements (PRD)", "Business requirements (BRD)", "Blank".
    - Severity: minor. Verdict: CHANGE.

12. Line 42: the "Milestone" menu "moves the feature and all its tasks".
    - Objection. A done feature moved out of M2 changes "16 of 16" on a closed milestone. The dialog asks only about dates.
    - Evidence. Rule 18, D26.
    - Alternative. The dialog states both counts before the move: "M2 goes to 8 of 8. M3 goes to 22 of 30."
    - Severity: minor. Verdict: CHANGE.

13. Line 7: "Linear puts the description and the issues on 2 tabs".
    - Objection. None. I fetched https://linear.app/docs/projects today. It names the "Overview" and "Issues" tabs, and its side panel holds properties and a graph, not issues.
    - Verdict: KEEP.

14. Line 75: tabs rejected, and the doc on top rejected.
    - Objection. None at 1440. See item 8 for 1024.
    - Verdict: KEEP.
