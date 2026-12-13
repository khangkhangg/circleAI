# Assistant

Section E3, 2026-12-03, second version after critic E3 and rulings D146 to D171. New screens (rules 3, 29, 31 and 32, D76, D77, D78). Parts are from `design/COMPONENTS.md`, `_cross-D.md` section 5 and `_cross-E3.md` section 7. Facts are from `FACTS-E3.md`. The boards show Maya Okafor on Thu 3 Dec, at the moment each board names.

The screen name is "Ask". It has 3 forms: the list of a person's questions, the answer as a full page, and the answer as a quick look in the side panel. It exists only while the AI is on (D170).

1. **Who.** Maya asks before a client call, on her laptop or on an iPad in the meeting: "why did this date move", "should we accept it", "what do I tell Lukas". Priya asks what a PRD decided across 12 meeting notes. Daniel and Tomás ask for a first draft of a PRD. The one decision on an answer is "do I believe this enough to act on it".

2. **First screenful.** On the answer page at 1440 the question, the whole answer of 4 sentences and its 4 sources are in view with no scroll. The answer is on the left and the sources are in the side panel on the right, open from the start. The first source shows its full quote and "Play 10 seconds". The sum is 56 (header) + 36 + 20 (question) + 4 sentences in about 6 lines of 26 + 40 (badge line) + 32 + the input, about 520 px. It is a sum, not a render.

At 1024 the panel is closed (the resting state) and the sources are rows under the answer. Each row has its quote on a second line (D168). The sum is 56 + 56 (question) + 220 (answer, 7 lines at 716) + 40 (heading "Sources 4") + 4 rows of 52 = 580, then the actions and the input, about 704 in all. The first source opens when a chip is tapped.

Both are in view because a reader who must click to see a source will stop clicking. NotebookLM puts "clear in-line citations" in its answers (https://support.google.com/notebooklm/answer/16164461). Paca's chat shows "2 tool calls" and no source (`conversations.png`).

3. **Sections in order.** The answer page:

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Page header, 56 px | Where am I | C27, C2 | "Meridian patient portal", "Ask", the question cut to 1 line. More |
| 2 | Question | Say what was asked, for whom | `--t-h1`, 1 line of `--text-2` | "Why does Lukas want to move M3?" Then "Asked by you today at 09:04. Only you can see this." |
| 3 | Answer | Answer in sentences, each with its source | C62, C61 | The C13 badge in words, "Answer by AI". The 4 sentences of `FACTS-E3.md` section 6, with chips 1 to 4 |
| 4 | What the material does not say | Keep the model from filling a gap | C31, plain lines | Shown only when there is a gap. On this board it is absent |
| 5 | How this was made | Show what the assistant did (rule 32) | C64, closed | "How this was made", "9 pieces of text read, 4 used, 38 seconds, on this server" |
| 6 | Actions | Take the answer into the work | C1 secondary, C1 quiet | "Go deeper", "Save as doc" |
| 7 | Follow-up | Ask the next question | C63 | "Ask a follow-up", "In: Meridian patient portal", "Ask" |
| 8 | Sources panel | Let the reader check each sentence | C19 with the label "Sources 4", C7 rows, C15 | Row 1 open with the quote, "Lukas Brandt", "Tue 1 Dec, 10:27", "Meridian weekly sync", "Play 10 seconds". Rows 2 to 4 closed |
| 9 | Panel foot, pinned (D69) | Say how fresh the memory was | C60 | One of the 4 forms of D163, here "Memory was checked at 09:04." |

The list page, reached by the project link "Ask":

| # | Section | Part | Words on screen |
| --- | --- | --- | --- |
| 1 | Page header | C10a. C60 at the right at 1440, on its own row under the header at 1024 | "Home", "Work", "Notes", "Activity", "Ask". "Memory is up to date." |
| 2 | Input | C63 | "Ask about this project", "In: Meridian patient portal", "Ask" |
| 3 | Start rows | 4 C7 rows with an icon | "Research a question", "Debate a decision", "Suggest work", "Draft from a template" |
| 4 | Your questions | C31, C7 with C8 | "Your questions", "3". Columns "Kind", "Question", "Sources", "When". The 3 rows of `FACTS-E3.md` section 5 |

The header at 1024 holds 5 project links of about 110 px and a status line of about 280 px, which is 830 px in a 716 px header. So the status line drops under the header there.

The assistant does 5 jobs with 4 doors. Typing a question gives an answer. "Go deeper" under an answer turns it into research, and "Research a question" starts research with no answer first (critic E3 item 19).

| Job | How it starts | What comes back |
| --- | --- | --- |
| Answer | Type, then "Ask" | 1 to 6 sentences, each with a source chip |
| Research | "Research a question" or "Go deeper" | Findings under 3 to 5 headings, each with its chips, and the list "What the material does not say" (`FACTS-E3.md` section 12) |
| Debate | "Debate a decision", then type the decision or pick an open proposal | "Case for", "Case against", "What would change this", "Recommendation" (`FACTS-E3.md` section 7) |
| Suggest | "Suggest work", then optionally type the goal. Empty means the current milestone | C16 rows, each with a reason and sources (`FACTS-E3.md` section 8). Rows made by a rule show at once with the mark "By rule", and the AI rows join below when they are ready |
| Draft | "Draft from a template", then pick 1 line | A draft of the doc with a chip on every sourced line |

"Draft from a template" opens a C4 menu. On the boards it has 4 lines: "Brief for Meridian weekly sync, Tue 8 Dec", "Status update for Lukas Brandt", "PRD for Secure messaging" and "Other template". The first 3 are picked by rule: the next meeting of a series, the project's guest, and a feature of the current or next milestone with an empty doc. So a brief or a status update costs 3 clicks and no typing. `Templates.md` (area E2) owns the templates themselves.

The rows "By rule" are the suggestions by rule that `_cross-E2.md` defines for a new item, run over the milestone. This page has no list of its own checks (D158). A rule row says its reason and its count and cites the rows it counted.

A debate has 4 C31 sections. "Case for 3" and "Case against 3" are plain rows with chips. They carry no green or red, because a colour would tell the reader which side won (rule 17). The 2 cases are written apart. "What would change this" holds the 2 gaps of `FACTS-E3.md` section 7, each starting "Nobody has said". "Recommendation" has the C13 badge "Recommendation by AI" and the line "The decision is a person's."

A debate ends in a proposal row to the decider (D166, D78). For an open proposal the button is "Attach to the proposal", secondary. It runs the audience check and writes the debate again for the team, and the Inbox item then shows "Debate by Maya Okafor, 09:06" as its reason. For a decision that the asker typed, the button is "Propose this decision". It makes a proposal in the lead's Inbox with the debate as its reason, after the same check. The assistant has no button that accepts a proposal. If either side of the debate fails the source check, no debate is shown (see "Checks").

Left out: a floating button, a chat between people, a model picker, a tone setting, named agents, file upload into a question, web search, thumbs up and down, a share link for an answer, and "Report a wrong answer" (cut: a report that sends the answer to an admin would break the privacy of the answer, and a report that sends nothing is of no use).

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Question | Text area, 2 lines, grows to 6 | The question | Empty, in focus on the list page |
| "In" | C4 menu in the input | What is read: the project, or 1 feature of it | The project. On a feature page, that feature |
| "For" | C4 menu in the input, on drafts only | Who the draft is written for. It limits the sources to what that reader may see | From the template when it has a reader (a status update: the guest). Otherwise "Only you" |
| "Ask" | Primary button | Sends the question. `Enter` does the same, `Shift Enter` adds a line | Off while empty |
| Source chip | C61 in a sentence | Opens that source in the panel and marks the chip | |
| Source row | C7 in the panel | Opens to the C15 block. 1 row is open at a time | Row 1 open |
| "Play 10 seconds" | Button in C15 | Plays the proof clip | |
| "How this was made" | Folded row | Shows the 6 lines of C64 | Closed |
| "Go deeper" | Secondary button | Starts research on the same question | |
| "Save as doc" | Quiet button | Runs the audience check, then makes a doc in Notes written for the team, with its chips | |
| "Put in the doc of Secure messaging" | Secondary button, PRD drafts | Runs the audience check, then puts a draft block in the feature's doc. It becomes part of the doc only on "Keep" (D169) | |
| "Accept task", "Accept feature", "Edit", "Decline" | C16, suggestions | As in `Inbox.md`. A person who may not accept for others gets "Edit" first | |
| "Stop" | Secondary button, while writing | Ends the job and keeps what is written, marked "Stopped" | |
| More | Icon button | "Copy text", "Send to a person", "Delete" | |

"Send to a person" runs the audience check and writes a new answer for that person (D167). The page has 1 primary button, "Ask". While suggestions wait, "Accept task" on the first row is the primary button and "Ask" is secondary, as on `FeaturePage.md`.

The status update of 09:10 reads, under "Written for Lukas Brandt, guest. Uses only what Lukas can see.":

> **Progress.** 41 of 76 tasks are done (54%). M3 Booking flow has 14 of 22 done and is due Fri 18 Dec.
>
> **Proposed change.** Move M3 Booking flow to Tue 22 Dec, because clinic staff cannot test before Mon 21 Dec. Maya has not decided yet.
>
> **Decided this week.** Insurance card upload moves to phase 2. SMS reminders go out 24 hours before the appointment. The clinic staff test runs on staging.
>
> **Waiting on you.** Confirm the list of clinic test users by Mon 7 Dec.
>
> **Next.** Daniel sends the revised booking screens today.

The line for Maya under it, "Left out, because Lukas cannot see them: 2 overdue tasks and 1 blocked task in M3 Booking flow.", is text of the page. It is never part of the draft, so "Save as doc" and "Share with guest" never copy it.

5. **Interactions.**

The assistant has 3 doors and 1 home.

- The palette, from any page. The order is set by D164: the best match of "Go to" and search keeps `Enter`, the create rows of `Create.md` keep `Ctrl Enter`, and the ask row is last, so plain `Enter` never starts a model call by position. When the text ends in "?" the ask row moves to first place. The row shows for any text with the AI on, in any language, because the trigger does not count spaces. `Enter` on it opens the answer in the side panel with the label "Ask", and the focus moves to the panel heading. On an iPad a tap on "Search" in the sidebar does the same.
- From the Inbox or "My tasks" the ask row asks about the project of the selected item. When no item is selected it offers 1 ask row per project, newest first, 3 at most, as `create-palette-no-project-1440` does (D156).
- The project link "Ask", for long work and for the list of earlier questions.
- A doc. An empty feature doc offers "Draft from memory" beside "PRD", "BRD" and "Blank". The slash menu of any doc has "Ask" and "Draft from memory". The text arrives as a block with the line "Draft by AI, asked by Maya Okafor", and "Keep" and "Discard". Until "Keep" it is not part of the doc and only the asker sees it. On "Keep" the owner of the feature gets a mention.
- The panel header has "Open full page" (D72). The panel and the page show the same sections in the same order.

**Checks.** The model gets only passages the asker may read at that moment, found by the search (D147). It writes sentences and returns passage numbers, and no quotes. The service then shows the quote, speaker and time from its own store (D162). The chip is named "Source", never "Checked", because a quote that exists does not prove that the sentence follows from it. Dates and counts in a sentence come from code and not from the model. A count names what was counted and when, and "Open in Work" shows the same rows today. A sentence whose passage number is not valid is dropped, and the answer says "1 sentence was removed, because its source was not found."

When half or more of the sentences fail, or either side of a debate fails, no written text is shown. The page says "Not enough in this project's memory to answer." and lists the sources the search found as grouped rows, as the AI-off page does (D165). A debate is never decided by the check.

When nothing in memory answers, the page says "Nothing in this project's memory answers that." and lists the words it searched. A second line suggests the 3 nearest tasks by meaning. It does not answer from what the model knows. Glean's guide asks the same of a builder: when retrieval is empty the app must say so (https://developers.glean.com/cookbook/permissions-aware-retrieval, read through a search result).

Privacy is decided before the model reads anything. Glean states the same line: "Citations link to source documents that the user already has permission to open." (https://docs.glean.com/security/security-principles). A source that only the asker and 1 other person may read shows the lock icon and "Private 1:1. Only you and Priya Nair can see this." The answer for another reader never says that more exists. Tomás's answer ends "Nothing else in this project's memory says more about the kickoff.", and the line is the same for every reader.

An answer belongs to the asker. No one else can open it in the product, the lead and the admin included. The person who runs the server can still read its disk (`PrivacySettings.md`, "The person who runs this server can read its disk and its backups."). The store keeps source IDs and the list of passages read, never copies of quotes (D160). When a source is deleted, the sentence that used it is removed from the stored answer and the answer says "1 sentence was removed, because its source was deleted on Thu 31 Dec." A doc made from an answer keeps its text, and its chips read "Source deleted". The delete dialog of `PrivacySettings.md` lists the saved answers and docs that use the recording.

**The audience check (D159).** An answer leaves the asker in 4 ways: "Save as doc", "Put in the doc", "Send to a person" and accepting a suggestion. Each one checks every passage the model read, not only the sentences with a chip. When every passage is open to the new readers, the text is the same and no model runs. When a passage is closed to them, the answer is written again for the new readers, from the passages they may read. The dialog is a C20: "This answer used a private 1:1. It will be written again for the team without it." The buttons are "Write it again without it", which has the focus, and "Cancel". The result says what changed: "Written for the team. Left out: 1 private 1:1." A saved answer is written for "the team" and names people, so it never says "you" (D167).

Suggestions are proposals, always (rule 4, D78). A suggested task for the asker is 1 click, "Accept task", also when the asker is the owner (D156). A lead may accept a task for another person, who is told and can undo (D3). A member who is not the lead gets "Edit" as the first button. It opens quick create with the fields filled, and the member saves it as their own act, so `Inbox.md` gets no new origin. A suggested feature is accepted by the lead. For anyone else "Edit" opens the "New feature" dialog under the member's normal rights. The AI never makes a feature alone (`_cross-D.md` section 4). A suggested owner has a reason in the row, or the owner is empty. The due cell reads "No date" when nobody said one.

**Slow models (D161).** One language job runs at a time on a small server, and a running job is not interrupted.

1. Questions go before the notes pipeline in the queue.
2. The sources come first. The panel fills about 2 seconds after the question, from the search. The reader can check quotes while waiting.
3. The line above the answer says what is happening, with the middle value of the last 5 jobs of the same kind on this server: "Writing the answer. The last jobs of this kind took 38 seconds here." When there is no history, it shows no time.
4. When the wait is long, the line says what is ahead: "1 recording is being processed on this server. Your question is next. The sources are ready now." No time figure is shown that nobody measured.
5. Sentences appear one at a time, each with its chip.
6. A debate, a research report or a draft says "You can leave this page. It will be in Ask when it is ready." When it is ready, a C21 toast on any page reads "Your debate is ready." with "Open". The project link "Ask" carries the D16 dot until the result is opened.

A debate is 3 model calls, with the passages first in each prompt so the server can reuse that work. "Stop" works at every step.

Each answer foot says where it was written. Local: "Written on this server." Remote models chosen in `PrivacySettings.md`: "Written by the remote model. 4 passages left this server." Hosted: the D41 text. Under it the panel foot has 1 of 4 forms (D163), and when the state clears it offers "Ask again".

| Memory state when the answer was made | Foot |
| --- | --- |
| Up to date | "Memory was checked at 09:04." |
| Behind, or a source could not be read | "3 changes were not in memory yet at 09:14. Answers may miss them." Warning kind |
| Rebuilding | "Memory was being rebuilt at 09:14. This answer used the memory of 09:00." |
| A recording waits for names | "1 recording was not in memory yet at 09:14. It waits for names." Warning kind |

When a cited source has a newer version than the answer used, its row says "Changed since this answer" and the question line offers "Ask again". The list gets no new column. The count block reads "Counted at 09:04", and "Open in Work" shows today's rows.

A brief can prepare itself. The brief page has 1 switch, "Prepare this before each Meridian weekly sync", off by default. On, 2 sections are written at 18:00 the day before, for the person who records the series: "Open questions" and "Suggested agenda", with the line "Written Mon 7 Dec, 18:00." The 5 rule sections are drawn when the page opens, so their counts are never older than the page.

When a clip has been removed by the audio timer (`PrivacySettings.md`), the row says "Audio deleted on 31 Dec" and the text stays. The sources row of C64 then says "1 has no sound to play."

| Usable width | Layout | Answer column |
| --- | --- | --- |
| 692 (1440, sources panel open, the resting state) | Answer left, panel 440 px | 692 px |
| 1132 (1440, panel closed) | Answer in a 720 px column, the row "Sources 4" under it | 720 px |
| 716 (1024, panel closed, the resting state) | 1 column, the row "Sources 4" under the answer | 716 px |
| 512 (1024, panel open, rail, D31) | Answer beside the 400 px panel | 512 px |
| List page, 1132 and 716 | Table `96px 1fr 96px 140px`. At 716 "Sources" moves into line 2 | |

Usable width is the content area (1440 minus the 260 px sidebar, or minus the 64 px rail, minus the panel) minus 2 gutters of 24 px.

On touch every chip, row and button has a 44 px target (rule 10, D168). The chips of a sentence sit in a row at the end of the sentence, 44 px apart, and never between words, so 2 targets never overlap. Nothing shows on hover only. A screen reader hears the C62 article as a polite live region marked busy while it writes. "Stop" is reachable with `Esc` only when no menu is open.

6. **State boards.** `ask-list-1440`, `ask-list-1024`, `ask-list-empty-1440` ("Ask your first question", "CircleAI answers from this project's notes, docs, tasks and decisions, and shows where each sentence comes from."), `ask-answer-1440` (09:04), `ask-answer-1024`, `ask-answer-source-open-1024` (rail, chip 1 marked), `ask-answer-made-open-1440` (C64 open), `ask-answer-behind-1440` (foot: 3 changes not in memory), `ask-answer-rebuild-1440`, `ask-answer-names-1440` (foot: a recording waits for names), `ask-answer-changed-1440` ("Changed since this answer", "Ask again"), `ask-answer-clip-deleted-1440`, `ask-panel-1440` (quick look over the Work list, from the palette), `ask-panel-1024`, `ask-palette-row-1440` (the ask row last), `ask-palette-question-1440` (text ends in "?", the ask row first), `ask-palette-no-project-1440` (from My tasks, 3 ask rows), `ask-sources-first-1440` (2 seconds in: 4 source rows, no sentence yet), `ask-writing-1440` (2 of 4 sentences, "Stop"), `ask-queued-1440`, `ask-stopped-1440`, `ask-nothing-found-1440`, `ask-sentence-removed-1440`, `ask-check-failed-1440` ("Not enough in this project's memory to answer.", grouped source rows), `ask-private-maya-1440` and `ask-private-tomas-1440` (the same question, `FACTS-E3.md` section 4), `ask-save-private-dialog-1440` (audience check), `ask-saved-for-team-1440`, `ask-debate-1440` (09:06), `ask-debate-1024`, `ask-debate-typed-1440` (a typed decision, "Propose this decision"), `ask-research-1440` (09:16), `ask-suggest-1440` (09:08, 3 C16 rows, the first marked "By rule"), `ask-suggest-member-1440` (Priya: "Edit" first), `ask-draft-status-guest-1440` (09:10), `ask-brief-1440` (09:12), `ask-draft-prd-1440` (09:14), `feature-draft-block-1440` (the draft block in the doc of Secure messaging, with "Keep" and "Discard"), `ask-remote-1440` ("4 passages left this server"), `ask-hosted-1440`, `ask-loading`, `ask-error-1440` (C23: "The language model did not answer. Your question is kept.", "Try again"), `ask-no-access` (guest or non-member, no project name).

AI off (D76, D170): `find-palette-1440`, `find-palette-1024` (word results in groups, from the palette), `ask-off-brief-1440`, `ask-off-status-1440`, `ask-off-decision-1440`, `ask-off-feature-doc-1440`. Section 12 says what each holds.

The phone has no "Ask" in version 1. The bottom bar keeps its 3 entries (D22). A doc saved from an answer opens on the phone like any doc.

7. **Edge cases.** An answer with 1 source shows "Sources 1" and no chip number above 1. An answer with 40 sources shows the 6 most used and "All 40". A question of 500 letters wraps in the header and is cut to 1 line in the breadcrumb. A quote of 60 words is cut after 3 lines in the row and whole when open. With text 40 percent longer the 4 start rows keep 1 line each at 716 px. "Put in the doc of <feature>" with a feature name of 80 letters is cut to 1 line, whole in its title, and with text 40 percent longer in a 400 px panel the button wraps to 2 lines. "Add a feature" follows the project's word for the level (D109, D92), for example "Add a deliverable". A source deleted after the answer removes its sentence, as above. A source that became private after the answer was saved as a doc turns that sentence into "From a private 1:1" for readers outside it. Two questions sent at once queue, and the second says "1 question ahead of yours". A question in a project with an empty memory gets the empty state of `ProjectMemory.md` and no model call. A person removed from the project can no longer open their stored answers, and the service deletes them with the membership.

8. **Data.** All text on the boards is in `FACTS-E3.md`. Quotes and times are in `FACTS.md` and `FACTS-C.md` section 2. Counts are in `FACTS-B.md` sections 2, 3 and 6. Every duration is invented.

9. **Rival row.** Orbit: none, the app has no such screen. Its site marks a built-in assistant "Coming soon" (study 04, line 211). The nearest file is `web-palette.webp`. Paca: `paca-live/ai-conversations-1440.png` (empty, because agents could not run in the live test, study 07 line 114), `conversations.png` and `docs-page-with-ai-chat.png` (frames of the repo's demo).

Orbit's palette mixes "Go to" commands with full-text results and snippets, and gives no written answer. Paca has a thread list with a chat beside it, a floating round button on every page, and agents that write docs and create tasks while the chat lists lines such as "tool: create_task" (twice in `docs-page-with-ai-chat.png`).

CircleAI is better in 4 ways. Every sentence names its source, with the quote, speaker and time for a note, where Paca's frames show tool names and no source (rule 5). The assistant proposes and a person accepts each row, where Paca's agent creates tasks in the run (rule 4). There is no floating button, and Paca's covers "Show 10" on Home and the send button of the comment box (study 07, line 145). It runs on the customer's server by default, with the place named under each answer.

The rivals are better in 5 ways. Paca's agents run code and act in many steps, which this assistant does not. Paca keeps a shared thread that a team can read, and an answer here is private until saved. Orbit's search is instant and needs no model. Linear already ships a feed it calls Pulse, "a daily or weekly update you can read or listen to" (https://linear.app/docs/ai-at-linear), and CircleAI's brief is per meeting series only. Paca uses a hosted model that can answer in seconds, and this assistant on a small CPU server can take minutes.

10. **Rejected.** A chat page with threads on the left, as Paca has, because it makes the assistant a place to talk and hides the sources behind the talk. The list of questions is a table of results. One answer shared with the whole project by default, because the same question has a different true answer for Maya and for Tomás (`FACTS-E3.md` section 4). A page of "Rule checks", cut in D158. A "Find" page that replaces "Ask" when the AI is off, cut in D170.

11. **Backend.**

From the base app: the signed-in person, project membership and roles, docs with block insert, tasks and proposals, and the palette.

From the CircleAI service, all on the customer's server:

- The memory search of `ProjectMemory.md`, called with the asker, the project, the "In" choice and the "For" reader.
- A job runner with a queue of 1 language job at a time, shared with the notes pipeline. Questions go first in the queue. Jobs stream sentences and can be stopped.
- Prompts per job. A debate is 3 calls: the case for, the case against, each without sight of the other, then the recommendation from both.
- A step that takes the passage numbers a sentence names and supplies the quote from the service's own store. Dates and counts are filled by code.
- The store of questions and answers, readable by the asker only, with source IDs and the list of passages read, never copies of quotes. A source deletion removes the sentences that used it.
- The audience check: it lists passages read that the new readers may not read, and runs the model again only then.
- Rules with no model: the 3 lines of the template menu, the 5 rule sections of a brief, the numbers of a status update, the counts, the rows "By rule".
- `POST /projects/{id}/asks` with `{kind, question, in, for}`, `GET /asks/{id}` as a stream, `POST /asks/{id}/stop`, `POST /asks/{id}/go-deeper`, `POST /asks/{id}/save-as-doc`, `POST /asks/{id}/audience-check`, `POST /asks/{id}/send`, `GET /projects/{id}/asks`, `DELETE /asks/{id}`, and the proposal calls of `Inbox.md`.
- 1 audit row per question: who, when, the project, the kind of question, the count of passages read by source kind (for example "5 meeting notes, 3 tasks, 1 proposal"), and where the model ran. The row holds no question text. `PrivacySettings.md` shows a count of questions by kind for each month (D171).

Speed is unknown. `research/02` section 4.2 estimates the language step of a 1-hour meeting at 1 to 3 minutes on a 24 GB GPU and 10 to 20 minutes on 8 CPU cores, with no source for either, and section 4.3 puts a meeting at about 1.5 to 3 hours on the cheapest workable server. An answer reads far less text than a meeting. My estimate is 1 to 2 minutes on 8 idle cores, from the report's 14 tokens a second on a 32-core server. Nobody has measured it. A second small model for answers is a way out, and it is not designed here.

12. **AI off (D76, D170).** The AI is off when the project's data rule says "AI: off in this project" (`_cross-E2.md`, which owns the rule), or when the workspace has no model. The project link "Ask" is then not drawn. Nothing is greyed out, no AI control is drawn, and no line asks the reader to turn the AI on. Word-index search lives in the palette and in the search of the Notes list (D171). Old answers are kept and cannot be opened while the AI is off, and they show again under "Your questions" when it is on.

| Board | With AI | AI off |
| --- | --- | --- |
| `find-palette-1440`, `find-palette-1024` | The palette with an ask row | The same search, as rows in groups: "Said in meetings 3", "Decisions 1", "Tasks 2", "Docs 1". Each row opens to C15 with "Play 10 seconds". No sentence is written and no ask row is drawn |
| `ask-off-decision-1440` | Debate | A doc from the template "Decision record": "Decision", "For", "Against", "Decided by". Rules fill the facts line: "M3 Booking flow, Fri 18 Dec, 14 of 22 done, 2 overdue, 1 blocked" |
| `ask-off-brief-1440` | 7 sections | The 5 rule sections of `FACTS-E3.md` section 10, and an empty "Agenda" |
| `ask-off-status-1440` | Written update | The same 5 headings. Rules fill "Progress", "Waiting on you" and "Next". "Decided this week" lists the decisions on record. "For" still limits what is shown to what Lukas can see |
| `ask-off-feature-doc-1440` | "Draft from memory" | "PRD", "BRD", "Blank" only, as in `FeaturePage.md` |

With the AI off a brief, a status update and a decision record start from the templates menu of `Templates.md` (area E2), because the page "Ask" is not drawn. Area E2 needs to list them there.

**Guest.** A guest has no "Ask" link, no palette row and no draft block in version 1. Lukas reads what the team wrote for him as a doc shared with "Share with guest" (D56).
