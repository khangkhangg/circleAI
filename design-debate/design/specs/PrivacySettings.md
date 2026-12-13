# PrivacySettings

Round 2. D numbers are in `design/RULINGS.md`.

## 1. Who opens it

Hana opens it on her laptop before she invites the team, and again when a client asks where recordings go. Every member and guest can open it to read. The one decision is "can I show where our data goes?".

## 2. First screenful

The status line "Local models, no data leaves this server" and a 9-row table of every place data goes. A buyer with sensitive data checks this first (product ruling 16), so it is the top of the page and holds no legal text (rule 2).

## 3. Sections in order

| Section | Job | Form and reason | Component |
| --- | --- | --- | --- |
| Status line | Answer in 1 sentence | Icon and words, never colour alone (rule 17, D41) | C18 |
| "Where your data goes" | List every place | Table with "Data", "Kept or sent to", "Leaves this server" (rule 13, D48) | C7 with C8, C12 |
| "AI models" | Choose local or remote | 2 radio rows. Remote stays, because small servers need it (`critique/03` item 16) | C6, C5, C20 |
| "Audio deletion" | Set the timer | 1 select and 1 checkbox (D18) | C4, C6 |
| "Audit log" | Show who did what | The latest 6 rows by time, then "See all" | C7 with C8 |
| "Export" | Take everything out | 1 button and 2 sentences (D47) | C1 |

Per-project overrides, legal documents and voice enrolment are left out. Version 1 stores no voiceprints (product ruling 8), and each would add a setting no persona asked for.

## 4. Controls and exact words

The page title is "Privacy and data". The 9 rows are:

| Data | Kept or sent to | Leaves this server |
| --- | --- | --- |
| Recordings | This server | No |
| Proof clips (10 seconds each) | This server | No |
| Transcripts and notes | This server | No |
| Speech model | This server, [SPEECH MODEL] | No |
| Language model | This server, [LANGUAGE MODEL] | No |
| Backups | This server | No |
| Email (sign-in links and "an item waits for you") | [MAIL SERVER] | Yes. No task names, no quotes |
| Unsent audio on a member's device | That device, until it uploads | Not on this server yet |
| Export files | The file you download | Yes, when you export |

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| "Local models on this server", "Remote model addresses" | Radio | Where sound and text are processed | Local |
| "Speech model address", "Language model address" | 2 text fields, remote only | One address per model | Empty |
| "Test connection" | Button in the dialog | Calls both addresses and says which answered | |
| "Send audio and transcripts to these addresses" | Dialog button | Saves remote, writes an audit row | |
| "Delete audio after" | Select with 7, 30, 90 days, Never | The timer for stored and new audio | 30 days |
| "Delete clips too" | Checkbox | Also removes the 10-second proof clips | Off |
| "See all" | Link | The full log with a date filter, a person filter and "Download CSV" | |
| "Export all data" | Button | Builds 1 zip file | |

The remote warning reads "Audio and transcripts will leave this server. Every note made this way will say so." The timer note reads "Transcripts, quotes and the 10-second proof clips are kept." The export sentences read "4 private 1:1 notes are not included. Each of their 2 people can export their own." and "The person who runs this server can read its disk and its backups." Under the table it reads "To check for yourself, run [CHECK COMMAND] on the server."

## 5. Interactions

1. Model and timer changes that send data out or destroy it ask first. All other changes save at once with a toast, so the page has no Save button.
2. Choosing remote turns the status line into "Transcripts leave this server" and the 2 model rows into "Yes".
3. A shorter timer opens a dialog, "12 recordings lose their audio tonight. This cannot be undone.", with the button "Delete audio after 7 days".
4. One recording is deleted from its note, with "Delete this recording" in the note's "More" menu. A dialog says what goes (audio, clips, transcript) and what stays (tasks, without a quote), and it writes an audit row. Who may do it is in `_cross-A.md` section 4.
5. Members and guests get the status line and the table only. The address of the full log shows them "Only the owner and admins can read the audit log."
6. The log shows "A private note" in place of a 1:1 title to anyone outside its 2 people (rule 19).
7. On the hosted version the status line reads "Hosted by CircleAI in [REGION]. Models run on CircleAI servers.", the model section is plain text, and the log holds this workspace only.

## 6. State boards

| Board | Shows |
| --- | --- |
| `privacy-1440-default.html` | Hana, local, 9 rows |
| `privacy-1024-default.html` | The same at 1024 |
| `privacy-1440-remote-dialog.html` | 2 addresses, "Test connection", the warning |
| `privacy-1440-remote-on.html` | Status line and 2 rows changed |
| `privacy-1440-timer-dialog.html` | "12 recordings lose their audio tonight." |
| `privacy-1440-audit-all.html` | Full log with both filters |
| `privacy-1440-hosted.html` | The hosted wording, model section as text |
| `privacy-1440-empty.html` | New server, the log reads "Nothing yet. The first recording will appear here." |
| `privacy-1440-loading.html` | Skeleton rows in the table and the log |
| `privacy-1440-exporting.html` | "Building your export. You can leave this page." |
| `privacy-1440-error.html` | "The speech model address did not answer. Nothing was changed." |
| `privacy-1440-member.html` | Priya, status line and table only |
| `privacy-1440-no-access.html` | A member on the log address |
| `privacy-390-readonly.html` | Status line and table, opened from the privacy line on the phone |

The page has no side panel. Its content is 1180 px at 1440 and 764 px at 1024 with the sidebar open. At 764 px the third column of the table moves under the second.

## 7. Edge cases

- A log with 1 row has no "See all".
- The full log loads 50 rows at a time, tested with 500.
- A remote address of 200 characters wraps and is never cut, because it is the proof.
- Text 40% longer wraps the email row to 3 lines.
- With "Never" the timer note reads "Audio is kept until someone deletes a recording."

## 8. Data shown

The status line is in `FACTS.md`. The 9 rows, the timer, the 12 recordings, the 4 private notes and the 6 audit rows are in `FACTS-C.md` section 5. The hosted wording is D41.

## 9. Rival row

Orbit's file is `web-admin.webp`. Orbit splits Audit log, Backups, Storage and Export over an Admin area and a Workspace settings area (`research/04` lines 72 to 73), and it does so because a workspace owner must not set what the whole server does. Paca's file is `project-settings-jev.png`. I opened it. Its AI tab has "Host (optional)" with the default `https://api.typesafe.ai`, and a "Test connection" button beside "Save credentials".

CircleAI is better for 3 reasons. Its default is local, where Paca's default is a cloud address. One table answers "where does data go", email and devices included (D48). Every member and guest can read it, where the rivals' pages are for admins.

The rivals are better at 2 things. Paca tests an address before saving, which this page now copies. Orbit has backup settings and a job list that this page lacks.

## 10. Rejected alternatives

A privacy policy page was rejected, because product ruling 16 asks for proof and not promises. Hiding the remote option was rejected, because a small server may need it. A status line that names the mail server was rejected, because D48 keeps meeting content out of email so that the line stays true.

## 11. Backend needed

The base app stores members, roles, its own audit log and the mail settings. Orbit has Audit log and Export sections already.

The CircleAI service stores the model addresses, the timer, the "Delete clips too" choice, the audit rows for recording, sharing, model and timer changes, and export jobs. It needs `GET /privacy/data-map` built from live settings, `PUT /settings/models`, `POST /settings/models/test`, `PUT /settings/audio-retention`, `GET /audit?from=&to=&person=`, `POST /export` that skips 1:1 notes, and a nightly job that deletes audio. Audit rows can never be edited.
