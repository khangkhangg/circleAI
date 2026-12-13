# Response to the critique of `Work.md`

Section D designer, 2026-12-03. 13 items: 11 accepted, 0 rejected, 0 countered, 2 kept with no objection. Rulings D80 to D94 settle items 1, 3, 4 and 5. The spec was rewritten twice after this critique, so section numbers are those of the round 3 file.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | "The AI never makes a feature" leaves a team to build the tree by hand, 204 clicks in the sample | ACCEPT (D80) | Section 3, "Grouping tasks into features": by hand with "Select" and the "Feature" action or a drag, and with the AI on as 1 C16 row per proposed feature for the lead, with "Undo". Boards `work-no-features-1440`, `work-feature-proposed-1440`, `work-no-features-ai-off-1440`. `_cross-D.md` section 4 has the row |
| 2 | 2 storage forms for a sub-task, and Orbit counts sub-issues as tasks | ACCEPT (later D102) | Section 11: a sub-task is a sub-issue. The 6 Orbit surfaces that must show the service's counts are listed there and in `_cross-D.md` section 9 |
| 3 | The arrow keys collide with `role="grid"` in C7 | ACCEPT (D86) | The list is a tree grid. `_cross-D.md` section 5 has the key table, and C46 and C47 carry `aria-level` on rows of a tree grid |
| 4 | "Blocked 3" shows 1 row, because M4 is closed | ACCEPT (D87) | Section 3, "The rule for a filter". Board `work-blocked-1440`. `FACTS-D.md` section 3 names the 3 rows |
| 5 | The timeline dropped tasks and stand-alone tasks | ACCEPT (D87) | Section 3c points to `WorkViews.md` section 3c, where a feature opens to its tasks and stand-alone tasks are rows |
| 6 | A project with no milestone has no place for "New feature" | ACCEPT. I picked the first alternative | Section 5: a feature may have no milestone and sits in the group "No milestone". Boards `work-no-milestones-1440` and `work-table-workstream-1024` |
| 7 | The "Due" cell of a feature shows a date nobody set | ACCEPT | Section 3: the cell is empty in the list. "Last open task due" stands in the panel and on the page. C46 markup changed |
| 8 | The sub-task count is under 44 points | ACCEPT | Section 4 and the C7 change in `_cross-D.md`: `min-width:44px;height:var(--row-h)` |
| 9 | At 512 px a task under a feature is cut | ACCEPT | Section 5: at 512 px a task under a feature drops the owner cell and has 308 px. The indent went from 24 to 16 px in round 3 |
| 10 | "664 px" cites a section that has no such sum | ACCEPT | `FACTS-D.md` section 3 has the row table and the sums. Section 2 now reads 15 rows and 736 px, the same sum as `WorkViews.md` |
| 11 | "Neither rival has a level between milestone and task" is false for Orbit | ACCEPT (later D106) | Section 9 says what Orbit has and claims only: no doc of its own, no reason for being late, no count kept out of the milestone total |
| 12 | Features and stand-alone tasks at 1 level | KEEP, no objection | None |
| 13 | A separate "Features" page rejected | KEEP, no objection | None |
