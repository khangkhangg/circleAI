# Critique: cross-screen patterns, section D

Critic, section D, 2026-12-03. Line numbers are those of `design/specs/_cross-D.md`. This file holds the test against the owner's 3 points, the verdicts on the designer's 6 questions, the ruling on the reviewers' conflict, and the problems that cross specs.

## 1. Does the owner get what they asked for

| The owner asked for | Verdict | Why |
| --- | --- | --- |
| Features or tasks under a milestone | Yes | `Work.md` lists both at 1 level under each milestone (rule 22) |
| A breakdown of what needs doing | Yes, with 1 gap | The feature page has "Breakdown" with tasks and sub-tasks. The AI cannot propose the features themselves, so a team with flat tasks builds the tree by hand (`critique/Work.md` item 1) |
| Full-screen mode with sub-tasks and a PRD or BRD | Partly | A feature opens full screen with its PRD. A task opens full screen with sub-tasks and no doc (`critique/TaskPage.md` item 1) |
| Progress at every level | Yes | Project 41 of 76, milestone 14 of 22, feature 4 of 6, task 2 of 3. One unit, and the sums agree |
| A product for any kind of work | Partly | The model is general. The words on screen are not: "Feature", "PRD", "BRD", and no board shows another word (question 6) |
| A "change accepted" state clearly better than the first draft | Better in facts, not yet in reading | All 5 faults are fixed. The receipt is 70 words, moves focus to "Undo", and loses "Who was told" after an undo (`critique/ProjectHome-D.md` items 1 to 7) |

## 2. Verdicts on the designer's 6 questions

1. The project link "Work" or "Tasks".
   - Verdict: KEEP "Work".
   - Evidence. The page now lists features and tasks, so "Tasks" names half of it. Rule 22 itself begins "Work under a milestone". The link also stays true when a project picks "Deliverable". Jira's own help now says "work items" for what it called issues (https://support.atlassian.com/jira-software-cloud/docs/what-is-an-epic/, fetched today: "View an epic's work items").
   - Condition. The guest's link reads "Tasks", because Lukas sees a flat table of his tasks and no feature (`Work.md` line 83). "My tasks" keeps its name.

2. Does a blocked task in a later milestone make it "At risk".
   - Verdict: KEEP D33 for a blocked task. CHANGE the rule for an overdue one.
   - Evidence. "At risk" is a claim about a date. A blocked task with a future date has missed nothing, and the home page already lists M4's 2 blocked tasks under "Slipping" (I saw them on `Home-accepted-1440`). So "Blocked 1" on the feature is enough.
   - The gap. The table in section 2, line 34, makes a feature "At risk" only "in the current milestone". An overdue task in M4 then shows nothing. "Patient records API contract" is due 21 Dec and blocked. If M3 is still open on 22 Dec, M4 has an overdue task and reads "Started". An overdue task is a missed date in any milestone.
   - Alternative. A feature is "At risk" when it has an overdue task in any milestone, or a blocked task in the current one. The milestone and the project follow. This widens D33, so the lead must rule.
   - Severity: major.

3. "Accept all" for a breakdown proposed into an empty feature.
   - Verdict: CHANGE. Allow it, for an empty feature only.
   - Evidence. D25 gave 2 reasons: the project is empty and each line stays editable. Both are true of a feature with no task. The person also asked for the proposal with a button, which the first scope set did not need. 6 clicks against 1 is the cost of refusing.
   - Conditions. The feature has no task. The proposed tasks have no owner and no date, so nobody else is told (D3). One "Undo" removes them all. The button says what it does to the numbers: "Accept all 4. M3 goes from 14 of 22 to 14 of 26." A feature that already has tasks keeps 1 decision per row.
   - Severity: major.

4. Does a guest see feature names and counts by default.
   - Verdict: KEEP the default (no). CHANGE the cost of sharing.
   - Evidence. D11 was a blocker ruling: a guest sees less. Rule 19. A feature name can be internal, and its owner and its late task are not the client's. Lukas already sees the 6 scope lines and every milestone count (D37), which is "scope and progress" in his persona's words.
   - The gap. Sharing 15 features is 15 times "More", "Share with guest". That is 30 clicks or more.
   - Alternative. "Share with guest" on a milestone shares its features in 1 action, and the dialog names them: "Lukas Brandt will see 5 feature names with their counts and docs."
   - Severity: minor.

5. What a guest sees on a task he owns.
   - Verdict: CHANGE. It is too narrow.
   - Evidence. Lukas's persona job is "what you are waiting on me for". Item 6, "Confirm the list of clinic test users", lands on him. With title, status, owner, date and proof only, he cannot read what is asked in detail and cannot answer in the product. He answers by email, the team's task stays open, and rule 11 (comments) fails for the 1 person the team waits on.
   - Alternative. On a task the guest owns, he sees the description and the comments made after the task was shared, and he can comment and set the status. He sees no sub-tasks and no activity. Members see 1 line over the comment box: "Lukas Brandt (guest) can read this." A task he only said, and does not own, stays as the spec has it.
   - This widens D11 and D45, so the lead must rule.
   - Severity: major.

6. The 3 words "Feature", "Deliverable", "Workstream".
   - Verdict: KEEP the 3 words for version 1, under 3 conditions.
   - Evidence for a fixed list. Jira lets a team rename the epic (same Atlassian page: "Epic is the default name, but you can rename it"). A free word cannot be translated or made plural in "5 features, 3 tasks", so a list of 3 is the cheaper form of the same idea. I tried the 3 words on the sample's other projects (`FACTS.md` line 9). "Workstream" fits "Hiring". "Deliverable" fits "Lumen brand refresh". So the 3 cover the 4 projects.
   - Evidence against as specified. No spec says where the choice is made, and no board shows a project with another word. "Deliverable" has 11 letters, and "5 deliverables, 3 tasks" must fit a 280 px name column with text 40 percent longer. "PRD" stays in chips and links when the word changes. "Workstream" names work that goes on, and it will show the badge "Done".
   - Conditions. The choice is 1 menu in the "New project" dialog and in project settings. `FACTS-D.md` gets a table of the 9 strings in each word. 1 board, `work-table-1024` for "Hiring" with "Workstream", proves the widths.
   - Severity: minor.

## 3. The reviewers' conflict: rule 5 against D69

The case. In the side panel of a meeting, the 7 tasks have no quote chip. The reviewers say the chips do not fit above the pinned footer.

What I saw. I rendered `project/Notes-list-panel-meeting-1440.dc.html` at 1440 by 900. The 3 decisions each have a chip on a second line. The 7 tasks are 1 line each with a first name, and 3 carry "Proposed". The seventh row touches the footer with "Open note".

Verdict: rule 5 wins, and the chips go back.

- Rule 5 is the owner's rule: every AI task shows the quote, the speaker and the time. D69 is a ruling about where the button sits.
- The 2 do not collide. D69 says "the action footer is pinned to the bottom and the body scrolls". A body that scrolls has no fit problem.
- The panel already shows chips on the decisions. Tasks without chips, 30 px under decisions with chips, tell Maya that the tasks have no proof.
- Alternative. Each task row gets the same second line as a decision row: the chip "Priya, 10:14", then the owner's name when the owner is not the speaker, as on items 5 and 6. The list grows by about 196 px and scrolls under the footer. The cut above the footer stays the 1 px line of D70.
- Cost. All 7 times must be in `FACTS.md` and `FACTS-C.md` (D24). Items 2, 3 and 4 are in `FACTS-C.md`, which I did not open.

## 4. Problems that cross specs

1. Line 59: the AI "never" makes a feature.
   - Objection. Rule 4 says the AI proposes what it may not apply. "Never" also bans the proposal. See `critique/Work.md` item 1.
   - Severity: blocker. Verdict: CHANGE.

2. Lines 76 and 104: C46 and C47 put `aria-level` and `aria-expanded` on rows of a `role="grid"`.
   - Objection. The pattern the designer cites needs `role="treegrid"`, and its arrow keys differ from `COMPONENTS.md` line 175. See `critique/Work.md` item 3.
   - Severity: major. Verdict: CHANGE.

3. Line 47: "Panel and page show the same fields in the same order. The proof comes first in both."
   - Objection. `TaskPage.md` line 23 puts the fields first at 1024. See `critique/TaskPage.md` item 2.
   - Severity: major. Verdict: CHANGE.

4. Line 56: "the Inbox stays a list of decisions about people and dates".
   - Objection. `ProjectHome-D.md` line 36 sends 3 people a line that is no decision. See `critique/ProjectHome-D.md` item 5.
   - Severity: major. Verdict: CHANGE.

5. Line 150: the receipt label "What did not".
   - Objection. The label is half a sentence and needs the row above it to make sense. A screen reader reads it alone.
   - Evidence. Rule 15, plain words.
   - Alternative. "Not changed".
   - Severity: minor. Verdict: CHANGE.

6. Line 194: in "My tasks" the last column "Milestone" becomes "Feature", and reads the milestone name for a stand-alone task.
   - Objection. One column then holds 2 kinds of thing under 1 header. "M3 Booking flow" under "Feature" is wrong.
   - Evidence. Rule 18 in spirit, and rule 15.
   - Alternative. The header reads "In". The cell reads "Slot picker" or "M3 Booking flow".
   - Severity: minor. Verdict: CHANGE.

7. Line 236: Orbit's sub-issue depth and its milestone counts "were not checked in code".
   - What I found. Orbit's task has `parent_task_id`, and its API test rejects a parent cycle, so more than 1 level is stored (`research/clones/orbit/apps/mobile/scripts/api-check-tasks.ts` lines 130 to 133). Milestone counts come from the server as `task_count` and `completed_count` (`apps/mobile/src/data/tasks.ts` line 302). So the model can be stored, and every Orbit count is wrong until the service recounts. See `critique/Work.md` item 2.
   - Severity: major. Verdict: CHANGE section 9 and the backend lines.

8. Line 25: "Sub-tasks never roll up."
   - Objection. None. I fetched https://www.notion.com/help/tasks-and-dependencies today, and it describes only a count of sub-items on the parent. One unit per level keeps 14 of 22 true.
   - Verdict: KEEP.

9. Line 173: "Open full page" as a button with words in the panel header.
   - Objection. None. The sum for a 400 px panel leaves 86 px, and 40 percent more text on the 134 px button takes 54 px of it.
   - Verdict: KEEP.

## What the designer got right

- One fixed depth and one unit of progress. Every count has 1 meaning, and the sums of `FACTS-D.md` agree with the 4 earlier fact files. I checked them.
- No status field and no date field on a feature. A word set by hand goes stale, as D33 already ruled for the project.
- The doc is the feature's own body. A feature cannot lose its PRD, and the 9 docs and 34 notes stay true.
- The panel stays the quick look, and it also opens beside the breakdown on a full page. Rule 13 holds inside rule 23.
- The suggestion "Add to feature" sits on the task and not in the Inbox. A guess would hide the task in the wrong place.
- The receipt names who was not told. The first draft had none of the 5 facts, and neither rival shows them for a date change.
- "Work" as the link, "New feature" as a row, and no heading for stand-alone tasks. Each one saves a block.
- The rival rows say where Orbit, Paca, Notion and Linear are better, and section 9 lists what was not checked.
