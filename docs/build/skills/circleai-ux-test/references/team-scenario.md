# Team scenario: working together on one project

Use this when the job is "test a team working together". One tester plays every role in turn. Use one project named `UX team <date>`. Never print the test account password and never delete real data (only data you made, named `UX team ...`).

Role accounts: the Pi holds a test account for each role in `~/circleai-data/test-accounts.json` (admin, member1 as project lead, member2, guest; the owner is the usual test account). They are test accounts that may be used, never print their passwords. To log in as a role without showing a password, run `sh e2e/playwright/run.sh role admin -g '<test>'` (or member1, member2, guest). `sh e2e/playwright/run.sh roles` runs `e2e/playwright/roles.spec.js`, which walks every role through the steps below and writes pass or fail rows to `%TEMP%\circleai-pw\roles-results.json`. The workspace guest can open only the chat channel it was invited to, so a guest-page test uses the project Share link as well. Seed project: `Roles test 2026-12-17` in the workspace of maya.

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

## Role flow (standard from 17 Dec 2026)

Use this order when more than one role is needed. Each step names who acts and who must receive a notice.

1. Admin creates a task and assigns it to member1. Member1 must get `task_assigned` with the task title.
2. Member1 adds a sub-task for member2. Member2 must get `task_assigned`, and My tasks and the Inbox Assigned tab list it with its title.
3. Admin comments on member1's task with an `@` mention of member2 from the picker. The comment must save (no `500`), member2 gets `comment_mentioned` with `task_title` and `comment_excerpt`, member1 gets a `task_commented` notice without being typed, and the author gets nothing.
4. Member1 creates a doc with an `@` mention of member2. Member2 gets `page_mentioned`, the author and others get nothing. A second mention of another person on the same doc inside 10 minutes is delivered too.
5. Chat: an `@` mention in a channel, in a DM and in a thread reply each reach only the person named. The Inbox Mentions tab shows the task title and the quote.
6. Project panel Value, Why and the lead: owner, admin and the project lead may change them, a plain member and the guest get `403`.
7. Denials, in the UI and by calling the API from the page: member cannot rename the workspace, invite, read the audit log or change a role (`403` or `404`). Guest cannot list projects, read Home, tasks or docs, read a public channel it did not join, and lands on its channel from every other address.
8. Recording: no microphone on the Pi PC. Use the upload path on the Notes page (a 2 second wav, see `2-project-meeting.spec.js`) and say "not tested" for speech and for notices to named speakers.

## Pace

A run of 150 tasks is too slow by hand, so make them with the API only when the check is about scale (C17), and say so in the report. Open a fresh tab for each screen, because a long tab can crash on the Pi.
