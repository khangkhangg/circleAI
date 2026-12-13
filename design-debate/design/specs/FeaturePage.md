# Feature page

Section D, round 3, 2026-12-03. New screen (rules 22 and 23, D71, D72). Parts are from `design/COMPONENTS.md` and `_cross-D.md` section 5. Facts are from `FACTS-D.md` section 5. The boards show "Slot picker" for Maya Okafor on Thu 3 Dec at 09:00. Rulings D80 to D110 are applied. `Templates.md` and `Create.md` (area E2) own the template list, what a template fills in, and quick create. This spec names only what the page needs. Every string with "feature" follows the project's word (D109).

1. **Who.** Maya opens it from the work list on her laptop, or on an iPad in a meeting, to answer "is this feature on track, and what is left". Priya opens it to read what the PRD asks before she starts a task. Daniel opens it to write the PRD. The one decision is "what is left to do here, and does it match what we wrote down".

2. **First screenful.** At 1440 the header says "4 of 6 tasks done" and "At risk, 1 task overdue". Under it the breakdown is on the left and the PRD is on the right, and the doc's header line says "5 requirements, 4 with a task". That line answers the second half of the decision with no reading. The 2 open tasks and the first 3 headings of the PRD are above 900 px. Linear puts the description and the issues on 2 tabs (https://linear.app/docs/projects), so a reader of the spec cannot see what is built.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Page header, 56 px | Where am I, the way back, 1 primary button | C2 back arrow, C27, C1, C2 | Back arrow, "Meridian patient portal", "M3 Booking flow", "Slot picker", "New task", More |
| 2 | Feature header | Name, state and progress in 3 lines | `--t-h1`, C12, full-width C14 | "Slot picker". "At risk", "1 task overdue: Error states for slot picker". "4 of 6 tasks done". Then "Owner Priya Nair", "Milestone M3 Booking flow, due Fri 18 Dec, proposed Tue 22 Dec", "Last open task due Fri 4 Dec" |
| 3 | Breakdown | The tasks and sub-tasks, with status | C31, 2-line C7 rows with C43, C47 | "Breakdown", "2 open". Row 1: "Error states for slot picker", then "Overdue 2 days", "Daniel Reyes", "1 Dec", chip "From the PRD". Row 2: "Fix the timezone bug in slot picker", then "AI", "2 of 3", "Priya Nair", "4 Dec". Then the folded row "4 done", then the row "New task" |
| 4 | Doc | What this feature must do | C31, BlockNote body | "Product requirements (PRD)", "5 requirements, 4 with a task", "Daniel Reyes, edited Wed 25 Nov". The 6 headings and 5 requirements of `FACTS-D.md` section 5 |
| 5 | From meetings | Meetings, decisions and quotes behind this feature | C31, 2-line C7 rows with the C15 chip | "From meetings", "2". "Meridian weekly sync, Tue 1 Dec", "1 task", chip "Priya, 10:14". "Meridian weekly sync, Tue 24 Nov", "1 decision: Slots show in the clinic's timezone", chip "Lukas, 10:22" |
| 6 | Activity | Comments and changes on the feature and its tasks | C31, C29 with replies and files (D107) | "Activity". 4 lines, newest first, each comment with "Reply". Then the comment box with the paperclip |

**Layout (D85).** At 1440 the page is a grid of 2 columns, `minmax(480px,1fr) 560px` with a 32 px gap. The left column is 540 px and holds sections 3, 5 and 6. The right column holds the doc and stays in place while the left one scrolls. A breakdown row has 2 lines, as the "From meetings" rows have: the status button and the title on line 1, with 460 px for the title, and the badges, the sub-task count, the owner, the date and the doc chip on line 2. "Fix the timezone bug in slot picker" needs about 255 px, so both open rows fit with no cut.

At 1024 the page is 1 column, 716 px, in the order 2, 3, 4, 5, 6, with C48 section links under the page header: "Breakdown 4 of 6", "PRD", "From meetings 2", "Activity". The breakdown comes first and the doc is below it, so at 1024 the 2 are not side by side.

**Doc and breakdown, linked both ways.**

- At 1440 both are on screen.
- The doc's header counts the lines of the "Requirements" list and how many have a linked task. A doc with no such list has no count.
- A requirement that has a task has a chip that says the task's state, "1 task, to do" or "1 task, done". So at 1024 the doc can be read alone. The chip sits in the right margin of its block, outside the text, so a tap near it never puts the caret in the doc. It marks that task's row in the breakdown and scrolls it into view.
- A task made from the doc shows the chip "From the PRD" on line 2. It scrolls the doc to that line and gives it the `--sunken` ground and left edge of C32.
- Requirement 2 has no task chip on the boards. Item 1 carries the line "AI suggests a link to requirement 2 of the PRD: both name the clinic's timezone." with "Link to requirement". With the AI off, a person links from the task's More menu.
- Requirement 2 has the proof chip "Lukas, 10:22". A person made it with "Link a decision" in the doc's selection menu, which lists the project's decisions with speaker and time. It needs no AI.

Every chip has a hit area of 44 by 44 px (rule 10). A chip on line 2 of a row is a grid cell of its own, so a tap on it never opens the panel.

The link stores the block's ID and the line as it read then. When the line was edited later, the task's proof shows the stored line, "Edited since" and the new text (C15, "From a doc"). A requirement number is never stored, so a line added above changes nothing.

A click on a task row opens the task panel. At 1440 the panel takes the place of the doc column, and the breakdown grows to 692 px, so the row stays in view (rule 13). In the panel the proof is the C15 "From a doc" block, which holds the line itself, so it needs no doc on screen. Its link "Slot picker PRD" closes the panel and marks the line. "Close" brings the doc back at the same scroll position.

**Keys and focus.** The breakdown is a tree grid (D86), and the row keys of `WorkViews.md` work only while focus is in it, so no single key types into the doc. `F6` moves focus between the breakdown and the doc. A chip moves focus to the row or line it marks, and `Esc` returns focus to the chip. The marked target is read out, such as "Requirement 4, linked to Error states for slot picker".

**Privacy of a 1:1 (D12, D81).** "From meetings" has a row only for a note the reader may read. A 1:1 has no row and is in no count for a reader outside it. A task from a 1:1 stays in the breakdown with "From a private 1:1" in place of its chip. Its activity lines read "AI added a task from a private 1:1", with no note title, no names and no quote.

**Templates (D92, D99).** A new feature takes a template from the "Template" menu of its "New feature" row, or from the buttons in its empty doc. Both list the project's feature templates, such as "Product feature", "Business request" and "Control", then "Blank" (`Templates.md` section 3). A template gives the doc outline and the starter tasks. The tasks are normal tasks with the feature's owner and no date, and a person can delete them. "Save as template" in More keeps this feature's outline and task titles for the project. The section title is the name of the doc, spelled out once, as in "Product requirements (PRD)", and "Doc" for a blank one. It does not change with the project's word.

The header has no date field and no status menu (`_cross-D.md` section 1). "Last open task due" is computed.

Left out: a description field apart from the doc, a second doc, linked docs as a list, custom fields, a burndown, a list of watchers, a "Health" menu, a feature date, and comments on selected text. Orbit has those comment threads in its Docs area only (`features/docs/comments/CommentsPanel.tsx`, read by the critic), and a feature's body is a task text. "Comment" in the doc's selection menu makes a comment in section 6 that quotes the line.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Back | Icon button, 44 px, first in the header | Returns to the list at the same row | |
| New task | Primary button, always the 1 primary | Moves focus to the "New task" row of the breakdown, as in `Work.md` | |
| "New task" row | Last row of the breakdown | `Enter` makes the task with me as owner and opens the next row. `Tab` goes to owner, due date and "Template" | Always drawn on this page |
| Owner | Menu in the header | The feature's owner | The person who made it |
| Milestone | Menu in the header | Moves the feature and all its tasks. A C20 dialog states both counts first | |
| Status button | C43 in each task row | The task's status, in 2 clicks. `A` and `Shift+D` change owner and date on the marked row | |
| Sub-task count, sub-task box | As in `Work.md` | | |
| "4 done" | Folded row | Shows the done tasks | Closed |
| Template | Buttons in an empty doc | Fills the outline and adds the starter tasks | Shown only while the doc is empty |
| Propose tasks | Secondary button in the breakdown header | Proposes 1 task per requirement that has no task | Shown when the doc has a "Requirements" list. Reads "Propose again" after the first run |
| Accept task, Edit, Decline | Secondary, secondary, quiet, on each proposed row | Makes the task, or drops the line | |
| Accept all 4 | Secondary button over the proposed rows | Makes all proposed tasks | Only in a feature with no task (D90) |
| Make task, Link a decision, Comment | Entries in the doc's selection menu | A task from the line, a proof chip on the line, a comment that quotes it | |
| Link to requirement | Secondary button on a suggestion, and an entry in a task's More menu | Links the task to a doc line | |
| Requirement chip, doc chip, proof chip | Chips, 44 px hit area | Mark the linked row or line, or open the proof in the panel | |
| More | Icon button | "Rename", "Share with guest", "Save as template", "Copy link", "Delete feature" | |

5. **Interactions.**

**Propose tasks (D76, D90).** With the AI off, the button makes 1 proposed task per line of the "Requirements" list, and the title is the line. With the AI on, the AI also reads the other sections and writes shorter titles. Both skip a line that has a linked task and say so: "2 requirements already have a task." A proposed task has no owner and no date until a person sets them, so nobody is told (D3). A declined line is never proposed again. Each proposal is a C16 row on top of the breakdown, "Add a task: Read errors out to a screen reader", with the chip "From the PRD".

While a local model reads the doc, the button reads "Reading the doc" with "Cancel" beside it. A failure shows "CircleAI could not read the doc. Try again." under the button. No result shows "No new tasks found. Every requirement has a task." With the AI off the rule runs at once and has no waiting state.

Every proposed row has a secondary "Accept task", and "New task" stays the 1 primary button. So the button under a finger never changes kind after an accept, and the next row moves up only after 400 ms.

In a feature with no task, the button "Accept all 4" stands over the rows with the line "M3 goes from 14 of 22 to 14 of 26." One "Undo" removes all 4. A feature that already has tasks gets 1 decision per row. A decider who did not press the button gets 1 Inbox row, "4 tasks proposed for Booking accessibility", which opens this page. The person who pressed it gets none.

**A feature the AI proposed (D80, D108).** The lead opens it from the Inbox or from the work list. Under the name stands a C16 row with the reason first, "All 6 titles name the slot picker", and "Accept feature" as the 1 primary button, with "Edit" and "Decline". The 6 tasks are listed as they are today, with their own owners and dates. The header shows "Proposed" in place of a state word and "6 tasks" with no bar. Nothing joins a feature and no doc exists until she accepts. "New task" is not shown.

**Move to another milestone.** The dialog reads "Move Slot picker to M4 Records and messaging?", then "M3 goes from 14 of 22 to 10 of 16. M4 goes from 0 of 18 to 4 of 24.", then a line for each task due after the new date, if any. Buttons: "Cancel", "Move feature".

**Delete (D105).** The dialog reads "Delete Slot picker?", then "The PRD goes to Trash for 30 days.", then 2 choices: "Keep its 6 tasks in M3 Booking flow, with no feature" and "Delete its 6 tasks too". The first is chosen. Buttons: "Keep feature", "Delete feature". A kept task keeps the stored doc line as its proof, with the words "From a deleted PRD".

Several people can write the doc at once, with the live carets the base editor has (`TaskDescriptionEditor.tsx`, read by the critic).

| Usable width | Layout | Breakdown rows |
| --- | --- | --- |
| 1132 (1440, panel closed) | Breakdown 540, doc 560 | 2 lines. Line 1 `44px 1fr`, title 460 px |
| 692 (1440, panel open) | Breakdown 692, no doc | 1 line, the 692 px template of `Work.md` |
| 716 (1024, panel closed) | 1 column | 1 line, the 716 px template of `Work.md` |
| 512 (1024, panel open) | 1 column beside the rail and the panel | 2 lines, title 432 px |

6. **State boards.** `feature-default-1440`, `feature-default-1024` (1 column, section links), `feature-new-1440` (a feature just made, with no task and no doc: "Not started", "No tasks yet", no bar, the template buttons on the right, the "New task" row, "New task" as the 1 primary button), `feature-proposed-1440` (what-if: "Slot picker" as the AI proposes it, "Accept feature"), `feature-task-panel-1440` (item 1 open, doc hidden), `feature-task-panel-1024`, `feature-doc-line-marked-1440` (requirement 4 marked from its task), `feature-doc-line-marked-1024` (the same by touch, chip in the margin), `feature-link-suggested-1440` (item 1's panel with "Link to requirement"), `feature-line-edited-1440` (the proof of "Error states for slot picker" with "Edited since"), `feature-done-open-1440` (all 6 rows), `feature-empty-doc-1440` ("Write what this feature must do.", the template buttons), `feature-no-tasks-1440` (C24 in the breakdown: "No tasks yet", "Add the first task, or write the requirements and press Propose tasks.", "New task"), `feature-breakdown-proposed-1440` (what-if: "Clinic calendar sync", which has 3 tasks, with 2 proposed rows and no "Accept all"), `feature-breakdown-proposed-empty-1440` (what-if: "Booking accessibility", 4 rows, "Accept all 4"), `feature-breakdown-reading-1440` ("Reading the doc", "Cancel"), `feature-breakdown-failed-1440`, `feature-ai-off-1440` (the default board as typed by people: no AI badge, no link suggestion, no chip "Priya, 10:14"), `feature-breakdown-proposed-ai-off-1440` (the 4 rows of "Booking accessibility" with titles equal to the requirement lines), `feature-move-dialog-1440`, `feature-delete-dialog-1440`, `feature-private-1on1-1440` (Daniel on "Patient records view": the task row with "From a private 1:1", no "From meetings" section), `feature-done-1440` (Reschedule and cancel as it will be: "Done", bar in `--ok`), `feature-later-milestone-1440` (Patient records view for Priya on Thu 3 Dec: "Blocked 1", no "At risk"), `feature-later-milestone-overdue-1440` (what-if on Tue 22 Dec: "At risk", "1 task overdue"), `feature-workstream-1024` (Hiring: "Engineer hiring", every string with "workstream"), `feature-loading`, `feature-error`, `feature-guest-1024` (what-if: name, "At risk" with no reason, "4 of 6 tasks done", "You see 1 of the 6 tasks.", the PRD as plain text, item 1), `feature-no-access` (C24 with the lock icon: "You cannot see this feature.").

7. **Edge cases.** A feature with 1 task shows "0 of 1". With 500 tasks the breakdown is virtual, and "4 done" becomes "480 done". A name of 60 letters wraps to 2 lines in the header and is cut in the breadcrumb. A doc of 30 screens scrolls inside its own column at 1440. With text 40 percent longer, the 3 fields of the header go on 3 lines and line 2 of a breakdown row wraps. A doc with 2 lists under "Requirements" counts both. A requirement that was deleted leaves its task with the stored line and the words "Line removed from the PRD". A feature moved to M4 keeps "At risk" while a task is overdue (D89). A blocked task alone then shows "Blocked 1".

8. **Data.** Everything on the boards is in `FACTS-D.md` section 5. The 1:1 case and the what-if proposals are in section 7, the "AI off" sample in section 11 and the templates in section 12. The quote of item 1 and 10:14 are in `FACTS.md` and `FACTS-C.md`. The 4 activity lines are in `FACTS-B.md` section 10.

9. **Rival row.** Orbit: `web-detail.webp`. Its matching screen is a parent task with its sub-issues (D106): the text on the left, "Add sub-issue" under it, a 280 px rail, and a sub-issue row that changes status and owner in place and shows a ring (`TaskSubIssues.tsx`, read by the critic). The spec is a page in Docs, another area, and study 04 section 7 calls them "two worlds". Paca: `paca-live/task-detail-1440.png`. Its task page has a properties box with "Story Points" and "Importance", then the description, with an activity pane on the right. Its epics have no screen of their own that the live run found.

CircleAI is better in 3 ways. Neither rival has a level with its own doc and a progress roll-up kept out of the milestone total (D106). At 1440 the doc and the breakdown are side by side and linked line to task, and the page says how many requirements have a task. A requirement or a task shows who said it in a meeting and when (rule 5), where Orbit has 1 URL field (study 04 line 213).

The rivals are better in 4 ways. Orbit's doc pages have 8 database views, version history and comments on selected text (study 04 section 4), and a feature's body has none of the 3. Orbit changes a sub-issue's owner in the row with a click, and here it is the key `A` or the panel. Paca shows a diff of every change and can revert it (D20). Linear's project page has a progress graph over time.

10. **Rejected.** Tabs "Breakdown" and "PRD", as Linear has, because at 1440 1 of the 2 is then hidden and the reader's question needs both. The doc on top with the breakdown under it at 1440, as a Notion page is built, because a PRD of 2 screens pushes the progress below the first screenful (rule 20). The doc on the left and the breakdown on the right, as Orbit's task page orders text and rail, because the task panel opens on the right (D8) and would then cover the clicked row (rule 13).

11. **Backend.**

From the base app: the parent task and its sub-issues, the body text with live editing, comments with replies and files, members, and Trash.

From the CircleAI service: the feature mark, the computed state and count, the template choice, links between a doc block and a task or a decision with the stored line, the count of requirement lines, breakdown proposals and the list of declined lines, feature proposals, the notes that gave this feature a task or a decision, and the reader filter for 1:1 notes and guests. The service needs `GET /features/{id}`, `POST /features/{id}/propose-tasks` with a flag for rule or model, `POST /doc-links`, `POST /features/{id}/move`, `DELETE /features/{id}` with the choice for its tasks, and the proposal calls of `Inbox.md`.

Orbit trashes the sub-issues with their parent (`subIssuesLib.ts` lines 73 to 78, read by the critic). So on "Keep its 6 tasks" the service first detaches each task from the parent and stores its doc line, and only then trashes the parent.

The feature, its doc lines and its breakdown feed the project's memory (D77), behind the same reader filter.

**Guest (D55, D91, D104).** A guest opens this page only for a feature shared with "Share with guest", by itself or with its milestone. The share dialog lists what he will get: "Lukas Brandt will see the name, the count, the state and the PRD text." He sees the name, the count with the line "You see 1 of the 6 tasks.", the state word, and the doc as plain text: no task chips, no proof chips, no comments and no live carets. "At risk" shows with no reason when the reason is internal, as on his project home. He sees the tasks he already sees under D45 and no other, no "From meetings" row outside his meetings, no activity, and no "New task".
