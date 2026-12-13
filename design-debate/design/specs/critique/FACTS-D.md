# Critique: FACTS-D

Critic, section D, 2026-12-03. Line numbers are those of `design/specs/FACTS-D.md`.

What I checked and found right: the sums in sections 2, 3 and 4 against `FACTS.md` and `FACTS-B.md` (76 tasks, 14 of 22, 8 open as 5 in progress, 1 blocked and 2 to do, M4 as 4, 2 and 12). The weekdays of all 9 dates in section 5. The date arithmetic in section 8 (15 and 19 days, 35 and 31 days, 71 days).

1. Line 166: Lukas sees "the word 'In progress'" and "does not see 'At risk'".
   - Objection. `FeaturePage.md` line 83 says he sees the state word without a reason. D55 says a guest sees "At risk" with only the reason he may know.
   - Evidence. D55.
   - Alternative. "At risk", with no reason. Change the board `feature-guest-1024` too.
   - Severity: major. Verdict: CHANGE.

2. Line 62: "Draft the records view test cases" is in "Patient records view".
   - Objection. The task comes from a private 1:1. Section 7 says how the AI placed the 7 items of the sync and is silent on the 2 tasks of the 1:1. The file also gives no fact for what Daniel sees of that task on the feature.
   - Evidence. D12. `FACTS-B.md` section 4.
   - Alternative. Add the 2 tasks to section 7, and add 1 line: a reader outside the 1:1 sees the row "From a private 1:1" and no row in "From meetings".
   - Severity: major. Verdict: CHANGE.

3. Lines 82 to 87 and line 126: requirement 2 has no task.
   - Objection. Item 1's description cites requirement 2, and the table links item 1 to no requirement. The feature board cannot answer "does the work match the doc".
   - Evidence. Lines 100 and 126.
   - Alternative. Add the fact "4 of 5 requirements have a task" and the AI's suggested link of item 1 to requirement 2.
   - Severity: major. Verdict: CHANGE.

4. Line 156: 3 members "get 1 Inbox line".
   - Objection. The file gives no new Inbox count for Daniel, Priya or Tomás, and no row type exists for the line.
   - Evidence. Rule 18. `FACTS-C.md` section 4 holds the counts.
   - Alternative. State each count after 09:02, or say the board is a what-if for Maya only and their boards do not show it.
   - Severity: minor. Verdict: CHANGE.

5. Section 3: no pixel sum.
   - Objection. `Work.md` line 7 cites this section for "664 px".
   - Evidence. Rule 18.
   - Alternative. Add the row count and the sum here, or remove the reference.
   - Severity: minor. Verdict: CHANGE.

6. Line 170: the 3 words.
   - Objection. The file has no strings for "Deliverable" or "Workstream": the plural, "No feature", "New feature", "Feature suggested", the palette group.
   - Evidence. `critique/_cross-D.md`, question 6.
   - Alternative. 1 table of the 9 strings in the 3 words.
   - Severity: minor. Verdict: CHANGE.

7. Line 142: the what-if board is on "Clinic calendar sync".
   - Objection. That feature has 3 tasks, so the board mixes real and proposed rows and cannot show the empty-feature case that question 3 is about.
   - Evidence. Line 36.
   - Alternative. Use a new empty feature for the board, or name which of the 4 proposed tasks are not yet covered by the 3 that exist.
   - Severity: minor. Verdict: CHANGE.
