# U06 checklist: proposals, inbox, proof and undo

This list was written before the built screens were seen. Board layout and sizes were rechecked in the Neo browser, with Inter loaded. Sizes are in px.

Check built screens only in the app deployed on the Pi, at `http://localhost:5275`, in Neo, in your own tab. The boards are the reference. A board file, local dev server or preview on this PC never counts as a pass. If the app asks for sign-in and Neo is not signed in, report it. The Pi does not have U06 yet.

Where boards, specs and rulings disagree, section X says which to check against.

## 0. Shared values (apply to every board)

1. Colours are page `#FCFCFA`, text `#1B1B18`, second text `#5C5C56`, line `#E4E4DF`, strong edge `#85857F`, accent `#2F56C8`, selected `#EAF0FD`, sunken `#F5F5F2`.
2. Body text is Inter 14/20. The page title is 28/36 weight 600, and panel titles are 20/28 weight 600.
3. At 1440 the sidebar is 260 wide. Page header is 56 high with padding `0 24` and a bottom line.
4. Controls are 32 high at 1440 and 44 at 1024. Radius is 6.
5. The sidebar "Inbox" count is the number of items that wait for this reader. It is hidden at 0.
6. Inbox tabs are "To decide N", "Mentions N" and "Applied by AI N", 16 apart. The selected tab has a 2 px `#1B1B18` underline and the others use second text.
7. Dates read like "Thu 10 Dec". Quotes are in straight double quotes.
8. The "Proposed" badge is 20 high, has a quote icon, ground `#FBF0DC`, text `#8A5300`, 12/16 weight 500.
9. The "AI proposes" and "Applied by AI" badges are 20 high, 1 px strong edge, no colour, 12/16 weight 600.

## A. Inbox-default-1440 (Maya, 3 Dec)

1. Sidebar shows "Inbox 3" selected (accent bar 2 px, selected ground) and "My tasks 8".
2. Header "Inbox". Below it the list is 740 wide (padding `16 24 24`) and the panel is 440 wide with a left line. The panel starts under the header.
3. Tabs read "To decide 3", "Mentions 1", "Applied by AI 4", with "To decide" selected.
4. Group header is a fold button, 40 high: "Meridian patient portal" then "· Meridian weekly sync · Tue 1 Dec · waiting 2 days · first due in 4 days".
5. There are 3 rows in this order, each 692 by 77 with padding 12, a bottom line, the sentence, a "Proposed" badge at top right and a quote chip below.
   1. "Give Daniel Reyes a task: Review accessibility of the booking form, due Thu 10 Dec" and chip `Maya, 10:19: "Daniel, can you review the booking form for accessibility by next Thursday?"`
   2. "Give Lukas Brandt a task: Confirm the list of clinic test users, due Mon 7 Dec" and chip `Maya, 10:31: "Lukas, can you confirm the list of clinic test users by Monday?"`
   3. "Move M3 Booking flow from Fri 18 Dec to Tue 22 Dec" and chip `Lukas, 10:27: "Our staff can't test before the twenty-first, so the eighteenth won't work for us."`
6. Rows have no action buttons. The quote chip is 24 high on sunken ground with a line edge.
7. Row 1 is selected on load without a click (selected ground, accent bar, weight 600). Other rows are weight 500.
8. Panel header is 56 high with "Proposal" and a close button (label "Close panel"). It has no "Open as page".
9. Panel body (padding 16, 24 between blocks) starts with the "AI proposes" badge and "Waits for Daniel Reyes. You can decide as project lead.", then the title "Review accessibility of the booking form".
10. Proof block has sunken ground, 2 px strong left edge and padding 12. It shows the full quote at 16/26, avatar "MO", "Maya Okafor", "Tue 1 Dec, 10:19", link "Meridian weekly sync" and button "Play 10 seconds".
11. "What will change" (12/16) is a list with an 88 px label column:
    - "Owner" with avatar "DR" and "Daniel Reyes"
    - "Due" with "Thu 10 Dec" and under it "next Thursday: Thu 10 Dec"
    - "Milestone" with "M3 Booking flow"
12. Transcript lines follow, headed "Meridian weekly sync, Tue 1 Dec". The times are 10:17, 10:18, 10:18, 10:19, 10:20, 10:20, 10:21, each a button "Play from HH:MM".
13. The quoted 10:19 line has sunken ground and a 2 px strong left edge.
14. The body ends with field "Add a comment".
15. Footer is pinned (padding `12 16`, top line) with "Accept task" (primary), "Edit" (outline), "Decline" (quiet). Only the body scrolls.

## B. Inbox-default-1024

1. Sidebar is the 64 px rail with 44 px buttons: Search, Record, Inbox (selected, badge "3"), My tasks, expand, data line, avatar. The Inbox label is "Inbox, 3 to decide".
2. List is 560 wide and panel 400 wide. Both show at once.
3. Tabs are 44 high. The group header is 57 high because its meta text wraps to 2 lines.
4. Rows are 512 by 113. The first 2 titles wrap to 2 lines and the M3 title fits on 1. Owner and date are never cut. Quote chips cut with an ellipsis and have a 44 px target.
5. In the panel the title wraps to 2 lines and the "Meridian weekly sync" link drops to its own line.
6. "Play 10 seconds", the footer buttons, the comment field and the time buttons are 44 high.
7. All words and rows are the same as board A.

## C. Inbox-applied-1440

1. "Applied by AI 4" is selected. No panel is open, and the list takes the full width.
2. Group header reads "Meridian patient portal · Meridian weekly sync · Tue 1 Dec · applied at 10:49".
3. There are 4 rows, each 1132 by 78. Each has the sentence, the "Applied by AI" badge, "Said by <first name>", a quote chip, and undo or its end text at the right.

| Row sentence | Said by | Chip | Right side |
| --- | --- | --- | --- |
| "Added a task for Priya Nair: Fix the timezone bug in slot picker, due Fri 4 Dec" | Priya | `Priya, 10:14: "I'll fix the timezone bug in the slot picker by Friday."` | "Undo ended when Priya started the task." |
| "Added a task for Daniel Reyes: Send revised booking screens to Lukas, due Thu 3 Dec" | Daniel | `Daniel, 10:08: "I'll send Lukas the revised booking screens on Thursday."` | "Undo ended when Daniel started the task." |
| "Added a task for Maya Okafor: Write SMS reminder copy, due Tue 8 Dec" | Maya | `Maya, 10:11: "I'll write the SMS reminder copy by next Tuesday."` | quiet "Undo" button with icon |
| "Added a task for Tomás Silva: Set up staging data for clinic staff test, due Wed 9 Dec" | Tomás | `Tomás, 10:16: "I'll set up the staging data for the staff test by Wednesday next week."` | "Undo ended when Tomás started the task." |

4. The end text is 13/20 second text, right aligned, at most 170 wide.
5. Under the rows: "Undo removes the task. It ends when a person edits, starts or finishes the task."

## E. Inbox-declined-1440 (after Maya declines Daniel's task)

1. Tabs read "To decide 2", and the sidebar reads "Inbox 2". "My tasks" stays 8.
2. The 2 rows left are Lukas's task (selected) and the M3 move.
3. A fold button "Declined 1 · Restore for 30 days" sits under them and is open here.
4. The declined row reads "Give Daniel Reyes a task: Review accessibility of the booking form, due Thu 10 Dec". It has a grey badge with a cross "Declined by Maya", then "Thu 3 Dec. Restore until Sat 2 Jan 2027." and an outline "Restore" button.
5. The declined row is 73 high, and "Restore" is 76 by 32. It has no quote chip and no "Proposed" badge.
6. Panel says "Waits for Lukas Brandt, guest. You can decide as project lead." Title is "Confirm the list of clinic test users".
7. Proof is `"Lukas, can you confirm the list of clinic test users by Monday?"`, Maya Okafor, "Tue 1 Dec, 10:31".
8. Owner reads "Lukas Brandt Guest". His avatar "LB" has a strong ring and "Guest" is second text.
9. Due reads "Mon 7 Dec" with "by Monday: Mon 7 Dec". Milestone is "M3 Booking flow".
10. Then "Lukas was told by email on Tue 1 Dec, 10:50." and outline button "Tell Lukas again".
11. Lines run 10:29, 10:30, 10:30, 10:31 (marked), 10:32, 10:32, 10:33. Footer is as in board A.

## F. Inbox-date-change-1440

1. Row 3 is selected and counts stay 3.
2. Badge line reads "AI proposes" and "Only the project lead decides a milestone date."
3. Title is "Move M3 Booking flow from Fri 18 Dec to Tue 22 Dec" and wraps to 2 lines.
4. Proof shows the Lukas quote, avatar "LB", "Lukas Brandt", "Guest", "Tue 1 Dec, 10:27", the meeting link on its own line and "Play 10 seconds".
5. "What will change" has 3 plain lines and no field list:
   - "Moves M3 Booking flow by 4 days."
   - "Lukas named Mon 21 Dec. The AI proposes the next day."
   - "8 open tasks in M3."
6. Lines run 10:24, 10:25, 10:26, 10:27 (marked), 10:28, 10:29, 10:29.
7. Primary button is "Accept change", then "Edit" and "Decline".
8. Nothing is said about later milestones.

## G. Inbox-mentions-1440

1. "Mentions 1" is selected. The sidebar still reads "Inbox 3".
2. Group header reads "Meridian patient portal · 1 mention".
3. One selected row, 692 by 89 (grid 24 px, text, time): avatar "DR", `Daniel Reyes mentioned you in a comment on "Send revised booking screens to Lukas"`, "Yesterday, 16:20" and "@Maya the screens are ready. Can you look before I send them?"
4. Panel header is "Task" with "Open as page" and "Close panel". There is no footer.
5. Title "Send revised booking screens to Lukas", then "Applied by AI" and "Daniel said this about his own work."
6. Proof is `"I'll send Lukas the revised booking screens on Thursday."`, Daniel Reyes, "Tue 1 Dec, 10:08", with "Play 10 seconds". Under it: "Undo ended when Daniel started the task."
7. Fields are Status "In progress" (badge), Owner "Daniel Reyes", Due "Thu 3 Dec, today", Milestone "M3 Booking flow".
8. "Comments" shows Daniel's comment with "@Maya" as a mention chip. Then "Add a comment" and a primary "Comment" button.

## H. Inbox-empty-1440 (Hana)

1. Tabs read "To decide", "Mentions", "Applied by AI" with no numbers.
2. "Nothing needs your decision." is centred, 20/28 weight 600, 48 below the tabs, at most 360 wide.
3. There is no button, no row and no panel.
4. Sidebar "Inbox" has no count, "My tasks 10", and Hana also has "Invite people".

## J. TaskPage-proposed-1440 (Daniel)

1. Header is a back arrow, "Meridian patient portal" > "Booking form and confirmation" > "Review accessibility of the booking form", and More. Sidebar shows "Inbox 1", "My tasks 3".
2. Main column is 780 and fields rail 320 with a left line. Title is 28/36.
3. A bordered box, 745 by 77 with padding 12, sits under the title. It reads "Add a task for you, due Thu 10 Dec" with "Proposed" and chip "Maya, 10:19". At right are "Accept task" (primary), "Edit", "Decline".
4. Then "AI proposes" and "Maya asked you in the meeting."
5. Proof is the Daniel quote, Maya Okafor, "Tue 1 Dec, 10:19", "Meridian weekly sync", "Play 10 seconds". There is no "Undo".
6. "Comments and activity" shows an "AI" mark, "AI proposed this task from Meridian weekly sync", "Tue 1 Dec, 10:49". Then "Add a comment", paperclip "Add a file" and outline "Comment".
7. There are no "Sub-tasks", "Linked tasks" or "Description" sections.
8. Rail: Status "Proposed" (quote icon), Owner "Daniel Reyes", Due "Thu 10 Dec" with "next Thursday: Thu 10 Dec", Start "Add start date", Feature "Booking form and confirmation", Milestone "M3 Booking flow" (plain text), Added by "AI, Tue 1 Dec".

## K. TaskPage-undo-1440 (Maya)

This board is 1060 high, so the page scrolls at 900. Sub-task and "Add link" rows are 40 high, and template buttons are 32.

1. Breadcrumb is "Meridian patient portal" > "SMS reminders" > "Write SMS reminder copy". Sidebar shows "Inbox 3", "My tasks 8".
2. "Applied by AI" and "You said this about your own work."
3. Proof is `"I'll write the SMS reminder copy by next Tuesday."`, Maya Okafor, "Tue 1 Dec, 10:11".
4. Inside the block, "Play 10 seconds" (outline) and "Undo" (quiet, icon) sit side by side. Under them: "Undo removes this task."
5. The page has no primary button.
6. "Sub-tasks" has one row "Add sub-task".
7. "Linked tasks" has "Blocked by" and "Blocks", each with "Add link" (see N).
8. "Description" has buttons "Bug", "Review", "Client request", "More templates" (see N).
9. Activity reads "AI added this task from Meridian weekly sync", "Tue 1 Dec, 10:49", then the comment row.
10. Rail: Status "To do", Owner "Maya Okafor", Due "Tue 8 Dec" with "by next Tuesday: Tue 8 Dec", Start "Add start date", Feature "SMS reminders", Milestone "M3 Booking flow", Added by "AI, Tue 1 Dec".

## L. Flow-07-proposals-inbox (behaviour to click through)

This board is a diagram, so check the behaviour and not its looks.

1. One click on "Inbox" opens "To decide" with row 1 selected and its panel open (D8).
2. "Accept task" or "Accept change" takes 1 click. The row stays for the visit as "Accepted" with "Undo", and the next row is selected (D36).
3. "Edit" opens title, owner and due date in the panel, filled with the AI's values. Then accept.
4. "Decline" asks for an optional reason, moves the row to "Declined", and the speaker sees "Declined by Maya".
5. Accepting 3 proposals costs 4 clicks from another screen (D4).
6. When Maya accepts for Daniel, he gets 1 notice. His "Applied by AI" tab has "Accepted by Maya" with "Undo" (D3).
7. A likely duplicate names the existing task, and the button reads "Update that task". No second task is made.
8. If the owner already accepted, the row is gone for others. Maya sees "Daniel accepted this" for her visit, and her count drops.
9. There is no "Accept all" for tasks, and no single-letter keys (D50).
10. A waiting proposal sends no second email (D64).

## R. Behaviour rules

1. The AI applies alone only a speaker's own item that 1 click can undo. All else waits for a person (rule 4, D15).
2. Nothing is applied until speaker names are confirmed, and drafts are in no count (D15, D28).
3. A task whose quote is not in the transcript is dropped (ruling 9). Code resolves spoken dates, and counts such as "8 open tasks" (D162).
4. Only the lead accepts for another person or decides a milestone date (D3). The server refuses others, not only the screen.
5. Undo ends when a person edits or finishes the task (D18). On the task page that means title, owner, date, status, or adding or ticking a sub-task. Comments and opening do not end it.
6. Undo on a new task removes it. Undo on a date or "done" change puts the old value back and keeps the task.
7. After undo the row reads "Undone" with "Restore", and the feed says "<name> undid a task from <meeting>". The button word stays "Undo" and the way back is "Restore" (D57).
8. The person who accepted or declined can undo for the visit, and "Undo" is used only for reversing (D36).
9. Declined items can be restored for 30 days (D18). The fold line is hidden at 0.
10. Only the speaker reads "You said this about your own work." Others read "Applied by AI. <name> said this about <his or her> own work." (D101).
11. Outsiders of a 1:1 see "From a private 1:1" with no title, quote, date, time or count (D12, D233). The panel shows the change and no lines.
12. Guests see only items they said, own or were shared, with quote and clip and no surrounding lines (D11, D45).
13. "Tell <name>" sends 1 email with a sign-in link and no meeting content (D17, D48).
14. With the project AI off, no new proposals appear. Old proofs stay with their quotes (D124, D145).
15. A deleted recording leaves tasks, and stored quotes read "Source deleted" (D152).
16. Keyboard: Up and Down move between rows, and Enter focuses the panel's primary button. After an accept, focus goes to the next row or the empty text.
17. "Accepted. Daniel has the task." is announced as a live message.
18. A quote chip selects the row and makes no sound. "Play 10 seconds" plays the clip, turns into "Pause" and shows a progress line.
19. Each screen keeps at most 1 primary button. State shows as icon plus word, never colour alone (rule 17).
20. Targets are at least 44 px at 1024 and on touch.
21. Long lists fold per meeting and load 50 rows. Titles over 80 characters wrap to 2 lines.
22. A recorder with unnamed voices gets a top row "Name 4 speakers: Meridian weekly sync, 7 drafts wait", counted in the sidebar (Inbox spec, board `Inbox-drafts-1440`).

## S. Extra states (boards exist, not in the U06 "done" list)

1. Loading shows skeleton rows under tabs without numbers.
2. Error shows a red-tint banner "The inbox did not load. Try again." with "Try again".

## X. Disagreements

| # | Conflict | Check against |
| --- | --- | --- |
| 1 | Inbox spec writes "due 10 Dec", "from 18 Dec to 22 Dec" and "on 1 Dec". Boards add weekdays | Boards (D63) |
| 2 | COMPONENTS C16 draws actions on proposal rows. D50 and D65 put them in the panel | Panel only. The task page box keeps its buttons |
| 3 | C16 collapses an accepted row to "Accepted. M3 is now due 22 Dec." The Inbox spec says the row reads "Accepted" | Not settled. No accepted board exists |
| 4 | D8 says the Inbox panel opens by itself. The Applied board has no panel | Board |
| 5 | Inbox spec says applied rows can read "Accepted by Maya". The Applied board shows only AI rows | Spec for the person accepted for (D3) |
| 6 | Flows.md and the Flow-07 board describe the tabs differently, as a list under the rows or a third tab | 3 tabs (D50, boards) |
| 7 | D232 wants an empty list with a title, sentence and button, and error words "<Thing> could not load. Your changes are safe." The boards show a title only and "The inbox did not load. Try again." | Boards, and ask the owner |
| 8 | "Add a comment" is in the proposal panel board (C19 rule) and missing from the Inbox spec | Board |
| 9 | The task page shows Status "Proposed", which is not one of the 4 task statuses (SPEC 5.7) | Board. No Orbit status may be added for it |
| 10 | TaskPage spec and SPEC 5.7 leave out task links. The Undo board shows "Linked tasks" (D236, later) | Belongs to U09. SPEC 5.8 marks it [OPEN] |
| 11 | D224 says "Undo" appears only after an accept, with "After you accept, Undo removes ..." before. No U06 board shows that line | Boards. No "Undo" button before an accept |
| 12 | SPEC says "Owner or lead" can undo, and "Owner" is also an account role there. Flow 8 says "the owner of the change, or the project lead" | The task owner or project lead, and for accepted items also the accepter |
| 13 | Inbox spec lists accepted, scope, guest and empty-applied boards. None exist in `design-debate\project` | Spec words only |
| 14 | Applied rows are in item order (10:14, 10:08, 10:11, 10:16), not time order | Board |
| 15 | Controls are 32 px on 1440 boards, and PLAN asks 44 px on touch | 32 with a mouse, 44 on touch and 1024 |

No board draws the "Decline" reason box, the "Edit" fields, the accepted row, the undone row with "Restore", or the "Update that task" panel. They can only be checked against the words above.

## N. What the builder cannot have yet

This comes from `docs\build\STATUS.md`, `docs\spike\base.md` and `service\README.md`. The U06 code itself was not read.

1. Real transcripts. No speech model is installed, so every recording gets `service\sample\meeting.json`.
2. Real AI extraction. K12 is open and `docs\spike\llm.md` does not exist, so proposals come from sample or fake model output.
3. "Play 10 seconds" with real sound. Playback is not built (U04), and this PC has no ffmpeg on the path.
4. "Tell Lukas again" and "told by email". Mail provider is open (K14), and guest sign-in is U11. Lukas has no Orbit account (K9), so his task needs a service-side owner.
5. Mentions made by the service. API comments with `@Name` notify nobody in Orbit (spike step 7). Mentions typed by a signed-in person do notify.
6. "Linked tasks" (U09) and the template buttons (U15) on the Undo page.
7. Record in the sidebar (U07), phone inbox at 390 (U07), and scope proposals with "Accept 8 lines" (U08).
8. Undo ending on a person's edit needs Orbit change events. The `task.updated` webhook passed in the spike, so this is possible. Sub-task changes were not tested.
9. Speaker split is faked, so which items are a speaker's own depends on confirmed names over sample voices.
10. Exact board numbers need seeded data and a clock at Thu 3 Dec 2026, 09:00. Without them "waiting 2 days", "Yesterday", "today" and the counts differ. This PC's date is past that day.
