# Critique of `PhoneCapture.md`

Critic for section C, 2026-12-03. Line numbers are those of `design/specs/PhoneCapture.md` as read at 05:18. R04 is the research file 04.

1. Line 30: "Note type | Select | Template | Voice memo". Line 23: "shown for Meeting and 1:1 and not for Voice memo". Line 39: "A voice memo by one person needs no speaker check, so its own tasks apply at once".
   - Objection. The default path records with no consent tick, no notice and no speaker check. Nothing stops a talk between 2 people from going down it.
   - Evidence. Ruling D13 says others learn that a recording runs. Rule 4 lets the AI act alone only on the speaker's own item. Scenario: Maya meets Lukas in the clinic hallway and taps the 72 px button. The type is "Voice memo". Lukas is not told. His sentence "we need the staff list by Monday" becomes Maya's task and is applied at once.
   - Alternative. Keep the fast default. When processing hears 2 or more voices in a voice memo, the items stay as "Draft, waiting for names", and the note asks "This recording has 2 voices. Did everyone know it was recorded?" The answer goes in the audit log.
   - Severity blocker. Verdict CHANGE.

2. Line 19: "Section C needs 'Record' and 'Review 3'". Line 51: "(Lukas: Review only, no Record item)".
   - Objection. Ruling D22 names the 3 entries: "Inbox, Record, My tasks". The word "Review" is not on the bar.
   - Evidence. D22. Line 5 gives Priya the job "a quick check of what she owes". That is "My tasks", which this spec does not draw. Line 9 says "no task table".
   - Alternative. The bar reads "Inbox 3", "Record", "My tasks". Lukas gets "Inbox" and "My tasks". Rename the review boards to inbox boards. The lead should say which section draws "My tasks" at 390.
   - Severity major. Verdict CHANGE.

3. Line 16: "Nothing else, so a pocket tap cannot do harm". Line 39: "'Stop and save' needs 1 tap and no confirm."
   - Objection. These 2 lines disagree. A full-width 56 px button that stops on one tap is the harm.
   - Evidence. Line 39 also keeps the screen on, so the phone goes into a pocket or bag with a live button. Scenario: Maya walks to her next room with the phone in her hand, and her thumb ends a 20-minute recording.
   - Alternative. Keep 1 tap and no dialog. After the tap the screen reads "Stopped at 01:12" with "Resume" for 10 seconds. `Record.md` item 7 of this critique asks for the same on the desktop.
   - Severity major. Verdict CHANGE.

4. Line 39: "The page asks the browser to keep the screen on."
   - Objection. The browser can refuse, and the spec has no state for that.
   - Evidence. MDN says the request is rejected for "system settings (such as power save mode or low battery level)", and the system releases a lock when the page is hidden (https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API). Scenario: at 16:00 Maya's iPhone is in Low Power Mode. The screen locks after 30 seconds and the recording stops (proposal ruling 11). `_cross-C.md` line 86 says this is untested.
   - Alternative. When the request fails, the notice reads "This phone will lock. Recording stops when it does." For the types Meeting and 1:1 on an iPhone, the upload link becomes the main button and Record the second. The spec's reason for Record first (line 77) holds for short voice memos only.
   - Severity major. Verdict CHANGE.

5. Line 81: "Upload must take m4a, mp3, wav and ogg files".
   - Objection. The list leaves out the file a call app writes. Ruling D14 sends desktop-app calls to upload.
   - Evidence. Zoom saves a local recording as an MP4 file plus an M4A file (https://utk.teamdynamix.com/TDClient/2277/OIT-Portal/KB/Article/137506/Zoom-Local-Recording-File-Formats). A person picks the larger, named file. The list also leaves out webm, which is what a browser recorder writes. Scenario: Priya uploads `zoom_0.mp4` and gets an error with no way forward.
   - Alternative. Also take mp4, mov and webm and use the sound track only. Show the size limit before the picker opens, as "Up to [SIZE]".
   - Severity major. Verdict CHANGE.

6. Line 5: "The one decision on open is 'record now'."
   - Objection. `Shell.md` line 7 says sign-in lands on the Inbox when its count is above 0. The phone spec lands on Record for everyone.
   - Evidence. Rule 20. On the sample day Maya has 3 proposals that are 2 days old (D1). The "quick review" half of rule 9 is her job that morning.
   - Alternative. The phone follows the shell. It opens on the Inbox when the count is above 0, and on Record when it is 0.
   - Severity major. Verdict CHANGE.

7. Line 21: "Each needs a wide screen or long typing, so the row says 'Open on a laptop or iPad to edit'."
   - Objection. Editing a proposal is an owner and a date. Both are native pickers on a phone and need no typing.
   - Evidence. Scenario: Maya sees "due 10 Dec" on her phone and knows Daniel is away that day. She accepts a wrong date or leaves the proposal for a third day. The sentence also repeats on every row (rule 8).
   - Alternative. "Edit" in the quote sheet with 2 selects. Cut the sentence from the rows.
   - Severity minor. Verdict CHANGE.

8. Line 23: "Done text 'Saved. Tasks will be ready in a few minutes.'"
   - Objection. The time is a promise the server may not keep, and the phone has no way to tell her when it is ready.
   - Evidence. `FACTS-A.md` line 55 has a slow case of 58 minutes for 42 minutes of audio. Line 73 of the spec admits there are no push notifications.
   - Alternative. Use the server's measured speed, such as "Ready in about 1 minute", and add "We will email you" when email is set up.
   - Severity minor. Verdict CHANGE.

9. Line 16: "Full screen with time, level and Stop."
   - Objection. The phone has no Pause. `Record.md` line 20 keeps Pause "because a client may ask to go off the record", and that reason is the same on a phone.
   - Alternative. Add "Pause" as a second, quieter button above "Stop and save".
   - Severity minor. Verdict CHANGE.

10. Line 29: "Project | Select | Where the note goes | Last used".
    - Objection. One tap records into the last project. The spec has no way to move a memo that went to the wrong one.
    - Evidence. Scenario: Maya's last project was Meridian, and her next memo is about Hiring. The memo and its tasks land in Meridian, and its members can read them.
    - Alternative. The done screen names the project, "Saved to Meridian patient portal", with the link "Move".
    - Severity minor. Verdict CHANGE.

11. Lines 28 to 35, controls table.
    - Objection. The table gives sizes for the buttons and none for the 2 selects and the consent row.
    - Evidence. Rule 10 asks for 44 points on every touch target.
    - Alternative. State 44 px for each.
    - Severity minor. Verdict CHANGE.

## What the designer got right

- Capture and quick review only, with no editor and no settings (line 9), as rule 9 asks.
- Upload as a full path with its own progress row (line 17).
- The text after a lock, "Recording stopped at 18:20 when the phone locked. 18 minutes are saved." (line 23). It says what was lost and what was kept.
- Priya's empty text, "Nothing waits for you. 1 task was added for you." with Undo (line 48).
- The rival row is fair. I opened `phone-01-home.png`, and Orbit's dock has 6 entries and its rows read "You were assigned a task" with no task name.
- The row admits that Orbit's native app with push is better (line 73).
