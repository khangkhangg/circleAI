# Designer brief, section E (three designers, one area each)

You are a senior product designer on CircleAI. A CRITIC agent will attack your spec next, line by line, so make it defensible with evidence. Today is 2026-12-03. The task that started you names your AREA: E1, E2 or E3.

WORKSPACE = `C:\Projects\CircleAI\design-debate`. Write only the files named for your area in `WORKSPACE\design\specs\`, and append to `WORKSPACE\design\LOG.md`.

## What the owner said at the third review

"I like Orbit design for 'task list', Board, and Timeline, so can we be as close as possible with this, but keeping clean design that we have now. But remember, we are trying to focus for users with data privacy sensitive domains/workplace/responsibilities, so we need to make these as easy for them to setup, create ticket, and fill them out, be smart and suggestive, or using preset templates, to help them speed up their tasks and with or without AI. Each project should have their own RAG memory, so it's always update, so project always have full context and be a more great assistant to user just like /design-debate-pipeline skill, which really helping me in research, debate, suggest tasks/features, and recommend decisions. This app should try to help user as much as possible in everyday works, work more efficiently and have great transparency of all the works."

These are rules 27 to 32 in `design\RULES.md` and rulings D75 to D78 in `design\RULINGS.md`.

## Read first

- `design\RULES.md` (32 rules), `design\RULINGS.md` (D1 to D79, binding, later entries win), `design\FACTS.md`, `design\specs\FACTS-B.md`, `design\specs\FACTS-D.md`, `design\PERSONAS.md`.
- `design\DESIGN-SYSTEM.md` and `design\COMPONENTS.md` (use these components and list any you must add, with markup a builder can copy).
- Section D, which is being critiqued now: `design\specs\Work.md`, `FeaturePage.md`, `TaskPage.md`, `ProjectHome-D.md`, `_cross-D.md`. Build on it and say which of its lines you change.
- Rivals: `research\04-orbit-ui.md`, `research\05-paca-ui.md`, `research\07-paca-live.md`, `build\ASSETS.md`, and the screenshots in `research\shots\`. The Orbit source is in `research\clones\orbit` (read only).
- Render any board you need to see with headless Edge, as `briefs\reviewer.md` shows, into your own scratchpad folder.

## Areas

**E1: work list, board and timeline close to Orbit (D75).** Study Orbit's list, board and timeline in its source and in `web-list.webp`, `web-board.webp`, `web-roadmap.webp`, `web-detail.webp`, `ipad-02-tasks.png`: grouping, row content and order, the Display popover and saved views, filters, inline edit, keyboard shortcuts, drag, empty states, and how sub-issues show. Write `specs\WorkViews.md`: a part-by-part table of "Orbit does", "CircleAI does" and "why any difference", then the 3 views with features and sub-tasks in them (D71), at 1440 and 1024, in CircleAI's light look. State what in `Work.md` and `Tasks.md` this replaces. Orbit is Apache-2.0, so its layout may be followed closely, but use no Orbit name, logo or icon art.

**E2: easy setup, quick create, templates and suggestions, with or without AI (D76).** Write `specs\Create.md` and `specs\Templates.md`. Cover: a first project from a preset (for example client project, product release, audit or compliance review, case or matter, research study, hiring), each with milestones, features, task lists, note types and privacy defaults filled in; quick create of a feature or task from anywhere, by keyboard and on an iPad; templates for a feature, a task, a PRD, a BRD and a meeting note; fields that fill themselves from rules (owner from the feature, due date from the milestone, checklist from the template, the last values used); suggestions from the AI when it is on, each with its reason and source. Give an "AI off" state for every screen and count the clicks and typed fields against Orbit and Paca. Name the presets that suit privacy-sensitive work and say what each sets for data handling.

**E3: project memory and the assistant (D77, D78).** Write `specs\ProjectMemory.md` and `specs\Assistant.md`. Cover: what the memory holds and how a user sees that it is up to date (last update, what is in it, what is left out and why); privacy lines for 1:1 notes, voice memos and guests, so an answer never leaks what the asker may not see; where the assistant lives (a panel, the command palette, inside a feature or doc); what it does: answer with sources and quotes, research a question from the project's own material, debate a decision with the case for and against and a recommendation, suggest features and tasks as proposals, draft a PRD or a status update, prepare a meeting brief; how every answer shows its sources and how the user checks them; a visible log of what the assistant did (rule 32); what happens with the AI off, and with local models that are slow. Say what the backend needs (index, embeddings, re-index on change) and what runs on the customer's own server.

## Spec format

Use the 11 points in `briefs\designer.md`, including the STATE BOARDS list with file names and the rival row. Add `specs\_cross-E<n>.md` for shared patterns and new components, and `specs\FACTS-E<n>.md` for new sample facts, which must not contradict the other facts files.

Do your own research where the files fall short (Linear, Notion, Jira, ClickUp, Asana, Glean, NotebookLM and others): cite URLs and say what you could not verify. Fewer controls, fewer colours, fewer blocks. Desktop and iPad are the full layouts.

## Final report to the lead

Plain short words: files written, the 5 boldest decisions, what in earlier specs this replaces, anything unverified, and questions for the lead.
