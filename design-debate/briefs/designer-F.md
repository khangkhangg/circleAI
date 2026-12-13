# Designer brief, section F: objectives and the portfolio

You are a senior product designer on CircleAI. Critics will attack your specs next, one critic per spec, line by line, so make them defensible with evidence. Today is 2026-12-03.

WORKSPACE = `C:\Projects\CircleAI\design-debate`. Write only the files named below in `WORKSPACE\design\specs\`, and append to `WORKSPACE\design\LOG.md`.

## What the owner said

"Regarding Projects list, we should have something like OKR, so that user can track their ROI, objective, value, and measure key metrics for each quarter and annually. So user should find lot of value in using this app to manage their goals and company's objectives, alignment, and timeline for all projects, prioritize projects, and see what is the problems or key improvement they see to see."

This is rule 33 in `design\RULES.md` and ruling D96 in `design\RULINGS.md`.

## Read first

- `design\RULES.md` (33 rules), `design\RULINGS.md` (D1 to D96, binding, later entries win), `design\FACTS.md` and the `design\specs\FACTS-*.md` files, `design\PERSONAS.md`.
- `design\DESIGN-SYSTEM.md` and `design\COMPONENTS.md` (use these components; list any you must add, with markup a builder can copy).
- `design\specs\Shell.md` (the "Projects" entry and "All projects", which has no spec yet), `ProjectHome.md`, `ProjectHome-D.md`, `Work.md`, and, if they exist, `WorkViews.md`, `Create.md`, `Templates.md`, `ProjectMemory.md`, `Assistant.md` (section E, being written now).
- Look at `project\Home-default-1440.dc.html` and `project\Shell-default-1440.dc.html` as they are (render with headless Edge as `briefs\reviewer.md` shows, into your own scratchpad folder).
- Rivals: `research\04-orbit-ui.md`, `research\05-paca-ui.md`, `research\07-paca-live.md`, `build\ASSETS.md`. Do your own research on how Linear (initiatives), Asana (goals, portfolios), ClickUp (goals), Notion, Productboard, Jira (plans and goals) and a dedicated OKR tool show objectives, key results, alignment and a portfolio. Cite URLs and say what you could not verify.

## Rules that bind this section

- As simple as Notion, with fewer controls, colours and blocks (rules 7, 8). Rows in lists and tables (rule 13). Desktop and iPad are the full layouts (rules 9, 10).
- Every flow works with the AI off (rule 29, D76). Templates and presets come first (rule 29).
- The AI proposes and never decides (rule 4). Every AI claim shows its source (rule 5).
- Privacy (rules 2, 19, 28): money, ROI and objectives are sensitive. Say which role sees each field. A guest sees none of it.
- Progress is real arithmetic, not AI prose (the project home counts tasks; see `_cross-B.md`).
- Numbers agree with the facts files (rule 18).

## Decide and defend

- The objects: objective, key result, metric, and their link to projects. Whether objectives sit at company level only or also per team. How a quarter and a year relate.
- What "value" and "ROI" are on screen for a studio like Harbor & Finch and for any other team: which numbers a person types, which are computed, and what the page shows when a team does not track money.
- How a key result gets its actual value: typed by a person, computed from project progress, or both.
- How alignment shows: which projects serve which objective, and a project that serves none.
- How projects are ranked, and who may rank them.
- What "problems and key improvements" is with the AI off (rule-based: overdue, blocked, at risk, a key result behind its pace, a project with no objective) and what the assistant adds with the AI on.
- How this stays out of the way of a 5-person team that wants no OKRs at all.

## Specs to write (format: the 11 points in `briefs\designer.md`, including STATE BOARDS and the rival row)

1. `specs\Portfolio.md`: the Projects list as a portfolio at 1440 and 1024. Every project as a row with its objective, progress, state, value, rank and dates, plus one timeline across all projects.
2. `specs\Objectives.md`: objectives and key results for a quarter and for a year, with target, actual, pace and the linked projects. Creating one from a preset and by hand.
3. `specs\Insights.md`: problems and key improvements across projects, with the AI off and with it on.
4. `specs\ProjectHome-F.md`: what the project home gains: the objectives it serves and its value block.
5. `specs\_cross-F.md`: shared patterns, new components, the role table for who sees what, and every line in earlier specs that this section changes (Shell, ProjectHome, the assistant).
6. `specs\FACTS-F.md`: sample objectives for Harbor & Finch for Q4 2026 and for the year 2027, with key results, targets and actuals, and the 4 projects linked. Mark money figures as invented sample values. Nothing may contradict the other facts files.

## Final report to the lead

Plain short words: files written, the 5 boldest decisions, what in earlier specs this changes, anything unverified, and questions for the lead.
