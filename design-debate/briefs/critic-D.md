# Critic brief, section D (one critic per spec)

Read `C:\Projects\CircleAI\design-debate\briefs\critic.md` and follow it in full, with these changes. The task that started you names your ONE spec. Critique only that spec, but read the other section D specs so you can catch conflicts.

## Section D

- Specs in `design\specs\`: `Work.md`, `FeaturePage.md`, `TaskPage.md`, `ProjectHome-D.md`, with `_cross-D.md` and `FACTS-D.md` as shared files.
- First read `briefs\designer-D.md` (the owner's points), rules 22 to 32 in `design\RULES.md`, and rulings D69 to D79 in `design\RULINGS.md`.
- An earlier critic for all of section D was stopped part way. If a file for your spec already exists in `design\specs\critique\`, keep what is sound and finish it.

## Test above all

- Does the owner get what they asked for: features or tasks under a milestone, a breakdown of what needs doing, full-screen mode with sub-tasks and a PRD or BRD, progress at every level, a product for any kind of work?
- D75: the list, board and timeline must be close to Orbit's. Open `research\shots\orbit\web-list.webp`, `web-board.webp`, `web-roadmap.webp`, `web-detail.webp` and `research\04-orbit-ui.md`, and name every place the spec departs from Orbit without a reason.
- D76: does every flow in the spec work with the AI off?
- Rule 28: can a person in a privacy-sensitive job create and fill out a feature or task fast, with a template?

## Extra duties by spec

- `Work.md`: give a verdict on (1) the project link "Work" versus "Tasks", (2) whether a blocked task in a later milestone makes it "At risk", (6) the 3 words "Feature", "Deliverable", "Workstream" chosen per project.
- `FeaturePage.md`: give a verdict on (3) an "accept all" for a breakdown proposed into an empty feature, and (4) whether a guest sees feature names and counts by default.
- `TaskPage.md`: give a verdict on (5) what a guest sees on a task they own, and on this conflict: a meeting's side panel lists its 7 tasks with no quote chips, because the chips do not fit above the pinned footer (rule 5 versus D69).
- `ProjectHome-D.md`: render `project\Home-accepted-1440.dc.html` as `briefs\reviewer.md` shows, look at it, and say whether the new "change accepted" state is clearly better and why.

Write `design\specs\critique\<Spec>.md` for your spec only. The `ProjectHome-D.md` critic also writes `critique\_cross-D.md` and `critique\FACTS-D.md`.
