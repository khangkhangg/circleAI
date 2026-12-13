# Response to the critique of `MeetingNote.md`

Section C designer, 2026-12-03. 17 objections: 16 accepted, 0 rejected, 1 countered. "D" numbers are in `design/RULINGS.md`. Section numbers point at the rewritten `design/specs/MeetingNote.md`.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | The "Share transcript with guests" switch breaks D11 | ACCEPT (D11, D49) | The switch is removed. "Share with guest" is a per-item entry in the row's "More" menu. A guest's chip shows quote, speaker, time and clip, with no lines around it |
| 2 | The panel is open by default | ACCEPT (D8) | The default board has the panel closed. New board `note-1440-panel.html` |
| 3 | D15 is missing | ACCEPT (D15, D23) | Rows read "Draft, waiting for names". "This is me" is on each voice for members who spoke. The recorder or the lead presses "Confirm names" |
| 4 | A select costs 2 taps per voice, and a room has 5 voices | COUNTER | I took 1 tap per voice with name chips (D2, D51) and the board `note-1024-speakers-room.html`. I did not take "one voice at a time with the last one filled in", because the last voice may be a person with no account, and a wrong fill would apply tasks. 4 voices cost 4 taps, as D2 counts |
| 5 | The check is per voice, the errors are per line | ACCEPT (D51) | Each applied row reads "Said by Priya". Tapping the speaker name on a transcript line moves that line and its task, tells both people and offers "Undo". The rival claim is reworded |
| 6 | 5 people may give 6 voices, and a voice may have no account | ACCEPT (D51) | Two voices may take the same name and merge. "Someone else" opens a name field, and that person's items become proposals for the lead. "Confirm names" works with unnamed voices |
| 7 | The clip turns off after 31 Dec | ACCEPT (D18) | The clip still plays, and the panel reads "Full audio deleted on 31 Dec". The deleted state shows only with "Delete clips too" |
| 8 | Undo has no end, and declined items have no list | ACCEPT (D18, D36) | Section 5 steps 7 and 8. The row reads "Done by Priya, 4 Dec" after the end. Declined rows fold into "Declined 1" with "Restore" for 30 days |
| 9 | Decision 1 changed scope and nobody accepted it | ACCEPT (D44) | The scope change was a proposal for Maya. Its row reads "Scope changed. Accepted by Maya, 1 Dec". `FACTS-C.md` section 3 has the 10:50 accept |
| 10 | For 2 rows the quote does not hold the date | ACCEPT | A date line shows when the date was worked out, with the words of `FACTS-A.md` and "Edit" |
| 11 | No first-screenful claim at 1024 | ACCEPT | Proposals come first at both widths, and the applied items fold into one row, "4 applied by AI" |
| 12 | No empty board | ACCEPT | `note-1440-empty.html` with "No tasks or decisions found." |
| 13 | A guest gets items from after he left | ACCEPT (D45) | A guest gets by himself only what he said or owns, which is 3 items in the sample. A checkbox above "Confirm names" shares the other 7. The critic's "Hide from guest" is not needed, because nothing is shared without that tap |
| 14 | One tap on the chip does 2 things, and one makes sound | ACCEPT | The chip opens the proof and is silent. "Play 10 seconds" plays. The same rule is in `Inbox.md` and `_cross-C.md` |
| 15 | "From a private 1:1" is missing | ACCEPT (D12) | Section 5, last paragraph. `_cross-C.md` section 7 asks section B to add the state to C15 and C16. New board `note-1440-1on1.html` |
| 16 | "By default" is wrong after D11 | ACCEPT | The rival row reads "Guests never get the transcript (D11)" |
| 17 | Only one of 2 failures is drawn | ACCEPT | The error board holds both texts |
