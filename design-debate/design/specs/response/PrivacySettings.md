# Response to the critique of `PrivacySettings.md`

Section C designer, 2026-12-03. 11 objections: 9 accepted, 0 rejected, 2 countered. "D" numbers are in `design/RULINGS.md`. Section numbers point at the rewritten `design/specs/PrivacySettings.md`.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | The table does not list every place, so the status line is false | COUNTER (D48) | I added the rows "Email", "Proof clips", "Unsent audio on a member's device" and "Export files", so the table has 9 rows. I kept the status line "Local models, no data leaves this server". D48 keeps meeting content out of every email so that this line stays true, and the email row says what does leave |
| 2 | The owner's export holds every 1:1 transcript | ACCEPT (D47) | The export skips 1:1 notes and says "4 private 1:1 notes are not included". The page adds the sentence about who can read the disk and the backups |
| 3 | One address field cannot serve 2 models, and the warning names transcripts only | ACCEPT | 2 address fields. The warning reads "Audio and transcripts will leave this server." and the button names both |
| 4 | The timer text does not say that clips stay | ACCEPT (D18) | The note reads "Transcripts, quotes and the 10-second proof clips are kept." with the checkbox "Delete clips too" |
| 5 | No board for the hosted version | ACCEPT (D41) | Board `privacy-1440-hosted.html`. The rival row now says why Orbit has 2 settings areas |
| 6 | No way to delete one recording now | COUNTER | I added "Delete this recording" to the note's "More" menu, with a dialog and an audit row. I did not give it to every recorder. `_cross-A.md` section 4 gives it to the owner, an admin and the lead, and lets a speaker ask. This is question 7 for the lead |
| 7 | A shorter timer destroys audio with no way back | ACCEPT | A dialog, "12 recordings lose their audio tonight. This cannot be undone.", with the button "Delete audio after 7 days" |
| 8 | The 6 sample rows are all from one recording | ACCEPT | The latest 6 rows by time include the share with a guest and the email to him. The full log has a person filter |
| 9 | A 390 board, but the phone has no settings | ACCEPT | The board is now `privacy-390-readonly.html`, the status line and the table, opened from the privacy line |
| 10 | The row names nothing that Paca does better | ACCEPT | I opened `project-settings-jev.png`. The row names Paca's "Test connection" button and its cloud default, and the remote dialog has "Test connection" |
| 11 | No loading board and no board for a member on the log address | ACCEPT | Boards `privacy-1440-loading.html` and `privacy-1440-no-access.html` |
