# Critique across specs: area E3, Assistant

Critic, section E3, 2026-12-03. "Item 5" means item 5 of `critique/Assistant.md`. "Cross" means `design/specs/_cross-E3.md`.

## Verdicts on the designer's 8 questions

| # | Question | Verdict | Evidence |
| --- | --- | --- | --- |
| 1 | "Ask" for a guest over what the guest may see | KEEP. No guest "Ask" in version 1 | D45 and D11 give a guest items, not notes. Lukas's memory would hold his 10 items, 9 scope lines and 5 milestones, and his project home already shows all of them (`FACTS-B.md` section 9). So most questions would end in "Nothing was found", on a queue he shares with the team (item 24) |
| 2 | Which project the palette asks about from the Inbox or "My tasks" | CHANGE. Never the project opened last without saying so | Item 29. Use the open row's project, or 1 ask row per project as `create-palette-no-project-1440` does |
| 3 | Whether the audit log holds the question text | KEEP. No text | A question can quote a 1:1 ("what did Priya say about Tomás"), so an admin who reads it breaks D12. Microsoft's Copilot audit record makes the same cut: it holds who, when, the resources read and message IDs, not the words (https://learn.microsoft.com/en-us/purview/audit-copilot, fetched today). One gap follows below |
| 4 | A fifth project link, "Ask" | KEEP with the AI on. CUT "Find" with the AI off | A first-time user cannot find an assistant that lives only in the palette (rule 31). With the AI off the sidebar already has "Search" (`Shell.md` line 16), so "Find" is a second door to one job (rule 8). The grouped result page opens from the palette |
| 5 | "Keep out of memory" per note in version 1 | CUT from version 1 | The spec's own samples collide. The what-if board keeps out "Front desk staff, interview 3", and that interview is source 1 of the PRD draft (`FACTS-E3.md` section 11). No spec says what an answer, a saved doc or a task proof shows when its source is kept out later. That is 3 new states for 1 menu entry (rule 8). The owner may overrule this for privacy reasons, and then those 3 states must be drawn |
| 6 | A plain search index of transcripts when the AI is off in a project | CHANGE. Words only | `_cross-E2.md` line 75: "Off means the language model reads nothing in this project." `ProjectMemory.md` line 99 searches "by words and by meaning", and meaning needs the embedding model. So the off board's line "Nothing is sent to a model" (line 72) is false as designed. With the AI off, use the base app's word search with the reader filter, and make and keep no embeddings |
| 7 | Skipping "Accept task" for a task the asker gives to themselves | KEEP "Accept task" | Item 18 |
| 8 | The memory as its own row in the data map | CHANGE. 2 new rows | Rule 2 says privacy shows in the product: "where data goes, local models, deletion". The memory differs from row 3 in 2 ways the buyer cares about: it is not in backups (`ProjectMemory.md` line 100), and passages leave the server with a remote model ("4 passages left this server"). The store of questions and answers is a second new store with its own delete rule (item 2). Hana's client asks "what does your AI keep", and 9 rows give no answer |

The gap in verdict 3: the audit row holds "passages read" as 1 number. Microsoft's record lists each resource read. Add the count by kind ("5 meeting notes, 3 tasks, 1 proposal"), which C64 already has, and no titles.

## The 2 conflicts

**The palette's first row.** Area E2 wants its create rows first, at 3 letters. Area E3 wants its ask row first, at 3 words. Neither gets first place. `orbit/web-palette.webp` shows the best match first, and D75 keeps Orbit's keys. The order is: best match with `Enter`, then "Do" with the create rows and `Ctrl Enter` for the first of them (`_cross-E2.md` line 64 stands), then results, then the ask row as the last row. Text that ends in "?" moves the ask row to first place. On an iPad every row is 1 tap, so the order costs nothing there. Evidence and scenario are in item 28.

**E2's rule-based suggestions and E3's 4 "Rule checks".** They are 2 jobs, and only 1 list should exist for each. E2's rules fill 1 field on a new item, so they stay in E2. E3's 4 checks scan a whole project. 2 of them, overdue and blocked, are already on the project home ("At risk", D89) and in the brief. So the 4 checks get 1 home, and area E2 or section D owns it, not the assistant. I propose the project home, as rows with "New task" where a rule can fill the title. "Suggest work" then shows those same rows first, marked "By rule", with the AI on or off (item 21, D76). The start row "Rule checks" goes.

## Problems across specs

1. `ProjectMemory.md` line 29: "An answer ... joins memory only when a person saves it as a doc." The saved doc then counts as a doc by Maya. A later answer cites AI text as "From a doc, Maya Okafor", so rule 5 names a person who did not write it. Old facts also return this way: the saved line "waits for your decision" can be cited after the decision. Fix: a doc saved from an answer is read into memory only for the paragraphs a person has edited. Its chips keep pointing at the first sources.

2. Line 65 and `_cross-E2.md`: 3 words for 1 act. The assistant says "Accept task", `Create.md` line 76 says "Add", and line 74 says "Add to feature". Rule 15 and D109 ask for fixed words. Pick 1 verb for "make this suggested item real", and let the lead name it.

3. Cross, C10a: the "Ask" link carries a dot when a background job is ready. D16 says the shell has no bell. A dot in the sidebar of 1 project is not seen from the Inbox, from another project or from a full page. Fix: a C21 toast, "Your debate is ready.", with "Open", on any page. Keep the dot as the mark that it is unread.

4. Cross section 8 adds "asked the assistant" to the audit log and a third origin to `Inbox.md`. The first stands with verdict 3. The second goes with item 4.

5. `PrivacySettings.md` line 60, the delete dialog: Cross section 8 adds "and its lines in the project memory". Add the sentences in saved answers too (item 2).

6. Question 2 of `_cross-E2.md` (line 130) is open: with the AI off, is a recording still turned into text? Verdict 6 depends on it. If the answer is no, a project with the AI off has no transcript to search, and `ask-off-find-1440` must not show "Said in meetings 3".

7. Cross section 9 counts "0 clicks with `Ctrl K`" to ask. With the palette order above, a question that does not end in "?" costs 1 more key to reach the last row. State the new count under D4.

## What I could not check

- No board exists, so I checked no contrast, no real height and no wrap.
- No model ran. My 1 to 2 minutes for an answer on 8 CPU cores is an estimate from `research/02`, whose own source for it is weak.
- I did not check whether the base editor can show a block to 1 person only (item 23).
- I did not check how well a 9B to 12B model copies speech text word for word. Item 13 rests on the lack of any measurement, not on a measured failure.
- I did not open `paca-live/ai-conversations-1440.png`.

## What the designer got right

- The filter runs inside the search, before the model gets any text. Notion and Glean state the same line, and the 2 boards for Maya and Tomás prove it with 1 question.
- Sources come first, in about 2 seconds, before the model writes. This is the right answer to a slow model, and item 24 only makes it the fallback too.
- No chat page, no floating button, no model picker, no thumbs. The list of questions is a table of results. Rule 8 is kept.
- The debate has no green or red, and its 2 cases are written apart.
- "Nothing in this project's memory answers that." with the words searched, and no answer from what the model knows.
- The assistant never accepts and never writes into a doc without a mark. Paca's frame shows why.
- The audit row holds no question text, and questions stay out of the project feed.
- The status update for a guest is written from what the guest may see, and the asker is told what was left out.
- Every duration is marked as invented, and Cross section 11 lists 11 things that were not verified. That list made this review faster.
- The 5 rule sections of the brief need no model, so the brief works with the AI off.
