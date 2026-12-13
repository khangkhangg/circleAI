# Critique, round 2: Task page

Critic, section D, 2026-12-03, after rulings D80 to D94. Line numbers are those of `design/specs/TaskPage.md`. The first critique is `critique/TaskPage.md`, and this file does not repeat it.

## Settled by the rulings, and dropped here

| Point | Ruling |
| --- | --- |
| The page has no PRD or BRD | D82: a task page can hold a doc, with the feature's editor and templates |
| Fields before the proof at 1024 | D84 |
| "Set owner" on a sub-task has no home | D87: the sub-task shows in that person's "My tasks" |
| The guest view of an owned task is too narrow | D91 |
| The meeting panel's 7 rows have no quote chips | D93: rule 5 wins, and the body scrolls above the pinned footer |
| The first critic's items 5, 6 and 7 | Not ruled. They stand as written there |

## Does the owner get what they asked for

| The owner asked for | Verdict | Why |
| --- | --- | --- |
| A task opens full screen | Yes | Line 21, with the panel kept as the quick look |
| To view more sub-tasks | Yes | All show, and 60 fold to "48 done" (line 67) |
| To view the PRD or BRD | Ruled, not yet in the spec | D82. The spec has no doc section (item 1) |
| Progress at every level | Yes | "2 of 3" on the task |
| Any kind of work | Partly | The templates fill a doc and no steps (item 3) |
| Works with the AI off (D76) | Not shown | No board and no line (item 2) |

## Items

1. Lines 13 to 19, 23, 47 and 85: the spec was last saved at 16:12 and still has the text that D82, D84, D87 and D91 overturn.
   - Objection. Four rulings have no place in the page yet, and each leaves a detail open.
   - D82. The spec does not say where the doc sits. Section 5 is "Description". A task with a doc and a description has 2 long texts.
   - D84. Line 62 names 4 fields at 1024 and does not say where "Milestone" and "Added by AI" go once the proof is first.
   - D87. A sub-task with an owner shows in "My tasks", but it has no date and is not 1 of the 76 tasks (`FACTS-D.md` line 15). The spec does not say what that row shows or whether the "My tasks" count includes it.
   - D91. The board `task-page-guest-1024` shows Lukas on item 1, which he does not own. No board shows the wider view.
   - Alternative. The doc replaces "Description": 1 body, which starts as plain text and takes a template. At 1024, 1 line of 3 controls of 44 px after the title ("In progress", "Priya Nair", "Fri 4 Dec"), then the proof, with the other fields under the body. A sub-task row in "My tasks" reads the sub-task title, then the task name in `--text-2`, with the task's due date, and it is outside the count. Add `task-page-guest-owner-1024` with item 6 and the line "Lukas Brandt (guest) can read this." over the comment box.
   - Severity: major. Verdict: CHANGE.

2. Line 65: the list of state boards has no "AI off" board.
   - Objection. D76 says each screen that shows an AI suggestion also has a board for "AI off". This page shows 3 AI things: the proof "Applied by AI", the line "AI suggests Booking form and confirmation", and "Added by AI". The proof is section 3 of 7 and the reason for the page order. A hand-made task with no quote and no doc line has an undefined hole under its title.
   - Evidence. D76, rule 29. `task-page-by-hand-1440` has a doc chip, so no board shows a task with no proof at all. Scenario: a law firm switches the AI off and Hana types a task by hand. Every task page in that workspace is this undefined state.
   - Alternative. Add `task-page-ai-off-1440`. With no proof, section 3 is not drawn and the sub-tasks follow the title. "Added by Maya Okafor, Tue 1 Dec" stays in the rail. "Feature None" is a plain menu with no suggestion line. Section 5 says every control works the same with the AI off.
   - Severity: major. Verdict: CHANGE.

3. Lines 17 and 46: a template fills the doc, and the steps are typed 1 by 1.
   - Objection. D82 gives the task the feature's doc templates. Rule 28 asks that filling out a ticket be easy for people in privacy-sensitive jobs. A clinic IT person who files the same access request each week gets the headings and still types the same 4 sub-tasks each time.
   - Evidence. Rules 28 and 29. `FeaturePage.md` line 46: a template "fills the headings". Orbit ships doc templates in `packages/database/src/templates.ts` (study 04 line 221). I did not look up Linear's or Notion's task templates today.
   - Alternative. A template may carry sub-task rows too. A pick fills the body and 2 to 4 sub-tasks, and 1 "Undo" clears both. "Save as template" is in the More menu for a lead. No new control shows once the task has text.
   - Severity: minor. Verdict: CHANGE.

4. Line 15: "Applied by AI. You said this about your own work." and "Undo ended when you started the task."
   - Objection. Line 5 names 2 readers, Priya and Maya. Both sentences are true for Priya only. Maya opens the page from a comment and reads that she said the quote and she started the task.
   - Evidence. Line 5. The caption below says "Priya Nair", so 2 lines of the same block disagree. Line 3 fixes the boards to Priya, so no board shows the other reader.
   - Alternative. For a reader who is not the speaker: "Applied by AI. Priya said this about her own work." and "Undo ended when Priya started the task." Add it as a state of the proof.
   - Severity: major. Verdict: CHANGE.

5. Line 47 and `_cross-D.md` line 104: the sub-task row.
   - Objection. The row has 3 actions: the box, the title that becomes editable, and a More menu. The C47 grid is `44px 1fr 32px`. The third cell is 32 px wide and holds an avatar, which D87 keeps. So the More menu has no cell and no 44-point target. On the iPad a tap on the title starts an edit, so a finger that scrolls the list opens the keyboard.
   - Evidence. Rule 10. `_cross-D.md` lines 104 to 107.
   - Alternative. The grid is `44px 1fr 32px 44px`, with More in the last cell. On touch a tap on the title does nothing, and "Rename" is the first entry of the More menu. A click still edits in place with a mouse.
   - Severity: major. Verdict: CHANGE.

6. Line 81: "its sub-issues or checklist lines".
   - Objection. The backend line leaves 2 storage forms open. "Make it a task", an owner in "My tasks" (D87), a log line per sub-task and the fold "48 done" need a record per sub-task. A checklist line in the task text gives none of these. A sub-issue gives all, and then every Orbit count takes it as a task.
   - Evidence. `critique/Work.md` item 2, which found `parent_task_id` and the server's `task_count` in the Orbit clone. `FACTS-D.md` line 15.
   - Alternative. Choose the sub-issue, and list in section 11 the Orbit counts that must leave sub-issues out.
   - Severity: major. Verdict: CHANGE.

7. Line 34 with D93: the chip and the row in a meeting's panel.
   - Objection. D93 puts a quote chip on each of the 7 task rows. Line 34 and `_cross-D.md` line 45 say a click on a task row opens the task's panel, where the proof is first. So the chip and the row would do the same thing.
   - Alternative. The chip plays the 10 seconds in place. The row opens the task panel.
   - Severity: minor. Verdict: CHANGE.

8. Line 13: the header has the breadcrumb and More, and no way back.
   - Objection. Orbit's task page has a close button in the header at 1440 and a back arrow at the iPad width. The spec drops both with no reason. Line 55 relies on the browser's "Back", and line 67 cuts a long title in the breadcrumb.
   - Evidence. `research/shots/orbit/web-detail.webp`, top right. `ipad-03-task.png`, top left. Scenario: Priya opens the page from a link in an iPad home-screen app, which has no browser bar. Rule 14.
   - Alternative. A back arrow of 44 px as the first item of the header, as Orbit's iPad page has.
   - Severity: minor. Verdict: CHANGE.

9. Line 18: comments.
   - Objection. Orbit's comments take replies and files. The spec shows a flat list and 1 box and does not say whether both are cut. Line 36 puts a file into the description, so a guest who answers with a screenshot under D91 has no place for it.
   - Evidence. `web-detail.webp`: 2 comment blocks, each with "Leave a reply...", and a paperclip in the comment box. Rule 11.
   - Alternative. Keep Orbit's replies and the paperclip, since the base app has both. Or add both to "Left out" with the reason.
   - Severity: minor. Verdict: CHANGE.

10. Lines 42 and 44: "Blocked" asks for a reason, and a date change asks "Why?".
    - Objection. The spec does not say where either reason shows. The board `task-page-blocked-1440` has "Waiting for API keys from Meridian Clinic", and no section in the table holds it.
    - Alternative. The blocked reason is a help line under "Status", as "by Friday: Fri 4 Dec" is under "Due". The reason for a date change is a line in section 6.
    - Severity: minor. Verdict: CHANGE.

11. Lines 21 to 23 against `_cross-D.md` line 115: section links.
    - Objection. `_cross-D.md` says C48 section links are used on the task page at 1024. This spec never names C48, and the C48 sample has the feature page's words only.
    - Alternative. Leave C48 off the task page. It has 4 short sections, and a sticky row of 36 px costs more of the first screenful than it saves. Change `_cross-D.md` line 115 to "feature page".
    - Severity: minor. Verdict: CUT from the task page.

12. Lines 36 and 75: where the page departs from Orbit's task page (`web-detail.webp`).

    | Orbit | CircleAI | Reason given | Accepted |
    | --- | --- | --- | --- |
    | Text under the title | Proof, then sub-tasks, then text | Yes: D70 and rule 23 | Yes |
    | "Add sub-issue" makes a full task | A tick row | Yes: line 77 | Yes |
    | Rail of 280 px | 320 px | No | Yes. 780 + 32 + 320 is the 1132 px of line 61 |
    | Priority, labels | Left out | Rule 8 only | Yes. `Work.md` line 34 drops them from the list too |
    | "Set parent" | "Feature" field | Yes: D71 | Yes |
    | A date range | 1 due date | No | No, see below |
    | Relations | Left out | Conceded in line 75 | Yes, for version 1 |
    | Replies and files in comments | Not said | No | Item 9 |
    | Close and back in the header | None | No | Item 8 |
    | Done line struck through | `--text-2`, no strike | No | Yes. The ticked box is the signal (rule 17) |

    - Objection on dates. Orbit's task has a start and an end ("Oct 25, 2026 – Nov 1, 2026"). The task here has 1 date. D87 keeps tasks on the timeline, and D75 asks that the timeline follow Orbit, where a task is a bar. A task with 1 date is a point.
    - Alternative. An optional "Start" under "Due" in the rail, shown as "Add start date" until set.
    - Severity: major for the date. Verdict: CHANGE.

13. Line 73: "The rail has 6 fields against Paca's 9".
    - Objection. None. I counted 9 rows in `paca-live/task-detail-1440.png` and 6 in line 19. Orbit's "Add source" field is empty in `web-detail.webp`, as the spec says. The same image confirms the first critic's item 5: Paca's task is a layer over a greyed list.
    - Verdict: KEEP.

## Not checked

- No `task-page-*` board exists in `project/`, so I rendered nothing and every size is a sum.
- I did not fetch Linear's or Notion's pages on task templates.
- I did not read Orbit's `TaskDetail.tsx`. The points on Orbit come from 2 screenshots and study 04.
- I read `Work.md`, `FeaturePage.md`, `Inbox.md` and `MyTasks.md` by search only, not in full.

## What the designer got right

- The proof is first on the page, with the speaker, the time and the clip. Orbit's "Add source" is empty in its own screenshot, and Paca has none.
- No primary button where no 1 step fits every reader, and "Accept task" as the 1 primary button on the proposed state.
- Sub-tasks are a tick with 1 fixed depth, and "3 of 3" does not set "Done".
- The table in lines 29 to 34 gives the panel and the page different jobs.
- The rival row names 4 ways in which Orbit and Paca are better.
- 14 state boards, with loading, error, no access, guest and the private 1:1 case.
