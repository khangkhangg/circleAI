# Critique, second pass: cross-screen patterns, section D

Critic D2, 2026-12-03. Line numbers are those of `design/specs/_cross-D.md` (file time 16:13, not yet revised). I read D80 to D94 first and left out every point they settle: the AI and features (D80), "At risk" (D89), "Accept all" (D90), the guest (D91), the 3 words (D92), rule 5 in the panel (D93), the tree grid (D86) and "Work" or "Tasks" (D88).

The 4 specs and the 2 shared files were written after the second review. Rules 27 to 32 came with the third review. A search of `_cross-D.md`, `FACTS-D.md` and `ProjectHome-D.md` for "AI off", "D76" and "rule 29" finds nothing.

1. Section 4, lines 53 to 59: the table of what the AI does.
   - Objection. No column says what happens with the AI off, and no spec lists an "AI off" board. Four parts need the AI: the "Feature" field "Chosen by AI", the line "Feature suggested", "Propose tasks from this doc", and the proposal that the home receipt follows. D80 adds a fifth, the proposed feature.
   - Evidence. D76: "Each screen that shows an AI suggestion also has a board for 'AI off'." Rule 29.
   - Alternative. A fourth column, "With the AI off". A new task takes the feature of the marked row (this exists). A rule suggests a feature when the task title holds the feature's name. "Propose tasks from this doc" is absent, and "Make task" on a selected line stays. The receipt follows a date change by hand (`D2-ProjectHome-D.md` item 2). Add 1 board per screen: `work-ai-off`, `feature-ai-off`, `task-ai-off`, `home-date-changed-ai-off`.
   - Severity: blocker. Verdict: CHANGE.

2. Section 1, line 11, and `Work.md` line 46: "New feature" adds a row with its name in focus.
   - Objection. The only templates in section D are doc headings (D82, D92). A feature starts with no task, and a task starts with an empty title. A person in a privacy-sensitive job, with the AI off, builds every breakdown by hand.
   - Evidence. Rule 28 ("creating a ticket and filling it out must be easy") and rule 29 ("preset templates", "with or without AI").
   - Alternative. A template is headings plus a starting breakdown. "New feature" offers the project's templates in 1 menu, and a picked template adds its tasks as normal rows that a person can delete. "New task" offers task templates with a preset description and sub-tasks. `FACTS-D.md` names 2 sample templates.
   - Severity: major. Verdict: CHANGE.

3. Line 56 against D94, and `ProjectHome-D.md` line 36.
   - Objection. D94 moves every line that needs no decision to Activity. The receipt's "Who was told" still says "in their Inbox", and D83 keeps that row. The 2 rulings do not fit together until the lead says where a date change reaches the 3 task owners.
   - Evidence. D83, D94, D64. See `D2-ProjectHome-D.md` item 1 for the scenario and the 2 options.
   - Alternative. A system mention in the "Mentions" tab for each person who owns an open task in the milestone. Section 6 gets the row for `Inbox.md`, and `FACTS-D.md` gets each person's new count.
   - Severity: major. Verdict: CHANGE, or a new ruling.

4. Section 7, lines 211 and 213, and section 9, line 236: Orbit's list is "Not checked".
   - Objection. D75 makes Orbit's list, board and timeline the pattern, so "not checked" can no longer stand. Section 6 lists no line that D75 changes.
   - Evidence. I opened `web-roadmap.webp`. An Orbit row starts with a priority icon, the status circle and the ID ("ORB-10"), then the title, with the owner's avatar at the right. A group header has a chevron, the status icon, the name and "0/8". Study 04 line 192 says 1 Display popover holds grouping, sub-grouping and ordering. `Work.md` line 34 leaves out task IDs, priority and the "Group by" menu.
   - Alternative. Section 6 gets the D75 rows. Each departure from Orbit is named with its reason, and the lead rules on IDs, priority and "Group by". The critic of `Work.md` has the detail.
   - Severity: major. Verdict: CHANGE.

5. C46 (line 76) against C30 opened on the home page (line 175).
   - Objection. One feature has 2 row looks. In the work list the badge and reason follow the name, and the columns are owner, date, bar. On the home page the columns are date, bar, badge, with no owner and no reason. The stand-alone tasks are separate rows in the list and the line "3 tasks without a feature" on the home page. Section 4 calls the same thing "stand-alone" and the menu calls it "No feature".
   - Evidence. `Work.md` line 22, `ProjectHome-D.md` lines 13 and 16. Rule 14 and rule 15.
   - Alternative. The home page uses C46 with the owner column hidden. One term on screen, "No feature", in the 3 places.
   - Severity: minor. Verdict: CHANGE.

6. `FACTS-D.md` line 44, `Work.md` line 20, `ProjectHome-D.md` line 13: the order of the 5 features.
   - Objection. The rule is at risk first, then by the last open task's due date. All 3 files put "Reschedule and cancel" (11 Dec) above "SMS reminders" (8 Dec).
   - Evidence. `FACTS-D.md` lines 37, 38 and 44. Rule 18.
   - Alternative. Swap the 2 rows in the 3 files.
   - Severity: minor. Verdict: CHANGE.

7. `Work.md` line 52 and `ProjectHome-D.md` line 18: both remember "each person's open rows".
   - Objection. No file says whether this is 1 memory or 2. If it is 1, opening M3 in the work list opens it on the home page and pushes the waiting change down at 1024.
   - Evidence. `D2-ProjectHome-D.md` item 3.
   - Alternative. 2 memories, 1 per page.
   - Severity: minor. Verdict: CHANGE.

8. Section 6: no row for the project memory and the assistant.
   - Objection. D77 lists features and docs as sources of the project memory. No backend list in section D says that a feature, its doc lines and its breakdown go into it, or that a guest's answers leave out features that were not shared (D91).
   - Evidence. D77, D78, rule 30.
   - Alternative. 1 line in each backend list, and 1 row in section 6.
   - Severity: minor. Verdict: CHANGE.

## What the designer got right

- One unit of progress at every level. I added the 5 sums of `FACTS-D.md` section 2 again, and they give 15 features and 76 tasks.
- The receipt's numbers are date arithmetic that I could check: 4 days, 19 and 15, 31 and 35, 71.
- Milestone rows closed by default on the home page. The reason is a pixel sum, and it holds at 1024.
- Section 9 says plainly what was not checked. That list made this pass faster.
