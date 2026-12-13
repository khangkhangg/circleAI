# Critique of `_cross-C.md`, and problems across section C

Critic for section C, 2026-12-03. Part 1 has objections to the spec `design/specs/_cross-C.md`, by its line numbers as read at 05:18. Part 2 has problems that cross specs. R03, R04, R05 and R07 are the research files 03, 04, 05 and 07.

## Part 1. The spec `_cross-C.md`

1. Line 27: "| Read transcript and play audio | Project members | Yes | Yes | Only when shared |".
   - Objection. Ruling D11: "Guests never get transcripts or full audio."
   - Alternative. The guest cell reads "No. Quotes and 10-second clips of items the guest may see."
   - Severity blocker. Verdict CHANGE.

2. Line 30: "| Change privacy settings, read the audit log, export | Yes | No | No | No |". Line 32: "No row gives private data to more roles than the base app does (rule 19)."
   - Objection. The export row gives the owner every 1:1 note, and line 28 says a 1:1 is for "Only its 2 people". Line 32 also tests the wrong thing. Rule 19 is not about the base app.
   - Evidence. Rule 19 and ruling D12. See `critique/PrivacySettings.md` item 2.
   - Alternative. Split the row. "Export" gets the note "without 1:1 notes". Reword line 32 to "No row gives a 1:1 or a transcript to a person outside rule 19."
   - Severity blocker. Verdict CHANGE.

3. Lines 38 to 42, click counts.
   - Objection. 5 of the cells disagree with rulings D4 and D20.
   - Evidence. D4 and `FACTS-A.md` lines 131 to 142: record is 4 clicks and not 3. Meeting to tasks is 14 and not 12. Self-host first run is 2 and not 1. D2 counts naming 4 speakers as 4 clicks in a series, and the table counts 8. D20 says Orbit's reusable link is "3 clicks for 8 people", and the table says 15 clicks for 5. D20 says Paca's revert "sits on the open task", and the table says the activity log.
   - Alternative. Copy the counts from `FACTS-A.md` section 10 and cite it, so one table exists.
   - Severity major. Verdict CHANGE.

4. Line 23: "| Confirm speakers | In own notes | Yes | The person who recorded | No |". Line 87: "The lead should rule on this."
   - Objection. Rulings D2 and D15 have ruled. "Any member who spoke can tap 'This is me'."
   - Alternative. Add the row "Name my own voice: any member who spoke". Cut line 87.
   - Severity major. Verdict CHANGE.

5. Line 15: "It is open by default at 1440 and closed at 1024 ... (rule 13, ruling 19)."
   - Objection. Ruling D8 says a click opens the panel, and only the Inbox opens by itself. The ruling number is also wrong.
   - Alternative. "A click opens it. The Inbox opens with the first row selected (D8)."
   - Severity major. Verdict CHANGE.

6. Line 13: "'Waits for speaker check' ... 'Undone', 'Declined'."
   - Objection. The state words do not match D15, and 3 states that the rulings need are missing.
   - Evidence. D15 uses "Draft, waiting for names". D3 needs "Accepted by Maya". D12 needs "From a private 1:1". D18 needs "Full audio deleted". The critic for section A asked for one table of states (`critique/_cross-A.md` item 1).
   - Alternative. One table of states, shared with section A, with each word and who can act on it.
   - Severity major. Verdict CHANGE.

7. Line 7: "A quote chip shows the quote, the speaker and the clock time, and plays a 10-second clip".
   - Objection. The 3 specs give the chip 3 jobs. `MeetingNote.md` line 35 opens the panel and plays. `Inbox.md` line 40 plays only. The line also has no rule for a guest, a person outside a 1:1, or a deleted clip.
   - Alternative. One rule: the chip opens the proof and makes no sound, and "Play 10 seconds" plays. A guest gets the quote and the clip without the lines around it. A person outside a 1:1 gets "From a private 1:1".
   - Severity major. Verdict CHANGE.

8. Line 56: "`RecordButton` | Header button with a dot icon". Line 66: "Section C needs 'Record' and 'Review' in it".
   - Objection. Ruling D6 puts Record in the sidebar, and line 50 of the same file says so. Ruling D22 names the bar entries "Inbox, Record, My tasks".
   - Alternative. "Sidebar button", and "Inbox", "Record", "My tasks".
   - Severity minor. Verdict CHANGE.

9. Line 50: "The C15 sample shows item 1 at 'Tue 1 Dec, 10:06', but `FACTS-A.md` puts it at 10:14".
   - Objection. Ruling D9 sets 10:06, and `FACTS-A.md` line 62 now says 10:06. See `critique/FACTS-C.md` item 1.
   - Alternative. Cut the request to section B.
   - Severity minor. Verdict CUT.

10. Line 84: "All rival screenshots are dark theme, so no light-theme comparison exists."
    - Objection. This is no longer true.
    - Evidence. `research/shots/paca-live/` holds 4 light-theme images: `first-run-1440.png`, `first-run-1024.png`, `sign-in-1440.png` and `sign-in-1024.png`. I opened the 2 at 1440. The critic brief prefers live shots. R07 still says "No screenshots exist", so that file is out of date, and the lead should know.
    - Alternative. Use the live images in the Onboarding rival row. Line 83 says 5 screenshots were opened. The rival rows name 5 more that were trusted by file name.
    - Severity minor. Verdict CHANGE.

11. Line 10: "One primary button per screen (rule 8). In lists it sits in the side panel for the selected row".
    - Objection. After D8 the panel of the meeting note starts closed, so the note has no primary button once the speakers are confirmed.
    - Alternative. The primary button sits on the selected row when the panel is closed. This also settles `critique/Inbox.md` item 4 for the phone.
    - Severity minor. Verdict CHANGE.

## Part 2. Problems across specs

12. No spec says how a person is told.
    - Objection. Ruling D16 removed the bell. Section C has 6 moments when a person must learn something, and each spec handles them alone or not at all.
    - Evidence. Processing ended (`Record.md` line 22 puts the text on a page she has left). A proposal waits for me (`Inbox.md`). A lead accepted a task for me (D3). A task was shared with a guest (D17). A recording started (D13). An invite was sent. `FACTS-A.md` lines 39 to 40 give emails for 2 of them.
    - Alternative. One table in `_cross-C.md` with the columns "Moment", "Who is told", "In the Inbox", "By email" and "Words". The data map in `PrivacySettings.md` then lists email as a place data goes.
    - Severity major.

13. The 1:1 is not private from start to end.
    - Objection. Ruling D12 needs 5 things, and the specs hold 2. They have the note type before recording and the no-access text. They miss the second person at the start, the row "From a private 1:1", and the export.
    - Evidence. `critique/Record.md` item 4, `critique/Inbox.md` item 10, `critique/PrivacySettings.md` item 2.
    - Alternative. One 1:1 flow in `_cross-C.md` that walks the sample of Mon 30 Nov (`FACTS-A.md` lines 94 to 100) through all 6 screens.
    - Severity blocker.

14. A recording has no title and no series.
    - Objection. Ruling D2 carries names across a series. No screen in section C makes or picks a series.
    - Evidence. `critique/Record.md` item 6. `FACTS-A.md` line 50 defines the series, and `FACTS.md` line 50 gives the title.
    - Alternative. The "Title" field in the Record popover, filled in advance from project, weekday and hour.
    - Severity major.

15. What "audio deleted" means differs across 3 specs.
    - Objection. `MeetingNote.md` line 59 turns the clip off. `PrivacySettings.md` line 24 says transcripts and quotes are kept and is silent on clips. Ruling D18 keeps clips.
    - Alternative. One sentence used in all 3: "Full audio is deleted after 30 days. The 10-second proof clips stay, unless the admin picks 'Delete clips too'."
    - Severity major.

16. The guest path has 3 doors.
    - Objection. `Onboarding.md` line 34 invites a guest from a dialog. Ruling D11 names "Share with guest" on an item. `FACTS-A.md` line 40 has "Tell Lukas". Ruling D17 allows one email.
    - Alternative. One door, on the project or the item, owned by section A. Section C draws only what the guest sees after the email.
    - Severity major.

17. Processing time is treated as 6 minutes everywhere.
    - Objection. 4 specs word their states for a 6-minute wait. `FACTS-A.md` line 55 has a 58-minute case.
    - Evidence. `MeetingNote.md` line 5 ("6 minutes after a meeting"), `PhoneCapture.md` line 23 ("in a few minutes"), `Record.md` line 17, `Onboarding.md` line 23.
    - Alternative. Every waiting text uses the speed that the data check measured on this server.
    - Severity minor.

18. Line 72: "I did not open any web page for this section."
    - Objection. Two claims about products outside the 2 rivals have no source in R03.
    - Evidence. "Granola ... starts from the calendar with no clicks" (`Record.md` line 70). "The keys are `J`, `K`, `A` and `D`, as in Orbit's lists" (`Inbox.md` line 44), where R04 line 41 gives `A` to the assignee menu.
    - Alternative. Cite or cut each.
    - Severity minor.

## What the designer got right

- One proposal row and one quote chip for the note, the inbox and the phone (lines 7 to 8). A builder writes each once.
- No hover-only control, and 44 px row buttons on iPad and phone (line 11).
- The data line on every note header (line 12).
- The list of words that never show: "diarization", "segment" and "pipeline" (line 13).
- The widths add up. A 64 px rail, a 560 px list and a 400 px panel make 1024 (`DESIGN-SYSTEM.md` line 185).
- Section 6 says plainly what was not verified. It names the iPad lock and the phone screen lock as untested.
- Line 44 marks every rival count as an estimate.
- The outside sources in section 5 match R03. I checked the Granola, Asana and Circleback lines against R03 lines 25, 36 and 32.
