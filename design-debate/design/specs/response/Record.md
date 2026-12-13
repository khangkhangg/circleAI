# Response to the critique of `Record.md`

Section C designer, 2026-12-03. 16 objections: 16 accepted, 0 rejected, 0 countered. "D" numbers are in `design/RULINGS.md`. Section numbers point at the rewritten `design/specs/Record.md`.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | The tab-sound choice shows in browsers that cannot do it | ACCEPT (D14) | Section 4: the switch "Also record a call in another tab" shows in Chrome and Edge only. Other browsers get one sentence, and every browser gets the desktop-app sentence. New board `record-1024-popover-ipad.html` |
| 2 | A tab shared without sound has no state | ACCEPT (D43) | Section 5 step 1: 2 meters, "You" and "Call". After 5 seconds without tab sound the panel says the D43 sentence and does not start. New board `record-1440-error-tab-sound.html`. I used D43's 5 seconds, not the critic's 10 |
| 3 | Only the recorder sees the bar | ACCEPT (D13, D27) | "Who is in this meeting?" in section 4. Members get the banner, and the panel has a line to paste with "Copy". The rival claim now says people in the meeting are told. New board `record-1440-notice-member.html` |
| 4 | A 1:1 has no field for the other person | ACCEPT (D12, D47) | "With" is required for a 1:1, and the line reads "Visible to you and Priya Nair only." New board `record-1440-popover-1on1.html`. The type is remembered through the series |
| 5 | 3 clicks is wrong | ACCEPT (D4) | Section 2: 4 clicks with "Stop and save", 5 when the type is picked, plus the browser's own dialog. The sound choice is remembered for the series |
| 6 | Nothing sets the title or the series | ACCEPT | "Title" field, filled from the series that fits project, weekday and hour. `_cross-C.md` section 6 |
| 7 | A wrong tap on "Stop and save" cannot be taken back | ACCEPT (D54) | "Stopped at 42:00" with "Resume" for 10 seconds. "Pause" sits beside the time and "Stop and save" at the far end |
| 8 | No state for a closed tab, a reload or a closed lid | ACCEPT | Section 5 steps 6 and 7, with the words of `Flows.md` flow 4. New board `record-1440-stopped-early.html` |
| 9 | The Recordings page repeats the notes list | ACCEPT (D54) | The page and its empty board are cut. Steps show in the notes list row and on the note |
| 10 | The step words do not match D15, and Maya is not told when it is ready | ACCEPT (D15) | 2 steps, a time left from the measured speed, and one Inbox row "Name 4 speakers: Meridian weekly sync, 7 drafts wait" |
| 11 | 2 people can record the same meeting | ACCEPT | Section 5 step 8: "Maya is recording Meridian weekly sync" with "Record anyway". New board `record-1440-busy.html` |
| 12 | "Saving 64%" has nothing to count | ACCEPT | A percent shows only for a file upload and for pieces saved offline |
| 13 | No current project when opened from the Inbox | ACCEPT | Default is the last project she recorded into |
| 14 | Consent rule differs between desktop and phone | ACCEPT | One rule: the checkbox shows for "Meeting" and "1:1" and not for "Voice memo". D46 guards the memo with 2 voices |
| 15 | The bar does not fit at 1024 with longer text | ACCEPT | Section 6: the bar drops the sound source first, then cuts the title, and keeps the time and 2 buttons |
| 16 | The Granola calendar claim has no source | ACCEPT | The sentence is cut. Orbit's dock is now named as the model for the bar, not for the popover |
