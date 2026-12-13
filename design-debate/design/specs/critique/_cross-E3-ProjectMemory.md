# Cross-spec critique of area E3, from the critic of `ProjectMemory.md`

Critic E3, 2026-12-03. This file covers problems that touch more than 1 spec, a verdict on the designer's 8 questions (`_cross-E3.md` section 12) and a ruling on the 2 conflicts with area E2. Item numbers such as "PM 1" point to `critique/ProjectMemory.md`.

## Verdicts on the 8 questions

1. "Ask" for a guest over what the guest may see. No in version 1. Verdict KEEP the designer's line.

   The guest view is set by 6 rulings, each for 1 screen: D11, D37, D45, D55, D91 and D104. An assistant would have to obey all 6 in 1 search, and PM 3 shows that the passage table already breaks D11 for plain search. A "nothing found" also tells a person outside the studio that a topic exists or does not. Lukas's job is "Show me scope and progress, and what you are waiting on me for" (`PERSONAS.md`), and the project home and the shared status update do that.

2. Which project the palette asks about from the Inbox or "My tasks". Verdict CHANGE.

   "The project opened last" is a state the user cannot see until the row is read. A wrong project gives a confident "Nothing in this project's memory answers that." Area E2 solved the same case for create with the board `create-palette-no-project-1440` and the entry "In another project" (`Create.md` line 122). Use the same pattern. When an Inbox row is selected (D8), the ask row takes that item's project. Otherwise it names the last project and offers "In another project".

3. Whether the audit row holds the question text. No. Verdict KEEP.

   Microsoft's audit record for Copilot holds "which user interacted with Copilot, when the interaction took place, and where it occurred" and "references to files, sites, or other resources", and its "Messages" field holds message IDs and no text (https://learn.microsoft.com/en-us/purview/audit-copilot, fetched today). So a large vendor's audit log makes the same choice.

   One sentence must change. `Assistant.md` line 100 says nobody else can open an answer, "the lead and the admin included". The store is on the server's disk, so the honest limit of `PrivacySettings.md`, "The person who runs this server can read its disk and its backups", applies and should stand beside it.

4. A fifth project link, "Ask". Verdict KEEP "Ask", CUT "Find".

   With the AI on, the link earns its place. Rule 3 puts the AI "in the middle of everything", and background jobs need a home for their dot. With the AI off, a link named "Find" sits 1 level under the sidebar's "Search" (`Shell.md` line 16), so the project has 2 doors to 1 search. A link that changes its name per project also breaks rule 14, "no invented controls".

   With the AI off the project has 4 links. The palette does the finding, and "Decision record" and "Start from a template" belong to `Templates.md`. The memory page is then reached from the project's "More" menu as "What search covers".

   One width fails in both cases. `Assistant.md` line 31 puts 5 links and the memory line in 1 header. At 716 px usable width and text 40 percent longer, 5 links of about 110 px and a line of about 280 px need about 830 px. The memory line must drop under the header at 1024.

5. "Keep out of memory" per note. Verdict CUT from version 1. The evidence is PM 15.

6. A search index when the AI is off in a project. Verdict CHANGE. Keep a word index and make no embeddings. The evidence is PM 18.

7. Skipping "Accept task" when the asker gives a suggested task to themselves. No. Verdict KEEP the designer's line.

   Rule 4 lets the AI act alone on "the speaker's own item". A question is not a commitment, and nobody said the task. `research/02` line 156 names "Invented task" as a known failure, where a model "turns a discussion into a commitment". "Suggest work" returns 3 rows in the sample, and 2 of them have Maya as owner. Without the click, 1 question would change the count of 76 tasks. D80 already holds features to the same line.

8. The memory as its own row in the data map. Yes. Verdict CHANGE. The evidence is PM 17, and the store of questions needs a row too.

## The 2 conflicts with area E2

9. First place in the palette. `_cross-E2.md` line 64 says that with 3 letters or more "the create rows carry the typed text" and "`Ctrl Enter` picks the first create row". `_cross-E3.md` section 7 puts the ask row "above Do when the text has 3 words or more" and `Enter` opens it.

   The 2 keys do not collide. The position does, and plain `Enter` is the real question. "Booking flow spec" is 3 words and is a search. "Fix timezone bug" is 3 words and is a task title. With the E3 rule, `Enter` on either starts a model job of 38 seconds, writes an audit row and, on the board `ask-remote-1440`, sends passages off the server. A user who wanted to open a doc gets a queue.

   Ruling I propose. Plain `Enter` never starts a model call by position alone.

   | Place | Row | Key |
   | --- | --- | --- |
   | 1 | The best match of "Go to" and search. It is instant and needs no model | `Enter` |
   | 2 | The ask row. It moves to place 1 only when the text ends with a question mark | `Enter` when it is first, or arrow and `Enter` |
   | 3 | E2's create rows | `Ctrl Enter`, as E2 wrote |

   The first row is then the same with the AI on and off, which D76 wants. The designer's count of "0 clicks with `Ctrl K`" stands for a question that ends in "?".

10. E2's suggestions by rule against E3's 4 "Rule checks" (`Assistant.md` line 175). The 4 checks are blocked 7 days or more, overdue, features with no task and tasks in no feature.

    Three places already show these. The project home shows overdue and blocked as the reason for "At risk" (D33, D89). The Work filter opens every milestone with a match (D87). E2 suggests by rule on a new item. A fourth list under a link named "Find" is a second project home, against rule 12.

    Ruling I propose. Cut "Rule checks" from E3. E2 keeps its fill rules on a new item. With the AI on, the same 4 rules stay as sources of "Suggest work", where each row says "by rule" and cites its count. The designer already asked the lead to merge the 2 lists, so I expect no fight here.

## Problems across the 2 specs

11. The phrase "Nothing else you can read says more about the kickoff." (`FACTS-E3.md` section 4, Tomás's answer).

    "You can read" tells Tomás that more exists that he cannot read. D12 allows "From a private 1:1" on the task, and it does not allow the answer to hint at the rest. Severity major. Use "Nothing else in this project's memory says more about the kickoff."

12. The answer foot has 1 state. C60 "Under an answer" reads "Memory was up to date at 09:04." (`_cross-E3.md` section 7).

    The memory has 5 other states. An answer written during a rebuild, while 3 changes wait or while a recording waits for names must say so in its foot, or the saved doc carries a false line. Severity major. Give the foot the same 6 states as the page.

13. The queue of 1 language job, shared with the notes pipeline (`Assistant.md` lines 111 and 154).

    The board line says "Your answer starts in about 4 minutes." On a server with no GPU, `research/02` line 193 gives 10 to 20 minutes for the language step of 1 meeting and line 200 says "5 meetings at up to 3 hours each is 15 hours of compute a day". An answer behind 2 queued meetings waits hours. The 38 seconds are also for a GPU-like speed. At the report's 14 tokens a second on 32 cores, reading 9 passages and writing 4 sentences is over 1 minute by my estimate.

    Severity major. Answers must go ahead of meeting jobs, or a small second model must serve them. The screen should show the measured wait and never "about 4 minutes" as fixed text. With sources first, the screen is still useful while it waits, and that part of the design is right.

14. Word-for-word quote checks (`_cross-E3.md` section 3).

    The check proves that a quote exists. It does not prove that the sentence above the chip says what the quote says. `critique/02` line 53 made the same point about tasks: "the quote check cannot catch it". Counts and "nothing found" lines are computed and are safe. A sentence such as "The team agreed that the staff test runs on staging" rests on 1 decision by 1 speaker.

    Severity major. Say on screen what the check covers: "4 quotes match their source" is true, and "Checked" as a label claims more. Small local models will also fail the check often. The spec should say what the reader gets when 3 of 4 sentences are removed. I propose the sources alone with "The model could not write an answer that its sources support."

15. What the owner asked for (rule 31): "research, debate, suggest tasks and features, and recommend decisions."

    All 4 are drawn, so the scope is met. The narrowing is in depth. A debate is 3 model calls over 14 passages, and the design debate the owner names ran designers and critics in rounds with a ruling at the end. "Go deeper" has no fact table in `FACTS-E3.md`, so the research job is the least specified of the 5. Severity minor. Add the facts for `ask-research-1440`, and let a debate end with "What would change this recommendation", which the 2 "Not in the project's material" lines already hint at.

16. Part numbers. `_cross-E3.md` section 7 takes C60 to C64 "to leave room". D111 says E3 and F "take the next free numbers" after E2. `_cross-E2.md` line 37 defines a C50 that collides with E1's C50, which D111 already rules on. Severity minor. The lead renumbers once E2's last number is fixed.

17. Speech to text when a project is "AI: off". No spec of E2 or E3 says whether it runs. Severity major for the lead, since it decides what "Search covers" lists (PM 18).

## What the designer got right

- The filter runs inside the search, before the model gets any text. Notion and Glean state the same line, and the 2 boards for Maya and Tomás prove it with 1 question.
- "Left out" as a section, with private notes named as a kind and never counted. No rival screen does this, and the rejected "32 of 34" shows the designer saw the leak.
- The audience check when an answer leaves the asker, with the safe button in focus.
- Sources 2 seconds in, before any written word. It makes a slow server useful.
- No green and red on the 2 sides of a debate, for the reason given.
- The assistant proposes and never accepts, also for the asker's own task.
- No question text in the audit log, and questions kept out of the project feed.
- Exact search inside 1 project. The pgvector quote is correct, and 2,140 passages need no approximate index.
- No memory page and no "Ask" on the phone, and none for a guest.
- Section 11 of `_cross-E3.md` lists what was not verified in plain words, with the invented times named as invented.
