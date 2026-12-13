# Notes list

Round 2. Parts are from `design/COMPONENTS.md`. Facts are from `FACTS.md`, `FACTS-B.md` and `FACTS-C.md`. Roles follow `_cross-A.md` section 4.

1. **Who.** Maya opens it after a meeting to find the note, and before a client call to find what was said last time, on a laptop or an iPad. Priya opens it to reach her 1:1. The one decision is "which note do I open, and did the last recording turn into tasks yet".

2. **First screenful.** The newest notes show as rows, each with its type, its people and what it produced. The second row tells Maya that Tuesday's sync gave "3 decisions, 7 tasks, 3 to decide". A typed table is the form because rule 6 makes type a field.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Header | Project links and the 1 primary button | C10a, C1 with C4 | "Home", "Tasks", "Notes", "Activity", "New note" |
| 2 | Filter line | Narrow by type (rule 6) | C10b | "All 32", "Meetings 12", "Interviews 3", "1:1s 3", "Voice memos 5", "Docs 9" |
| 3 | Table | Find a note | C8, C7 | Columns "Type", "Note", "When", "People", "Result" |
| 4 | Note panel | Read the outcome without leaving the list | C19 | See below |

A chip shows only for a type that has notes, so "Standups" is absent in the sample and appears with the first standup. That keeps the line to 6 chips, which fit 1 row at 1440 and 2 rows at 1024.

Each type has its own icon and its word (rule 17). A 1:1 and a voice memo that is not shared carry the "Private" badge with a lock. The service sends a 1:1 to its 2 people only (D12) and a private memo to its author only (D38).

The "Result" cell says what a recording produced, in the reader's terms.

| State of the note | "Result" cell |
| --- | --- |
| Processing | "Processing" badge and the step, "Writing the transcript" |
| Drafts, names not confirmed (D15) | "7 drafts, 4 voices to name" |
| Finished, reader must decide | "3 decisions, 7 tasks, 3 to decide" |
| Finished, a task landed on the reader | "3 decisions, 7 tasks, 1 for you" |
| Finished, nothing for the reader | "2 decisions, 5 tasks" |
| Failed | "Could not finish. The recording is safe." |
| Doc | Empty |

The note panel shows the title, the line "Tue 1 Dec, 10:00 to 10:42, 5 people, Local models", the 2-sentence summary, "Decisions 3" as rows with quote chips, "Tasks 7" as rows where the 3 proposed ones carry "Proposed", and the button "Open note". For a note with drafts it lists the voices, each as C33 with "Play sample" and "This is me". For a doc it shows the first 10 lines and "Open doc".

Left out: folders, favourites, page covers, emoji icons, a gallery view, column sorting and a search box. Search is the palette.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Filter chips | Chips, 1 on | Which types show | All |
| "People" header | C4 menu of members | Only notes with that person | Everyone |
| New note | Primary button with a menu | "Record a meeting", "Upload a recording", "Write a doc" | |
| Row | Row | Opens the panel | Closed |
| This is me | Secondary button in the panel | Names the reader's own voice and applies their own items (D23) | Members who spoke |
| Open note | Secondary button in the panel | Opens the note page (`MeetingNote.md`) | |
| More | Icon button in the panel | "Rename", "Move to project", "Share to project" for a private memo, "Delete" | |

5. **Interactions.** Rows are ordered by the day each note was made, newest first, so editing a doc does not move it. `Enter` opens the panel and `Shift Enter` opens the note page.

"Delete" is offered to the project lead, the owner and an admin, and for a 1:1 to its 2 people only. The C20 confirm says "7 tasks keep their words and lose their audio." The tasks stay, and their proof then reads "The note was deleted on 3 Dec by Maya Okafor".

| Usable width | Template | What hides, in order |
| --- | --- | --- |
| 1132 (1440, panel closed) | `130px 1fr 190px 150px 230px`, title 360 px | Nothing |
| 716 (1024, panel closed) | `28px 1fr 170px 200px`, title 258 px | "People", then the type word. The icon stays |
| 692 (1440, panel open) | `28px 1fr 200px`, title 416 px, rows of 2 lines | "When" moves under the title |
| 512 (1024, panel open) | `28px 1fr 160px`, title 276 px, rows of 2 lines | Same |

6. **State boards.** `notes-default-1440`, `notes-default-1024`, `notes-panel-meeting-1440`, `notes-panel-1024`, `notes-waiting-names` (the sync on Tue 1 Dec at 10:48, panel with 4 voices), `notes-filter-1on1` (3 rows, all "Private"), `notes-people-menu`, `notes-processing` (extra row "Clinic staff test planning", "Writing the transcript. The last 42-minute recording took 6 minutes here."), `notes-failed` ("Try again"), `notes-delete-confirm`, `notes-empty` (C24: "No notes yet", "Record a meeting or write a doc. Each recording becomes a note with its tasks."), `notes-filter-empty`, `notes-loading`, `notes-error`.

There is no guest board and no phone board. A guest has no notes list (D11), and the phone bar has no path to it (D22).

7. **Edge cases.** One note shows 1 row and the chips. Above 50 rows the table gets month headers (C9), and above 500 it is virtual. A recording with no title shows "Recording, Thu 3 Dec, 09:12" until someone names it. A title of 80 letters wraps to 2 lines. A server with no earlier recording shows the step name with no time, because every speed figure is an estimate (ruling 6).

8. **Data.** The 34 notes are in `FACTS.md`. Maya's 32, the chip counts and the first 6 rows are in `FACTS-B.md` section 8. The summary is in `FACTS-C.md`.

9. **Rival row.** Orbit: none as a list of typed notes. The nearest are `web-docs-page.webp` and `web-home.webp`. Paca: none as a list. The nearest is `docs-page-with-ai-chat.png`, which I did not open. Orbit nests pages under teamspaces and fakes a type in titles, such as "Interview: Tidal Studio". Paca keeps docs in a folder tree with no type.

CircleAI is better in 2 ways. Each recording row says what it produced and what still waits for the reader. A 1:1 is closed on the server to everyone but its 2 people, where Asana warns that a meeting added to a project shows its transcript to all members (research 03, S26).

Orbit is better in 2 ways. An Orbit docs database with a "Type" property gives typed rows that sort and filter, with 8 views (study 04 line 221). Its tree nests pages to any depth.

10. **Rejected.** Notes inside the sidebar tree, as Notion and Orbit do, because 25 recordings would bury the 9 docs. A gallery of note cards, because rule 13 asks for rows.

11. **Backend.**

From the base app: the 9 docs and their tree.

From the CircleAI service: recordings, transcripts, typed notes, 1:1 notes, voice memos, their reader lists, their state and their counts of decisions, tasks and items to decide per reader. The list merges the 2 sources by date. Private notes never enter the base app, so no base admin setting can open a 1:1 (rule 19).
