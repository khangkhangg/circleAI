# UI test of the deployed app (commit a173d01)

Tested in Neo on 14 Dec 2026 at `http://localhost:5275` on the Pi, signed in as Maya Okafor. Widths 1440x900, 1024x768 and 390x844. Test data is named "Verify test". Data named "PW test" belongs to another tester and was not touched.

Severity: high means a flow cannot be finished or fails silently. Medium means it works but misleads or hides something. Low is looks and wording.

## Findings

| # | Screen | Width | Steps | Seen | Expected | Severity |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Inbox, proposal panel | all | Select a proposal from a note with no project, press "Accept task" | Fails with "This note is in no project, so it cannot become a task". The button is still offered and there is no way to pick a project | A project picker before accept, or a disabled button with the reason | high |
| 2 | My tasks | 390 | Open My tasks | Page title reads "My ...", task titles are cut, and due dates are hidden | Full title, and the due date on each row | medium |
| 3 | My tasks, "From meetings this week" | 390 | Open My tasks | "Undo" and the "Undo ended" line drop to their own lines with uneven gaps, so rows are hard to tell apart | One tidy block per task | low |
| 4 | My tasks, "From meetings this week" | 1440 | Tab through the rows | Titles open the task by mouse but are not buttons or links, so the keyboard cannot reach them | Titles are links | medium |
| 5 | My tasks | 1440, 1024 | Open My tasks | Project names are cut to "Meridian..." with free space beside them, and the title is "My ta..." at 1024 | Full names | low |
| 6 | Inbox, "Applied by AI" | 1440 | Look at an accepted row | It shows both "Accepted by Maya" and an "Accepted" chip | One of the two | low |
| 7 | Home, Scope | 1440 | Press "Add line" | The add row has a "Template" menu with task templates (Bug, Review) | No template menu on a scope line | medium |
| 8 | Home | 390 | Open a project Home | Milestone names sit in a narrow column and are cut ("M4 Records and messa..."); "Out of scope 0" wraps | Name on its own full line | low |
| 9 | Home | 390 | Look at "Scope: 1 in", "Open timeline", "11 more in Inbox", "All 10 in Work" | Links are 17 to 36 px tall | 44 px touch targets | low |
| 10 | All screens | 390 | Try to reach Projects, Objectives, Notes, Activity, Search or Settings | The bottom bar has only Inbox, Record and My tasks, and project tabs are hidden | A menu that reaches the other screens (the phone board draws only these three, so this needs an owner call) | medium |
| 11 | Work, List | 390 | Open a project's Work tab | Names are squeezed to about 20 px: milestone and feature names are gone, tasks show one letter, "Name" overlaps "Owner", and chips overlap dates | A phone list with full names | high |
| 12 | Work, List, Board, Timeline | 1440 | Press "Display", then press Escape or click empty space | The panel stays open over the list or board. Only a second press on "Display" closes it | Escape and an outside click close it | medium |
| 13 | Work, Timeline | 1440 | Open Timeline on Meridian | Task names are cut to "Booking confirmation ..." in a narrow column beside wide free space | A wider name column | low |
| 14 | Project tabs Roadmap, Decisions, Context | 1440 | Press each tab | The page is blank under the tabs, with no message | An empty state, or no tab until the screen exists | high |
| 15 | Activity | 1440 | Read an AI row | "3 wait" reads as a broken sentence | "3 are waiting for you" | low |
| 16 | Task page | 1440 | Look beside the title | A stray grey scrollbar sits at the end of the title (the title box is 28 px, its text 31 px) | No scrollbar | low |
| 17 | Task page | 1440 | Press "Comment" with an empty box | Nothing happens and no message shows | A disabled button until text is typed | low |
| 18 | Task page, "More" menu | 1440 | Press "Delete task" | The task, its sub-task and comment are deleted at once. No confirm, no undo, no message. The tester lost its own task "Book the meeting room for the demo" this way | A confirm dialog, or an undo toast | high |
| 19 | Inbox, "Applied by AI" | 1440 | Open the tab after deleting that task | The row still says "Added a task" and shows "Accepted", with no sign the task is gone | "Task deleted" on the row | medium |
| 20 | Objectives key result, Templates panel | all | Read from the code, not pressed: "Delete key result" and "Delete template" | Both delete on the first press with no confirm and no undo | A confirm dialog or an undo | high |
| 21 | Sidebar, search palette | all | Try to open Projects, Objectives or Insights | No sidebar link, workspace menu item or palette result leads to them. Only typing the address opens them | Sidebar entries and palette results | high |
| 22 | Objectives | 390 | Open Objectives | Key result names are squeezed to 28 px and vanish, and "Key result" overlaps "Actual" | A phone layout with full names | high |
| 23 | Objectives | 1440 | Press "New objective" | A bare box with no label or placeholder appears under the last row, with no Cancel. "Add" with an empty box does nothing | A labelled field at the top, and Cancel | low |
| 24 | Objectives | 1440 | Look at typed key results | The value boxes have no name for screen readers, and long names are cut ("Tasks done in a milesto...") | Labelled boxes and full names | low |
| 25 | Projects | 390 | Open Projects | Project names are squeezed to zero width. Rows show only rank, progress and state | Names first | high |
| 26 | Projects | 1440 | Look at the Lead column | Empty on every row | A name or "No lead" | low |
| 27 | Insights | 390 | Open Insights | Row titles are cut to "PW t..." so no one can tell which project the problem is about | Titles wrap, buttons go on their own line | high |
| 28 | Insights | 1440 | Read "Improvements" | Every row has the same warning triangle as a real problem, and "no target" rows offer only "More", with no way to set a target | A lighter icon, and a "Set target" button | low |
| 29 | Settings, Templates, "Business request" | 1440 | Open the row | The panel says "Outline BRD" but shows only the tasks, not the outline headings | The headings it fills in | low |
| 30 | Privacy and data, Audit log | all | Read the What column | Raw codes show: "key_result.add", "objective.add" | Plain words like the other rows | medium |
| 31 | Note page, "Play sample" | all | Press "Play sample" | Ten seconds play, but the button never changes to "Pause" and nothing shows progress | The same Pause state as "Play 10 seconds" | medium |
| 32 | Note page, "Change names" | 1440 | Press "Change names" | The only way out is "Confirm names". There is no Cancel | A Cancel button | low |
| 33 | Inbox, Notes, Home, Projects | all | Use the app while the Pi is busy (load 10 to 13) | 29 requests in service.log answered 502 "The base app cannot be reached": inbox 6, recordings 5, notes 4, others. One hit the tester on a note page | Retry, or a message with a "Try again" button | medium |
| 34 | Project Work | 1440 | On Meridian's Work tab press the C key | The "New task" dialog opens set to "General", with no template menu. The "New task" button adds in the open project and offers templates | The same project and templates as the button | medium |

## Not pressed or not tried

- Sign out, send invite, account, appearance, privacy and system settings.
- "Export all data" and "Download CSV", because a download needs the owner's yes.
- Recording with a microphone, which Neo blocks. The blocked message itself works.
- A new upload in this pass. The upload flow was run end to end earlier on the same commit.
- Deletions. The objective delete dialog was opened and closed with "Keep". "Delete task" had no dialog (row 18).
- Chat, Docs and Views, which are Orbit screens.
- Not every screen was checked at 1024, or at 390 for every button.
