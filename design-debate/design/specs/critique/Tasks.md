# Critique of `Tasks.md`

Critic for section B, 2026-12-03. Line numbers are those of `design/specs/Tasks.md`. I opened `web-list.webp`, `web-detail.webp`, `web-roadmap.webp`, `task-detail.png` and `board-sprint-sidebar-shell.png`. Rulings D6 to D22 are taken as settled.

1. Line 17 and line 20: the timeline is "5 bars on a fixed 117-day scale, 7 px per day", with "no zoom and no drag, because the whole project fits in 819 px".
   - Objection. Four faults. It fits only the sample: a 12-month project is 2,555 px wide. With the panel open the list is 740 px at 1440 and 560 px at 1024, and 819 and 585 px do not fit. M3 has 22 task marks on a 147 px bar, so marks overlap and none can be a 44 px target. And 5 bars with dots tell Maya less than the 5 milestone rows on the project home.
   - Evidence. Rule 7 asks for tasks as a timeline view. `web-roadmap.webp` shows Orbit's: 1 row per task, a name on each bar, Week, Month and Quarter, a Today line and "11/11" per group. `DESIGN-SYSTEM.md` line 184. 117 times 5 is 585.
   - Alternative. Keep Orbit's timeline form with CircleAI's rows: 1 row per task under its milestone header, a mark at the due date, the scale fitted to the width with 2 steps, "Month" and "Whole project". A tap on a row opens the panel.
   - Severity major. Verdict CHANGE.

2. Line 14 and line 16: the 3 views "share 1 filter", the default chip is "Open", and the board has a "Done 41" list.
   - Objection. Under "Open" the Done list is empty while its header says 41. One chip at a time also means Priya cannot ask for "mine and overdue".
   - Evidence. Lines 14, 16 and 31.
   - Alternative. On the board the "Open" and "Done" chips are replaced by "All 76", and the Done list shows the 5 newest with "All 41". "Mine" becomes a switch beside the chips, so it joins with any chip.
   - Severity major. Verdict CHANGE.

3. Line 41: the state list has `tasks-board-1440` and no board at 1024.
   - Objection. At 1024 the 4 lists get 240 px each, and 140 px each with the panel open. Line 39 gives touch no drag, so on the iPad the board is 4 narrow read-only lists.
   - Evidence. Rule 9. 960 divided by 4 is 240, and 560 divided by 4 is 140.
   - Alternative. At 1024 the panel lies over the board, and each board row has a "Move to" button that opens the status menu. Add `tasks-board-1024`.
   - Severity major. Verdict CHANGE.

4. Line 34 and `_cross-B.md` line 46: status changes only in the panel.
   - Objection. Marking a task done is the most frequent act on this screen, and it takes 3 clicks from the list (row, menu, item). Orbit takes 2 on the row.
   - Evidence. `web-list.webp`: each row has a status circle. R04 line 144. The cross file concedes it.
   - Alternative. The status icon in the row is its own 44 px button that opens the C4 status menu. It needs no hover.
   - Severity major. Verdict CHANGE.

5. Line 5 and line 7: the decision is "is this AI task really mine", and the first screenful sorts "late ones first".
   - Objection. Nothing marks a task as new since the reader's last visit. The 4 AI tasks from Tuesday are rows 3 to 6, each with a grey 2-letter badge. Priya cannot see what the meeting added without reading every row.
   - Evidence. `FACTS-B.md` lines 32 to 39. Rule 3. `critique/_cross-A.md` item 9 asks for new items on top.
   - Alternative. A task the reader has not opened shows the word "New" after the title, and "Mine" sorts new items first.
   - Severity major. Verdict CHANGE.

6. Line 22 and line 57: the proof in the panel.
   - Objection. Two rulings are missing. D12: a task from a 1:1 shows "From a private 1:1" to people outside the 2. `FACTS-B.md` line 93 has such tasks, "Maya and Priya, 2 tasks". D15: the spec does not say whether draft items that wait for names show in this table or in its counts.
   - Evidence. D12, D15. `FACTS-A.md` line 99.
   - Alternative. Add the board `tasks-proof-private`. Drafts stay out of the table and the chip counts until names are confirmed, and the group header shows "7 drafts wait for names" as a link to the note.
   - Severity blocker for D12, major for D15. Verdict CHANGE.

7. Line 36 and line 39: "Undo" removes the task, and the toast offers "Undo" again.
   - Objection. See `critique/COMPONENTS.md` item 7 for the words. Also, the spec does not say who may remove a task or when the button goes. D18 ends it when a person edits or finishes the task.
   - Evidence. D18. D3.
   - Alternative. "Remove task" shows to the owner and the lead, until the task is edited or done. After that the panel has "Delete" in the "More" menu.
   - Severity major. Verdict CHANGE.

8. Line 15 and line 41: columns `24px 1fr 160px 150px`, and at 1024 the list is 560 px.
   - Objection. The title gets 166 px at 1024 with the panel open. Most sample titles wrap to 2 lines, and text 40 percent longer needs 3, which line 43 cuts at 2. The "Due" column must hold "30 Nov" and the badge "Overdue 3 days", which I estimate at 168 px in English against 150 px.
   - Evidence. 560 minus 394. Line 43 says the text fits "because 'Task' takes the free width", which holds at 1440 only.
   - Alternative. With the panel open the owner column is the avatar alone with the name in the row's label, and an overdue row shows the badge in place of the date.
   - Severity major. Verdict CHANGE.

9. Lines 13 and 14: 2 rows of tabs and 1 row of chips above the table.
   - Objection. On the iPad that is 56 plus 44 plus 44 plus 32 px, so 176 px before the first task, and 232 px while recording.
   - Evidence. Rule 8. `DESIGN-SYSTEM.md` lines 76 and 96.
   - Alternative. The view switch moves to the right end of the chip line as 3 small buttons with words.
   - Severity minor. Verdict CHANGE.

10. Line 49 and line 51: the rival row.
    - Objection. Two claims need a fix. D20 puts Paca's revert on the open task, and the row does not list it. Paca shows a diff and a 1-click revert for any change by any person, which is wider than CircleAI's Undo on AI changes. Second, "Orbit has 1 'Source' field" is true, and Orbit's tasks also have a start and an end date, which CircleAI drops.
    - Evidence. D20. R05 lines 98 and 107, `activity-diff-dialog.png` by its file name. `web-detail.webp` shows "Oct 25, 2026 – Nov 1, 2026" and "Add source".
    - Alternative. Add "Paca reverts any change, by a person or the AI, with a diff" to the list of ways the rivals are better.
    - Severity major, because rule 21 needs it. Verdict CHANGE.

11. Line 57: the guest view.
    - Objection. Lukas owns 0 tasks and has 1 proposal, so `tasks-guest-1024` is an empty table. The spec does not say where item 6 shows.
    - Evidence. `FACTS-B.md` line 52.
    - Alternative. The guest's table starts with a C16 row, "Confirm the list of clinic test users", with "Accept task".
    - Severity minor. Verdict CHANGE.

12. Line 55: "Tasks need 4 statuses, a blocked reason, and source fields."
    - Objection. Two of the 3 need no fork. Orbit has statuses per project (R04 line 60, "Statuses"), and `web-list.webp` shows Backlog, Todo and In Progress groups. The source fields should live in the CircleAI service, keyed by the task's ID, because ruling 5 says not to change the base's tables.
    - Evidence. `PROPOSAL.md` rulings 4 and 5. R04 line 231.
    - Alternative. The panel asks Orbit for the task and the CircleAI service for the proof. Undo is a call to the CircleAI service, which deletes the task through Orbit's API.
    - Severity major. Verdict CHANGE.

13. Line 24: left out are IDs, priority, labels, sub-tasks, saved views and a Display menu.
    - Objection. None, with 1 note. `web-list.webp` shows 8 items per row, and the 4 here are enough for the 2 personas. Column sorting is the one cut I would test with a user, because Notion tables sort by any column.
    - Evidence. https://www.notion.com/help/views-filters-and-sorts lists sorts by property.
    - Severity minor. Verdict KEEP.

14. Line 20 and line 53: the row stays in view, and no full-page task.
    - Objection. None. `web-detail.webp` and `task-detail.png` both replace the list.
    - Severity none. Verdict KEEP.

15. Line 35: a date change asks "Why?" in 1 optional line.
    - Objection. None. It gives hand-made changes the same trail as AI changes.
    - Severity none. Verdict KEEP.

## Could a first-time user use it with no help?

Reading, yes. Acting, partly. A new user will look for a way to mark a task done on the row and will not find it, and will not know what "Undo" in the proof block removes.

## What the designer got right

- Proof on the task: the words, the speaker, the time and 10 seconds of audio. Orbit has "Add source".
- "Said as 'by Friday'" under the due date shows how the date was resolved.
- 4 items per row against Orbit's 8, and no Scrum words.
- The `tasks-audio-deleted` and `tasks-undone` states exist.
- The rival row names 3 ways the rivals are better.
