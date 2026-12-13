# Critique of `ProjectMemory.md`

Critic E3, 2026-12-03. Line numbers are lines of `design/specs/ProjectMemory.md` as written at 16:32. Rules 22 to 33 and rulings D69 to D111 are taken as settled. Each item ends with a severity and a verdict of KEEP, CHANGE or CUT.

I rendered no board and ran no model. Every width and height below is a sum from `DESIGN-SYSTEM.md` tokens.

## Privacy of the memory

1. Line 16 says "Memory is up to date. Last change read Wed 2 Dec, 16:35." Line 53 says "Reading everything again, 410 of 2,140 passages." Line 57 says "Reading 1 change." and "3 changes have waited 4 minutes".

   The spec filters the 2 tables for the reader and does not filter these 4 numbers. `FACTS-E3.md` section 1 gives 1 total, "about 2,140 passages", for the whole project.

   Scenario for Tomás on his laptop. Maya and Priya hold their 1:1 on Mon 30 Nov from 15:00 to 15:28, and memory reads it at 15:30. At 15:29 his status line says "Reading 1 change". At 15:31 it says "Last change read Mon 30 Nov, 15:30". His table and his log show no row at 15:30. He now knows that a private note was made, when it ended and roughly how long it is, because the total went up by its passages. D12 says a 1:1 is "private end to end", and line 36 already bans "any count of what the reader may not see".

   Do this instead. Compute the last time, the waiting count, the oldest wait and the log from sources the reader may read. Show a rebuild as "about a quarter done" and never as passages. Add `memory-status-tomas-1440` to prove it, with a 1:1 he is not in read 1 minute before.

   Severity blocker. Verdict CHANGE.

2. Line 96 stores "who may read it" on every passage. Line 59 says "Sharing and privacy follow the source at the moment of the question."

   Both cannot be true while the queue is behind. The spec draws a board where 3 changes have waited 4 minutes (line 70), and `FACTS-E3.md` section 3 gives 11 minutes for a full rebuild. A permission that is copied onto 2,140 passages is 1 more change in that queue.

   Scenario. An admin removes a member from the project at 09:00 while the board `memory-rebuild-1440` is true. Until the queue reaches that change, a question from the removed member's open tab still passes the stored filter. The designer's own Glean source "gives no time for a permission change" (`_cross-E3.md` section 10), so the rival does not excuse it.

   Do this instead. The passage table holds the source ID only. The search joins the base app's live membership, 1:1 and share tables in the same query. Then a permission change needs no queue. Add 1 test to the backend list: change a permission and ask in the same second.

   Severity blocker. Verdict CHANGE.

3. Line 96 says a passage may be readable by "a list of guests". Line 106 says "The reader filter still covers guests, because the palette search uses it".

   A passage is "1 speaker turn of a transcript" (`FACTS-E3.md` section 1). D11 says "Guests never get transcripts or full audio". D37 gives a guest "the quote and clip only for those meetings, with no transcript link". A search hit on a speaker turn is a line of transcript.

   Scenario. Lukas types "staging" in the palette on his iPad. Tomás's turn at 10:15 and every other turn with that word come back as "Said in meetings" rows. He reads the internal talk around his 10 shared items.

   Do this instead. A guest's search runs on shared docs and shared items only, and on the 1 quote of each shared item. No transcript passage ever carries a guest. Say so in line 96.

   Severity major. Verdict CHANGE.

4. Line 5 says Hana opens the page "when a client asks what does your AI read", and Maya opens it "on an iPad in a meeting". Line 42 opens a panel of titles for each kind. `FACTS-E3.md` section 3 puts "your voice memo Reminder wording ideas, only you" in Maya's log.

   The page is made to be shown to other people, and it prints private titles. Scenario. Maya shares her screen in the weekly sync with Lukas on the call. She taps "Voice memos 5" to check that Tuesday's memo is in. The panel lists her private memo by title, and the row "1:1 notes you are in 3" lists 3 names.

   Do this instead. Fold what only the reader may see into 1 closed row at the end, "Private to you 4", with the lock icon. The 5 other note rows then show the same counts to every member. The log and the CSV leave private rows out unless the reader opens that row. This also makes the Priya board differ from Maya's in 1 row and not in 3.

   Severity major. Verdict CHANGE.

5. Line 32 says 3 rows "show only when they are true", and names the note, the person and the day.

   The spec does not say for whom they are true. A 1:1 that waits for names, was kept out or was deleted would be named to all 5 members. D81 says an item from a 1:1 shows "with no title".

   Do this instead. State that each of the 3 rows follows the reader filter of line 26, and that a 1:1 or a private memo appears in them only for its own people.

   Severity major. Verdict CHANGE.

6. Line 45 gives "Read everything again" to "Owner, admin and project lead only". Line 70 gives a non-member the board `memory-no-access`. `_cross-E3.md` section 1 says "An admin who is not in a project cannot ask about it."

   So an admin who is not a member has a right and no screen to use it on. Hana is the owner (`PERSONAS.md`) and no fact says she is a member of this project. She is also the only person who can repair the server when line 70 says "1 doc could not be read".

   Do this instead. Give "Privacy and data" 1 line for owners and admins, "Memory: 4 projects up to date, 1 behind", with "Read everything again" per project and no title of any source. Hana's answer to a client is then the list of kinds, which is not private.

   Severity major. Verdict CHANGE.

7. Line 70 draws `memory-no-access` with "You cannot see this project's memory." Line 15 puts "Meridian patient portal" in the header.

   `Shell.md` line 66 says a guest gets "no other project name, also in search and on error pages". A no-access board that keeps the breadcrumb names a project to a person outside it.

   Do this instead. The no-access board has no project name, as the shell's own error pages.

   Severity minor. Verdict CHANGE.

## "Always up to date"

8. Line 7 says the line comes first because "up to date" is the claim the owner asked for. Line 92 depends on "a notice for each create, edit, delete and share" from the base app.

   The line reports that the queue is empty. It does not report that memory matches the project. If 1 notice is lost, the queue is empty, the page says "Memory is up to date", and an answer quotes an old doc. `_cross-E3.md` section 11 does not list these notices as checked, and study 04 line 72 shows only that Orbit has a "Webhooks" settings page. Whether Orbit sends a notice for a comment or a share is not known.

   Do this instead. The passage table already holds "source version" (line 96). Compare it with the base app's versions on a timer and when the page opens. The line then reads "Memory matches the project. Checked today at 09:00." and the claim is something the server tested. A mismatch gives the "behind" state without any notice.

   Severity blocker. Verdict CHANGE.

9. Line 32 says "1 recording is not in memory yet" and "waits for names". The table in section 3 keeps the status line for that board unstated.

   D15 lets a draft wait for names with no limit. Scenario. Maya records "Clinic staff test planning" at 09:12 and nobody names the 4 voices until Monday. For 4 days the first line of the page says "Memory is up to date", and an answer about the staff test misses the newest meeting. The owner's rule 30 says "project always have full context".

   The row also has no action, and line 51 says "Nothing on it is the next step of work". Here something is.

   Do this instead. On `memory-not-yet-1440` the status line reads "Memory is up to date, except 1 recording that waits for names." The row gets 1 secondary button, "Name the voices", for the people who may do it. The answer foot of `Assistant.md` says the same.

   Severity major. Verdict CHANGE.

10. Line 32 says of a deleted recording "Its transcript is gone, so memory forgot it." Line 59 says "its passages go in the same step".

    The quotes do not go everywhere. `Assistant.md` line 157 keeps "the store of questions and answers" with its source list. Its line 133 says "The sentence stays, marked as unchecked." A brief prepared at 18:00 holds 22 passages (`FACTS-E3.md` section 5). The update log of line 44 keeps titles. So after "Delete this recording" the person's words are still on the server, in 4 places the delete dialog does not name. Rule 2 says deletion "shows in the product".

    Line 100 adds a second way back. A restore of an old backup followed by "a full rebuild" reads a deleted transcript in again.

    Do this instead. Deletion also blanks the quote text in stored answers and briefs, and keeps the sentence with "Source deleted". The log keeps the kind and the time and drops the title. The service keeps a list of deleted source IDs outside the backup set, and a rebuild skips them.

    Severity major. Verdict CHANGE.

11. Line 57 says a change "joins in a few seconds", and a wait of more than 1 minute becomes a warning. Line 98 says the embedding model runs "on the CPU, so that a recording in the speech model does not block memory".

    On a server with no GPU the speech model uses the same cores. `research/02` line 193 takes all 8 threads for 30 to 60 minutes for 1 hour of sound, and line 368 says "CPU-only has no headroom". So memory is slowest during a recording job, which is when a new transcript is about to arrive. The 2 seconds and 5 seconds of `FACTS-E3.md` section 3 are invented, as the file says. The warning would then fire on every busy morning and teach people to ignore it.

    Live editing makes it worse. Rule 11 gives docs live cursors. The spec does not say whether each keystroke is a change or the doc is read when editing stops.

    Do this instead. Replace the promise with the measured form `MeetingNote.md` already uses: "The last change took 2 seconds here." State that a doc is read 30 seconds after the last keystroke, or pick another number. While a recording is processed the line reads "A recording is being processed. Changes join more slowly." and is not a warning. The warning starts at 10 times the usual time on that server.

    Severity major. Verdict CHANGE.

12. Line 53 says of a rebuild "Answers work and may miss the rest." Line 76 says a change of embedding model starts one.

    An answer over 410 of 2,140 passages is wrong in a way the reader cannot see, and a "nothing found" during those 11 minutes is false. A model change also rebuilds every project on the server, one after the other on 1 CPU. The spec gives no order and no total time.

    Do this instead. Build the new index beside the old one and switch when it is complete. Answers then use the old index and miss nothing. The status line says "Reading everything again. Answers use the memory of 09:00 until it is done." With 20 projects it also says "3 projects ahead of this one".

    Severity major. Verdict CHANGE.

13. Line 70, error board: "1 doc could not be read: Launch checklist. Answers do not use it."

    The spec does not say whether the last good version stays in memory. If it stays, "do not use it" is false. If it goes, 1 failed read deletes a doc from every answer.

    Do this instead. Keep the last good version and say "Answers use its version of Wed 2 Dec, 14:10."

    Severity minor. Verdict CHANGE.

## Truth of what the page lists

14. Line 16 says "An answer today reads everything below." The table of line 17 has 9 kinds.

    The answers in `FACTS-E3.md` use kinds that are not in the table. Section 6, source 3 is a "Proposal". Section 7, source 3 is "Milestone dates". Section 8 reads feature names and owners. The 3 open proposals, the 5 milestones and the 15 features are in no row, and "Scope lines and changes" covers only the 2 scope changes (D44).

    Do this instead. Add 1 row, "Milestones, features and open proposals", with "5, 15 and 3", or change line 16 to a claim the table can carry. Rule 18 asks that numbers agree on every board.

    Severity major. Verdict CHANGE.

15. Line 47 adds "Keep out of memory" for "The author, the recorder and the lead". Line 55 says it is for "a note that must not be quoted".

    It does not stop the quote. A task or a decision made from that note keeps its proof block with the quote, speaker and time (rule 5), and the task is in the row "Tasks 76". `FACTS-E3.md` section 11 quotes "Front desk staff, interview 3" as source 1 of a PRD draft, and the same note is the kept-out sample of line 70.

    It has 2 more effects the label does not say. Line 36 says the palette "searches the same memory", so the note also leaves search. And the lead can remove any colleague's meeting from every answer with 1 click and no question asked, against rule 30.

    The need is already met. A note that few people may use is a 1:1 or a private memo (D12, D38), and a note nobody may use is deleted.

    Do this instead. Cut the control from version 1. That removes 1 menu entry on every note, 1 conditional row, 1 board, 1 call, 2 audit kinds and 1 role row.

    Severity major. Verdict CUT. This is my answer to the designer's question 5.

16. Line 28, the "Sound" row, says "The proof clip plays from the source."

    `PrivacySettings.md` line 49 has a checkbox, "Delete clips too", that removes the 10-second clips after the timer. With it on, the sentence is false for every recording older than 30 days.

    Do this instead. Add "until the audio timer removes it" when that checkbox is on.

    Severity minor. Verdict CHANGE.

17. Line 104 says "The data map of `PrivacySettings.md` stays at 9 rows. The memory is a copy of the text in row 3, Transcripts and notes".

    Row 3 does not hold what memory holds. The memory has 76 tasks with comments, 9 docs, 19 decisions and scope lines, and none of these is a row of the map (`PrivacySettings.md` lines 34 to 42). It runs a third model that the map does not name. Line 100 gives it a backup answer that differs from row 3. The store of questions and answers is a second new place for quotes.

    A buyer with sensitive data will also ask whether the numbers are text. Morris and others report that their method can "recover 92% of 32-token text inputs exactly" from embeddings (https://arxiv.org/abs/2310.06816, fetched today). A passage of 1 speaker turn is about that long. So the index is personal data in its own right.

    Do this instead. Add 2 rows: "Project memory, a search index of notes, docs, tasks and decisions. This server. No." and "Questions and answers. This server. No." Add the embedding model to the model row. The page's sixth section then quotes the map.

    Severity major. Verdict CHANGE. This is my answer to the designer's question 8.

## AI off

18. Line 72 says "AI is off. Search still finds words in everything below. Nothing is sent to a model."

    Line 99 says search runs "by words and by meaning in 1 query", and meaning needs the embedding model of line 98. So with the AI off either a model still reads every transcript, or the sentence is true and half of the backend is unused. `_cross-E2.md` line 75 defines off as "the language model reads nothing in this project", which a privacy buyer will read as "no model".

    The board keeps the states that only an embedding index has. "Reading everything again" and "passages" mean nothing for a word index.

    One more gap sits between areas. No spec says whether speech to text still runs when a project is "AI: off". If it does not, the row "Meeting notes 12" lists notes with no transcript.

    Do this instead. With the AI off the project has a word index only and no embedding is made or kept. The page is then worth keeping, because "Search covers" and "Left out" still answer who can find what. Draw it at 1024 too, since the template changes there. Ask the lead who owns the speech question.

    Severity major. Verdict CHANGE. This is my answer to the designer's question 6: yes to a word index, no to embeddings.

## Layout, simplicity and words

19. Line 7 says "All 3 are above 900 px at 1440."

    My sum does not fit. Header 56, status of 2 lines about 62, section head about 40, table head 32 (C8), 9 rows of `--row-h` 40 are 360, second section head 40, and 5 rows of 2 lines at about 56 are 280. That is 870 before the 2 gaps between sections, so about 920. A browser on a 900 px screen shows about 780.

    At 1024 on an iPad the rows are 48 px. The table ends near 670 of 768, and "Left out" shows its heading and at most 1 row. The spec makes no claim for 1024, and rule 9 calls the iPad a full layout.

    Do this instead. Give "Left out" 1 line per row with the reason behind a tap, or put the 2 tables side by side at 1132. Then state the sums for both widths.

    Severity major. Verdict CHANGE.

20. Lines 65 to 68 give the "Count" column 96 px.

    `FACTS-E3.md` section 1 puts "5 (4 shared, 1 her own and private)", "7 of 15 features" and "9 lines, 2 changes" in that column. At 14 px the shortest of these is wider than 96 px, and text 40 percent longer makes it worse. D40 asks that the stated widths work.

    Do this instead. The count is 1 number. The detail goes on a second line under the kind, as line 68 already does for the time.

    Severity minor. Verdict CHANGE.

21. Line 19 adds "Latest updates", 6 rows, then "See all" with "a filter by kind" (line 44). Line 46 adds "Download the source list".

    Rule 11 allows "one activity feed per project". The 6 rows are the project's feed again with a "Took" column: "Priya Nair added a sub-task", "Daniel Reyes marked ... done". The column "Last change read" in the first table already proves that memory follows the project.

    The page is read "a few times a month" (line 88) and has 8 controls. Rule 8 asks for fewer.

    Do this instead. Cut section 5 and the "See all" page. The panel of a kind already lists each source with the time it was read. Move the CSV to the admin line of item 6, where Hana needs it. The page keeps 4 controls: a row, "See the 3 files", "Read everything again" and "Try again".

    Severity major. Verdict CUT for section 5 and its log page. CHANGE for the CSV.

22. Line 20 repeats "Local models, no data leaves this server" as section 6.

    D41 already shows that line to every role in the sidebar. Only the second sentence is new.

    Do this instead. Keep 1 sentence under the status line: "The memory is kept on this server." The 380 px column of line 65 goes.

    Severity minor. Verdict CHANGE.

23. Line 53 shows "410 of 2,140 passages" and line 34 calls a passage "1 word in the status line".

    Rule 15 bans jargon such as "diarization". No reader knows what a passage is, and item 1 already removes the number. "Last change read Wed 2 Dec, 16:35" can also be read 2 ways, as "the last change, read on Wed" or as a heading.

    Do this instead. Use no "passages" on this page. Write "The newest change in memory is from Wed 2 Dec, 16:35."

    Severity minor. Verdict CHANGE.

24. Line 57 changes the status line without a click. Line 42 makes the whole row a button, and line 30 puts the link "See the 3 files" in a row.

    The spec names no live region. A screen reader either misses "3 changes have waited 4 minutes" or hears every "Reading 1 change". C60 is "a link to the memory page" (`_cross-E3.md` section 7), so on this page it links to itself. The spec gives the link in the row no 44-point target (rule 10).

    Do this instead. The status line is `role="status"` and speaks only when the state changes kind. On this page C60 is text. "See the 3 files" is a 44-point quiet button at the right of its row.

    Severity minor. Verdict CHANGE.

25. Line 70 names the board `memory-priya-1440`, and line 76 lists the edge cases.

    `FACTS-E3.md` gives Priya's 5 counts and no "Last change read" for her 1:1 row or her voice memo row. "Interviews" and "Feature docs" have a day and no time, and the 7 other rows have both. A builder must invent these (rule 18). The edge cases cover a member who is added and skip a member who is removed, who still owns stored answers with quotes.

    Do this instead. Add the 4 times to the facts file, and 1 edge case: a removed member's questions are deleted with the membership.

    Severity minor. Verdict CHANGE.

## Rival row (rule 21)

26. Line 84 claims 3 ways CircleAI is better.

    The first, "the reader sees the time of the last change read", is true only after item 8, because today the time proves nothing about a lost change. The second, private notes "never counted", is true only after item 1. The third is true as written: study 07 line 158 shows Paca's default host outside the server.

    Line 86 is fair to the rivals. I checked that pgvector's page says "By default, pgvector performs exact nearest neighbor search, which provides perfect recall" (https://github.com/pgvector/pgvector, fetched today), so line 99 quotes it correctly.

    Severity minor. Verdict KEEP the row, and hold claims 1 and 2 until items 1 and 8 are done.

## Not checked

- I opened no rival screenshot. I rely on studies 04 and 07 for the rival row.
- Whether Orbit sends a notice for each comment and share is not checked by me or by the designer.
- The 780 px of a browser on a 900 px screen is my estimate.
- I did not time any embedding model on a CPU.
