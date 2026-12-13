# Critique of `PrivacySettings.md`

Critic for section C, 2026-12-03. Line numbers are those of `design/specs/PrivacySettings.md` as read at 05:18. R04 and R05 are the research files 04 and 05.

1. Line 9: "The status line 'Local models, no data leaves this server' and a 5-row table of every place data goes."
   - Objection. The table does not list every place, so the status line is false on the sample day.
   - Evidence. Proposal ruling 16 asks for "a page that lists every place data goes". `FACTS-A.md` line 39: at 10:49 Daniel, Priya and Tomás "get 1 email each". Line 40: Lukas gets an email with a sign-in link. Those emails carry names, addresses and task titles from a client meeting through a mail server. The 5 rows (line 24) have no email row. They also miss the proof clips (D18), the copy that a browser or phone keeps while offline (`Record.md` line 58) and export files.
   - Alternative. Add the rows "Email (names, task titles, sign-in links)", "Proof clips" and "Unsent audio on a member's device". The status line reads "AI runs on this server. Email leaves it through [MAIL SERVER]." A buyer who finds one missing row stops trusting the other 5.
   - Severity blocker. Verdict CHANGE.

2. Line 35: "'Export all data' | Button | Builds 1 zip file". Line 20: "Take everything out".
   - Objection. The owner's export holds every 1:1 transcript. That breaks rule 19 and ruling D12.
   - Evidence. Rule 19: "A 1:1 note is visible to its 2 people only". D12: "A 1:1 is private end to end". `FACTS-A.md` line 96 says Hana sees 0 one-to-ones. Line 59 of the spec hides a 1:1 title in the log, and the export then gives Hana the full text. Scenario: Hana exports, opens the zip, and reads Maya's 1:1 with Priya from 30 Nov.
   - Alternative. The export leaves out 1:1 notes and says "4 private notes are not included". Each of the 2 people can export their own. The page adds one plain sentence, "The person who runs this server can read its disk and its backups." That is true on any self-hosted tool, and ruling 16 asks for proof and not promises.
   - Severity blocker. Verdict CHANGE.

3. Line 24: "The warning is 'Transcripts will leave this server.'" Line 32: "'Send transcripts to this address'".
   - Objection. When the speech model is remote, the audio leaves, and the warning names transcripts only.
   - Evidence. Line 39 turns "the 2 model rows into 'Yes'", and one of them is the speech model. Proposal ruling 6 plans a "GPU rented per second" for speech. One address field cannot serve 2 models.
   - Alternative. 2 address fields, one per model. The warning names what leaves, such as "Audio and transcripts will leave this server." The button reads "Send audio and transcripts to these addresses".
   - Severity major. Verdict CHANGE.

4. Line 24: "The timer label is 'Delete audio after', with 'Transcripts and quotes are kept.'"
   - Objection. Ruling D18 keeps the 10-second clips "unless the admin picks 'Delete clips too'". The spec has no such control and does not say that clips are kept.
   - Evidence. D18. A buyer who reads "Delete audio after 30 days" and later plays a clip on day 31 has caught the product in a false statement.
   - Alternative. The help text reads "Transcripts, quotes and the 10-second proof clips are kept." Under it sits the checkbox "Delete clips too".
   - Severity major. Verdict CHANGE.

5. Lines 43 to 51, state boards.
   - Objection. No board shows the hosted version. Proposal ruling 22 puts hosted sign-up in version 1.
   - Evidence. Rule 1. On shared hosting the line "no data leaves this server" does not apply, and a workspace owner must not set the model address of the whole server. R04 lines 72 to 73 show that Orbit splits "Workspace settings" from "Admin" for this reason. So the claim in line 69 that one page beats Orbit's 4 sections skips why Orbit has 2 areas.
   - Alternative. `privacy-1440-hosted.html`: the status line "Stored and processed on CircleAI servers in [REGION]", the same table, the model section as read-only text, and a log of this workspace only.
   - Severity major. Verdict CHANGE.

6. Line 18: "Audio deletion | Set the timer | 1 select".
   - Objection. The only way to delete is a timer for all recordings, and the shortest is 7 days. No control deletes one recording now.
   - Evidence. `Record.md` line 20 keeps Pause "because a client may ask to go off the record". Scenario: Lukas asks after the call that the part about a staff member be removed. Hana can do nothing for 7 days, and the transcript stays for good.
   - Alternative. "Delete this recording" in the note's "More" menu for the recorder and the admin. A dialog says what goes (audio, clips, transcript) and what stays (tasks, without a quote). It writes an audit row.
   - Severity major. Verdict CHANGE.

7. Line 39: "Changes save at once with a toast ... A shorter timer first shows how many recordings lose audio tonight."
   - Objection. A shorter timer destroys audio and has no undo. The spec does not say the count is shown in a dialog with its own button.
   - Evidence. Rule 4 limits one-click changes by the AI to those that can be undone. A person's one-click change that destroys audio deserves the same care. Scenario: Hana picks "7 days" to see what it does, and 12 recordings lose their audio that night.
   - Alternative. A dialog, "12 recordings lose their audio tonight. This cannot be undone.", with the button "Delete audio after 7 days".
   - Severity minor. Verdict CHANGE.

8. Line 19: "Audit log | Show who did what | Latest 6 rows".
   - Objection. The 6 sample rows are all steps of one recording. The page opens on Thu 3 Dec, and later events exist.
   - Evidence. `FACTS-C.md` line 52 lists 6 rows from 10:00 to 10:49 on 1 Dec. `FACTS-A.md` line 40 has Maya tell Lukas at 10:50, which shares a task with a guest. That is the kind of row a buyer looks for, and the latest 6 would include it. The sample also has no sign-in, no export and no settings change.
   - Alternative. The sample's 6 rows include "Maya shared 1 task with Lukas Brandt (guest), 10:50". The full log has a person filter beside the date filter.
   - Severity minor. Verdict CHANGE.

9. Line 51: "`privacy-390-default.html`".
   - Objection. `PhoneCapture.md` line 9 says the phone has "no settings", and rule 9 limits the phone to capture and quick review.
   - Alternative. Cut the board, or make it the read-only view of line 50 with the status line and the table.
   - Severity minor. Verdict CHANGE.

10. Line 67: "Paca's file is `project-settings-jev.png`, the AI tab of project settings."
    - Objection. The row names what Orbit does better and nothing for Paca.
    - Evidence. I opened the image. Paca's tab has a "Host (optional)" field with the default `https://api.typesafe.ai`, and a "Test connection" button beside "Save credentials". Paca lets the admin test the address before saving. Paca's default is a cloud address, which supports a claim the spec does not make: CircleAI's default is local.
    - Alternative. Add "Test connection" to the remote dialog. Add both points to the rival row.
    - Severity minor. Verdict CHANGE.

11. Lines 43 to 51, state boards.
    - Objection. No loading board exists, and no board shows a member who opens the address of the full log.
    - Evidence. The critic brief asks for loading and no-access states.
    - Alternative. `privacy-1440-loading.html`, and `privacy-1440-no-access.html` with "Only the owner and admins can read the audit log."
    - Severity minor. Verdict CHANGE.

## What the designer got right

- The answer comes first, in one sentence and one table, with no legal text (line 9).
- "Leaves this server" is a word in a column, not a colour (line 16).
- The data map is built from live settings (line 79), so it cannot drift from the truth.
- The remote option stays, with a warning that also shows on every note (line 69).
- A remote address of 200 characters is never cut (line 57).
- Members and guests can read the status and the table (line 39). I opened `web-admin.webp`, and Orbit's page is for admins only.
- "A private note" in the log for people outside a 1:1 (line 59).
