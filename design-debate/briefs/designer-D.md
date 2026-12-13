# Designer brief, section D: features, tasks and full-page work

You are a senior product designer on CircleAI. A CRITIC agent will attack your specs next, line by line, so make them defensible with evidence. Today is 2026-12-03.

WORKSPACE = `C:\Projects\CircleAI\design-debate`. Write only to `WORKSPACE\design\specs\` (new files named below) and append to `WORKSPACE\design\LOG.md`.

## What the owner said at the second canvas review

1. "'CircleAI project home, change accepted' page could be improve nicer."
2. "Task list for each milestone, can this be Features or Tasks, so each task can be full screen mode, to view more sub-tasks or PRD/BRD, and in Features, user can view breakdown of what need to be done."
3. "So this product is more like manage product or any type of work, so user can track progress."

These are rules 22 to 25 in `design\RULES.md` and rulings D71 to D74 in `design\RULINGS.md`. D72 overturns the earlier decision that a task never opens as a full page.

## Read first

- `design\RULES.md` (25 rules), `design\RULINGS.md` (D1 to D74, binding, later entries win), `design\FACTS.md`, `design\specs\FACTS-B.md` (the named tasks), `design\PERSONAS.md`.
- `design\DESIGN-SYSTEM.md` and `design\COMPONENTS.md` (use these components; list any you must add).
- `design\specs\ProjectHome.md`, `Tasks.md`, `MyTasks.md`, `Shell.md`, `MeetingNote.md`, `Inbox.md`, and `_cross-B.md`.
- Look at these boards as they are now (render with headless Edge as `briefs\reviewer.md` shows, into your own scratchpad folder): `project\Home-default-1440.dc.html`, `project\Home-accepted-1440.dc.html`, `project\Tasks-table-1440.dc.html`, `project\Tasks-table-panel-1440.dc.html`.
- Rivals: `research\04-orbit-ui.md`, `research\05-paca-ui.md`, `research\07-paca-live.md`, the screenshots in `research\shots\`, and `build\ASSETS.md`. Orbit has sub-issues, milestones and docs. Paca has epics, stories and sprints. Do your own research on how Notion, Linear (projects, sub-issues), Productboard, Jira (epics) and ClickUp show a feature with its breakdown and its PRD: cite URLs and say what you could not verify.

## The model to design (D71)

Project, milestone, feature, task, sub-task. An item under a milestone is a feature or a stand-alone task. Decide and defend:

- What a feature is on screen: name, owner, status, dates, progress from its tasks, one doc (PRD, BRD or another template in the block editor), its breakdown of tasks and sub-tasks, the meetings, decisions and quotes linked to it, and its activity.
- Whether "Feature" is the right word for "any type of work" (rule 24), or whether a workspace may rename it. Keep it as simple as Notion (rule 8).
- How progress rolls up from sub-task to task to feature to milestone to project, and what "at risk" means at feature level (D33 gives the project rule).
- Where the AI sits (rules 3, 4, 5): a task from a meeting lands in a feature, the AI proposes the feature when it is not sure, and the AI can propose a breakdown from a PRD as proposals with a reason. Nothing new may break D4-era rules on automatic versus proposed changes.
- How a guest sees features (D11, D37, D45, D55, D56).

## Specs to write (format: the 11 points in `briefs\designer.md`, including STATE BOARDS and the rival row)

1. `specs\Work.md`: the work list that replaces the flat task table under a milestone. Milestone, then features with progress, then tasks, then sub-tasks, as rows that open and close. Table, board and timeline views of the same set. State what happens to `Tasks.md`: which parts stand and which are replaced.
2. `specs\FeaturePage.md`: the feature in full-page mode at 1440 and 1024: header with progress, the breakdown, the doc (PRD or BRD) beside or below it, linked meetings and decisions with quotes, activity. Say how a reader moves between the doc and the breakdown without losing either.
3. `specs\TaskPage.md`: a task in full-page mode with its sub-tasks, proof quote, description, comments and activity, plus the side-panel quick look with "Open full page" (D72, D69, D70).
4. `specs\ProjectHome-D.md`: the changes to the project home. Milestone rows open to show features with progress. Redesign the "change accepted" state (D74): how the page confirms the change, shows before and after on the milestone, says who was told and what else moved or did not, offers "Undo", and what the "Needs a decision" block becomes when nothing waits.
5. `specs\_cross-D.md`: shared patterns, the components to add to `COMPONENTS.md` with markup a builder can copy, and every line in the section A, B and C specs that this model changes.
6. `specs\FACTS-D.md`: the sample features. Group the 22 tasks of M3 Booking flow into about 5 features and name the features of M4 and M5, without contradicting any count or task name in `FACTS.md` and `FACTS-B.md` (76 tasks, 41 done, M3 at 14 of 22). Give 1 feature a short real PRD outline and 1 task 3 sub-tasks.

Fewer controls, fewer colours, fewer blocks. Desktop and iPad are the full layouts.

## Final report to the lead

Plain short words: files written, the 5 boldest decisions, what in the earlier specs this replaces, anything unverified, and questions for the lead.
