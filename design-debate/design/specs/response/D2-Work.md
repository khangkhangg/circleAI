# Response to the second critique of `Work.md`

Section D designer, 2026-12-03. 18 items: 17 accepted, 0 rejected, 1 countered. The 8 lines the critic lists as "settled by the lead" (D80, D86, D87, D88, D89, D92) are all in the round 3 spec. `WorkViews.md` now exists, and `Work.md` follows it on the toolbar, the 3 layouts, the keys and the drag (D100).

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | No state for the AI switched off, and the empty state promises tasks from a meeting | ACCEPT (D76, D97) | Section 3, "Suggestions on a stand-alone task": the rule by title comes first and works with the AI off. Boards `work-ai-off-1440`, `work-ai-off-suggested-1440`, `work-empty-ai-off` ("...or start from a template."), `work-no-features-ai-off-1440`. `FACTS-D.md` section 11 says what they hold |
| 9 | "New task" and "New feature" offer no template, and a task has no quick row | COUNTER on 1 detail, the rest ACCEPT (D99) | Section 3, "Making work fast": a "Template" menu on the "New feature" row and on the new-task row, with starter tasks, AI off. The quick "New task" row exists, but in the list it opens on "+" or `C` and is always drawn only on the feature page. 3 always-drawn rows would push M3's rows past 768 px at 1024. Question 2 in `_cross-D.md` asks the lead. Boards `work-new-feature-template-1440`, `work-new-task-row-1024` |
| 2 | Orbit has "Filter" and "Display". Grouping by owner does not exist | ACCEPT (D75) | Section 3 row 2 and section 4 point to `WorkViews.md`, which has both, with grouping by Milestone, Status, Owner and Feature. "A Group by menu" and "a filter by feature" left "Left out" |
| 3 | The board is rows, and Orbit's is cards that drag | ACCEPT (D95) | Section 3b points to `WorkViews.md` section 3b |
| 4 | 2 zoom steps, no "Today", no row for no dates, no drag | ACCEPT (D100) | Section 3c points to `WorkViews.md` section 3c, which has all 4, and bars from the optional start date |
| 5 | How multi-select and drag look | ACCEPT | Section 3, "Grouping tasks into features": "Select" on the toolbar, the selection bar's "Feature" action, and a drag onto a feature row, all as `WorkViews.md` draws them |
| 6 | 24 px indent with no guide, where Orbit has 16 px and a guide line | ACCEPT | Section 3 and `_cross-D.md` section 5: 16 px per level and a 1 px guide in `--border`. At 512 px a task under a feature has 308 px |
| 7 | Arrow keys only | ACCEPT (D75) | Section 4 points to the 16 keys of `WorkViews.md`. D86 keeps the 4 arrows for the tree |
| 8 | The owner stands before the date with no reason | KEEP, reason added | Section 3: a wrong owner is the first complaint about tasks from meetings |
| 10 | 3 claims about Orbit's list are wrong in the code | ACCEPT (D106) | Section 9 states what Orbit has and makes the claim the critic accepts |
| 11 | "A sub-issue or a checklist line" | ACCEPT (D102) | Section 11: a sub-issue, 1 storage form |
| 12 | M4's 2 blocked tasks vanish while M4 is closed | ACCEPT | Section 3 and the C9 change: the closed header reads "2 blocked". Board `work-m4-closed-1440` |
| 13 | 6 strings are fixed words | ACCEPT (D109) | Section 3, "The project's word", lists them all |
| 14 | A project with no milestone | ACCEPT (D108) | Section 5 and the board `work-no-milestones-1440` |
| 15 | The "Due" cell, the 44 px count, the row count | ACCEPT, all 3 | Done in round 2. The count is 15 rows: 1 header, 5 features, 4 open tasks under the 3 open features, 2 stand-alone tasks, "New feature", and 2 closed headers. The critic's 11 leaves out "Fix the timezone bug in slot picker" and the closed headers |
| 16 | Rule 24 names 4 levels | KEEP, sentence added | Section 2 says where the project level is on this page |
| 17 | The feature panel lacks "From meetings", and 2 templates differ at 512 px | ACCEPT | The panel has the row "From meetings 2". Both specs use `44px 1fr 32px 96px` |
| 18 | The backend does not feed the project memory | ACCEPT (D77) | Section 11, last paragraph |

## Where `WorkViews.md` and this spec still differ

`Work.md` section 5 has the table. The 5 points are the tree grid keys (D86), which groups a filter opens (D87), the rival claim about Orbit's list (D106), fixed "Feature" words in "Display" and "Filter" (D109), and "+" against a quick row (D99).
