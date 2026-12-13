# Critique of `MeetingNote.md`

Critic for section C, 2026-12-03. Line numbers are those of `design/specs/MeetingNote.md` as read at 05:18. R03 and R04 are the research files 03 and 04.

1. Line 36: "Share transcript with guests | Switch in the 'More' menu | Shows transcript and audio to guests | Off".
   - Objection. Ruling D11 says "Guests never get transcripts or full audio". The switch breaks it.
   - Evidence. D11. `FACTS-A.md` line 60 says Lukas sees 10 items with quotes and "No transcript". Line 35 also opens the transcript panel from a quote chip, and the spec does not say what a guest's chip does.
   - Alternative. Cut the switch. Add the per-item action "Share with guest" that D11 names. For a guest the chip shows the quote, speaker and time and plays the clip, with no lines before or after.
   - Severity blocker. Verdict CUT.

2. Line 40: "The panel is 440 px and open at 1440." Line 44: "`note-1440-default.html` (confirmed, panel on 10:27)".
   - Objection. Ruling D8 says a click opens the panel, and "The Inbox is the one exception".
   - Evidence. D8.
   - Alternative. The default board shows the panel closed. Add `note-1440-panel.html` for the open state. The primary button then needs a home on the selected row, because `_cross-C.md` line 10 puts it in the panel.
   - Severity major. Verdict CHANGE.

3. Line 46: "(7 rows say 'Waits for speaker check')". Lines 30 to 32.
   - Objection. Ruling D15 is not in the spec. Its words are "Draft, waiting for names", and "Any member who spoke can tap 'This is me'". The spec has neither.
   - Evidence. D15. `FACTS-A.md` line 38 uses the ruling's words.
   - Alternative. Use the ruling's words on rows, in the processing step and in the notes list. Add "This is me" to each unnamed chip for members who open the note. Say who may press "Confirm speakers" when Priya has named herself and Maya has not opened the note.
   - Severity major. Verdict CHANGE.

4. Line 30: "Speaker name | Select per chip | Who a voice is | Empty. The recorder's microphone is set to them".
   - Objection. A select costs 2 taps per voice. Ruling D2 and `FACTS-A.md` line 132 count 1 tap per voice in a series. The second sentence is true only with 2 separate sound channels.
   - Evidence. D2 says the recorder is named without a tap "only when microphone and tab audio arrive as separate channels". `FACTS-A.md` line 53 says a meeting in a room has 5 voices to name. Maya's iPad has no tab sound (`Record.md` item 1 of this critique), so her iPad meetings are always the 5-voice case.
   - Alternative. Show one voice at a time. "Who is this?" plays the sample on tap and shows the remaining series names as buttons. A tap on a name moves to the next voice, and the last voice is filled in. That is 3 taps for 4 voices. Add the board `note-1024-speakers-room.html` with 5 unnamed voices.
   - Severity major. Verdict CHANGE.

5. Line 69: "Nothing changes before a person confirms the speakers (S20)."
   - Objection. The check is per voice, and the errors in S20 are per line. Maya hears one 5-second sample per chip. She cannot hear that one line was put on the wrong voice.
   - Evidence. R03 line 74: "Circleback says speaker errors of 11 to 13% lead to wrong owners". Scenario: the line at 10:16 is Tomás, and the speaker split puts it on Priya's voice. Maya confirms 5 correct chips. Task 4 is applied to Priya with the badge "Applied by AI". The check gave false comfort.
   - Alternative. Each applied row shows the speaker's name beside the quote, with the 1-tap action "Not Priya". It moves the task and tells both people. Reword the claim to "A person names every voice, and each task shows whose voice it came from".
   - Severity major. Verdict CHANGE.

6. Line 16: "Strip of 5 chips." Line 30.
   - Objection. The spec assumes that 5 people give 5 voices, and that every voice is a CircleAI user.
   - Evidence. The same S20 error rate. Scenario 1: Lukas's weak line splits into 2 voices, so the strip has 6 chips. Scenario 2: a clinic IT person joins the call and has no account. The select lists people only, so Maya cannot name that voice. The spec does not say whether "Confirm speakers" works with an unnamed chip, so the 4 automatic changes may be stuck.
   - Alternative. Two chips may take the same person. The list ends with "Someone not in CircleAI" and a name field. "Confirm speakers" works with unnamed voices, and their items stay drafts.
   - Severity major. Verdict CHANGE.

7. Line 59: "After 31 Dec the clip is off and reads 'Audio deleted on 31 Dec'."
   - Objection. Ruling D18 says the timer "removes full audio and keeps the 10-second proof clips, unless the admin picks 'Delete clips too'".
   - Alternative. After 31 Dec the clip still plays, and the player in the panel reads "Full audio deleted on 31 Dec". The "deleted" clip state shows only when the admin chose "Delete clips too".
   - Severity major. Verdict CHANGE.

8. Line 34: "Undo | Button | Reverts an applied change". Line 24: "Decline".
   - Objection. Ruling D18 gives Undo an end and gives declined items a "Declined" list for 30 days. The spec has no end state and no list.
   - Evidence. `FACTS-A.md` line 44: on Fri 4 Dec Priya marks task 1 done. The row then has no Undo, and the spec does not say what it shows.
   - Alternative. The row reads "Done by Priya, 4 Dec" in place of Undo. Declined rows fold into one line under the list, "Declined 1", with "Restore". That keeps a fourth tab out of the Inbox (rule 8).
   - Severity major. Verdict CHANGE.

9. Line 18: "Decisions | Read 3 decisions | Rows with quote".
   - Objection. Decision 1 changed the project scope, and nobody accepted it.
   - Evidence. `FACTS.md` line 42 says insurance card upload moved to phase 2 on 2026-12-01 and "came from meetings". `FACTS-C.md` line 30 says a guest, Lukas, said it. Rule 4 lets the AI act alone only on "the speaker's own item". A scope line is not Lukas's own item. The 7 items do not hold it, and the Inbox shows 3 proposals.
   - Alternative. The lead rules on one of two paths. Path 1: a decision that changes scope is a proposal for the project lead, which makes 4 proposals in `FACTS.md`. Path 2: the decision row says "Scope changed by Maya, 1 Dec" with Undo, and a person made the change.
   - Severity major. Verdict CHANGE.

10. Line 17: "Rows with badge, quote, actions (rules 5, 13)".
    - Objection. For 2 of the 7 rows the quote does not hold the date. The row needs one more line that says how the AI got it.
    - Evidence. Item 7: Lukas says "the twenty-first", and the proposal says 22 Dec. `FACTS-A.md` line 58 already gives the row text "Lukas named Mon 21 Dec. The AI proposes the next day." Item 5: "next Thursday" said on a Tuesday can mean 3 Dec or 10 Dec, and line 59 gives "next Thursday: Thu 10 Dec". The spec has neither line. Proposal ruling 9 says "code resolves dates", and rule 5 asks for proof.
    - Alternative. Add a date line to `ProposalRow`, shown only when the date is worked out and not spoken.
    - Severity major. Verdict CHANGE.

11. Line 9: "At 1440 it shows the title, the line ... and all 7 rows."
    - Objection. The spec makes no first-screenful claim for 1024, which is one of the 2 full layouts (rule 9).
    - Evidence. Rule 20. At 1024 the list is 560 px (line 40) and the buttons move under the title (line 58). 7 rows of about 96 px need 672 px. An iPad in landscape is 768 px high before the browser bar, the 56 px page header and the speaker strip. Maya sees 4 or 5 rows, and the 3 that wait for her (items 5, 6, 7) are the last 3.
    - Alternative. At both widths the proposals come first. The applied items fold into one row, "4 applied by AI", that opens on a tap. Her decision is on screen with no scroll.
    - Severity major. Verdict CHANGE.

12. Lines 44 to 51, state boards.
    - Objection. No board shows a note where the AI found nothing. The critic brief asks for an empty state.
    - Evidence. Line 55 covers 1 task. A voice memo with one idea, or a 1:1 with no promise, has 0 tasks and 0 decisions.
    - Alternative. `note-1440-empty.html`: "No tasks or decisions found." with the summary and the transcript link. The header line is left out.
    - Severity major. Verdict CHANGE.

13. Line 49: "`note-1440-guest.html` (Lukas, quotes but no transcript)".
    - Objection. D11 gives a guest the items of a meeting where the guest spoke. The spec has no answer for the part of a meeting after the guest left.
    - Evidence. Rule 19. Scenario: Lukas leaves at 10:36 and the team talks for 6 more minutes about a 2-week overrun. Lukas spoke in the meeting, so the items and the summary from those minutes reach him.
    - Alternative. "Confirm speakers" states the result, such as "Lukas Brandt (guest) will see 7 tasks, 3 decisions and the summary", and each row has "Hide from guest". This needs a ruling by the lead, because D11 does not cover it.
    - Severity major. Verdict CHANGE.

14. Line 35: "Quote chip | Button | Opens the panel at that line, plays the clip".
    - Objection. One tap does 2 things, and one of them makes sound. `Inbox.md` line 40 gives the same chip a different job.
    - Evidence. Scenario: Maya reads a quote on her iPad in her 11:00 call, and 10 seconds of the last meeting play aloud. The critic for section A raised the same point (`critique/_cross-A.md` item 4).
    - Alternative. The chip opens the proof. The "Play 10 seconds" button in the panel plays it. Use the same rule in the Inbox and on the phone.
    - Severity minor. Verdict CHANGE.

15. Line 24: "A 1:1 says 'Private to you and Priya'."
    - Objection. Ruling D12 also needs the state "From a private 1:1" for people outside the 2. Section C owns `QuoteChip` and `ProposalRow`, and neither spec lists it.
    - Evidence. `FACTS-A.md` line 100.
    - Alternative. Add the state to both components and one board.
    - Severity major. Verdict CHANGE.

16. Line 69: "Guests get no transcript by default, which Asana had to warn about (S26)."
    - Objection. After D11 the words "by default" are wrong.
    - Alternative. "Guests never get the transcript (D11)". The Orbit comparison in line 67 is fair. I opened `web-docs-page.webp`, and "Meeting notes" is a plain page in the tree.
    - Severity minor. Verdict CHANGE.

17. Line 48: "`note-1440-error.html` ('The transcript failed. The audio is safe. Try again.')".
    - Objection. Only one of 2 failures is drawn. The transcript can succeed while the task step fails.
    - Alternative. A second text, "The transcript is ready. Finding tasks failed. Try again.", on the same board.
    - Severity minor. Verdict CHANGE.

## What the designer got right

- Tasks before the summary (line 9), backed by R03 line 77.
- The data line "Local models" in the header (line 15).
- No sentiment, talk-time charts or topic lists (line 22).
- The no-access text "This note is private to 2 people." (line 50).
- "Renaming a speaker later asks 'Move Priya's 1 applied task too?'" (line 40).
- The rival row names the one thing Orbit does better (line 71).
