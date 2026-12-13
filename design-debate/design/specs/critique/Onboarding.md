# Critique of `Onboarding.md`

Critic for section C, 2026-12-03. Line numbers are those of `design/specs/Onboarding.md` as read at 05:18. R04 and R05 are the research files 04 and 05.

1. Line 68: "Setup is 1 click and 5 fields on a server". Line 17: "Data line | ... | One sentence under the button".
   - Objection. Ruling D4 says "Self-host first run is 2 clicks, because the 'Where your data goes' check is its own step". The spec has no such step. It also lets Hana reach her first meeting on a server that was never tested.
   - Evidence. D4. `FACTS-A.md` line 54 says the check shows "A 1-hour meeting takes about 9 minutes on this server". Scenario: the speech model did not download, or the server is short of memory. Hana records her first 42-minute client meeting and then reads "The transcript failed". Her first use is a failure in front of the team.
   - Alternative. After "Create workspace" comes one screen, "Where your data goes". It runs a 30-second sample through both models and shows the data map rows, the measured speed and the button "Looks right". Add the board `onboarding-1440-data-check.html` and its failed state, "The speech model did not start."
   - Severity blocker. Verdict CHANGE.

2. Line 16: "adds email and password, because a new server may have no email set up". Line 35: "Send invites | Primary button in the dialog | Sends the emails".
   - Objection. The spec admits a server may send no email, and then draws no state for it. Guests cannot sign in at all on such a server.
   - Evidence. Ruling D17 and `FACTS-A.md` line 123: Lukas signs in by "a link by email on each visit. No password". I opened `web-admin.webp`, and Orbit's Admin menu has its own "Email" entry, so email is a setup step in the base app. Scenario: Hana clicks "Send invites" for 8 people and nothing arrives. No board tells her.
   - Alternative. The data check in item 1 also sends a test email to Hana. With no email set up, the dialog shows "Copy invite link" only, with "This server cannot send email yet. Set it up" and a link. Sharing with a guest is off until email works.
   - Severity major. Verdict CHANGE.

3. Line 9: "The whole first run is 1 form". Line 23: list rows.
   - Objection. Ruling D19 says "A new project asks for milestones". The first project is made from one name field, and none of the 3 list rows asks for them.
   - Evidence. D19. Rule 12 wants "where are we" on the first screenful of the project home. With no milestones that page is empty after the first meeting too.
   - Alternative. The form stays as it is. The list gets the row "Add milestones", which opens section A's flow (`FACTS-A.md` line 146).
   - Severity major. Verdict CHANGE.

4. Line 23: "buttons 'Send invites' and 'Copy invite link'".
   - Objection. The spec does not say what the link gives, for how long, or how to turn it off.
   - Evidence. Rule 2 names buyers with sensitive data. R04 line 138 says Orbit's link "is reusable and shows an expiry date". I opened `web-members.webp`, which reads "Create a reusable invitation link or deliver it by email." Scenario: the link is pasted in a group chat that includes a contractor. The contractor joins as a member and reads every project transcript.
   - Alternative. The link gives the Member role only. It shows "Expires 10 Dec" and "Turn off link". Each join by link writes an audit row with the person's address.
   - Severity major. Verdict CHANGE.

5. Line 5: "right after the install script prints the setup address".
   - Objection. Whoever opens the address first becomes the owner of the server.
   - Evidence. R04 line 129 says Orbit's page makes that account "the root user". Scenario: the server has a public address, and a scanner finds `/setup` before Hana does. The spec has no board for a second visit to the address.
   - Alternative. The printed address carries a one-time code. After use the address shows "Setup is done. Sign in."
   - Severity major. Verdict CHANGE.

6. Lines 27 to 35, controls table.
   - Objection. The default board is the self-host form with 5 fields (line 43). The table lists 3 of them. "Your name", the self-host "Email" and "Password" are missing.
   - Evidence. A builder cannot draw the password field. The spec gives no minimum length, no show button and no rule for a second entry. Line 50 also gives Lukas "name only", and it does not say whether a member who accepts an invite on a self-hosted server sets a password.
   - Alternative. Add the 3 rows. Give the password one field with "Show" and the hint "At least 12 characters". State the member accept form for both modes.
   - Severity major. Verdict CHANGE.

7. Line 34: "Role | Select with Member, Guest | Guest adds a 'Project' select (rule 19) | Member".
   - Objection. A guest now has 3 ways in, and D17 allows one email.
   - Evidence. D17 says the email "is sent when a member shares a task with the guest". D11 names "Share with guest". `FACTS-A.md` line 143 counts "Share a project with a guest" as 2 clicks. An invite from this dialog would be a second email.
   - Alternative. Cut Guest from this dialog (rule 8). Hana does not know the client contacts at setup. Guests enter from the project, where the lead is. The lead should rule.
   - Severity major. Verdict CUT.

8. Line 68: "Invites take 2 clicks and many addresses at once, where Orbit takes 3 clicks per address." Line 66: "Paca's file is `first-run-install-terminal.png`."
   - Objection. Both rival points are out of date.
   - Evidence. Ruling D20: "Orbit's invite link is reusable (3 clicks for 8 people)". So the gap is 2 clicks against 3. For Paca, `research/shots/paca-live/first-run-1440.png` now exists, and the critic brief prefers live shots. I opened it. Paca's home shows "Get started" with the count "0 / 4" and 4 numbered steps. Paca does one thing better there, because the count shows how far the user is.
   - Alternative. Say "CircleAI sends many addresses in one go. Orbit sends one address at a time or makes one link." Use the live Paca image. Add "1 of 3 done" to the first-run list.
   - Severity major. Verdict CHANGE.

9. Line 74: "Sample data in the first project was rejected". Line 23: "Record or upload your first meeting".
   - Objection. I accept the reason against fake tasks. But the first row then asks for a real meeting, and Hana waits for one before she sees what the product does.
   - Evidence. `PERSONAS.md`: "Let me set it up in minutes". The first value is a real meeting plus 6 to 58 minutes of processing (`FACTS-A.md` lines 54 to 55).
   - Alternative. The first row is "Say a task out loud (30 seconds)". It records her own voice, makes 1 real task with her own quote, and proves the microphone and both models. It can be the same sample as the data check in item 1. She can delete it.
   - Severity major. Verdict CHANGE.

10. Line 23: "field 'Work email'".
    - Objection. Rule 1 says anyone can sign up. "Work email" tells a person with a private address to stop.
    - Alternative. "Email".
    - Severity minor. Verdict CHANGE.

11. Line 23: "Recordings are stored and processed on CircleAI servers."
    - Objection. Rule 2 asks where data goes. "CircleAI servers" names no place.
    - Alternative. "on CircleAI servers in [REGION]", as a placeholder until the owner sets it.
    - Severity minor. Verdict CHANGE.

12. Line 50: "`onboarding-1440-accept-invite.html` (Lukas: name only, then Meridian)".
    - Objection. The guest board exists at 1440 only. Lukas uses an iPad (`PERSONAS.md`), and a link in an email is often opened on a phone.
    - Alternative. Add the 1024 and 390 boards for this one form. `FACTS-A.md` line 121 gives Lukas the address `lukas@meridianclinic.example`, and `FACTS.md` line 75 allows `@harborfinch.example` only. The lead should settle the address before the board is built.
    - Severity minor. Verdict CHANGE.

## What the designer got right

- One form in place of Orbit's 3 screens. R04 lines 129 to 131 confirm the 3 screens.
- A sign-in link with no password on hosted (line 15).
- No tour, role survey, template picker or plan picker (line 21).
- Errors in words under the field (line 39).
- The first-run list leaves by itself or on "Hide" (line 39).
- The rival row names Orbit's Google, GitHub and passkey sign-in as better (line 70).
- The data line before the first recording is the right idea. Item 1 makes it a step, as D4 asks.
