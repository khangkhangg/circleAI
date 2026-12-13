# Critique of `Record.md`

Critic for section C, 2026-12-03. Line numbers are those of `design/specs/Record.md` as read at 05:18. R03, R04 and R05 are the research files 03, 04 and 05. Rulings D6 and D7 are met (sidebar button, 56 px bar), so they are not argued here.

1. Line 30: "Sound | Radio, 2 choices | Adds the browser's tab picker | This microphone". Line 45: "`record-1024-popover.html`".
   - Objection. Ruling D14 is not in the spec. No board shows the popover in a browser that has no tab sound, and the 1024 board is the iPad board.
   - Evidence. D14 says "Other browsers get microphone or upload, and the Record panel says so before recording". Chrome's own page lists Firefox and Safari as not supported for its tab-audio controls (https://developer.chrome.com/docs/web-platform/screen-sharing-controls). Safari on iOS has no screen capture at all before version 27 (https://caniuse.com/mdn-api_mediadevices_getdisplaymedia). `PERSONAS.md` gives Maya an "iPad in meetings". On her iPad the second radio choice cannot work.
   - Alternative. Where tab sound is missing, the second choice is replaced by one sentence, "Tab sound works in Chrome and Edge on a computer. Here you can use the microphone or upload a file." Add the board `record-1024-popover-ipad.html`. Add the same sentence for a call in a desktop app.
   - Severity blocker. Verdict CHANGE.

2. Line 48: "`record-1440-error-mic.html`" is the only capture error.
   - Objection. The most likely failure of the sample meeting has no state. Chrome shares a tab's sound only when the user ticks a checkbox in Chrome's picker.
   - Evidence. Chrome's page says the user ticks a checkbox to share audio, and a page cannot force it (same URL as item 1). MDN says the stream "might contain no audio track" even when the page asks for one (https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia). Scenario: Maya picks the Meet tab and leaves the box empty. Her headphones keep the other 4 voices out of her microphone (`FACTS-A.md` line 51). The level meter still moves with her own voice. After 42 minutes the transcript holds 1 speaker, and items 6 and 7 from Lukas do not exist.
   - Alternative. Check the stream at the start. With no sound track, do not start, and say "This tab shares no sound. Choose the tab again and tick 'Also share tab audio'." Show 2 level meters in the bar, named "You" and "Call", and say "No sound from the call" after 10 silent seconds. Add the board `record-1440-error-tab-sound.html`.
   - Severity blocker. Verdict CHANGE.

3. Line 68: "The bar shows on every page, which answers the notice lawsuits (S4)."
   - Objection. Ruling D13 is not in the spec, and this claim is wrong. Only the recorder sees the bar.
   - Evidence. R03 line 79 says Granola was sued "because other people get no notice". D13 asks for the in-app notice "Maya is recording" and for "one line to paste into the call chat". The spec has neither. `FACTS-A.md` line 36 already has Daniel, Priya and Tomás getting the notice at 10:00. The popover has no list of people, so the spec does not say who gets it.
   - Alternative. Add the notice to project members who have CircleAI open and to the people of the series. After the start the popover shows "Tell the call: This meeting is recorded for notes." with the button "Copy". Change the rival claim to "People in the meeting are told (D13)". Add a board for Priya's view of the notice.
   - Severity blocker. Verdict CHANGE.

4. Line 29: "Note type | Select with Meeting, 1:1, Voice memo | Template and who can read the note | Meeting".
   - Objection. A 1:1 has no field for the other person. Ruling D12 says a 1:1 is private end to end, but the reader list is unknown until someone names the voices.
   - Evidence. Rule 19. Scenario: Maya records her 1:1 with Priya on Mon 30 Nov (`FACTS-A.md` line 94). During the 6 minutes of processing the note has 1 known reader. If Maya then names the second voice "Tomás" by mistake, Tomás can read a private note. The default "Meeting" has a second risk. If Maya forgets the select, the project can read her 1:1. `FACTS-A.md` line 145 counts 7 clicks for a 1:1, so section A already expects extra steps that this spec does not draw.
   - Alternative. When the type is 1:1, show a required select "With". The note is closed to everyone else from the first second. The select remembers the last type for the same weekday and hour. Add the board `record-1440-popover-1on1.html`.
   - Severity blocker. Verdict CHANGE.

5. Line 9: "so she starts in 3 clicks". Line 70: "CircleAI needs 3."
   - Objection. Ruling D4 and `FACTS-A.md` line 131 say 4 clicks. The sample meeting used tab sound, which costs more.
   - Evidence. Count for the meeting every board uses: open the popover (1), choose "Microphone and a browser tab" (2), tick consent (3), "Start recording" (4). Chrome's picker then adds the tab, the sound checkbox and "Share".
   - Alternative. Write 4, and add "plus the browser's own tab picker". Remember the Sound choice for the series, so a weekly call costs 3 clicks from its second week.
   - Severity major. Verdict CHANGE.

6. Line 22: "Bar text 'Recording 12:34 Meridian weekly sync, microphone and tab audio'".
   - Objection. The popover has Project, Note type, Sound and consent (lines 28 to 31). Nothing sets the title or the series, so the bar cannot show "Meridian weekly sync" at 12:34.
   - Evidence. Ruling D2 carries speaker names across a meeting series. `FACTS-A.md` line 50 defines the series as "every Tuesday at 10:00". Without a link from a recording to its series, D2 has no data, and Maya names 4 speakers at 2 taps each every week (`FACTS-A.md` line 133).
   - Alternative. Add one field "Title", filled in advance with the series that fits the project, weekday and hour ("Meridian weekly sync, Tuesdays 10:00"). It costs 0 clicks when the guess is right. With no match the title is "Meeting, 1 Dec" and she can rename it later.
   - Severity major. Verdict CHANGE.

7. Line 39: "'Stop and save' asks nothing".
   - Objection. "Pause" and "Stop and save" sit side by side in a 56 px bar, and a wrong tap cannot be taken back.
   - Evidence. Scenario: on her iPad Maya means to tap "Pause" when Lukas asks to go off the record at 10:20, and taps "Stop and save". The recording ends. The second half becomes a second note, the speakers are named twice, and the 7 items split over 2 notes. Rule 4 asks for one-click undo on AI changes, and the user's own costliest tap has none.
   - Alternative. Keep 1 tap and no dialog. After the tap the bar reads "Stopped at 20:14" with the button "Resume" for 10 seconds, then processing starts. Put "Pause" beside the timer and "Stop and save" at the far end of the bar.
   - Severity major. Verdict CHANGE.

8. Lines 54 to 58, edge cases.
   - Objection. The list covers a dropped connection only. A web page loses the recording when the tab closes, the page reloads or the laptop lid shuts. The call tab can also close while the recording runs.
   - Evidence. `PhoneCapture.md` line 23 has the text "Recording stopped at 18:20 when the phone locked. 18 minutes are saved." The desktop spec has no such state. Scenario: Maya closes the lid to change rooms at 10:25. Nothing tells her that the rest of the meeting was not recorded.
   - Alternative. Ask before the tab closes ("A recording is running. Leave and stop it?"). On return show "Recording stopped at 25:10 when this tab closed. 25 minutes are saved." When the call tab closes, the bar says "The call tab closed. Recording the microphone only."
   - Severity major. Verdict CHANGE.

9. Line 18: "Recordings page | List uploads and their state".
   - Objection. This page has no entry in the shell, and `NotesList.md` already lists recordings with their state.
   - Evidence. `Shell.md` lines 15 to 16 list Record, Inbox and My tasks, and no "Recordings". `NotesList.md` line 38 has the row "Recording, Thu 3 Dec, 09:12", and line 36 has the board `notes-processing`. Rule 8 asks for fewer blocks. Two lists of the same 25 recordings will disagree.
   - Alternative. Cut the Recordings page and `record-1440-recordings-empty.html`. The processing steps show in the notes list row and at the top of the note.
   - Severity major. Verdict CUT.

10. Line 22: "Steps 'Writing the transcript', 'Finding tasks and decisions', 'Waits for speaker check'. Done text 'Ready. Name 4 speakers'".
    - Objection. The words do not match ruling D15 ("Draft, waiting for names"). The third step is a person's job, not a processing step. Maya also has no way to learn that it is ready once she leaves the page, because D16 removed the bell.
    - Evidence. `FACTS-A.md` line 55 gives a slow case of 58 minutes for the same meeting on a server with no GPU. Her next call is at 11:00 (line 37).
    - Alternative. Use 2 steps and the done text "7 drafts. Name 4 speakers". Show a time from the server's measured speed, such as "About 6 minutes left". When it ends, the recorder gets one Inbox row "Name 4 speakers: Meridian weekly sync".
    - Severity major. Verdict CHANGE.

11. Lines 54 to 58: no case for 2 people who record the same meeting.
    - Objection. Daniel and Maya can both press Record on the same call. The result is 2 notes and 8 automatic tasks in place of 4.
    - Evidence. Rule 4. Line 39 says the bar replaces the Record button only for the person who records.
    - Alternative. While Maya records, other members' popover opens with "Maya is recording Meridian weekly sync" and the quiet button "Record anyway".
    - Severity major. Verdict CHANGE.

12. Line 17: "The bar says 'Saving 64%'".
    - Objection. Line 39 says the audio "is already uploaded in 10-second pieces". At the stop at most 10 seconds are left, so a percent has nothing to count.
    - Alternative. Show the percent only for a file upload and for pieces saved while offline.
    - Severity minor. Verdict CHANGE.

13. Line 28: "Project | Select | Where the note is filed | Current project".
    - Objection. Sign-in lands on the Inbox (`Shell.md` line 7), which has no current project.
    - Alternative. Use the last project she recorded into, as `PhoneCapture.md` line 29 does.
    - Severity minor. Verdict CHANGE.

14. Line 31: "Consent | Checkbox | Enables the button | Off".
    - Objection. The phone hides the checkbox for a voice memo (`PhoneCapture.md` line 23). The desktop spec does not say, so 2 builders will differ.
    - Alternative. State one rule for both, and see `PhoneCapture.md` item 2 in this critique for the risk.
    - Severity minor. Verdict CHANGE.

15. Line 56: "Long titles cut with '…' in the bar after 40 characters."
    - Objection. At 1024 with text 40% longer, the timer, a 40-character title, the sound source and 2 buttons do not fit one 56 px line.
    - Alternative. At 1024 the bar drops the sound source, which the note header already states.
    - Severity minor. Verdict CHANGE.

16. Line 70: "Granola does one thing better. It starts from the calendar with no clicks".
    - Objection. No source backs this. `_cross-C.md` line 72 says no web page was opened, and R03 line 25 says nothing about a calendar start.
    - Alternative. Cite a source or cut the sentence. Line 15 also calls Orbit's composer dock "the same pattern" as a popover. R04 line 227 names the dock as the model for a floating panel on every page, so it is the model for the bar.
    - Severity minor. Verdict CHANGE.

## What the designer got right

- A popover and not a page (line 74). Maya stays on her agenda doc.
- No live transcript and no waveform (line 20). Neither changes a decision.
- "Stop and save" with no dialog is the right aim. Item 7 keeps it and adds a way back.
- The guest board with no Record button (line 49).
- The words of the consent checkbox state a fact the recorder can know.
- The rival row is honest that neither Orbit nor Paca records (R04 line 208, R05 line 125).
