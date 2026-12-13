# Critic brief addition, section E3: project memory and the assistant

First read `briefs\critic.md` and follow it in full. This file adds what that brief does not list. The task that started you names your SPEC: `ProjectMemory.md` or `Assistant.md`. Write only `design\specs\critique\<your spec>` and `design\specs\critique\_cross-E3-<your spec>.md`.

## Read as well

- `briefs\designer-E.md` (the owner's words at the third review).
- Rules 22 to 33 in `design\RULES.md` and rulings D69 to D111 in `design\RULINGS.md`. Do not re-argue them.
- `design\specs\_cross-E3.md` and `FACTS-E3.md`, and the other E3 spec for context.
- `design\specs\_cross-E1.md` and `_cross-E2.md` for conflicts.
- `research\02-ai-pipeline.md` and `critique\02-ai-pipeline.md` for what a self-hosted model can do, and how fast.

## The owner's words to test

- "Each project should have their own RAG memory, so it's always update, so project always have full context."
- The assistant should work like the design debate did for the owner: research, debate, suggest tasks and features, and recommend decisions.
- "Smart and suggestive", "with or without AI", for people in privacy-sensitive work, giving "great transparency of all the works".

## Attack first

1. Privacy of the memory (rules 2, 19, D11, D12, D45): can an answer, a count, a source chip, a "nothing found" line or a timing difference reveal a 1:1, a voice memo or an internal item to someone who may not see it? Walk Maya, Priya, Tomás, Hana and Lukas through the same question.
2. "Always up to date": what happens between an edit and the memory knowing it, after a delete, after "Undo", and when audio is deleted by the timer.
3. Truth: the claim that every sentence has a source or is not shown. Is word-for-word checking realistic on a local model, and what does the reader see when most sentences fail?
4. Whether the assistant really does what the owner asked: research, a debate with a case for and against, suggested tasks and features, and a recommended decision. The designer made it narrower than rule 4 allows.
5. Speed on a self-hosted server with no GPU, and what the screen shows while it waits.
6. The "AI off" state (D76): is the page still useful, and is it drawn.
7. Simplicity (rule 8): a fifth project link, the palette's first row, and overlap with E2's suggestions.

## Give a verdict with evidence on the designer's 8 questions

(1) "Ask" for a guest over what the guest may see. (2) Which project the palette asks about from the Inbox or "My tasks". (3) Whether the audit log holds the question text. (4) A fifth project link "Ask". (5) "Keep out of memory" per note in version 1. (6) A plain search index of transcripts when the AI is off in a project. (7) Skipping "Accept task" when the asker gives a suggested task to themselves. (8) The memory as its own row in the data map.

Also rule on 2 conflicts: E2's palette "create row" and E3's "ask row" both want first place, and E2's rule-based suggestions overlap E3's 4 "Rule checks".
