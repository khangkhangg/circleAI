# Critique, second pass: Feature page

Critic, section D, 2026-12-03. Line numbers are those of `design/specs/FeaturePage.md` as saved at 16:12. The first critique is `critique/FeaturePage.md`, and the lead ruled on it in D80 to D94. This file does not repeat it. It holds what that pass did not test: the owner's 3 points, D75, D76, rule 28, and what D80 to D94 now require of this spec.

## What D80 to D94 already settle

| First critique | Ruling | What the spec must still do |
| --- | --- | --- |
| Item 1, a private 1:1 in "From meetings" and "Activity" | D81 | Add the wording and the board `feature-private-1on1` |
| Item 2, the 512 px breakdown | D85 | State the row template that makes open rows fit |
| Item 5, "Accept all" | D90 | See item 15 below |
| Item 11, "PRD", "BRD" as labels | D92 | The section title is the template's name. Already so in line 30 |
| Guest default, brief question 4 | D91 | See item 9 below |

Items 3, 4, 6, 7, 8, 9, 10 and 12 of the first critique have no ruling. I read them again and I stand by each.

## Does the owner get what they asked for

| The owner asked for | Verdict | Why |
| --- | --- | --- |
| A breakdown of what needs doing | Yes | Section 3 lists tasks and sub-tasks with "2 open" and "4 done" |
| Full-screen mode with sub-tasks and a PRD or BRD | Yes at 1440, partly at 1024 | At 1024 the doc is under the breakdown (first critique, item 8) |
| Progress at every level | Yes | "4 of 6 tasks done" on the feature, "2 of 3" on the task, and the milestone in the header |
| A product for any kind of work | Partly | The page starts empty in a way no board shows, and a team cannot add its own template (items 1 and 2) |
| Works with the AI off (D76) | No | Item 3 |
| Fast to create and fill with a template (rule 28) | No | 4 clicks to reach the template buttons, and the template adds no task (item 1) |

## D75: where the page departs from Orbit

A feature is stored as an Orbit parent task (`Work.md` line 79). So the matching Orbit screen is the task page with its sub-issue section (`web-detail.webp`, `TaskSubIssues.tsx`), and the breakdown is a task list (`web-list.webp`).

| Orbit | This spec | Reason given |
| --- | --- | --- |
| Text on the left, 280 px rail on the right | Breakdown on the left, doc on the right | Yes, and it is sound. See "What I tested and keep" |
| A row ends with the date, then the avatar (`web-list.webp`) | The template `44px 1fr 32px 88px` puts the avatar before the date (line 58) | None. Item 12 |
| A sub-issue row changes status and owner in the row (`TaskSubIssues.tsx` lines 150 and 166) | Status in the row, owner only in the panel | None. Item 12 |
| "Add sub-issue" sits under the list | "New task" sits in the page header only | None. Item 5 |
| Keys `J`, `K`, `S`, `A`, `Shift+D` on a row (study 04 section 1) | No keys named | None. Item 6 |
| Groups by status with a count per group | "2 open" and 1 folded row "4 done" | None stated, but rule 8 covers it. Keep |
| A ring for sub-issue progress | The words "2 of 3" | Rule 17. Keep |

## Objections

1. Lines 30, 46 and 63: a new feature has no board, and filling it is slow.
   - Objection. Every feature starts with no task and no doc. The spec has `feature-empty-doc` and `feature-no-tasks` as 2 boards, and no board shows both at once. That is the first screen of every feature. The header words for it are not given.
   - Scenario. Hana sets up "Hiring" with "Workstream". She presses "New feature" in Work (1), types the name, clicks the row (2), presses "Open full page" (3) and picks "BRD" (4). She now has 6 headings and "No tasks yet". Rule 28 asks that creating and filling is easy.
   - Evidence. Rule 28, rule 29 ("preset templates that speed up tasks"), rule 20.
   - Alternative. `Enter` on the "New feature" row opens the full page with the 3 template buttons in focus, so the count is 2. Add the board `feature-new-1440`: "Not started", "No tasks yet", no bar, the template buttons on the right and "New task" as the 1 primary button.
   - Severity: major. Verdict: CHANGE.

2. Line 30: "A template is a set of headings and nothing more", and the list is fixed at 3.
   - Objection. A team in a privacy-sensitive job has its own form, such as a data protection review. It can only pick "Blank" and type the headings again for each feature.
   - Evidence. Rule 28 and rule 29. D92 says templates "carry their own names", which only means something if a team can add one. Orbit already stores templates (`packages/database/src/templates.ts`, study 04 line 221).
   - Alternative. The buttons list the project's templates, with "Blank" last. "Save as template" in the doc's More menu adds one. A template may also hold starter tasks, which land as normal tasks with no owner and no date, with no AI.
   - Severity: major. Verdict: CHANGE.

3. Lines 47, 52 and 63: no flow and no board for the AI switched off.
   - Objection. "Propose tasks from this doc" is the only fast way from a doc to tasks. With the AI off, the empty state still reads "write the doc and let CircleAI propose them".
   - Evidence. D76: every screen with an AI suggestion also has an "AI off" board. Rule 29.
   - Alternative. Board `feature-ai-off-1440`. The button is gone. The empty state reads "Add the first task, or select a line in the doc and choose Make task." Add 1 rule-based action in the doc's menu, "Make a task from each requirement", which makes 1 task per item of a numbered list. It uses no model, and each task keeps its line as proof.
   - Severity: major. Verdict: CHANGE.

4. Lines 11 to 18 against D80: the page has no state for a feature that the AI proposed.
   - Objection. D80 lets the AI propose a feature and a grouping of tasks. A lead who opens that proposal lands on this page, and the spec does not say what the header, the count and the buttons are before she accepts.
   - Evidence. D80, rule 4 (the reason first), rule 5.
   - Alternative. Board `feature-proposed-1440`: a C16 row under the name with the reason, "Accept feature" as the 1 primary button, the grouped tasks listed as they are today, and no count in any milestone total until she accepts.
   - Severity: major. Verdict: CHANGE.

5. Line 40 against `Work.md` line 45: "New task" does 2 different things.
   - Objection. On this page it adds a row with the title in focus. In Work it opens the panel. The same button with the same name must act the same way, and the panel here would hide the doc.
   - Evidence. Rule 14. Orbit's dialog has "create and keep open" (`Ctrl+Shift+Enter`, study 04 section 4), so adding several tasks in a row is a known need.
   - Alternative. The row in both specs. `Enter` saves and opens the next row, `Tab` goes to owner and date, and the last row of the breakdown is "New task", as "Add sub-task" is in C47.
   - Severity: major. Verdict: CHANGE.

6. Lines 22 to 28: no keyboard path and no focus rule.
   - Objection. The page has 2 columns, 2 kinds of chip that move the other column, and a panel that replaces the doc. The spec does not say where focus goes after a chip is pressed, how a keyboard user moves from the breakdown to the doc, or what a screen reader hears when a row is marked.
   - Evidence. Critic brief, accessibility. D86 says keys must not collide, and Orbit's row keys are single letters that would type into the doc.
   - Alternative. A chip moves focus to the marked row or line, and `Esc` returns to the chip. The marked target is read out, such as "Requirement 4, linked". Row keys work only while focus is in the breakdown. `F6` moves between the 2 columns.
   - Severity: major. Verdict: CHANGE.

7. Lines 25, 26 and 49: chips are small targets inside larger targets.
   - Objection. "PRD, requirement 4" sits on line 2 of a row that opens the panel. "1 task" sits at the end of a line of editable text. A miss by a few pixels opens the panel or puts the caret in the doc.
   - Scenario. Maya on the iPad at 1024 taps the chip on "Error states for slot picker" and the task panel opens.
   - Evidence. Rule 10: 44 points. The design system sets 44 px controls for touch (`DESIGN-SYSTEM.md` line 100), and a chip is not a control in that list.
   - Alternative. Each chip has a hit area of 44 by 44 px. The doc chip sits in the right margin of its block, outside the text. Board `feature-doc-line-marked-1024`.
   - Severity: major. Verdict: CHANGE.

8. Lines 16 and 71: the proof chip on requirement 2 has no control that makes it.
   - Objection. `FACTS-D.md` line 108 gives requirement 2 the chip "Lukas, 10:22". Section 4 lists no way to link a doc line to a decision. The third "better" claim in line 71 rests on this chip.
   - Evidence. Rule 5, rule 21, and D76 for the case with the AI off.
   - Alternative. 1 more entry in the doc's selection menu, "Link a decision", which lists the project's decisions with speaker and time. Or cut the chip from the doc, keep the row in "From meetings", and cut the claim.
   - Severity: major. Verdict: CHANGE.

9. Lines 63 and 83: a shared feature shows the guest more than D91 allows.
   - Objection. Lukas gets the doc. The doc holds "1 task" chips for tasks he may not see, proof chips from meetings he may not have been in, comments on selected text, and live carets with names. He also reads "4 of 6 tasks done" over a list of 1 task.
   - Evidence. Rule 19. D11, D45, D91.
   - Alternative. The guest's doc is read-only with no comment threads and no carets. A chip shows only for a task or a meeting he already sees. Under the count, 1 line: "You see 1 of the 6 tasks." The share dialog lists what he will get: "Lukas Brandt will see the name, the count, the state and the PRD." He has no "New task". Sharing a whole milestone follows D91.
   - Brief question 4. D91 settles it: no feature names by default. I agree, because the 8 feature names map to the 6 scope lines he already sees (`FACTS-D.md` line 64).
   - Severity: major. Verdict: CHANGE.

10. Line 52: "Delete Slot picker? Its 6 tasks stay in M3 Booking flow with no feature."
    - Objection. The dialog does not say that the PRD is deleted. 4 of the 6 tasks have a PRD line as their proof (`FACTS-D.md` lines 82 to 86), so they lose it.
    - Evidence. Rule 5. In Orbit, trashing a parent also trashes its sub-issues (`apps/web/src/features/tasks/subIssuesLib.ts` lines 73 to 78: "This also moves N sub-issues to trash"). So the base app does the opposite of the dialog, and the service must detach the tasks first.
    - Alternative. "Delete Slot picker? Its 6 tasks stay in M3 Booking flow with no feature. The PRD goes to Trash for 30 days." Each task keeps the stored line as its proof. Backend section 11 names the detach step.
    - Severity: major. Verdict: CHANGE.

11. Lines 54 and 73: "Comments on selected text stay in the doc."
    - Objection. The feature's body is the parent task's description. I found live editing there (`TaskDescriptionEditor.tsx` lines 12 to 16 and 37). I found no comment thread in that file. Orbit's comments on selected text are in the Docs area (`features/docs/comments/CommentsPanel.tsx`).
    - Evidence. Rule 14, D39. Line 73 also counts this as a thing the feature body has.
    - Alternative. Version 1 has no comments on selected text in a feature's doc, and line 73 says so. A comment on the feature goes to section 6 with a quote of the selected line.
    - Severity: major. Verdict: CHANGE, unless the designer shows the code.

12. Lines 58 to 61 and 69: the rival row says "Orbit: none", and the breakdown row differs from Orbit's.
    - Objection. Orbit has this screen: a parent task with its sub-issue list. Its sub-issue row changes status and owner in place and shows a ring. The spec's row puts the avatar before the date and changes the owner only in the panel.
    - Evidence. Rule 21, D75. `web-detail.webp`, `web-list.webp`, `TaskSubIssues.tsx` lines 72, 150 and 166.
    - Alternative. The rival row shows `web-detail.webp` as the matching screen. "The rivals are better" gains 1 line: Orbit changes a sub-issue's owner in the row. The breakdown uses the exact row of `Work.md` after D75, with the date before the avatar.
    - Severity: minor. Verdict: CHANGE.

13. Line 14: "Last task due Fri 4 Dec" and "Milestone M3 Booking flow, due Fri 18 Dec".
    - Objection. The first label reads as the last of all 6 tasks. The second shows no trace of the move to 22 Dec that waits, and the project home shows "Proposed 22 Dec" on the same milestone.
    - Evidence. Rule 18. `FACTS-D.md` line 77 says "Last open task due".
    - Alternative. "Last open task due Fri 4 Dec". "M3 Booking flow, due Fri 18 Dec, proposed Tue 22 Dec" for members.
    - Severity: minor. Verdict: CHANGE.

14. Lines 47 and 63: the proposal has 1 board and no failure.
    - Objection. Local models are slow. The spec has no state while the AI reads the doc, none when it fails, and none when it finds 0 tasks. Line 52 also sends an Inbox row to the feature's owner, who in the sample is the person who pressed the button.
    - Evidence. Critic brief (loading and error states). `FACTS.md` line 8: the studio runs local models. D94.
    - Alternative. The button reads "Reading the doc" with a "Cancel". Failure: "CircleAI could not read the doc. Try again." Zero: "No new tasks found. Every requirement has a task." The Inbox row goes only to a decider who did not press the button.
    - Severity: minor. Verdict: CHANGE.

15. Line 52 against D90: "There is no 'Accept all'."
    - Brief question 3. D90 settles it: allowed for an empty feature. The line must change.
    - Gap. The what-if board uses "Clinic calendar sync", which has 3 tasks (`FACTS-D.md` lines 36 and 142). So the board cannot show the button, and "4 C16 rows" on a feature with tasks is the other case.
    - Alternative. 2 boards. `feature-breakdown-proposed-1440` stays as it is, with no "Accept all". `feature-breakdown-proposed-empty-1440` needs a what-if feature with no task in `FACTS-D.md`, and shows "Accept all 4. M3 goes from 14 of 22 to 14 of 26."
    - Severity: major. Verdict: CHANGE.

16. Line 65 against D89: "A feature moved to M4 loses 'At risk'".
    - Objection. "Slot picker" has an overdue task. Under D89 an overdue task makes the feature "At risk" in any milestone.
    - Alternative. "A feature moved to M4 keeps 'At risk' while a task is overdue. A blocked task alone shows 'Blocked 1'."
    - Severity: minor. Verdict: CHANGE.

## What I tested and keep

17. Line 20, the doc on the right. I tried the Orbit order, with the doc on the left as on the task page. The task panel opens on the right (D8), so it would cover the breakdown and the clicked row. Rule 13 fails. The designer's order is right. Verdict: KEEP, and add this reason to section 10.

18. Line 32, no date field and no status menu. Checked against D89 and `FACTS-D.md` section 5. Verdict: KEEP.

19. Line 81, the body with live editing. `lazyEditor.tsx` line 5 and `TaskDescriptionEditor.tsx` show a BlockNote editor with Yjs on a task. The point the designer listed as unverified in `_cross-D.md` line 237 is true. Verdict: KEEP.

20. Line 67, the facts. Counts, dates, "Overdue 2 days", 10:14, 10:22 and the 4 activity lines agree with `FACTS-D.md` section 5 and `FACTS-B.md` section 10. The widths in lines 58 to 61 add up. Verdict: KEEP.

## Not checked

- No feature board exists in `project/`, so nothing was rendered.
- Which blocks Orbit's "task profile" editor leaves out was not read.
- Whether BlockNote keeps a block's ID when a list item moves was not tested.
