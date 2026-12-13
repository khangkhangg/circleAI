# Task page

Section D, round 3, 2026-12-03. New screen (rule 23, D72). It overturns "a task never opens as a full page" in `Tasks.md` section 10. Parts are from `design/COMPONENTS.md` and `_cross-D.md` section 5. Facts are from `FACTS.md`, `FACTS-C.md`, `FACTS-D.md` section 6 and `FACTS-E1.md` section 4. The boards show "Fix the timezone bug in slot picker" for Priya Nair on Thu 3 Dec at 09:00. Rulings D80 to D110 are applied. `Templates.md` and `Create.md` (area E2) own the template list, the fill rules and the suggestion lines.

1. **Who.** Priya opens it on her laptop when she works on the task and wants its steps, its text and the talk about it in 1 place. Maya opens it from a link in a comment. The one decision is "what is the next step on this task, and is it really mine".

2. **First screenful.** The title, the proof quote and the 3 sub-tasks are above 900 px at 1440, with the fields in a rail on the right. The proof comes first, as in the panel (D70), because a wrong owner is the first complaint about these tools (research 03, section 3). The sub-tasks come next, because they are the reason the owner gave for full screen mode (rule 23). With the AI off a task has no proof, and the sub-tasks follow the title.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Page header, 56 px | Where am I, and the way back | C2 back arrow, C27, C2 | Back arrow, "Meridian patient portal", "Slot picker", "Fix the timezone bug in slot picker", More. No primary button |
| 2 | Title | Name the task | `--t-h1` | "Fix the timezone bug in slot picker" |
| 3 | Proof | Why this task is mine (rule 5) | C13 in words, C15 | For Priya: "Applied by AI. You said this about your own work." The quote "I'll fix the timezone bug in the slot picker by Friday." "Priya Nair", "Tue 1 Dec, 10:14", "Meridian weekly sync", "Play 10 seconds", "Undo ended when you started the task." Then 1 row: "In the Slot picker PRD" with the linked line, or the suggestion "Link to requirement" |
| 4 | Sub-tasks | The steps | C31, C47 | "Sub-tasks", "2 of 3". "Reproduce the bug with a clinic in another timezone", "Store slot times in the clinic's timezone", "Check the daylight saving case", "Add sub-task" |
| 5 | Body | What to do, in any length. It can be a doc (D82) | C31, BlockNote body | "Description", or the template's name. The 3 sentences in `FACTS-D.md` section 6 |
| 6 | Comments and activity | Talk and changes | C31, C29 with replies and files (D107) | "AI added this task from Meridian weekly sync", "Tue 1 Dec, 10:49". "Maya Okafor", "Yesterday, 16:20", "Can you check the daylight saving case too?", "Reply". Then the comment box with the paperclip |
| 7 | Fields rail, 320 px | Change the task | C5, C4, C43 | "Status In progress", "Owner Priya Nair", "Due Fri 4 Dec" with "by Friday: Fri 4 Dec", "Start Tue 1 Dec", "Feature Slot picker", "Milestone M3 Booking flow", "Added by AI, Tue 1 Dec" |

**The proof names its speaker for each reader (D101).** Only the speaker reads "You said this about your own work." and "Undo ended when you started the task." Maya, Daniel and every other reader read "Applied by AI. Priya said this about her own work." and "Undo ended when Priya started the task." The caption under the quote is "Priya Nair" for all.

**One body, which can be a doc (D82).** The task has 1 long text, not a description and a doc. It starts as plain text under the heading "Description". While it is empty it offers the project's task templates as buttons, such as "Bug", "Review" and "Client request", then "More templates" (`Create.md` section 3). A template fills the headings and the starter sub-tasks in 1 tap, and 1 "Undo" clears both (D99). The heading then reads the template's name. The same editor and the same "Save as template" entry serve a feature and a task. The row "In the Slot picker PRD" under the proof is the way from a task to its feature's doc: it shows the linked line as a C15 "From a doc" quote, and a tap opens the feature page at that line.

**Layout.** At 1440 the page is a grid, `minmax(0,1fr) 320px` with a 32 px gap. The main column is 780 px and its text is 720 px wide at most (`--read-w`). The rail stays in place while the main column scrolls. This is Orbit's own task page, which has a 280 px rail (`TaskDetail.tsx:203`, `web-detail.webp`), so the base part is restyled and not written new (rule 14). The rail is 320 px so that 780 + 32 + 320 is the 1132 px of the page.

At 1024 the page is 1 column, 716 px, and the proof still comes before the fields (D84). After the title stands 1 line of 3 controls of 44 px: "In progress", "Priya Nair", "Fri 4 Dec". Then the proof, the sub-tasks and the body. "Start", "Feature", "Milestone" and "Added by" are a grid of 2 columns under the body, above the comments. The page has no section links, because it has 4 short sections and a sticky row would cost more of the first screenful than it saves.

"Milestone" is plain text when the task is in a feature, because the feature decides it. It is a menu on a stand-alone task. "Start" is optional (D100). It fills itself on the day the task first goes to "In progress", and it reads "Add start date" until then (`WorkViews.md` section 3c).

The side panel is the quick look and the page is the long look.

| | Side panel | Full page |
| --- | --- | --- |
| Sub-tasks | 5 at most, then "All 12 on the full page" | All, and "Add sub-task" stays in view |
| Body | The first 96 px, read only, with "Open full page" | The block editor with the slash menu and templates |
| Comments | The newest 3, then "All 9" | All, with replies and files |
| The list | Stays beside it, row marked | Not shown. The back arrow leads to the same row |

Left out: priority, labels, task IDs, story points, time tracking, relations between tasks, and a "Watch" button.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Back | Icon button, 44 px, first in the header | Returns to the list or feature page at the same row | |
| Status | C4 menu in the rail | The status. "Blocked" asks for a reason in 1 line, which then stands as the help line under "Status" | |
| Owner, Feature | Menus | That field, saved at once | |
| Due, Start | Date fields | The date. A change of "Due" asks "Why?" in 1 optional line, which becomes a line in section 6 | "Start" is empty until the task is started |
| Sub-task box | Checkbox, 44 px target | Done or not done | |
| Add sub-task | Row with a text input | Adds a sub-task. `Enter` adds and stays for the next | |
| Sub-task title | Text | With a mouse, a click edits it in place. On touch a tap does nothing, so a scroll never opens the keyboard | |
| Sub-task More | Icon button in a 44 px cell (D103) | "Rename", "Set owner", "Make it a task", "Delete" | |
| Template | Buttons in an empty body | Fills headings and starter sub-tasks | Shown only while the body is empty |
| Link to requirement | Secondary button on a suggestion, and an entry in More | Links the task to a line of its feature's doc | |
| Play 10 seconds | Secondary button in the proof | Plays the clip | |
| Undo | Quiet button in the proof | Removes the AI's task | Until its end, below |
| Reply, paperclip, Comment | Quiet button, icon button, secondary button | Answers a comment, adds a file, posts | |
| More | Icon button in the header | "Copy link", "Share with guest", "Save as template", "Link to requirement", "Delete" | |

5. **Interactions.** The page has no primary button, because nothing on it is the one next step for every reader. Every control works the same with the AI off.

When the last sub-task is ticked, the count reads "3 of 3" and nothing else changes: the task stays "In progress" until a person sets "Done" (`_cross-D.md` section 2). A sub-task has no sub-tasks, so the tree stops here.

"Set owner" gives a step to another person. The sub-task then shows in that person's "My tasks" as a row with the sub-task's title, the task's name in `--text-2` and the task's due date (D87). It is outside every count, because a sub-task is not a task (D102). "Make it a task" turns a sub-task into a task in the same feature, with its history, and tells its owner.

"Undo" on an AI task ends when a person changes its title, owner, date or status, or adds or ticks a sub-task (D18). A comment does not end it, and neither does opening the task.

The back arrow, the browser's "Back" and the feature name in the breadcrumb all return to the same row. `Esc` does nothing on a full page, so text is not lost.

Sub-task changes show in section 6 of this page only. They add no line to the project feed and send no notice, except "Set owner", which tells that person with a mention (D98).

| Usable width | Layout |
| --- | --- |
| 1132 (1440) | Main 780, rail 320 |
| 716 (1024) | 1 column. 3 controls on 1 line, each 228 px wide. The lower fields in 2 columns of 352 px |
| 390 (phone) | The C40 sheet of `MyTasks.md`, with the sub-task list added under the proof |

6. **State boards.** `task-page-1440`, `task-page-1024`, `task-page-other-reader-1440` (Maya on the same task: "Priya said this about her own work."), `task-page-proposed-1440` (item 5 for Daniel: C16 actions under the title, "Accept task" as the 1 primary button, no sub-tasks yet), `task-page-by-hand-1440` ("Error states for slot picker": "Added by Maya Okafor", the C15 "From a doc" quote, "Overdue 2 days", no sub-tasks, "Add sub-task"), `task-page-ai-off-1440` (item 1 as typed by Maya: no proof section, sub-tasks under the title, "Added by Maya Okafor, Tue 1 Dec" in the rail), `task-page-empty-body-1440` (the template buttons "Bug", "Review", "Client request", "More templates"), `task-page-doc-1440` ("Connect clinic calendar API" with the template "Bug": 3 headings and its 3 starter sub-tasks), `task-page-undo-1440` (item 3 for Maya, still "To do", with "Undo" and "Undo removes this task."), `task-page-all-done-1440` ("3 of 3", status still "In progress"), `task-page-standalone-1440` (item 4: breadcrumb with "M3 Booking flow", "Feature None"), `task-page-suggested-1440` (item 2: "AI suggests Booking form and confirmation. It also fits Slot picker.", "Add to feature"), `task-page-subtask-menu-1024` (the More menu of a sub-task, 44 px cell), `task-page-private-1on1` (Tomás on "Draft the records view test cases": "From a private 1:1"), `task-page-blocked-1440` ("Connect clinic calendar API": "Blocked" with the help line "Waiting for API keys from Meridian Clinic"), `task-page-loading`, `task-page-error`, `task-page-guest-1024` (Lukas on item 1, which he does not own: title, status, owner, due, proof with the clip, and nothing else), `task-page-guest-owner-1024` (what-if at 09:10, Lukas on item 6: also the body, the comment box and the status menu), `task-page-no-access`.

7. **Edge cases.** A task with no sub-task shows the heading "Sub-tasks" and the row "Add sub-task" only. With 60 sub-tasks the page shows all, and the done ones fold into "48 done" above the open ones. A sub-task title of 120 letters wraps to 2 lines. A title of 120 letters wraps to 3 lines in `--t-h1` and is cut in the breadcrumb, and the back arrow stays. With text 40 percent longer, the rail labels go above their values and the 3 controls at 1024 go on 2 lines. A task with no owner shows "No owner" in `--warn` with the alert icon. A task with a body of 20 screens keeps the comments reachable by the "Comments 9" link under the title.

8. **Data.** The quote, the speaker and 10:14 are in `FACTS.md` and `FACTS-C.md`. The comment is in `FACTS-B.md` section 6. The sub-tasks, the body and the "AI off" sample are in `FACTS-D.md` sections 6 and 11. "Start Tue 1 Dec" is in `FACTS-E1.md` section 4. "Undo ended" follows D18, because Priya set "In progress".

9. **Rival row.** Orbit: `web-detail.webp`. Paca: `paca-live/task-detail-1440.png`. Orbit's task page has the title, the text with a checklist, "Add sub-issue", relations and activity on the left, and a 280 px rail with status, priority, owner, labels, project, "Source" and a date range. Paca opens the task in a large layer over the greyed list, with a properties box of 9 rows, then the description, and an activity pane on the right.

CircleAI is better in 3 ways. The words that made the task stand at the top with the speaker, the time and 10 seconds of sound, where Orbit has an empty "Add source" field (`web-detail.webp`) and Paca has none. The rail has 7 fields against Paca's 9, with no "Story Points" or "Importance" (`paca-live/task-detail-1440.png`). The same task also opens as a side panel beside its list. Orbit has the page only, and Paca's layer covers the list, so the row is not in view.

The rivals are better in 4 ways. Orbit's sub-issues are full tasks with status and date. Orbit has relations between tasks, and labels. Paca has a diff and a revert for any change by any person (D20). Orbit changes status, owner and date with 1 key each (study 04 section 1), which `WorkViews.md` copies for the list and this page does not.

Where this page departs from Orbit's (D75 covers the 3 views, and this is the page behind them): the proof and the sub-tasks stand above the text (D70, rule 23), a sub-task is a tick and not a full task, "Set parent" is the "Feature" field (D71), and priority, labels and relations are left out (rule 8). Replies, files, the back arrow and the start date are kept as Orbit has them.

10. **Rejected.** Sub-tasks as full tasks with status and date, as Orbit and Linear have, because the owner asked for a breakdown to track progress, and a third level of dates is a third thing to keep true. A full page as the only way to open a task, as Orbit has, because the quick look beside the list is what rule 13 protects.

11. **Backend.**

From the base app: the task, its sub-issues, its text with live editing (`TaskDescriptionEditor.tsx`, read by the critic), comments with replies and files, activity, start and due dates, and Orbit's task page route.

A sub-task is a sub-issue (D102). Orbit then counts it as a task, so the service's counts replace Orbit's on milestone counts, "My tasks", search, the palette, the phone app and the MCP tools (`_cross-D.md` section 9).

If a template or a block needs more than Orbit's task editor takes, the body is a docs page linked by ID, and the panel shows its first 96 px. Which blocks the task editor leaves out was not read.

From the CircleAI service: the proof and its wording per reader, the feature link and its suggestion, links to doc lines, the blocked reason, the reason for a date change, who opened the task, and the reader filter for 1:1 items and guests. The task, its sub-tasks and its body feed the project's memory (D77), behind the same reader filter.

**Guest (D11, D45, D91).** A guest opens the page of a task he said, owns or was given. He sees the title, status, owner, due date and the proof with its clip. On a task he owns he also sees the body, the comments made after he was told of it, a comment box with the paperclip, and he can set the status. Members see 1 line over the comment box: "Lukas Brandt (guest) can read this." He sees no feature name unless it is shared, no sub-tasks, no activity and no earlier comments. A task that lands on him has "Accept task" as the 1 primary button.
