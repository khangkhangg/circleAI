# Record

Round 2. D numbers are in `design/RULINGS.md`. Flow numbers are in `specs/Flows.md`.

## 1. Who opens it

Maya opens it on a laptop or iPad when a meeting starts. Her one decision is "record this meeting into this project, with these people".

## 2. First screenful

The Record panel is a popover, 360 px wide, beside the Record button in the sidebar (D6). For a meeting in a series it opens with every field filled, so she ticks consent and starts. That is 4 clicks with "Stop and save" (D4), and 5 when she must pick the type.

## 3. Sections in order

| Section | Job | Form and reason | Component |
| --- | --- | --- | --- |
| Record panel | Title, project, type, people, sound, consent | Popover, because a meeting starts from any page | Popover (C4 shell), C5, C6, C1 |
| Recording bar | Show that recording runs, on every page | 56 px bar above the page header (D7). Orbit's mail composer dock is the model for a panel on every page (`research/04` line 227) | C17, C37 |
| Notice for others | Tell the people in the meeting | A banner for members, and one line to paste for people outside (D13) | C23 |

The Recordings page is cut, because the notes list already shows each recording and its state (D54). A live transcript and a waveform are left out, because neither changes a decision in the meeting (rule 8).

## 4. Controls and exact words

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| "Title" | Text field | Name of the note and the series it joins | The series that fits project, weekday and hour, such as "Meridian weekly sync". With no match, "Meeting, 3 Dec" |
| "Project" | Select | Where the note is filed | The open project. From the Inbox, the last project she recorded into |
| "Note type" | 3 buttons, "Meeting", "1:1", "Voice memo" | Template and who can read the note (D12) | The type of the series. With no series, none is chosen |
| "With" | Select of members, 1:1 only | The second reader (D47) | Empty and required |
| "Who is in this meeting?" | Member chips with "Add" | Who gets the notice (D27) | The people of the series |
| "Also record a call in another tab" | Switch | Adds the browser's tab picker | On, in Chrome and Edge only (D14) |
| "Everyone in this meeting knows it is recorded" | Checkbox | Enables the button. Stored in the audit log | Off. Not shown for a voice memo |
| "Copy" | Quiet button beside the paste line | Copies "Maya is recording this meeting with CircleAI." | |
| "Start recording" | Primary | Starts capture | Disabled |
| "Upload a recording" | Link | Opens the file picker, then the same fields with "Upload and process" | |
| "Pause", "Stop and save" | Buttons in the bar | "Pause" sits beside the time. "Stop and save" sits at the far end | |

One line under the type says who will read the note. It reads "Visible to the 9 members of Meridian patient portal.", or "Visible to you and Priya Nair only.", or "Visible to you until you share it." for a voice memo (D38).

Where tab sound is missing, the switch is replaced by "This browser cannot record a call in another tab. Use Chrome or Edge, or upload the call's recording." Every browser also shows "Call in a desktop app? Record with your microphone, or upload the app's recording."

## 5. Interactions

1. After the browser's share dialog the panel shows 2 sound meters, named "You" and "Call". With no sound from the tab for 5 seconds it says "This tab has no sound. Share again and tick 'Also share tab audio'." and does not start (D43).
2. At the start, the members in "Who is in this meeting?" get the banner "Maya is recording Meridian weekly sync" (D13).
3. The bar reads "Recording 12:04 Meridian weekly sync". The browser tab title reads "Recording 12:04", so she sees it from the call tab.
4. "Stop and save" needs 1 click and no dialog. The bar then reads "Stopped at 42:00" with "Resume" for 10 seconds (D54), and processing starts after that.
5. Sound is sent in 10-second pieces. The bar shows a percent only for a file upload and for pieces saved while offline.
6. Closing the tab asks "A recording is running. Leave and stop it?". After a crash, sleep or close, the next visit shows "The recording from 10:00 stopped early. 31 minutes are saved. Process them?".
7. When the call tab closes, the bar says "Call audio stopped. Your microphone is still recording."
8. While Maya records, Daniel's panel opens with "Maya is recording Meridian weekly sync" and the quiet button "Record anyway".
9. When processing ends, Maya gets one Inbox row, "Name 4 speakers: Meridian weekly sync, 7 drafts wait". The notes list row shows 2 steps, "Writing the transcript" and "Finding tasks and decisions", with "About 6 minutes left" from the speed this server measured.
10. The sound choice is remembered for the series.

## 6. State boards

| Board | Shows |
| --- | --- |
| `record-1440-popover.html` | Default, series filled, Chrome |
| `record-1440-popover-first.html` | No series, no type chosen, button disabled |
| `record-1440-popover-1on1.html` | "With" set to Priya, "Visible to you and Priya Nair only." |
| `record-1024-popover-ipad.html` | Safari, no tab switch, both sentences |
| `record-1440-upload.html` | File chosen, "Upload and process" |
| `record-1440-bar.html`, `record-1024-bar.html` | Recording at 12:04 |
| `record-1440-stopped.html` | "Stopped at 42:00" with "Resume" |
| `record-1440-error-mic.html` | "The browser blocked the microphone. Allow it in the address bar, then try again." |
| `record-1440-error-tab-sound.html` | The D43 sentence |
| `record-1440-stopped-early.html` | The "31 minutes are saved" message |
| `record-1440-notice-member.html` | Priya's banner |
| `record-1440-busy.html` | Daniel's panel with "Record anyway" |
| `record-1440-guest.html` | Lukas has no Record button |

The loading and processing states are drawn in `NotesList.md` and `MeetingNote.md`. The empty case is `record-1440-popover-first.html`. Phone boards are in `PhoneCapture.md`.

The popover is 360 px at both widths. The bar is as wide as the content, which is 1180 px at 1440 and 764 px at 1024 with the sidebar open (D31). At 1024 the bar drops the sound source first, then cuts the title, and never drops the time or the 2 buttons.

## 7. Edge cases

- A first meeting has no series, so the title is "Meeting, 3 Dec" and the type costs 1 more click.
- A project with 500 members shows a search field in "Who is in this meeting?".
- A title over 40 characters is cut with "…" in the bar.
- Text 40% longer wraps the consent label to 2 lines, and the popover grows in height only.
- A dropped connection keeps recording, and the bar says "Saving on this device".

## 8. Data shown

The sample is the Meridian weekly sync, 42:00, 5 speakers, 6 minutes of processing (`FACTS.md`). The series, Chrome, the 10:00 notice and the 31-minute message come from `FACTS-A.md` and `Flows.md` flow 4. File size and the people list come from `FACTS-C.md` section 1.

## 9. Rival row

Orbit has no such screen, and its web and phone code has no audio capture (`research/04` line 208). Paca has no such screen. Its live sidebar in `paca-live/task-table-1024.png` has no record entry, and a file search found no recording code (`research/05` line 125).

CircleAI is better for 3 reasons. Recording exists at all. People in the meeting are told, by a banner and a pasted line, which answers the Granola suit over missing notice (`research/03` line 79, D13). Consent is one checkbox that the audit log stores (product ruling 16).

Orbit is better at one thing. Its composer dock is shipped code that already works at tablet width, and this bar is a plan.

## 10. Rejected alternatives

A full Record page was rejected, because it takes Maya away from her agenda doc. A meeting bot was rejected by product ruling 12. A confirm dialog on "Stop and save" was rejected, because "Resume" for 10 seconds gives the way back with no extra click.

## 11. Backend needed

The base app stores the note (title, type, project, readers) and the banner as a notification.

The CircleAI service stores the recording, its 10-second pieces, the consent tick, the people list, the series link and the processing state. It needs `POST /recordings`, `PUT /recordings/{id}/chunks/{n}` that accepts a repeat of the same piece, `POST /recordings/{id}/stop`, `POST /recordings/{id}/resume` and `GET /recordings/{id}/status` as a stream.
