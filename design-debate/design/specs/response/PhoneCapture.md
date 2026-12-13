# Response to the critique of `PhoneCapture.md`

Section C designer, 2026-12-03. 11 objections: 11 accepted, 0 rejected, 0 countered. "D" numbers are in `design/RULINGS.md`. Section numbers point at the rewritten `design/specs/PhoneCapture.md`.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | The default path records with no consent, no notice and no names | ACCEPT (D38, D46) | No type is chosen by default. A memo with 2 or more voices keeps its items as drafts and asks "Did everyone know it was recorded?" and the type. A memo is visible to its author until shared |
| 2 | The bar is not "Inbox, Record, My tasks" | ACCEPT (D22) | The bar reads "Inbox 3", "Record", "My tasks". Boards are renamed from review to inbox. `MyTasks.md` draws "My tasks" at 390 (D54) |
| 3 | A full-width stop button on one tap is the harm | ACCEPT (D54) | "Stopped at 01:12" with "Resume" for 10 seconds |
| 4 | The browser can refuse to keep the screen on | ACCEPT | The notice "This phone will lock. Recording stops when it does." For "Meeting" and "1:1" on an iPhone, upload is the main button |
| 5 | The file list leaves out what call apps save | ACCEPT | mp4, mov and webm are taken, and the sound track is used. "Up to [SIZE]" shows before the picker opens |
| 6 | The phone lands on Record for everyone | ACCEPT | It opens on "Inbox" when the count is above 0, and on "Record" at 0 |
| 7 | Editing owner and date needs no laptop | ACCEPT | "Edit" in the proof sheet with 2 selects. The sentence on the rows is cut |
| 8 | "In a few minutes" is a promise | ACCEPT (D48) | "Ready in about 1 minute" from the measured speed, and "We will email you when it is ready." when email is set up. The email has no meeting content |
| 9 | The phone has no Pause | ACCEPT | "Pause" as a quiet button above "Stop and save" |
| 10 | A memo can land in the wrong project | ACCEPT | The saved screen reads "Saved to Meridian patient portal" with "Move" |
| 11 | No sizes for the selects and the consent row | ACCEPT | Each is 44 px high, in the controls table |
