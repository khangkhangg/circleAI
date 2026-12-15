# UI test of the deployed app (commits a173d01, 9ca4128, 97b1ffc, a60c304, 232a148 and 101ddf4)

Tested in Neo on 14 Dec 2026 at `http://localhost:5275` on the Pi, signed in as Maya Okafor. Widths 1440x900, 1024x768 and 390x844. Test data is named "Verify test". Data named "PW test" belongs to another tester and was not touched.

Severity: high means a flow cannot be finished or fails silently. Medium means it works but misleads or hides something. Low is looks and wording.

## Findings

| # | Screen | Width | Steps | Seen | Expected | Severity | At 9ca4128 | At 97b1ffc | At a60c304 | At 232a148 | At 101ddf4 |
| --- | --- | --- | --- | --- | --- | --- | --- |---|---|---| --- |
| 1 | Inbox, proposal panel | all | Select a proposal from a note with no project, press "Accept task" | Fails with "This note is in no project, so it cannot become a task". The button is still offered and there is no way to pick a project | A project picker before accept, or a disabled button with the reason | high | fixed | not rechecked | not rechecked | not rechecked |
| 2 | My tasks | 390 | Open My tasks | Page title reads "My ...", task titles are cut, and due dates are hidden | Full title, and the due date on each row | medium | fixed | not rechecked | not rechecked | not rechecked |
| 3 | My tasks, "From meetings this week" | 390 | Open My tasks | "Undo" and the "Undo ended" line drop to their own lines with uneven gaps, so rows are hard to tell apart | One tidy block per task | low | fixed | not rechecked | not rechecked | not rechecked |
| 4 | My tasks, "From meetings this week" | 1440 | Tab through the rows | Titles open the task by mouse but are not buttons or links, so the keyboard cannot reach them | Titles are links | medium | fixed | not rechecked | not rechecked | not rechecked |
| 5 | My tasks | 1440, 1024 | Open My tasks | Project names are cut to "Meridian..." with free space beside them, and the title is "My ta..." at 1024 | Full names | low | fixed | not rechecked | not rechecked | not rechecked |
| 6 | Inbox, "Applied by AI" | 1440 | Look at an accepted row | It shows both "Accepted by Maya" and an "Accepted" chip | One of the two | low | fixed | not rechecked | not rechecked | not rechecked |
| 7 | Home, Scope | 1440 | Press "Add line" | The add row has a "Template" menu with task templates (Bug, Review) | No template menu on a scope line | medium | fixed | not rechecked | not rechecked | not rechecked |
| 8 | Home | 390 | Open a project Home | Milestone names sit in a narrow column and are cut ("M4 Records and messa..."); "Out of scope 0" wraps | Name on its own full line | low | fixed, but see row 36 | not rechecked | not rechecked | not rechecked |
| 9 | Home | 390 | Look at "Scope: 1 in", "Open timeline", "11 more in Inbox", "All 10 in Work" | Links are 17 to 36 px tall | 44 px touch targets | low | fixed | not rechecked | not rechecked | not rechecked |
| 10 | All screens | 390 | Try to reach Projects, Objectives, Notes, Activity, Search or Settings | The bottom bar has only Inbox, Record and My tasks, and project tabs are hidden | A menu that reaches the other screens (the phone board draws only these three, so this needs an owner call) | medium | open (owner call) | not rechecked | not rechecked | not rechecked |
| 11 | Work, List | 390 | Open a project's Work tab | Names are squeezed to about 20 px: milestone and feature names are gone, tasks show one letter, "Name" overlaps "Owner", and chips overlap dates | A phone list with full names | high | fixed | not rechecked | not rechecked | not rechecked |
| 12 | Work, List, Board, Timeline | 1440 | Press "Display", then press Escape or click empty space | The panel stays open over the list or board. Only a second press on "Display" closes it | Escape and an outside click close it | medium | fixed | not rechecked | not rechecked | not rechecked |
| 13 | Work, Timeline | 1440 | Open Timeline on Meridian | Task names are cut to "Booking confirmation ..." in a narrow column beside wide free space | A wider name column | low | fixed | not rechecked | not rechecked | not rechecked |
| 14 | Project tabs Roadmap, Decisions, Context | 1440 | Press each tab | The page is blank under the tabs, with no message | An empty state, or no tab until the screen exists | high | fixed | not rechecked | not rechecked | not rechecked |
| 15 | Activity | 1440 | Read an AI row | "3 wait" reads as a broken sentence | "3 are waiting for you" | low | open | fixed | not rechecked | not rechecked |
| 16 | Task page | 1440 | Look beside the title | A stray grey scrollbar sits at the end of the title (the title box is 28 px, its text 31 px) | No scrollbar | low | fixed | not rechecked | not rechecked | not rechecked |
| 17 | Task page | 1440 | Press "Comment" with an empty box | Nothing happens and no message shows | A disabled button until text is typed | low | fixed | not rechecked | not rechecked | not rechecked |
| 18 | Task page, "More" menu | 1440 | Press "Delete task" | The task, its sub-task and comment are deleted at once. No confirm, no undo, no message. The tester lost its own task "Book the meeting room for the demo" this way | A confirm dialog, or an undo toast | high | fixed | not rechecked | not rechecked | not rechecked |
| 19 | Inbox, "Applied by AI" | 1440 | Open the tab after deleting that task | The row still says "Added a task" and shows "Accepted", with no sign the task is gone | "Task deleted" on the row | medium | fixed | not rechecked | not rechecked | not rechecked |
| 20 | Objectives key result, Templates panel | all | Read from the code, not pressed: "Delete key result" and "Delete template" | Both delete on the first press with no confirm and no undo | A confirm dialog or an undo | high | not rechecked: the tester's delete press was refused by its permission check | not rechecked | not rechecked | not rechecked |
| 21 | Sidebar, search palette | all | Try to open Projects, Objectives or Insights | No sidebar link, workspace menu item or palette result leads to them. Only typing the address opens them | Sidebar entries and palette results | high | fixed | not rechecked | not rechecked | not rechecked |
| 22 | Objectives | 390 | Open Objectives | Key result names are squeezed to 28 px and vanish, and "Key result" overlaps "Actual" | A phone layout with full names | high | fixed | not rechecked | not rechecked | not rechecked |
| 23 | Objectives | 1440 | Press "New objective" | A bare box with no label or placeholder appears under the last row, with no Cancel. "Add" with an empty box does nothing | A labelled field at the top, and Cancel | low | fixed | not rechecked | not rechecked | not rechecked |
| 24 | Objectives | 1440 | Look at typed key results | The value boxes have no name for screen readers, and long names are cut ("Tasks done in a milesto...") | Labelled boxes and full names | low | fixed | not rechecked | not rechecked | not rechecked |
| 25 | Projects | 390 | Open Projects | Project names are squeezed to zero width. Rows show only rank, progress and state | Names first | high | fixed | not rechecked | not rechecked | not rechecked |
| 26 | Projects | 1440 | Look at the Lead column | Empty on every row | A name or "No lead" | low | fixed | not rechecked | not rechecked | not rechecked |
| 27 | Insights | 390 | Open Insights | Row titles are cut to "PW t..." so no one can tell which project the problem is about | Titles wrap, buttons go on their own line | high | fixed | not rechecked | not rechecked | not rechecked |
| 28 | Insights | 1440 | Read "Improvements" | Every row has the same warning triangle as a real problem, and "no target" rows offer only "More", with no way to set a target | A lighter icon, and a "Set target" button | low | fixed | not rechecked | not rechecked | not rechecked |
| 29 | Settings, Templates, "Business request" | 1440 | Open the row | The panel says "Outline BRD" but shows only the tasks, not the outline headings | The headings it fills in | low | fixed | not rechecked | not rechecked | not rechecked |
| 30 | Privacy and data, Audit log | all | Read the What column | Raw codes show: "key_result.add", "objective.add" | Plain words like the other rows | medium | open, also project.rank, project.value, template.add and others | fixed | not rechecked | not rechecked |
| 31 | Note page, "Play sample" | all | Press "Play sample" | Ten seconds play, but the button never changes to "Pause" and nothing shows progress | The same Pause state as "Play 10 seconds" | medium | fixed | not rechecked | not rechecked | not rechecked |
| 32 | Note page, "Change names" | 1440 | Press "Change names" | The only way out is "Confirm names". There is no Cancel | A Cancel button | low | fixed | not rechecked | not rechecked | not rechecked |
| 33 | Inbox, Notes, Home, Projects | all | Use the app while the Pi is busy (load 10 to 13) | 29 requests in service.log answered 502 "The base app cannot be reached": inbox 6, recordings 5, notes 4, others. One hit the tester on a note page | Retry, or a message with a "Try again" button | medium | open: 14 more since 13:52 | one 502 on the Inbox call at 15:24, none other in 30 minutes | open: 16 answers of 500 or 502 since the 15:53 restart, 9 of them at 15:56 | 31 answers of 502 from the 17:25 restart to 17:39, none after. No error screen seen |
| 34 | Project Work | 1440 | On Meridian's Work tab press the C key | The "New task" dialog opens set to "General", with no template menu. The "New task" button adds in the open project and offers templates | The same project and templates as the button | medium | fixed | not rechecked | not rechecked | not rechecked |
| 35 | Home | 390 | Open Meridian Home | The date runs into the count: "Fri 18 Dec15 of 25" | A gap between them | low | open (new) | fixed | not rechecked | not rechecked |
| 36 | Home, Insights, Projects | all | Compare the blocked count for M3 Booking flow | Home and Work say "1 blocked". Insights and Projects say "4 blocked" | One count on every screen | medium | open (new) | fixed | not rechecked | not rechecked |
| 37 | Guest page, project panel | all | Share a project that has a feature with tasks | Discovery shows "0 of 3", but Home shows "0 of 6". The guest milestones add up to 11 of the 14 tasks | The same counts as Home | medium | open (new) | fixed | not rechecked | not rechecked |
| 38 | Task page | 1440 | Open a task while the Pi is busy | GET attachments answered 500 "database is locked" twice. No message showed | A retry or a message | medium | open (new) | not seen again in 2 loads | open: 3 "database is locked" lines in server.log, 16:00 to 16:14 | fixed: no "database is locked" in server.log since the 17:25 restart |
| 39 | Guest page | 390 | Open a new guest link | Grey placeholder rows for about 30 seconds (the request took 30.7 s) | A faster page | medium | open (new) | fixed (2.6 s) | not rechecked | not rechecked |
| 40 | Project Roadmap | 390 | Open Roadmap | The timeline column is a few letters wide, so dates stack one word per line | A phone layout, or a sideways scroll | high | open (new) | fixed | not rechecked | not rechecked |
| 41 | Projects, Timeline view | 390 | Pick "Timeline" | Month names print on top of each other, and milestones collapse into one spot | A scroll or fewer months | medium | open (new) | fixed | not rechecked | not rechecked |
| 42 | Projects | 390 | Open the list | The pinned value and cost box covers about a third of the screen and hides rows | The box scrolls with the page | medium | open (new) | fixed | not rechecked | not rechecked |
| 43 | Objectives | 1440 | Look at the key result table | "Details", "More" and "+" sit at different heights and outside their rows | One aligned action column | low | open (new) | fixed | not rechecked | not rechecked |
| 44 | Share dialog | 1440 | "Create link", then "Turn off link" | The dead link stays in the box with its "Copy link" button. The row went away after about 20 s with no message | Clear the box and say the link is off | low | open (new) | fixed | not rechecked | not rechecked |
| 45 | Decisions, Add decision | 1440 | Open the Meeting list | Five options all read "Verify test" | Add the date and time to each | low | open (new) | fixed | not rechecked | not rechecked |
| 46 | Task page, linked tasks | 1440 | Press "Add link", pick a task or press Escape, then press "Add link" again | Nothing opens until the page is reloaded. `TaskPickerDialog.tsx` sets `closing` and never clears it | The picker opens again | high | | open (new) | fixed | not rechecked |
| 47 | Feature page | all | Type a PRD, leave the box, then click the saved text | The PRD cannot be changed | Click the text to edit it | high | | open (new) | fixed | not rechecked |
| 48 | Feature page | 1440 | Type a PRD without a "Requirements" heading | No "Propose tasks" and no hint. With the heading, "##" shows as typed | A hint in the empty box, and a drawn heading | medium | | open (new) | fixed | not rechecked |
| 49 | Note page | 1024 | Open a note with proposals | The page scrolls sideways and "Edit" is cut off on 2 of 3 rows | The rows fit | medium | | open (new) | fixed | not rechecked |
| 50 | Home and project panel | 1440 | On Meridian Home, press "Details" | M4 reads "At risk" in the panel and "Not started" on Home | One state for one milestone | medium | | open (new) | fixed | not rechecked |
| 51 | Task page, activity | 1440 | Link two tasks | Activity names "MER-5B38", and the picker numbers tasks like "MER-101" | The task number or name | low | | open (new) | fixed | not rechecked |
| 52 | Project Roadmap | 1024 | Open Roadmap | "7 Dec" and "4 Jan" are cut to "7 ..." and "4 ..." | Full dates | low | | open (new) | fixed | not rechecked |
| 53 | Search (Ctrl K) | all | Make the task "Đặt lịch khám cho bệnh nhân", then search "Đặt lịch" | No task is found. "bệnh nhân" finds it. SQLite `lower()` leaves "Đ" as it is, and the search text becomes "đ" | The task is found | high | | | open (new) | fixed |
| 54 | Feature page | 1024 | Open a feature with an overdue task | The "Overdue" badge covers "Last open task due" | No overlap | medium | | | open (new) | fixed, but see row 56 |
| 55 | Work list | 1440 | Open Work | "+" touches the count, as in "11 of 11+" | A gap | low | | | open (new) | fixed |
| 56 | Feature page and side panel | 1024, 1440 panel | Open a feature with an overdue task | The Breakdown row is wider than its box. The "Overdue" badge is cut off and the box scrolls sideways | The whole row fits | medium | | | | open (new) |
| 57 | Project Notes, "New note", "Write a doc" | all | In a project with no linked doc space, write a doc | The doc goes to the General space without a word. The project's "Docs" count stays 0 | The doc belongs to the project, or the page says how to link a space | medium | | | | open (new) |
| 58 | Project Activity | all | Write a doc in the project, then open Activity | "Someone edited the doc" | The person's name | low | | | | open (new) |
| 59 | Search (Ctrl K) | all | With no model, type words and pick "Ask: words" | Ask opens with no question box and the words are dropped | Hide the option, or show a word search for them | low | | | | open (new) | fixed |
| 60 | Projects, Timeline | 1440 | Press "Month" | The chart starts at 1 Oct, today is cut off at the right edge, and it cannot scroll. "Today" does not move it | The month around today | high | | | | | open (new) |
| 61 | Projects, Timeline | 1440, 1024 | Look at Quarter zoom | Projects ending after March have half diamonds at the edge and no task count | Whole bars, or a sideways scroll | medium | | | | | open (new) |
| 62 | Projects, Timeline | 1440 | Switch "By objective" on | Nothing changes | Rows grouped by objective, or no switch in Timeline | medium | | | | | open (new) |
| 63 | Projects | 1440 | Pick Q1 2027 in the period menu | The headline starts "2027-Q1", and the line under it says "90 days left" 18 days before the quarter starts | "Q1 2027", and no days left yet | low | | | | | open (new) |
| 64 | Roadmap | 1440 | Press the arrow on M1 Discovery or M2 Design system | The arrow turns and no rows appear | The done tasks, or a "done tasks" row | medium | | | | | open (new) |
| 65 | Roadmap, Work timeline | 1440 | Look at the red link line | It runs through the label "Fix the timezone bug in slot picker" | The label clear of the line | low | | | | | open (new) |
| 66 | Roadmap | 1440 | Press a linked task, then Escape | The chain stays highlighted | Escape clears it | low | | | | | open (new) |
| 67 | Roadmap | 1440 | Pick Weeks, open a task, go Back | The zoom is Months again | The zoom you picked | low | | | | | open (new) |
| 68 | Work, Timeline | 1024 | Press a feature name | The side panel leaves about 170 px of chart | A wider chart, or the panel over it | low | | | | | open (new) |
| 69 | Memory | all | Press the "Tasks 84" row | The panel lists 50 tasks and no more, with no message | All 84, or a "Show more" button | medium | | | | | open (new) |
| 70 | Memory, Search (Ctrl K) | all | Comment "quillmoss" on a task, wait 3 minutes, search the word | Nothing is found, but Memory says "Search finds words in everything below" | The task is found, or the page says comments are left out | medium | | | | | open (new) |
| 71 | Memory | all | Record a note at 19:41 and open Memory | "Last change read" for Meeting notes says 07:00 | The real time | low | | | | | open (new) |
| 72 | Project Home | all | In a project with tasks and no milestone, look for "Share" | Only the "Add the milestones" screen shows, so there is no way to share | A "Share" button | medium | | | | | open (new) |
| 73 | Project Activity | all | Comment, accept and decline as a guest | Each row reads "Someone commented", with the answer shown as comment text | The guest name, and "accepted" or "declined" | medium | | | | | open (new) |
| 74 | Inbox | 1440 | Look at a proposal the guest accepted | The list row still reads only "Proposed". The answer shows in the panel only | A guest answer mark on the row | low | | | | | open (new) |
| 75 | Roadmap | 1765 | Look at the right end of the Months header on Meridian | The last month label is cut ("Ap") at the chart edge | Whole labels, or none (checked at 64eef89) | low | | | | | open (new) |
| 76 | Roadmap, Work timeline | 1765 | Pick Weeks | Bars that start left of the chart are cut with no arrow, only diamonds get one. "Launch 12 Feb, off chart" is cut at the right | An arrow on every row that runs off the left, and the whole header label | low | | | | | open (new) |
| 77 | Roadmap | 1765 | Pick Quarter | "Fix the timezone bug in slot picker" starts flush at the left edge of the chart and "Connect clinic calendar API" touches its bar | A gap of about 8 px and nothing at the edge | low | | | | | open (new) |
| 78 | Projects timeline | 1765 | Pick Month | The count ("0 of 17") drops under the bar over the next row. Nov and Dec labels crowd together at the left | The count to the right of the bar and clear header labels | medium | | | | | open (new) |
| 79 | Projects timeline | 1765 | Pick Year | The "Dec" month label hides behind the Today pill | Both readable | low | | | | | open (new) |
| 80 | Work, Timeline | 1765 | Display, turn on Show links | "Blocked" sits right of the blocked bar, beside the red line | The label left of the bar so the line leaves clear, as on the board | low | | | | | open (new) |
| 81 | Roadmap, Work, Projects timelines | 1440 to 1024 | Resize the window | Not tested: Neo cannot size a window and zoom keys do nothing. Pictures are at 1765 | Lines and labels redraw in the right places | medium | | | | | not tested |
| 82 | Work, Timeline, Quarter | 1765 | Pick Quarter | A grid line runs through the header label "Q3 2026" | A clean label | low | | | | | open (new) |
| 83 | Portfolio, Timeline | 1765 | Pick Month | The count labels ("0 of 17", "42 of 87") are jammed against the bar end at the right edge, "0 of 0" is crossed by the Today line, and Meridian's bar has no left arrow | The label to the right of the bar with a gap, and an arrow | medium | | | | | open (new) |
| 84 | Roadmap, Work timeline | 1765 | Months or Quarter, or Show links on | The task "Fix the timezone bug in slot picker" shows "MO, 11 d late" and loses its name (Quarter also drops the name of "Connect clinic calendar API") | The name and initials beside the chip, as on the board | medium | | | | | open (new) |
| 85 | Roadmap, Work timeline | 1765 | Pick Weeks | The off-chart arrows are about 6 px and sit on top of the bar's start or end | A full arrow in its own space | low | | | | | open (new) |
| 86 | Roadmap | 1765 | Months or Quarter | The last header label is still cut ("Ma", "Q2 2") (row 75 not fixed) | Whole labels | low | | | | | open (row 75 still there) |
| 87 | Timeline fixes | 1765 | Recheck at 8eb1350 | Fixed: rows 82, 84, 85, 86 and 75. Roadmap Months, Quarter, Weeks, Only linked and task selected, Work Quarter all clean | - | - | | | | | fixed |
| 88 | Projects timeline | 1765 | Pick Month | Row 83 is partly fixed: Meridian has a left arrow, but it is tiny. "42 of 87" and "0 of 17" still touch the bar end and "0 of 0" on row 10 is crossed by Today | The label right of the bar with a gap, and a full arrow | medium | | | | | open (row 83 still there) |
| 89 | Roadmap | 1765 | Pick Weeks | "Build reschedule and cancel screens" shows its name only inside the bar, cut to "Build reschedule and ca...". The right side reads only "Overdue 4 days" | The whole name beside the chip | low | | | | | open (new) |
| 90 | Roadmap | 1765 | Pick Quarter | The blocked-by label reads "Fix the timezone bug in slot pic..." (row 84 fixed, but the name is cut) | The whole name | low | | | | | open (new) |
| 91 | Timeline fixes | 1765 | Recheck at bf0b10e | Fixed: rows 88 (Meridian full left arrow chip, counts clear of bar ends), 89 (whole name in Roadmap Weeks) and 90 (whole name in Roadmap Quarter with links). All controls on Portfolio, Roadmap and Work timeline worked | - | - | | | | | fixed |
| 92 | Portfolio, Timeline | 1765 | Pick Month or Quarter | The Today line still crosses "0 of 0" on rows 1 and 10 (row 83, last part) | The label right of the line | low | | | | | open (row 83 still there) |
| 93 | Roadmap, Work timeline | 1765 | Pick Weeks (Work: Week) | A small dash or dot sits left of the arrow chip on M3 and "Verify test feature 3" | Only the chip | low | | | | | open (new) |
| 94 | Work, Timeline | 1765 | Show links on, pick Month | The red link line touches the start of the label "Fix the timezone bug in slot picker" | A gap, or the label left of the bar as on the board | low | | | | | open (new) |

## Passed at 101ddf4

- Roadmap and Work timeline: zoom buttons, Today, milestone and feature arrows, "Only linked and blocked", task selection, "No dates" and the resize to 1024 worked.
- Guest link on the test project "Verify test timeline guest": comment, "Accept task" and "Decline" stayed after a reload. The task page and Inbox panel showed them. "Turn off link" made the link stop working.

## Not pressed or not tried

- "Go deeper", "Stop", "Send" and "Put in doc" on Ask. The Pi has no model set, so Ask shows no question box.

- Sign out, send invites, account and appearance settings. No setting was saved and no email was sent.
- "Delete key result", "Delete template" and context "Remove". The permission check refused the tester's delete press.
- "Export all data" and "Download CSV", because a download needs the owner's yes.
- Recording with a microphone, which Neo blocks.
- A new recording upload. "Add a file" on a task worked at 97b1ffc.
- Chat, Docs and Views, which are Orbit screens.
- Not every screen was checked at 1024 or 390. The 9ca4128 pass did 1024 on My tasks only.
