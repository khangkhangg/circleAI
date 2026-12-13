# CircleAI: rulings and proposal

Date: 2026-12-03. Method: 3 researchers, 3 critics, then the lead's rulings.
Sources are in `research/` (3 reports) and `critique/` (3 critiques, 52 numbered objections).

## What was checked and what was not

The lead checked these on GitHub on 2026-12-03:

- Huly's README says the repo is frozen and the hosted service has shut down.
- Kaneo is MIT and has `apps/mobile` and a `plugins` folder.
- Orbit (coollabsio/orbit) is Apache-2.0, was created 2026-08-31, has 758 stars and was pushed on 2026-12-02. Its README lists tasks, docs with live editing, chat, a phone app and an MCP server that reads and writes tasks and docs.
- Paca (Paca-AI/paca) is Apache-2.0, was created 2026-03-20, has 2,122 stars and was pushed on 2026-12-02.

Nobody ran any of these apps, so "looks nice and is fast" rests on repo screenshots only.
All processing times are estimates. All legal points come from secondary sources and need a local professional.

## Rulings

Later rulings win.

1. **Huly, AFFiNE and Outline are out as a base.** Huly is frozen, AFFiNE's server needs a paid licence for production, and Outline is BSL 1.1. Researcher and critic agree at the source.
2. **Kaneo is out as the base.** The critic found no notes or pages module in its code, so the Notion half would be built from zero.
3. **Orbit is the first base to trial, and Paca is the second.** Both are Apache-2.0 and already have tasks plus docs. Orbit is lighter (one binary, SQLite) and has a phone app. Its costs are a Rust server, one main author and an age of 3 months. Paca is Go, has 45 authors and no phone app.
4. **The meeting AI is a separate service, not code inside the fork.** It writes tasks and notes to the base through the API or MCP. The base then stays replaceable, and schema churn upstream (231 migrations in 3.5 months for Orbit) cannot break the AI.
5. **Fork late and thin.** Start with the base unmodified. Fork only when the recording button and the proposals inbox must live inside its screens, and add new tables without changing existing ones.
6. **No GPU server at the start.** At 5 meetings a day a monthly GPU server sits idle about 97% of the time. Use a GPU rented per second, or the CPU with slow results, until the load passes about 240 GPU-hours a month.
7. **The speech model is chosen by a test, not by a paper.** Run 4 models (Whisper large-v3, turbo, PhoWhisper, NVIDIA's Vietnamese Parakeet) on 3 of the owner's own recordings. No published test covers Vietnamese meeting audio.
8. **No stored voiceprints in version 1.** A person names the speakers once per meeting, and names carry across a meeting series. Biometric data is sensitive under Vietnam's Decree 356/2025.
9. **Tasks carry proof.** Each extracted task keeps a word-for-word quote, a 10-second audio clip and a timestamp. Code rejects a task whose quote is not in the transcript, and code resolves dates.
10. **The AI acts alone only on small, undoable changes.** It applies a speaker's own new tasks, date moves and "done" marks, with a badge and one-click undo. It proposes anything that lands on another person or moves a project deadline. This keeps "AI in the middle" without the 20 approval clicks per meeting that the critic counted.
11. **Clients come in this order.** First the web app with microphone plus tab audio, and an upload inbox that takes files from any phone or watch recorder. Second a thin native phone recorder, because iPhone browsers lose the microphone when the screen locks. Third the Apple Watch app, which must be native Swift in every stack.
12. **No meeting bot.** Tab audio captures both sides of a Meet or Zoom call with no bot and no desktop app.
13. **The market gap is narrow and demand is unproven.** ClickUp, Asana, Notion, Motion, Atlassian, Microsoft and Zoom already turn meetings into tasks. In Vietnam, MISA AMIS OneAI and Memobot are reported rivals. The open gap is self-hosted, local AI joined to a team project model.

### Owner's decisions, 2026-12-03

The owner said: product to sell, for customers with sensitive data but open to any client, Notion design language, clean, desktop and iPad, easy team collaboration, a clear view of progress and project scope.

14. **CircleAI is a product to sell.** The first buyers are teams with sensitive data (law, health, finance, agencies under NDA), and any other team can use it. Ruling 13 still stands, so paying demand must be tested with real buyers before the build goes past version 1.
15. **One codebase, three ways to run it.** Mode A runs on the customer's own hardware with local models, and no data leaves. Mode B is a private single-customer instance that the owner runs. Mode C is shared hosting, later. The model endpoint is an admin setting that defaults to local, and a remote endpoint shows a warning.
16. **Privacy must be provable, not promised.** Version 1 has an audit log, timed audio deletion, full export, and a page that lists every place data goes. This is what a sensitive buyer checks first.
17. **The base stays Apache-2.0 (Orbit, then Paca).** That licence allows selling and closed additions. The product needs its own name and logo, and the trademark rules of the base are still unread.
18. **The design language is Notion-like.** That means pages in a tree, a block editor with a slash menu, tasks as database views (table, board, timeline), a quiet palette and much white space. It copies no Notion name, logo, icon or illustration. Orbit's editor is BlockNote, which is built for this style.
19. **Desktop and iPad are the two full layouts.** The phone is for capture and quick review only. iPad rules are touch targets of 44 points, no hover-only control, and a side panel that keeps the clicked row in view. Recording in iPad Safari may stop when the screen locks, and this is untested.
20. **Each project has one home page that answers "where are we".** It shows scope (in, out, changed), milestones with progress, decisions, slipping deadlines and what changed since the last meeting. Each line links to the quote that caused it.
21. **Collaboration uses the base's live editing.** Version 1 adds comments, mentions and one shared activity feed per project. It adds no chat of its own.

### Owner's decisions, second set, 2026-12-03

22. **CircleAI is a global product.** Anyone can sign up to the hosted version, and anyone can clone the open-source code and host it. This replaces the order in ruling 15: shared hosting with open sign-up is in version 1, next to self-hosting.
23. **Vietnam-specific legal work is dropped.** The owner said not to worry about the data issue. Open question 5 is closed, and the Decree 356/2025 reasons in rulings 8 and 16 no longer apply. Voiceprints stay out of version 1 for accuracy reasons only.
24. **The design phase has started.** It studies the Orbit and Paca screens and flows, then defines CircleAI's own UI, user flows, personas and journeys as a review canvas.

## Proposed product

### Shape

```
Web / phone / watch file  ->  upload (chunked)  ->  queue worker
   worker: speech to text -> speaker split -> LLM (JSON: summary, tasks, decisions)
   worker: quote check + date resolve  ->  base app API (Orbit or Paca)
   base app: projects, tasks, docs, proposals inbox, undo
```

### Objects

Workspace, project, note (typed), recording, transcript, speaker, task, decision, deadline.
Notes link to one recording and transcript. Tasks and decisions link back to the quote that created them.

### Note types and what each extracts

| Type | Extracts |
| --- | --- |
| Meeting or client call | Summary, decisions, tasks with owner and date, open questions |
| 1:1 | Private to the 2 people. Commitments by each side, topics to revisit |
| Interview | Answers per question, strengths, concerns, a scorecard draft |
| Standup | Done, next, blocked, per person |
| Voice memo | One person's tasks and ideas, applied without approval |

### Version 1 (target 8 weeks, an unsourced estimate)

1. Base app running unmodified, with projects, tasks and docs in English and Vietnamese.
2. Capture by browser (microphone plus tab audio), file upload, and an upload inbox for phone and watch recordings.
3. Worker with the winning speech model, speaker split, and the smallest LLM that passes 20 hand-labelled tasks.
4. Rule 10 as built: automatic small changes with undo, a proposals inbox for the rest.
5. Three templates, which are meeting or client call, 1:1 and voice memo.
6. A consent checkbox, a recording indicator and timed audio deletion.

### Version 2

- Thin native phone recorder with background recording and chunked upload.
- Follow-up automation: reminders, stale tasks, deadline slips, a brief before each meeting, and "what changed since last meeting".
- Interview and standup templates, calendar sync, a decisions list per project.

### Later

- Apple Watch app in Swift, and Wear OS.
- Opt-in voice enrolment, only after a lawyer answers the consent question.
- AI priority and deadline changes across a whole project.

### What could set it apart

- Proof on every task (quote, clip, timestamp). Fireflies has clips, so this is necessary but not unique.
- Self-hosted with local models, which the big tools do not offer.
- Vietnamese and mixed Vietnamese-English speech, if the model test shows it works.
- An AI that acts under a clear, undoable rule, where Asana and others only suggest.
- Project memory across meetings: what was promised last time and what slipped.

## Open questions for the owner

1. Answered on 2026-12-03: a product to sell (ruling 14). Still open: which 5 to 10 sensitive-data teams can you talk to before building?
2. Is a Rust server (Orbit) acceptable, or do you want Go (Paca) or the PHP fallback (Leantime, AGPL)?
3. May audio leave your server for a GPU rented per second, or must every step run on your own hardware?
4. Is Vietnamese or English the first language to get right?
5. Recording consent and hosting recordings on a server abroad both need a local lawyer before any outside user.

## Next steps

1. Record 3 real meetings and run the 4-model speech test.
2. Start Orbit and Paca side by side and look at the real screens.
3. Hand-label 20 tasks from those meetings and test 2 LLM sizes on them.
