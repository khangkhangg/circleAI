# Critique: Task page

Critic, section D, 2026-12-03. Line numbers are those of `design/specs/TaskPage.md`.

1. Lines 13 to 19: the sections of the page.
   - Objection. The owner asked that each task open full screen "to view more sub-tasks or PRD/BRD". The page shows sub-tasks and no doc. The only way to the PRD is the breadcrumb, and item 1 names "Requirement 2 of the PRD" as plain text. A stand-alone task has no doc and no template at all.
   - Evidence. Rule 23, in the owner's words. `FACTS-D.md` line 126. Line 65 gives the chip "PRD, requirement 4" to 1 board only and does not say what a tap does on this page.
   - Alternative. Under the proof, 1 row: "In the Slot picker PRD", with the linked line as a C15 "From a doc" quote. A tap opens the feature page at that line. The description of a stand-alone task offers the same 3 templates while it is empty.
   - Severity: major. Verdict: CHANGE.

2. Line 23: "At 1024 ... The fields come first ... Then the proof".
   - Objection. This breaks the spec's own rule. On the iPad the proof falls under 2 rows of fields.
   - Evidence. `_cross-D.md` line 47: "Panel and page show the same fields in the same order. The proof comes first in both (D70)." D70 was ruled because the quote fell below the cut at 1024.
   - Alternative. At 1024 the title is followed by 1 line of 3 controls of 44 px, "In progress", "Priya Nair", "Fri 4 Dec". Then the proof. "Feature" and "Milestone" go under the description.
   - Severity: major. Verdict: CHANGE.

3. Line 47: the sub-task menu has "Set owner".
   - Objection. A sub-task with an owner has no home. It is not a task (`FACTS-D.md` line 15), so it is not in that person's "My tasks", it has no date, and it sends 1 notice and then nothing. Daniel is told once about "Check the daylight saving case" and never sees it again.
   - Evidence. `FACTS-D.md` line 15. `MyTasks.md` counts tasks. Rule 8 asks for fewer controls.
   - Alternative. Cut "Set owner" and the avatar cell of C47. "Make it a task" is the way to give a step to another person.
   - Severity: major. Verdict: CUT.

4. Line 85: what a guest sees on a task he owns.
   - Objection and verdict are in `critique/_cross-D.md`, question 5. In short: too narrow for a task the guest owns.
   - Severity: major. Verdict: CHANGE.

5. Line 73: "both rivals have the page only".
   - Objection. Line 71 of the same spec says "Paca opens the task in a large layer", so Paca's list stays behind the task. The claim is not true of Paca as written.
   - Evidence. Line 71. `paca-live/task-detail-1440.png` as the spec describes it. I did not open the image again.
   - Alternative. "Orbit has the page only. Paca's layer covers the list, so the row is not in view."
   - Severity: minor. Verdict: CHANGE.

6. Lines 21 and 32: the description is "the block editor with the slash menu".
   - Objection. `_cross-D.md` line 237 says it is not checked whether Orbit's task text takes the same blocks as a docs page. The full page's main gain over the panel rests on it.
   - Evidence. `_cross-D.md` section 9.
   - Alternative. State the fallback in section 11: if the task text is plain, the description on the page is a docs page linked by ID, and the panel shows its first 96 px.
   - Severity: minor. Verdict: CHANGE.

7. Line 49: "Undo ... Until a person edits or finishes the task (D18)."
   - Objection. The spec does not say whether a tick on a sub-task, a new sub-task or a comment ends "Undo".
   - Evidence. D18. The board `task-page-undo-1440` shows item 3 with "Undo" and "Add sub-task" side by side.
   - Alternative. A change to title, owner, date, status or sub-tasks ends it. A comment does not. Write the 2 lists.
   - Severity: minor. Verdict: CHANGE.

8. Line 53: "The page has no primary button".
   - Objection. None. Rule 8 allows at most 1, and no single step fits every reader here. The proposed state has "Accept task".
   - Verdict: KEEP.

9. Line 77: sub-tasks are a tick, not full tasks.
   - Objection. None, once "Set owner" is cut. A third level of dates is a third thing to keep true, and "Make it a task" is the way out.
   - Verdict: KEEP.

10. Line 31: the panel shows 5 sub-tasks, then "All 12 on the full page".
    - Objection. None. It gives the full page a job that the panel does not have.
    - Verdict: KEEP.
