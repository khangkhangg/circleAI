# Response to the critique of `Onboarding.md`

Section C designer, 2026-12-03. 12 objections: 11 accepted, 0 rejected, 1 countered. "D" numbers are in `design/RULINGS.md`. Section numbers point at the rewritten `design/specs/Onboarding.md`.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | No "Where your data goes" step, and the server is never tested | ACCEPT (D4, D53) | The data check is step 2, so first run is 2 clicks. A 30-second spoken sample runs through both models by itself. New boards for the check and its failed state. The button is "Open project", as in `Flows.md` flow 2 |
| 2 | A server with no email has no state | ACCEPT | The check sends a test email to Hana. With no email the row says so, and the invite dialog shows "Create invite link" only. New board `onboarding-1440-data-check-no-email.html` |
| 3 | Nothing asks for milestones | ACCEPT (D19) | The first-run row "Add milestones" opens flow 12 |
| 4 | The invite link has no limits | ACCEPT | The link works for the listed addresses only, gives the Member role, reads "Expires 10 Dec", and has "Turn off link". Each join writes an audit row |
| 5 | Whoever opens the setup address first owns the server | ACCEPT | The address carries a one-time code, and a second visit shows "Setup is done. Sign in." |
| 6 | The controls table misses 3 fields | ACCEPT | "Your name", "Email" and "Password" with "Show" and "At least 12 characters". The join card asks for a password on a server and for the name only on hosted |
| 7 | A guest has 3 ways in | ACCEPT (D54) | Guest is cut from the dialog. Guests enter only through "Share" |
| 8 | Both rival points are out of date | ACCEPT (D20) | The row says Orbit sends one address at a time or makes one reusable link in 3 clicks. It uses `paca-live/first-run-1440.png` and names Paca's "0 / 4" count as better. The list now shows "1 of 3 done" |
| 9 | The first row waits for a real meeting | ACCEPT | The row "Say a task out loud (30 seconds)" makes 1 real task with her own quote |
| 10 | "Work email" stops people with a private address | ACCEPT | The label is "Email" |
| 11 | "CircleAI servers" names no place | ACCEPT (D41) | "Hosted by CircleAI in [REGION]. Models run on CircleAI servers." |
| 12 | The guest board exists at 1440 only | COUNTER | A guest has no join card at all. D17 signs Lukas in by a link, and flow 11 lands him on the project. So the Lukas board is cut, and the member join card is drawn at 1440, 1024 and 390 with Priya. Lukas's address follows D52 |
