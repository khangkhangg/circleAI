# Team scenario: working together on one project

Use this when the job is "test a team working together". One tester plays every role in turn. Use one project named `UX team <date>`. Never print the test account password and never delete real data (only data you made, named `UX team ...`).

The Pi has no language model, so meetings give a sample transcript and sample proposals. Do not judge proposal quality.

## Roles and a day in the project

| Role | Does in a day | Screens |
| --- | --- | --- |
| Owner | Creates the project from a preset, adds 4 milestones with dates, creates an objective and a key result, invites nobody (no email), shares a guest link | New project, Home, Objectives, Share |
| PM | Adds a feature, writes a PRD, proposes tasks, splits them into sub-tasks, sets owners and due dates, moves a milestone date with a note, accepts a proposal from a meeting | Work, Feature page, Home, Inbox |
| Designer | Takes 3 tasks, writes a description with a heading, attaches a file, comments with an `@` mention, changes status with `S` | Task panel, Task page, My tasks |
| Engineer 1 | Quick-creates 5 tasks with `Enter`, links a blocked task, moves a task on the board with the menu, completes 2 tasks | Work list, Board, Roadmap |
| Engineer 2 | Opens My tasks, changes due dates by typing, sets a task Blocked with a reason, reads the Roadmap chain | My tasks, Roadmap |
| QA | Creates a bug with priority and a label, filters the list, checks counts on Home and Insights, declines a proposal | Work, Home, Insights, Inbox |
| Viewer | Does not exist as a role. Use a guest link: reads the shared project, comments, accepts or declines one proposal | Guest page |

## What to verify after each step

After every step take a screenshot and check these 6 things. A failed check goes in the report.

1. The result shows within 100 ms (optimistic), and a failure shows a toast with Retry.
2. The same number or word shows on Home, Work, Projects and Insights.
3. The breadcrumb, the key and the title are right.
4. A keyboard path exists and its key is shown (C01, C05 to C08).
5. No layout break at 1440 and 1024 (and 390 once per role).
6. The role sees only what it may see (C22).

## Order of the day

1. Owner: project from preset, milestone dates, objective, key result, guest link (check C17, C21, C22).
2. PM: feature, PRD, propose tasks, accept, sub-tasks, due dates, milestone slip with a note (C13, C16, C18, C21).
3. Designer: description, comment with `@`, status key, file (C13 to C15).
4. Engineer 1: 5 quick tasks, relation, board move by menu, complete 2 (C09, C19, C40).
5. Engineer 2: My tasks, typed due dates, blocked reason, Roadmap (C20, C21).
6. QA: bug with priority and label, filter, counts, decline (C17, C23).
7. Meeting: upload a 2 second wav as a meeting, confirm 3 speakers, accept, edit, decline, undo (C24).
8. Guest: open the link signed out, comment, accept one, then Turn off link and confirm it stops (C22).
9. Close: complete a milestone's tasks, check progress and counts on every screen, delete only a task you made, check the confirm or Undo (C17, C25).

## Pace

A run of 150 tasks is too slow by hand, so make them with the API only when the check is about scale (C17), and say so in the report. Open a fresh tab for each screen, because a long tab can crash on the Pi.
