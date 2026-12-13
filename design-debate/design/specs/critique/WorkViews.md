# Critique of WorkViews.md

Critic for section E1, 2026-12-03. Rules 22 to 33 and rulings D69 to D110 are taken as settled. Orbit was read at commit `484b74f`, and paths below are relative to `research/clones/orbit/apps/web/src/`. I opened all 5 Orbit images. Orbit did not run, so its behaviour is from code.

The spec was written before D80 to D110. Items 1 to 6 are where it now breaks a ruling.

## A. Conflicts with rulings made after the spec

1. Section 11, "Guest", says "Lukas has List and Board", and C52 puts the feature name on line 2 of each item. D91 says a guest sees no feature names by default. `Work.md` line 104 says his page is the guest table of `Tasks.md`, and `Tasks.md` line 81 says he has no timeline. His table has about 7 rows: 1 "Accept task" row, 4 open tasks, and items 5 and 7 as "Proposed". A proposed item has no status, so it has no column on a board. Give Lukas the list only, with no feature cell, and delete `worklist-guest-1024`'s "Board" button. Severity blocker. Verdict CUT the guest board.

2. Section 3b decision 3, section 10 item 2 and question 1 still argue rule 13 against rule 27. D95 settled it: "Orbit-style columns of cards that drag". Delete the argument and the line "the switch back costs 1 line of CSS". Cite D95. Severity minor. Verdict CHANGE.

3. Section 6 lists 32 boards and none shows the AI switched off. D76 and D97 ask for an "AI off" board on every screen that shows an AI item. The "Source" chip, the "Source" filter field and the "AI" badge all change when the AI is off. Add `worklist-ai-off-1440` and say what "Source" offers then. Severity major. Verdict CHANGE.

4. The words "Features and tasks", "Features only", "Feature" (grouping, filter, property, bulk action), "Change feature", "Features nest only under milestones." and "This view filters on a feature that no longer exists." are fixed strings. D92 and D109 say every fixed string follows the project's word for the level. State it once and draw 1 board for a "Workstream" project. Severity minor. Verdict CHANGE.

5. Section 0, row "Sub-issues", says "A feature is stored as a parent task, so the code path is Orbit's". D102 stores a sub-task as a sub-issue too. Orbit's nested list then draws 3 levels, and its header counts include nested rows (`features/tasks/components/TaskList.tsx:143`, "counts include nested rows"). So hiding level 3 and counting tasks only are both changes to Orbit's client. Move "the list tree" from the "base app" list to the "fork" list in section 11. Severity major. Verdict CHANGE.

6. No board or line says where an AI-proposed task sits on the board or the timeline. `Work.md` line 43 keeps "drafts that are not tasks (D15)" in the list. A draft has no status and no start date. Say "drafts show in the list only" and give the board a count line, for example "2 proposed tasks, in the list". Severity major. Verdict CHANGE.

## B. "Orbit does" claims that the source does not support

7. Section 9, claim 1: "Orbit's list has no level between a group and a task". This is false, and D106 already corrected it. `TaskRow.tsx:117` draws a tree gutter, `:165` draws sub-issue progress, and `DisplayPopover.tsx:199` offers grouping by milestone on a project page. The true claim is D106's: no level with its own doc and a progress roll-up. Severity major. Verdict CHANGE.

8. Section 9, claim 3: "A row has 4 items ... against 8 items". Orbit's row hides labels, project, milestone and cycle under 1100 px (`TaskRow.tsx:151`, `:170`, `max-[1099px]:hidden`). At 1024 it shows 6. `ipad-02-tasks.png` shows 4: priority, status, title, avatar. CircleAI's "4" counts "title with badges" as 1 item, and 5 properties are on by default (`FACTS-E1.md` section 2). A row of "Booking confirmation email" holds status, title, "AI", "Overdue 3 days", owner and due date, which is 6. Count both rows the same way, at both widths, or drop the claim. Severity major. Verdict CHANGE.

9. `_cross-E1.md` section 5: "Move a task's dates by a week ... Orbit: not possible by touch". Only the drag is off for touch (`timeline/useTimelineDrag.ts:42`). Orbit stores a date range in 1 "Due date" field (`web-detail.webp`: "Oct 25, 2026 – Nov 1, 2026"). A touch user opens the task and changes it there, which is what CircleAI's "3 taps" also do. Section 9 claim 2 says "the timeline works by touch", and CircleAI's timeline has no touch drag either. Write "about 3 taps in both". Severity major. Verdict CHANGE.

10. Section 3c: rows "follow the list: a milestone header, then its features, then the tasks of each open feature". Orbit's board and timeline draw nested as flat (`DisplayPopover.tsx:250`: "Board and timeline render Nested as Flat"). Orbit's timeline also has no ordering setting (`:221`). So a nested timeline is new work, and section 11 lists "the timeline" under the base app. Move it to the fork list, and remove "Ordering" from the timeline's popover. Severity major. Verdict CHANGE.

11. Section 0, row "Board drag": "built on pointer events ... Orbit's HTML drag on iPad Safari was not tested". caniuse lists HTML drag and drop in Safari on iOS from version 15 (https://caniuse.com/dragndrop, fetched today). D58 says the status button is enough on a touch board. So a second drag engine, with an untested 300 ms press, buys nothing D58 asks for. Keep Orbit's HTML drag and the C43 button in version 1. Severity major. Verdict CUT the pointer-event rewrite.

12. `_cross-E1.md` section 7 says Orbit has 16 filter fields. `features/views/viewState.ts:9` lists 17. Severity minor. Verdict CHANGE.

13. Section 11 lists "saved views with autosave" under the base app, and `_cross-E1.md` rule 4 makes a view private until shared. I found no word "shared", "private", "visibility" or "owner" in `features/views/api/views.ts`. So private views are probably fork work. The designer did not open that file either. Severity minor. Verdict CHANGE: move it to the fork list or read the server code.

## C. Distance from Orbit, against the owner's words

14. C52: "The column has no fill and no edge". Orbit's column is a tray: `rounded-md bg-muted/40` (`TaskBoard.tsx:499`, `:505`), and its card is `rounded-md border bg-card` (`:160`). `web-board.webp` shows both. With no tray, an empty "Blocked" column with "Show empty groups" on is blank white with the words "No tasks". Priya then has no visible place to drop an item. Give the column a `--sunken` ground with `--r-control` corners. That token already exists for table headers. Severity major. Verdict CHANGE.

15. C52 puts a 44 px status button in a left gutter that spans 3 lines. Orbit's card has a top line of status, ID, avatar and priority, then the title, then the chips (`web-board.webp`). CircleAI's item reads as a list row with a border. Use Orbit's order: line 1 status button and the avatar at the right, line 2 the title, line 3 the feature and the date. The item stays 96 px. Severity minor. Verdict CHANGE.

16. Section 3b, last line: avatar, due date, "2 of 3", "AI", "New" and "Overdue 3 days" share 1 line. At 1440 a column is 271 px, and the line has 271 - 44 - 12 - 2 = 213 px. My estimate at Inter 13 px is 24 + 60 + 40 + 28 + 36 + 100, plus 40 of gaps, which is 328 px. So "Booking confirmation email" overflows on the default board. Let "Overdue 3 days" replace the date, as `Work.md` rows do, and let the line wrap. No board was rendered, so this number is a plan. Severity major. Verdict CHANGE.

17. Section 3, row 2: the toolbar holds 5 view chips, 3 layout buttons, "Filter", "Display" and "Select". The timeline adds 3 zoom buttons and "Today". Orbit's header has 5 controls (`web-list.webp`). My estimate at 1024 after the stated hiding is 385 + 110 + 240 + 88 + 80 = 903 px in 716 px. The timeline needs about 295 px more, so it also overflows 1132 px at 1440. Rule 8 asks for fewer controls. Fold the view chips into 1 menu button "All work", as Orbit's "All projects" menu. Put "Select" in the Display popover. Put the zoom in the timeline's own header strip. Severity major. Verdict CHANGE.

18. Section 3: "Reset" and "Save view" replace Orbit's 3 buttons. Orbit has "Save as new view" and "Update view" (`features/views/components/ViewChanges.tsx:62`, `:65`). Maya changes the filter of "M3 by owner" and presses "Save view". The dialog has 1 name field, so she gets a sixth chip. The spec has no rename and no delete for a view. Keep Orbit's 2 save actions and add "Rename" and "Delete" to the view's menu. Severity major. Verdict CHANGE.

19. The chip "All work 76" opens a list of 39 rows: 35 open and 4 done (`FACTS-E1.md` section 1). Rule 18 says numbers agree on every board. Write "All work" with no count, or count what the chip shows. Severity minor. Verdict CHANGE.

## D. Timeline

20. Section 3c: "Start ... fills itself with the day a task first goes to In progress". "Error states for slot picker" was due Tue 1 Dec and is "To do". When Daniel starts it today, its start (3 Dec) is after its due date (1 Dec). The spec has no rule for a bar that ends before it starts. Draw a diamond at the due date and the late stripe, and never a bar of less than 1 day. Add it to section 7. Severity major. Verdict CHANGE.

21. The same field holds 2 different facts: the planned start, which a person draws on an empty row, and the real start, which the rule fills in. Tomás draws a bar for "Message composer" from 14 Dec to 21 Dec and starts it on 16 Dec. The spec does not say which date wins. State that the rule fills "Start" only when it is empty. Severity major. Verdict CHANGE.

22. With an auto-filled start, all 23 "To do" tasks are diamonds. `web-roadmap.webp` shows bars for "Backlog" and "Todo" work, which is what makes it a roadmap. Hana opens the timeline "to see if the launch date stands", and M4 and M5 show 4 bars in total (`FACTS-E1.md` section 3: 4 tasks of M4 are in progress). The view answers "what was started" and not "what is planned". See question 5 in `_cross-E1.md`. Severity major. Verdict CHANGE.

23. A feature is "a line from its first start to its last due date". `Work.md` line 28 rejected a computed feature date: "a computed date under Due reads as a deadline". The line of "Booking form and confirmation" ends on Mon 30 Nov, 3 days left of the today line, with 1 task still open. It reads as a feature that ended. End the line at today while any task is open, or draw no line and keep "3 of 4". Severity major. Verdict CHANGE.

24. A milestone is "a bar from its start to its date". 4 of the 5 M3 feature lines start before the M3 bar (`FACTS-E1.md` section 4), by up to 19 days, which is 304 px at "Month". Orbit's group bar spans the first and last date of its rows (`web-roadmap.webp`), so no row sticks out. Draw the milestone's bar over its tasks' range and keep the diamond in the header lane for its date. Severity major. Verdict CHANGE.

25. The name cell holds the status, the title, the owner, "AI" and "Overdue 3 days". At 280 px the title of "Booking confirmation email" gets about 52 px, and the cell is 200 px at 1024. Orbit writes the title after the mark in the track (`web-roadmap.webp`). Put "Overdue 3 days" after the bar, and keep status and title in the name cell. Severity major. Verdict CHANGE.

26. Section 0: "At 5 px the whole 117-day project is 585 px wide and fits". The track is 516 px at 1024, 492 px with the panel at 1440 and 352 px with the panel at 1024. Maya's iPad shows 103 of 117 days. Say "fits at 1440 with the panel closed", and open "Quarter" on the project's start at 1024. Severity minor. Verdict CHANGE.

27. "Pinch works on a trackpad and on touch". A pinch in iPad Safari zooms the page. Nothing was tested. Keep the 3 zoom buttons as the only zoom on touch. Severity minor. Verdict CUT the touch pinch.

## E. Keys and access

28. Section 0, row "Keys": single keys "can be changed or turned off in account settings, as in Orbit (WCAG 2.1.4)". Orbit has that page (`features/settings/pages/ShortcutsPage.tsx`). No CircleAI spec has it, and section 6 lists no board for it. Without it the keys fail WCAG 2.1.4 for a speech-input user. Add the page to a spec, or make every single key work only while a row has focus and say so. Severity major. Verdict CHANGE.

29. Section 5: arrow right and left open and close a group. `COMPONENTS.md` line 175 says arrow left and right "move between the controls of a row". D86 asks for the W3C tree grid, where arrow right on an open row moves to its first cell. The spec does not say how a keyboard user reaches the status button or the "+". Add that line. `Esc` also clears the selection and closes the panel, so say which comes first. Severity minor. Verdict CHANGE.

30. C52 has `role="listitem"` with `tabindex="0"`, and holds a button and a link. `aria-roledescription="Task, can be moved"` is wrong for a reader who may not move it. C53's bar has `role="img"` and also takes focus and a tap. Make the bar a button that opens the panel, and drop the role description for readers. Severity minor. Verdict CHANGE.

31. Section 2: at 1024 by 768 the page needs 56 + 56 + 32 + 13 × 48 = 768 px, with 0 px to spare, and Safari's bars are not counted. So about 2 of the 13 rows are below the cut on a real iPad. Say "11 rows" or measure it. Severity minor. Verdict CHANGE.

32. Section 6 has no board for "no access", for example Lukas opening a link to the timeline or to a saved view. The brief asks for that state. Severity minor. Verdict CHANGE.

## What the designer got right

- All 16 keys are in `shortcuts/commands.ts`, and the 4 dropped keys are the 4 with no field.
- The pixel facts hold: 44, 16 and 5 px per day, 32 px rows, a 280 px name column, 320 px columns, a 38 px header, a 40 px list row.
- The hover checkbox is real (`TaskRow.tsx:105`, `opacity-0 group-hover/row:opacity-100`), so the "Select" mode answers a true iPad gap.
- Every date and weekday in `FACTS-E1.md` is right for 2026, and the bar and track arithmetic checks.
- The paths with no drag meet WCAG 2.5.7, and the "Blocked" drop asks for the reason.
- The Display popover is Orbit's, with only the fields CircleAI has.
