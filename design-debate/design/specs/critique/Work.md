# Critique: Work

Critic, section D, 2026-12-03. Line numbers are those of `design/specs/Work.md`. Each item gives the line, the objection, the evidence, an alternative, the severity and a verdict.

1. Line 34 and `_cross-D.md` line 59: "The AI never makes a feature alone" and "Makes a feature ... Never".
   - Objection. A team with tasks and no features must build the whole tree by hand. The sample has 68 tasks in 15 features. Moving 1 task is 3 clicks (row, "Feature" menu, entry), so the sample costs 204 clicks, because drag and multi-select are both in "Left out".
   - Evidence. Rule 4 says the AI "proposes everything else". The designer's reason, "not undoable in 1 click", forbids acting alone and does not forbid a proposal. Rule 3 asks for the AI in the middle. `FACTS-D.md` line 64 says the 8 features of M3 and M4 map to the 6 scope lines, which the AI already proposes (D19).
   - Alternative. In `work-no-features` the AI proposes features from the scope lines as C16 rows, 1 per feature: "Group 6 tasks as Slot picker", with the task titles under it and "Accept", "Edit", "Decline". One "Undo" removes the feature and frees its tasks. The same proposal follows the first scope set of a new project.
   - Severity: blocker. Verdict: CHANGE.

2. Line 79: "A feature is stored as a parent task with a type mark ... a sub-task is a sub-issue of that task or a checklist line in its text."
   - Objection. Two storage forms are left open, and 1 of them cannot do what `TaskPage.md` line 47 promises. A checklist line has no owner and cannot become a task with its history.
   - Evidence. Orbit stores a sub-issue as a task with `parent_task_id` (`research/clones/orbit/apps/mobile/scripts/api-check-tasks.ts` lines 130 to 133, which also tests a parent cycle, so more than 1 level is allowed). Orbit's server sends `task_count` and `completed_count` per milestone (`apps/mobile/src/data/tasks.ts` line 302). So M3 would read 27 or more in every Orbit surface, because 5 features and each sub-task count as tasks.
   - Alternative. Decide: a sub-task is a sub-issue. List every Orbit surface that must leave features and sub-tasks out: milestone counts, "My tasks", search, the palette, the phone app's project settings, and the MCP tools (study 04 line 220, about 60 tools).
   - Severity: major. Verdict: CHANGE.

3. Line 52: "Arrow right opens a group or a feature and arrow left closes it, as the W3C tree grid does."
   - Objection. `COMPONENTS.md` line 175 says the list is `role="grid"` and that arrow left and right move between the controls of a row. The 2 key maps collide. The C46 markup puts `aria-expanded` and `aria-level` on a row inside a grid.
   - Evidence. I fetched https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/ today. It says "The treegrid container has role treegrid", and that Right Arrow on a collapsed row "expands the row", and on an open row moves focus to the first cell.
   - Alternative. The Work list is `role="treegrid"`. Right Arrow opens a closed row, and on an open row or a task it moves into the cells. Left Arrow in the first cell returns to the row, then closes it. Say so in C46 and change line 175 for this list.
   - Severity: major. Verdict: CHANGE.

4. Lines 14 and 24: the chips "Overdue 2", "Blocked 3", "Done 41".
   - Objection. Only "Done 41" says which groups open. Maya taps "Blocked 3" and sees 1 task, because 2 of the 3 are in M4, which is closed (`FACTS-B.md` lines 44 to 46).
   - Evidence. Scenario: Maya on her laptop on Thu 3 Dec, chip count 3, visible rows 1. Rule 18 asks numbers to agree on every board.
   - Alternative. Every chip except "Open" opens each milestone and feature with a match and hides features with none. Add the board `work-blocked-1440` with M3 and M4 open.
   - Severity: major. Verdict: CHANGE.

5. Line 17: timeline, "1 row per feature, with a bar from its first to its last task date".
   - Objection. Tasks leave the timeline, and the 8 stand-alone tasks have no row at all.
   - Evidence. D34 rebuilt the timeline as "one row per milestone with its tasks under it". Line 32 says the 3 views show "1 set".
   - Alternative. A feature row opens to its task rows with the same chevron as the table. Stand-alone tasks are rows under the milestone.
   - Severity: major. Verdict: CHANGE.

6. Line 63, `work-empty`, and line 46: "New feature" is the last row of each open milestone.
   - Objection. A project with no milestone has no place for the row, yet the empty state says "Add a task or a feature".
   - Evidence. `_cross-D.md` line 11 gives a feature a milestone. The board `Home-no-milestones-1440` exists, so such projects exist.
   - Alternative. A feature may have no milestone and sits in a group "No milestone", as a task can. Or the empty state says "Add a milestone first". Pick 1 and draw `work-no-milestones`.
   - Severity: major. Verdict: CHANGE.

7. Line 15 and `_cross-D.md` line 99: the "Due" cell of a feature shows the due date of its last open task.
   - Objection. Under the header "Due" the reader takes it for a deadline that someone set. "Booking form and confirmation" shows "30 Nov", which is 3 days gone. "Slot picker" shows "4 Dec" although its late task was due 1 Dec.
   - Evidence. Linear projects carry start and target dates that a person sets (https://linear.app/docs/projects, fetched today: "Select start and target dates"). So a date beside a project-level row reads as a target.
   - Alternative. Keep "no feature date", which I accept. Leave the cell of a feature empty in the list, and show "Last task due Fri 4 Dec" in the panel and on the page, where it has its label.
   - Severity: minor. Verdict: CHANGE.

8. Line 26: "A tap on the count shows the sub-tasks".
   - Objection. "2 of 3" in `--t-small` is about 40 px by 20 px, between the title link and the badge. That is under 44 points on the iPad (rule 10).
   - Evidence. Rule 10. The chevron of a feature got a 44 px cell for this reason.
   - Alternative. Give the count button a 44 px by 44 px hit area with `min-width:44px;height:var(--row-h)`, and state it in C7.
   - Severity: minor. Verdict: CHANGE.

9. Lines 59 and 61: at 512 px the name column is 280 px, less 24 px for a task and 48 px for a sub-task.
   - Objection. A task under a feature has 256 px. "Fix the timezone bug in slot picker" is 35 letters, about 255 px in 14 px Inter, before the AI badge and "2 of 3". So Priya reads "Fix the timezone bug in sl..." on the iPad with the panel open, and worse with text 40 percent longer.
   - Evidence. The widths are the spec's own. The task is the one every board uses.
   - Alternative. At 512 px a task under a feature drops the 32 px owner cell when the panel is open, and the count opens the panel in place of rows in the list.
   - Severity: minor. Verdict: CHANGE.

10. Line 7: "664 px at 1440 (`FACTS-D.md` section 3)".
    - Objection. Section 3 of `FACTS-D.md` has no 664 and no row count.
    - Evidence. Rule 18. I read section 3, lines 30 to 46.
    - Alternative. Give the sum in the spec: header 56, filter line 48, 13 rows of 48, then M4 and M5. My sum is 824 px, which still fits 900.
    - Severity: minor. Verdict: CHANGE.

11. Line 71: "neither rival has a level between milestone or sprint and task in its list".
    - Objection. Orbit does. A parent task with sub-issues is such a level, and its row shows a ring with "closed over total" (study 04 line 179).
    - Evidence. Study 04 line 179. Rule 21 asks for a reason a critic accepted.
    - Alternative. "Orbit shows a ring on a parent task. It gives no reason for a late parent and no doc." That claim I accept.
    - Severity: minor. Verdict: CHANGE.

12. Line 22: features and stand-alone tasks at 1 level, told apart by chevron and icon.
    - Objection. None. The shape differs, so colour is not the only signal (rule 17), and a heading would add a block.
    - Verdict: KEEP.

13. Line 75: rejected a separate "Features" page.
    - Objection. None. The owner asked for "Features or Tasks" under a milestone in 1 list (rule 22).
    - Verdict: KEEP.
