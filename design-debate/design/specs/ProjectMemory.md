# Project memory

Section E3, 2026-12-03, second version after critic E3 and rulings D146 to D171. New screen (rules 30 and 32, D77). Parts are from `design/COMPONENTS.md`, `_cross-D.md` section 5 and `_cross-E3.md` section 7. Facts are from `FACTS-E3.md` sections 1 to 3. The boards show "Meridian patient portal" for Maya Okafor on Thu 3 Dec at 09:00.

Every number on this page is counted for the reader (D146). A person who may not read a source gets no trace of it in a count, a time, a waiting line or a rebuild bar.

1. **Who.** Maya opens it on her laptop, or on an iPad in a meeting, when an answer looks old or thin. Hana opens it when a client asks "what does your AI read". Priya opens it once, to see that her 1:1 with Tomás stays between them. The one decision is "can I trust what the assistant knows about this project today".

2. **First screenful.** One status line, "Memory is up to date. Checked today at 09:00.", and the table "In memory for you" with 11 rows. The sum at 1440 on a browser 780 px high is 56 (header) + 62 (status) + 40 (heading) + 32 (table head) + 11 rows of 40 = 630, so both are in view. "Left out" starts under them at 640 and shows its heading and 2 rows. At 1024 the rows are 48 px, the table ends near 718 and the last row sits under the fold of a 768 px screen. These are sums, not renders.

The status line comes first because "up to date" is the claim the owner asked for (rule 30), and since D148 it names a check, not a promise: the server compared the memory with the project's versions at that time. NotebookLM says a Drive source will "sync every few minutes" (https://support.google.com/notebooklm/answer/16215270). Notion's security page calls the index "a searchable representation of your pages" and gives no update time (https://www.notion.com/help/notion-ai-security-practices). CircleAI shows the time of its last check.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Page header, 56 px | Where am I | C27, C2 | "Meridian patient portal", "Memory", More |
| 2 | Status | Say in 1 sentence whether memory is current | C60 as text, full width, `--t-read` | "Memory is up to date. Checked today at 09:00." Then in `--text-2`: "The newest change in memory is from Wed 2 Dec, 16:35. The memory is kept on this server, with the notes it was read from." |
| 3 | In memory for you | List what an answer may read, for this reader | C31, C7 with C8 | "In memory for you", the switch "Hide my private items", then 11 rows with the columns "Kind", "Count", "Last change read" |
| 4 | Left out | Say what is never read, and why | C31, C7 rows with 2 lines | "Left out", then the 5 rows below |

The 11 rows, in this order. The count is 1 number. A detail, if any, is a second line in `--text-2` under the kind.

| Kind | Count for Maya | Second line |
| --- | --- | --- |
| Meeting notes | 12 | |
| Interviews | 3 | |
| 1:1 notes | 3 | "The ones you are in" |
| Voice memos | 5 | "4 shared, 1 only you" |
| Docs | 9 | |
| Features | 15 | "7 have a doc with text" |
| Tasks | 76 | "With sub-tasks and comments" |
| Decisions | 19 | |
| Scope | 9 | "9 lines, 2 changes" |
| Milestones | 5 | "With their dates" |
| Open proposals | 3 | |

Every kind an answer can cite is a row (D154). The times are in `FACTS-E3.md` section 1.

The 5 rows of "Left out", in this order:

| First line | Second line, in `--text-2` | Action |
| --- | --- | --- |
| Notes private to other people | A 1:1 is read only for its 2 people. A voice memo that is not shared is read only for its author. This page does not count them. | |
| Other projects | Each project has its own memory. An answer here never reads another project. | |
| Sound | Memory reads the transcript. The proof clip plays from the source until the audio timer removes it. | |
| Answers from Ask | An answer is not a source. A doc saved from an answer joins memory only through the paragraphs a person edited. | |
| 3 files that hold no text | 2 images and 1 scanned PDF. Their file names are read, their content is not. | "See the 3 files" |

The page has no chart, no size in megabytes, no model settings, no list of passages and no log. It is rows on white with no card (rule 7). It never uses the word "passages". Left out: per-kind switches, a search box of its own (the palette searches the same memory), a graph over time, a relevance score, any count of what the reader may not see, an update log (cut by critic E3 item 21, the project feed already shows changes), and "Keep out of memory" (cut, D156).

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| A row of "In memory for you" | Row, opens the side panel | Shows that kind's sources the reader may read, newest first, each with the time it was last read and "Open" | Closed |
| "Hide my private items" | Switch at the right of the heading | In every panel the titles of the reader's own private items read "Private to you" | Off |
| "See the 3 files" | 44 px quiet button in the row | Opens the side panel with the 3 files and the task each is on | |
| "Name the voices" | Secondary button in the status line. Shown only when a recording waits for names, and only to people who may name them | Opens that recording's voice step (D51) | |
| More, "Read everything again" | Menu entry. Owner, admin and project lead | Starts a full rebuild beside the old index. Answers keep using the old one | |
| "Try again" | Secondary button in the status line, error state only | Reads the failed source again | |

The page has no primary button. Nothing on it is the next step of work, and rule 8 asks for 1 at most.

"Read everything again" asks nothing first, because it destroys nothing. The status line then reads "Reading everything again. Answers use the memory of 09:00 until it is done. About a quarter is done."

The page is reached from the project's More menu ("Project memory", and "What search covers" when the AI is off), from the status line under an answer, and from "Go to" in the palette. The project has no sidebar link for it (rule 8).

Owners and admins also see 1 line in "Privacy and data" (`PrivacySettings.md` owns that page): "Memory: 4 projects up to date, 1 behind", with "Read everything again" and "Download the source list" for each project. That list has the kind, the count and the time of the last read, and no source title, because an admin who is not a member may not read titles (critic E3 item 6).

5. **Interactions.** A change in the project reaches memory without a click. While it is read the line says "Reading 1 change. The last one took 2 seconds here." A doc is read 30 seconds after its last keystroke, a design number that nobody measured. The line turns into the warning kind when a change has waited 10 times the usual time on this server, with the count and the oldest wait, both counted from what the reader may read (D146). While a recording is being processed the line says "A recording is being processed. Changes join more slowly.", and the warning starts at 10 times the usual time measured while a recording runs.

"Up to date" means the server compared source versions (D148). It does that on a timer, every 5 minutes (a design number), and when the page opens. A mismatch gives the "behind" line with no notice needed. This also catches a notice from the base app that was lost.

A recording that waits for names (D15) is not in memory. The status line then reads "Memory is up to date, except 1 recording that waits for names." and the button "Name the voices" shows (D151). The count is of recordings the reader may see: meeting recordings for members, a 1:1 only for its 2 people, a voice memo only for its author.

Sharing and privacy follow the source at the moment of the question (D147). A stored "who may read" on a passage is a cache and is never trusted. The search joins the base app's live membership, 1:1 and share tables in the same query. When Maya shares her voice memo with the project (D38), it joins Priya's row "Voice memos" at once, and Priya's count goes from 4 to 5. A member who is removed fails the check in the same second, also while the queue is behind or a rebuild runs.

When a recording is deleted its passages go in the same step, and quotes in stored answers and briefs read "Source deleted" (D152). A restore from a backup does not read the transcript again, because the service keeps a list of deleted source IDs outside the backup set and a rebuild skips them.

A rebuild builds the new index beside the old one and switches when it is complete (critic E3 item 12). Answers use the old memory until then. A deletion goes into both indexes at once. After a model change every project rebuilds, one at a time. The line says "Reading everything again. 3 projects ahead of this one." until its turn.

When a source cannot be read, memory keeps its last good version. The error line says "1 doc could not be read: Launch checklist. Answers use the version of Wed 2 Dec, 14:10."

The panel of a row is a C19 with the label of the kind, for example "Docs 9". Its rows are C7 with the title, the last editor and the time read. A click on "Open" goes to the note or doc. Arrow keys move between rows. The status line has `role="status"` and speaks only when the state changes. On this page C60 is text, not a link.

| Usable width | Layout | Table template |
| --- | --- | --- |
| 1132 (1440, panel closed) | 1 column, 720 px wide | `1fr 96px 200px` |
| 692 (1440, panel open) | 1 column, 692 px | `1fr 96px 200px` |
| 716 (1024, panel closed) | 1 column | `1fr 96px 200px` |
| 512 (1024, panel open, rail) | 1 column | `1fr 96px`. "Last change read" moves under the kind as a third line |

Usable width is the content area minus 2 gutters of 24 px, as in `Assistant.md`.

6. **State boards.** `memory-default-1440`, `memory-default-1024`, `memory-panel-docs-1440` (the row "Docs 9" open), `memory-panel-docs-1024` (rail, 512 px), `memory-priya-1440` (2 one-to-ones, 4 voice memos, 30 notes), `memory-status-tomas-1440` (what-if Mon 30 Nov, 15:31: Maya and Priya's 1:1 was read at 15:30, and Tomás's page shows no trace of it), `memory-reading-1440` (1 change waits), `memory-names-1440` (what-if at 09:14, 1 recording waits for names, "Name the voices"), `memory-private-hidden-1440` (Maya, the switch on, "Private to you" in the panel of "Voice memos"), `memory-rebuild-1440` ("About a quarter is done", "3 projects ahead of this one"), `memory-behind-1440` (warning: "3 changes have waited 4 minutes. Answers do not use them yet."), `memory-error-1440` (C23 error: "1 doc could not be read: Launch checklist. Answers use the version of Wed 2 Dec, 14:10.", "Try again"), `memory-empty-1440` (new project: "Nothing to remember yet", "Notes, docs, tasks and decisions join the memory as you add them."), `memory-loading`, `memory-ai-off-1440`, `memory-ai-off-1024`, `memory-ai-off-remote-1440`, `memory-hosted-1440` (C18 hosted text, D41), `memory-remote-1440` (C18 warning text: "Transcripts leave this server", and "A question sends the passages it uses to the language model address."), `memory-no-access` (a guest or a non-member).

The AI-off boards (D76, D153, D124) have the title "Search covers" in place of "In memory for you". The status line reads "AI is off. Search finds words in everything below. Nothing is sent to a model." The tables are the same, because the word index uses the same reader filter. No embedding is made or kept for the project, so turning the AI off deletes them. A line under the table says which case holds for recordings. With a speech model on this server: "Recordings still become text, on this server." With a remote speech model, shown on `memory-ai-off-remote-1440`: "AI is off and the speech model is remote, so recordings are not turned into text. Search cannot find what was said in them." The AI-off page is reached from the project's More menu as "What search covers". The 1024 board is drawn because the template changes there.

`memory-no-access` has no project name and no breadcrumb, as the shell's own error pages have (`Shell.md`, guest paragraph). It reads "You cannot see this project's memory." with the lock icon.

The phone has no memory page in version 1 (rule 9). The answer foot on the phone shows the status line as text.

7. **Edge cases.** A project with 1 note shows "1" in 1 row and "0" in the others. With 500 docs the panel loads 50 rows at a time. A source title of 80 letters is cut in the row and whole in the panel. With text 40 percent longer the status line wraps to 2 lines and the table keeps its template. A member added to the project today sees the full table at once, since the filter is read at the moment of the question. A member removed from the project can no longer open the answers they stored about it. The service deletes them with the membership. A removed member never existed in a 1:1, because a 1:1 has 2 fixed people (D12). When the embedding model changes, the status line says "Reading everything again" until the new index is complete. Two people who open the page at the same time may see different counts and different times, and the heading "for you" says why. A private item that a reader hides with the switch stays counted, because it is still read for an answer to that reader.

8. **Data.** Every number is in `FACTS-E3.md` sections 1 to 3. The note counts are in `FACTS-B.md` section 8. The privacy text is in `FACTS.md`.

The data map of `PrivacySettings.md` gains 2 rows (D155): "Project memory. A search index of notes, docs, tasks and decisions. This server. No." and "Questions and answers. This server. No." The embedding model joins the model row. Embeddings can be turned back into text in part (Morris and others report that their method can "recover 92% of 32-token text inputs exactly", https://arxiv.org/abs/2310.06816, fetched today), so the index is as sensitive as the text.

9. **Rival row.** Orbit: none, the app has no such screen. Its website marks a built-in assistant "Coming soon" (study 04, line 211). The nearest file is `web-palette.webp`, a search over tasks and docs. Paca: none, the app has no such screen. The nearest is `paca-live/ai-jev-settings-1440.png`, where the AI host is `https://api.typesafe.ai` by default (study 07, line 158).

Orbit searches full text and shows no list of what the search covers. Paca hands a doc or task to an agent as "Attach context" (`paca-live/ai-conversations-1440.png`) and keeps no project memory the user can open.

CircleAI is better in 3 ways. The reader sees the time of the last check, and neither rival nor Notion's page states one. The page lists what is left out and why, with private notes named as a kind and never counted (rule 19). The memory is on the customer's server by default, where Paca's default host is outside it.

The rivals and others are better in 3 ways. Notion's memory spans the whole workspace and connected apps, and this one stops at the project (D77). NotebookLM takes PDFs, sites and video as sources, and this memory holds no text from an image or a scanned PDF. Orbit's search needs no model and no second index, so it cannot fall behind.

10. **Rejected.** A fifth sidebar entry "Memory" per project, because the page is read a few times a month and the sidebar is for daily work (rule 8). A count such as "32 of 34 notes", because it tells Maya that 2 notes exist that she may not see (rule 19). "Keep out of memory" per note, cut in D156. A page of latest updates with "See all", because the project feed already shows them (critic E3 item 21).

11. **Backend.**

From the base app: notes, docs, tasks, sub-tasks, comments, members and roles, and a notice for each create, edit, delete and share. A version number for each source.

From the CircleAI service, all on the customer's server:

- A passage table with project, source kind, source ID, source version, text, speaker, time said and the word index. With the AI on it also holds the embedding. A cached "who may read" may speed the search up, but the query always joins the live membership, 1:1 and share tables (D147). Test for the build list: change a permission, ask in the same second, and the answer must follow the change.
- A queue that reads each change, and a check against the base app's versions on a timer and when the page opens (D148). The 5 minutes, the 30 seconds after the last keystroke and the 10 times the usual time are design numbers. None is measured.
- A local embedding model, [EMBEDDING MODEL], on the CPU. With the AI off no embedding is made or kept.
- Search by words and by meaning in 1 query, filtered by project and reader before ranking. The search is exact inside 1 project. pgvector says "With approximate indexes, filtering is applied after the index is scanned", and exact search "provides perfect recall" (https://github.com/pgvector/pgvector). At about 2,140 passages a project, exact search should be fast enough. That is my estimate. A guest's palette search runs only over shared docs and shared items, and never returns a transcript line (D149, D11).
- A full rebuild into a new index beside the old one, when the embedding model changes or a backup is restored. A list of deleted source IDs is kept outside the backup set, and a rebuild skips them.
- `GET /projects/{id}/memory` (state and counts for the reader), `GET /projects/{id}/memory/sources?kind=`, `GET /projects/{id}/memory/files`, `POST /projects/{id}/memory/rebuild`, and for owners and admins `GET /memory/projects` (counts by project and kind, no titles).
- 1 audit row for "read everything again".

**Guest.** A guest has no memory page and no assistant in version 1. The reader filter still covers guests, because the palette search uses it (`Shell.md`, guest paragraph).
