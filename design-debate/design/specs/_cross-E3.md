# Cross-screen patterns for area E3

2026-12-03, second version after critic E3 and rulings D146 to D171. Area E3 covers `ProjectMemory.md` and `Assistant.md`. New facts are in `FACTS-E3.md`. It applies rules 29 to 32 and rulings D76 to D78. Section 8 lists every line in earlier specs that this area changes.

## 1. One memory, filtered for each reader (D77, D146, D147)

A project has 1 memory. It is not copied per person. The filter runs at the moment of the question, inside the search, before the model gets any text. A stored "who may read" on a passage is only a cache. The query joins the live membership, 1:1 and share tables, so a removed member fails the check at once, also while the queue is behind or a rebuild runs.

| Source | Who gets it in an answer | Ruling |
| --- | --- | --- |
| Meeting, interview, shared voice memo, doc, feature doc, task, decision, scope line, milestone date, open proposal | Every member of the project | |
| 1:1 note and its quotes | Its 2 people | D12 |
| A task made from a 1:1 | Every member gets the task. Only the 2 people get the quote. Others get "From a private 1:1" | D12 |
| Voice memo that is not shared | Its author | D38 |
| A recording that waits for names | Nobody | D15 |
| A doc saved from an answer | Every member, but only paragraphs a person edited are read into memory | critic E3 |
| Another project | Nobody | D77 |
| A guest | No assistant in version 1. The palette search covers shared docs and shared items only, never a transcript line | D11, D45, D149 |

Everything the memory page shows is counted for the reader (D146): counts, the time of the last change, the waiting count, the oldest wait, the rebuild bar. Three consequences follow, and each has a board.

1. Two people get 2 different true answers to 1 question (`ask-private-maya-1440`, `ask-private-tomas-1440`).
2. The memory page shows counts "for you" and never a total (`memory-priya-1440`), and a 1:1 that is read leaves no trace on the page of a person who is not in it (`memory-status-tomas-1440`).
3. An admin who is not in a project cannot ask about it and cannot read a source title. The admin sees counts by kind, in "Privacy and data". The line in `PrivacySettings.md`, "The person who runs this server can read its disk and its backups.", stays the honest limit.

The title of a private item is shown only to its owner, marked "Only you" (D150). A switch, "Hide my private items", covers it when the page is shown to others.

Notion states the same line for its own AI: the models "cannot see or use any content you don't already have access to" (https://www.notion.com/help/notion-ai-security-practices). Glean: "Glean generates responses only from content the querying user is authorized to access." (https://docs.glean.com/security/security-principles).

## 2. The audience check (D159, D167)

An answer is private to the asker. The filter of section 1 protects the asker's view only. The model reads every passage the asker may read, so a sentence with a chip can carry words from a passage that has no chip. A check of sentences and chips is therefore not enough. When an answer leaves the asker, the service looks at every passage that was read. If all are open to the new readers, the text stays. If any is closed to them, the answer is written again from the passages the new readers may read, and the screen shows what changed.

| Step | New readers | Check |
| --- | --- | --- |
| "Save as doc" | The project's members | Written for "the team", with names and never "you". Written again when a passage read is closed to some members. The default button is "Write it again without it" |
| "Put in the doc" of a feature, "Keep" on a draft block | The project's members, and guests if the feature is shared | The same. The block enters the doc only on "Keep" (D169) |
| "For: Lukas Brandt, guest" on a draft | The guest | The draft is written from what the guest may see. A line for the asker lists what was left out by kind. The line is page text and is never copied |
| "Send to a person" | That person | A new answer for that person (D167) |
| "Share with guest" on a saved doc | The guest | The same list, in the C41 share dialog |
| "Attach to the proposal", "Propose this decision" | Everyone who may open the proposal | The same |
| Accepting a suggested task | The project's members | The task's proof follows C15. A quote from a 1:1 shows as "From a private 1:1" to others |

The check never removes a sentence in silence. It says how many, and why. A person may write the fact back in by hand, because a person may share and the AI may not (rule 19).

## 3. Every sentence has a source (rule 5, D162)

The model writes sentences and returns passage numbers. It returns no quote. The service supplies the quote from its own store, and dates and counts come from code. The chip says "Source", never "Checked", because a quote that exists does not prove that the sentence follows from it. A sentence with no valid passage number is dropped. When half or more of the sentences fail, no text is shown and the answer says "Not enough in this project's memory to answer." (D165).

| Kind of sentence | What it carries |
| --- | --- |
| A fact from a note | Chip, then quote, speaker, time and "Play 10 seconds" |
| A fact from a doc or a task | Chip, then the line, its author and the day of the last edit (C15 "From a doc") |
| A count | Chip, then what was counted and when, with a link to the same rows. The digit comes from a rule |
| "Nothing found" for a search | The words searched and where: "account, sign in, in 76 tasks: 0 found". The nearest 3 tasks by meaning are listed under it |
| The AI's own view | Only under the heading "Recommendation", with the badge "Recommendation by AI". Each reason in it has a chip |

The answer store keeps source IDs, not quotes (D160). Deleting a recording deletes its passages and the sentences that used it (D152). A backup restore never reads a deleted transcript again.

## 4. The assistant proposes (rule 4, D78, D166)

| What the assistant makes | What it is | Who makes it real |
| --- | --- | --- |
| An answer, research, a debate | Text for the asker | Nobody. It changes no record |
| A recommendation | Text, with "Attach to the proposal" or "Propose this decision" | The decider, in the Inbox (D166) |
| A suggested task or feature | A C16 row in the answer | The asker for their own task, the lead for others (D3). Others press "Edit" |
| A draft doc | A page in Ask, or a marked block in a doc | The person who presses "Save as doc", "Put in the doc" or "Keep" |
| A brief prepared before a meeting | A private page in Ask | The recorder turned the switch on |

The assistant never accepts, never edits a record and never writes into a doc without a mark. This is narrower than rule 4 allows. Nobody "said" these items in a meeting, so there is no speaker whose own item it would be. "Accept task" is not skipped for the asker's own task (D156).

The word for making a suggested item real is "Accept", as in `Inbox.md`. `Create.md` uses "Add" for its own suggestion line (area E2). One of the 2 needs to change, and the lead decides.

## 5. What the assistant did, at 3 levels (rule 32)

| Level | Where | Who reads it | Holds |
| --- | --- | --- | --- |
| One answer | C64 "How this was made" | The asker | Words searched, pieces of text read and used, counts made by rule, calls made, the model and where it ran, time taken, sentences removed |
| The project | `Activity.md` | Members | Only what became a record: "Maya Okafor accepted a task the AI suggested", "Maya Okafor saved an answer as the doc ...", "put an AI draft in the doc of Secure messaging" |
| The workspace | The audit log of `PrivacySettings.md` | Owner and admins | 1 row per question: who, when, project, kind, count of passages read by source kind, where the model ran. No question text. A count of questions by kind for each month (D171) |

Questions are not in the project feed, because a question can show what a person worries about.

## 6. Slow models (D161)

1. Questions go before the notes pipeline in the queue. A running job is not interrupted.
2. Sources first, from the search, in about 2 seconds.
3. A line with the step and the middle value of the last 5 jobs of the same kind on this server. With no history it shows no time.
4. When the wait is long, the line says what is ahead of the question. No unmeasured time figure is shown.
5. Sentences one at a time.
6. Long jobs run in the background. A toast on any page says when one is ready, and the "Ask" link carries a dot until it is opened.

`MeetingNote.md` already tells the reader "The last 42-minute recording took 6 minutes here." (`FACTS-B.md` section 8). The assistant uses the same sentence form.

## 7. Parts to add to `COMPONENTS.md`

The numbers C60 to C64 are mine by D111. E1 has C50 to C55, E2 starts at C56, and section F has C70 to C74. C65 to C69 are free.

New icons for section 1 of that file:

| Name | Paths inside the wrapper |
| --- | --- |
| ask | `<path d="M4 5h16v11H10l-6 4z"/>` |
| memory | `<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>` |

### C60 Memory line

The memory line says whether the project memory is current. In a page header and under an answer it is a link to the memory page. On the memory page it is text, with `role="status"`, so a screen reader hears it only when the state changes.

```html
<a href="#" style="display:inline-flex;align-items:center;gap:var(--s-2);min-height:var(--control-h);font:var(--t-small)/var(--lh-small) var(--font);color:var(--text-2);text-decoration:none">
  <!-- memory icon -->
  <span><span style="color:var(--text);font-weight:var(--w-medium)">Memory is up to date.</span> Checked today at 09:00.</span>
</a>
```

| State | Words | Icon colour |
| --- | --- | --- |
| Up to date | "Memory is up to date. Checked today at 09:00." | `--text-2` |
| Reading | "Reading 1 change. The last one took 2 seconds here." | `--text-2` |
| Behind | "3 changes have waited 4 minutes. Answers do not use them yet." | `--warn`, with the alert icon |
| Waits for names | "Memory is up to date, except 1 recording that waits for names." | `--warn`, with the alert icon |
| Could not read | "1 doc could not be read. Answers use the version of Wed 2 Dec, 14:10." | `--danger`, with the alert icon |
| Rebuilding | "Reading everything again. Answers use the memory of 09:00 until it is done." | `--text-2` |
| AI off | "AI is off. Search finds words in everything below. Nothing is sent to a model." | `--text-2` |

Counts, times and waits in every state are counted for the reader (D146). In a page header only the first sentence shows. The words carry the state, so the colour is never the only signal (rule 17).

Under an answer the line has 4 forms (D163), written in the past tense with the time of the answer:

| Form | Words |
| --- | --- |
| Up to date | "Memory was checked at 09:04." |
| Behind, or a source could not be read | "3 changes were not in memory yet at 09:14. Answers may miss them." Warning kind |
| Rebuilding | "Memory was being rebuilt at 09:14. This answer used the memory of 09:00." |
| Waiting for names | "1 recording was not in memory yet at 09:14. It waits for names." Warning kind |

When the state clears the foot offers "Ask again".

### C61 Source chip

```html
<button aria-label="Source 1: Lukas Brandt, Tue 1 Dec, 10:27" aria-expanded="false" style="height:var(--chip-h);min-width:var(--chip-h);padding:0 var(--s-1);margin:0 2px;border:1px solid var(--border-strong);border-radius:var(--r-control);background:var(--surface);color:var(--text-2);font:var(--w-semibold) var(--t-micro)/var(--lh-micro) var(--font);font-variant-numeric:var(--num);vertical-align:2px;cursor:pointer">1</button>
```

The chip is 24 px with a number. On touch its target is 44 px (D168), and the chips of a sentence sit in a row at the end of the sentence, 44 px apart, so no 2 targets overlap (WCAG 2.5.8 lets a small target pass only when it does not intersect another, https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html, fetched today). Open, it has the `--selected` ground, `--text` colour and `aria-expanded="true"`, and the matching source row is open. A private source adds the lock icon at 12 px before the number.

### C62 Answer

```html
<article aria-label="Answer" aria-live="polite" aria-busy="false" style="display:grid;gap:var(--s-4);font:var(--t-read)/var(--lh-read) var(--font);color:var(--text)">
  <div style="display:flex;align-items:center;gap:var(--s-2);flex-wrap:wrap;font:var(--t-small)/var(--lh-small) var(--font);color:var(--text-2)">
    <!-- C13 badge in words: Answer by AI -->
    <span>From this project's memory. Written on this server.</span>
  </div>
  <p style="margin:0">Clinic staff cannot test before Mon 21 Dec, so Lukas said Fri 18 Dec will not work. <!-- C61: 1 --></p>
  <p style="margin:0">The team agreed that the staff test runs on staging. <!-- C61: 2 --></p>
</article>
```

`aria-busy` is true while sentences are written.

| State | Look |
| --- | --- |
| Sources first | The badge line reads "Writing the answer. The last jobs of this kind took 38 seconds here." No paragraph yet. "Stop" is a C1 secondary at the right of the line |
| Writing | Paragraphs appear one at a time. No cursor that blinks |
| Queued | "1 recording is being processed on this server. Your question is next. The sources are ready now." |
| Stopped | The badge line ends with "Stopped by you." |
| Sentence removed | A last line in `--text-2`: "1 sentence was removed, because its source was not found." Or, after a deletion: "1 sentence was removed, because its source was deleted on Thu 31 Dec." |
| Check failed | 1 paragraph: "Not enough in this project's memory to answer." Then the sources found, as grouped rows |
| Nothing found | 1 paragraph: "Nothing in this project's memory answers that." Then the words searched, and the 3 nearest tasks, in `--text-2` |
| Changed | The source row says "Changed since this answer", and the question line offers "Ask again" |
| Recommendation | The badge reads "Recommendation by AI", and a line under it "The decision is a person's." |
| Draft | The badge reads "Draft by AI". Headings are `--t-h2` |
| Written for a guest | A first line with the people icon: "Written for Lukas Brandt, guest. Uses only what Lukas can see." |
| Written for the team | A first line: "Written for the team. Left out: 1 private 1:1." |
| Draft block in a doc | The article gets the C15 ground and left edge, the line "Draft by AI, asked by Maya Okafor", and "Keep" (secondary) and "Discard" (quiet) |

### C63 Ask input

```html
<form style="display:grid;gap:var(--s-2);padding:var(--s-3);border:1px solid var(--border-strong);border-radius:var(--r-panel);background:var(--surface)">
  <textarea aria-label="Ask about Meridian patient portal" rows="2" placeholder="Ask about this project" style="border:0;outline:0;resize:none;background:transparent;font:var(--t-read)/var(--lh-read) var(--font);color:var(--text)"></textarea>
  <div style="display:flex;align-items:center;gap:var(--s-2)">
    <!-- C4 menu, quiet: "In: Meridian patient portal" -->
    <!-- C4 menu, quiet, drafts only: "For: Only you" -->
    <span style="margin-left:auto"><!-- C1 primary: Ask --></span>
  </div>
</form>
```

The form shows the focus ring on its border when the text area has focus. As a follow-up it has 1 row and the placeholder "Ask a follow-up". In the side panel it is the pinned foot (D69). With the AI off the form is not drawn, because the page "Ask" does not exist (D170).

### C64 How this was made

A folded C7 row. Closed, it reads "How this was made" and, in `--text-2`, "9 pieces of text read, 4 used, 38 seconds, on this server". Open, it shows label rows with the grid of C49, `120px 1fr`.

| Label | Sample |
| --- | --- |
| Searched for | "Lukas", "move M3", "Booking flow date" |
| Read | 9 pieces of text you can read: 5 from meeting notes, 3 tasks, 1 proposal |
| Used | 4, shown as sources |
| Steps | 1 search, 1 count by rule, 1 answer |
| Written by | [LANGUAGE MODEL] on this server. Nothing left this server |
| Sources | 4 sources found, and you can open each one. The wording is the AI's. 0 sentences removed |

A debate reads "Steps: 1 search, the case for, the case against, the recommendation. The 2 cases were written apart." The row "Read" counts only what the asker may read. When a clip was removed by the audio timer, the row "Sources" adds "1 has no sound to play."

### Changes to existing parts

| Part | Change |
| --- | --- |
| C10a | A fifth project link, "Ask", for members, drawn only with the AI on. It carries the D16 dot when a background job is ready, and a C21 toast tells the reader on any other page |
| C13 | 3 more full-word forms: "Answer by AI", "Recommendation by AI", "Draft by AI" |
| C15 | 4 new states. "Count": the line reads "Counted from the 22 tasks of M3 Booking flow at 09:04", with the link "Open in Work" and no play button. "Search": "Searched 76 tasks for account, sign in. 0 found." "Private, reader is one of its people": the block shows in full, with the lock icon and "Private 1:1. Only you and Priya Nair can see this." "Source deleted": the source row reads "Source deleted on Thu 31 Dec." |
| C16 | In an answer the second line holds the reason in `--text-2` before the chips. A row made by a rule carries the mark "By rule". New state "Not yours to accept, you are not the lead": the first button reads "Edit" |
| C19 | 2 new labels, "Sources 4" and "Ask". On the answer page at 1440 the panel is open from the start |
| C20 | 1 new use: the audience check, with the safe button "Write it again without it" |
| C28 | The ask row is the last row, and the first when the text ends in "?". It shows with the AI on for any length of text. "Go to" gains "Project memory". `Enter` is for the best match, `Ctrl Enter` for the first create row (D164) |

## 8. Lines in earlier specs that this area changes

| File | Line now | Becomes |
| --- | --- | --- |
| `Shell.md` section 3, as changed by `_cross-D.md` | Project links "Home", "Work", "Notes", "Activity" | Adds "Ask" for members, with the AI on. With the AI off the link is not drawn. A guest keeps "Home" and "Work" |
| `Shell.md` section 3 | "Left out: chat" | Stands. Ask is not a chat between people |
| `Shell.md` section 5 | Palette groups | The ask row comes last, and first when the text ends in "?" (D164) |
| `FeaturePage.md` section 4, "Template" | 3 buttons in an empty doc | A fourth, quiet, "Draft from memory", when the AI is on |
| `FeaturePage.md` section 4 | "Propose tasks from this doc" | Stands. The rows are the same C16 rows as a suggestion |
| `FeaturePage.md`, slash menu of the doc | | Gains "Ask" and "Draft from memory" |
| Project "Data rules" (`_cross-E2.md`) | "AI: off in this project" | Stands, and area E2 owns it. Area E3 says what the off state shows: `Assistant.md` section 12 and the board `memory-ai-off-1440`. The off state keeps a word index and makes no embedding (D153) |
| `_cross-E2.md` question 2 | Is a recording still turned into text with the AI off | Answered by D124. With the speech model on this server, yes. With a remote one, no |
| `Create.md`, the palette | Create rows come first at 3 letters | Best match keeps `Enter`, create rows keep `Ctrl Enter`, the ask row is last (D164) |
| `Create.md` / `_cross-E2.md`, suggestion line | The button reads "Add" | Conflicts with "Accept task" and "Accept feature" here and in `Inbox.md`. The lead picks 1 verb |
| `Templates.md` | | With the AI off, the brief, the status update and the decision record start from its templates menu, since "Ask" is not drawn |
| `PrivacySettings.md` section 3, "Audit log" | Row kinds | 3 new kinds: asked the assistant (with counts by source kind and no text), put a note back is cut, read everything again. A count of questions by kind for each month |
| `PrivacySettings.md` section 4 | The 9 rows | 11 rows: "Project memory" and "Questions and answers", and the embedding model in the model row (D155) |
| `PrivacySettings.md` section 5, interaction 4 | The delete dialog says what goes | Adds "its lines in the project memory", and "the sentences that use it in saved answers", and lists the docs made from such answers |
| `PrivacySettings.md`, "Privacy and data" | | Gains 1 line for owners and admins: "Memory: 4 projects up to date, 1 behind", with "Read everything again" and "Download the source list" per project, counts by kind and no titles |
| `NotesList.md`, `MeetingNote.md`, "More" menu | | No change. "Keep out of memory" is cut (D156) |
| `NotesList.md` search | | Word-index search lives here too with the AI off (D171) |
| `Activity.md` | Line kinds | 3 new kinds, in section 5 above |
| `_cross-A.md` section 4 | Role table | 3 new rows: ask the assistant (members of the project). Open the memory page (members of the project). Read everything again (owner, admin, lead) |
| `Journeys.md`, Maya, before a client call | She reads the note and the Inbox | She can ask, and gets the answer with its 4 quotes in 1 panel |

Nothing in `Record.md`, `Onboarding.md`, `PhoneCapture.md`, `Work.md`, `TaskPage.md`, `ProjectHome-D.md` or `Inbox.md` changes. `Inbox.md` needs no third origin, because a member's suggestion goes through "Edit" and quick create.

## 9. Click counts (D4, plans, no screen exists)

Counts start on the project home. Typing a question is 1 typed field.

| Flow | CircleAI at 1440 | At 1024 | Orbit | Paca |
| --- | --- | --- | --- | --- |
| Ask and see the sources | Text ending in "?": 1 click and 1 field ("Search", type, `Enter`), 0 clicks with `Ctrl K`. Other text: 1 key more, or 1 click on the last row | 1 and 1. The sources are rows under the answer with their quotes | Not possible. No assistant (study 04, line 211) | 2 clicks and 1 field (round button, type, send). No sources shown in `conversations.png`. Not run live |
| Check the proof of 1 sentence | 1 (chip), and 1 more for "Play 10 seconds" | The same | Not possible | Not possible in the frames I opened |
| Debate an open proposal | 3 clicks, 0 fields ("Ask", "Debate a decision", the proposal in the list) | 3 | Not possible | Not checked |
| Status update for the client | 3 clicks, 0 fields ("Ask", "Draft from a template", "Status update for Lukas Brandt") | 3 | Not possible | Not checked |
| Share that update with the client | 3 more ("Save as doc", "Share with guest", confirm) | 3 | | |
| Meeting brief | 3 clicks, or 0 when the switch is on | 3 | Not possible | Not possible |
| Draft a PRD in an empty feature doc | 1 on the feature page ("Draft from memory"), then 1 ("Keep") | 2 | Not possible | 2 clicks and 1 field, by the demo frame |
| See what the memory holds | 2 (the project More menu, "Project memory"), or 1 from the line under an answer | 2 | No such page | No such page |

## 10. Research outside the study files

Fetched on 2026-12-03, except where a row says "search result".

| Claim | Source | Result |
| --- | --- | --- |
| The models "cannot see or use any content you don't already have access to" | https://www.notion.com/help/notion-ai-security-practices | Supports the filter before the model |
| "Notion generates an embedding for each page", stored "in a vector database (currently Turbopuffer)". The page gives no update time | The same page | CircleAI keeps the index on the customer's server and shows the time of its check |
| Q&A "will give you an answer and show you what pages it referenced" | https://www.notion.com/help/qna, search result only | Supports sources under each answer |
| Chat gives "clear in-line citations" and is "designed to answer questions based on the information provided in your uploaded sources" | https://support.google.com/notebooklm/answer/16164461 | Supports a chip per sentence |
| Drive sources "are auto-updated and will sync every few minutes". 50 sources on the free plan, 500,000 words per source | https://support.google.com/notebooklm/answer/16215270 | CircleAI reads each change as it happens and has no source limit in the design |
| "Glean evaluates the signed-in user's identity against those mirrored permissions before returning any results." "Citations link to source documents that the user already has permission to open." | https://docs.glean.com/security/security-principles | Supports section 1. The page gives no time for a permission change |
| When retrieval is empty, the app must say so and not answer from the model | https://developers.glean.com/cookbook/permissions-aware-retrieval, search result only | Supports the "nothing found" state |
| Linear's triage help is not autonomous ("Right now, no") and keeps "a human in the loop". Pulse is "a daily or weekly update you can read or listen to" | https://linear.app/docs/ai-at-linear | Supports proposals. Pulse is ahead of the brief |
| Rovo has search, chat and agents | https://www.atlassian.com/software/rovo | The page does not explain permissions or citations, so I make no claim |
| "With approximate indexes, filtering is applied after the index is scanned." Exact search "provides perfect recall" | https://github.com/pgvector/pgvector | Supports exact search inside 1 project |
| Microsoft's Copilot audit record holds who used Copilot, when, where, and references to resources, with message IDs and no text (cited by critic E3) | https://learn.microsoft.com/en-us/purview/audit-copilot | Supports an audit row with no question text |
| An embedding method can "recover 92% of 32-token text inputs exactly" (cited by critic E3) | https://arxiv.org/abs/2310.06816 | The index is as sensitive as the text, so the data map gets rows |
| Anthropic's citations feature returns pointers to the source and "cited_text" that is guaranteed to be valid (cited by critic E3) | https://platform.claude.com/docs/en/build-with-claude/citations | Supports passage numbers from the model and the quote from the store |

The 3 rows marked "cited by critic E3" I did not fetch again. I rely on the critic's note that it fetched them today.

## 11. Not verified

- No board was rendered. Every width and height is a sum. The sums for the first screenful are 630 px for the memory page at 1440, about 520 px for `ask-answer-1440` and about 704 px for `ask-answer-1024`.
- No model ran. The 2 seconds for sources, the 38 seconds for an answer and every other duration are invented. The 5 minutes of the version check, the 30 seconds after a keystroke and the 10 times the usual time are design numbers.
- Which embedding model fits a CPU and many languages is not researched. `research/02` has no section on it. How well a 9B to 12B local model returns correct passage numbers is not measured either.
- Orbit's server runs on SQLite and on Postgres (study 04, line 231). Whether the CircleAI service can use pgvector beside it, or needs another store on SQLite, is not checked.
- Exact search at 2,140 passages is assumed fast. A project with 200,000 passages was not considered.
- Whether the base editor can hold a block that is "not yet part of the doc" and visible to 1 person is not checked. It needs a spike before boards are built.
- Whether Orbit sends a notice for each comment and share is not known (study 04 line 72 shows a "Webhooks" settings page only). The check of versions on a timer was added because of this.
- Asana's AI help page returned 404 and ClickUp's returned 403. This area makes no claim about either.
- Paca's agents did not run in the live test (study 07, line 114). What Paca's chat shows comes from 2 demo frames and 1 empty live screen.
- I opened none of the rival screenshots myself in this round. I rely on the critic's check of `paca/conversations.png` and `paca/docs-page-with-ai-chat.png`, and on studies 04 and 07.
- I did not fetch the Microsoft, arXiv and Anthropic pages again in this round.

## 12. Questions for the lead

1. A guest has no assistant in version 1. Lukas's job is "show me scope and progress". Should he get "Ask" over what he may see? The critic says no, and D156 says no. It stays closed unless you reopen it.
2. A doc made from an answer keeps its text when a source is deleted, and its chips read "Source deleted". Is that right, or should the doc lose the sentence like the stored answer does?
3. Is a saved answer that is written again for the team worth a second model run (up to a few minutes on a CPU server)? The check skips the run when every passage is open to all members.
4. "Accept task" here and "Add" in `Create.md`: which one stays?
5. With the AI off, the brief, the status update and the decision record sit only in the templates menu of area E2. Does `Templates.md` take them?
6. The memory page is reached from the project's More menu. Is that enough with no sidebar link (rule 8)?
7. While the AI is off, stored answers cannot be opened. Is it enough that they come back when the AI is on?
8. A small second model for answers on a CPU server would keep answers from waiting behind a recording. Is it worth designing?
