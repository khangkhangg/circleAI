# End-to-end tests with Playwright

On commit `a60c304`, all 34 journeys pass, including rows 46, 47, 48, 50 and 51 of `UI-TEST.md`. The problems left are a PRD edit that can be lost, a `404` and the request rate limit.

The run was on 14 Dec 2026 against the live app at `http://localhost:5275`, which is the Raspberry Pi. No speech or language model is set, so meetings get a sample transcript and sample proposals. These runs show nothing about transcription or proposal quality.

## Problems

### 1. A second PRD edit can be lost

If you edit a PRD again before the first save finishes, the app answers `409 (Conflict)`. After a reload, the second edit is gone. The code shows an error message for this, but the test did not check that it appears.

The row 47 journey passes when it waits for each save. On the Pi a save can take several seconds, so a fast typist can meet this.

### 2. `/tasks?view=mine` logs a `404`

The request for `view-preferences/preset%3Amine` still answers `404`.

### 3. The rate limit can still be reached

The tests now wait at least 10 seconds between page loads. The journeys had no `429`, but the button test still got `429 Too Many Requests` around Insights, after it reloaded pages following clicks. The Neo tester uses the same account, so they may have seen errors during that 23 minute test.

## Fixed since the last run

- The note page fits at 1024, and all 25 pages have no sideways scroll at 1440, 1024 or 390.
- Switched-off Decisions and Context pages log no `403`.
- A rate limit now answers `429` on `/ai/` addresses, not `502`.

## Rows from UI-TEST.md

| Row | Result | What was checked |
| --- | --- | --- |
| 46 | Pass | The link picker opens again after `Escape` and after picking a task |
| 47 | Pass | The saved PRD can be clicked, changed and reloaded, see problem 1 |
| 48 | Pass | The empty box has a hint, and `## Goal` shows as a heading |
| 50 | Pass | 5 Meridian milestones have the same state on Home and in the panel |
| 51 | Pass | Activity names the linked task by the picker's number or its title |

Row 50 only reads the Meridian project. No `Verify test` data was changed by any journey.

## Journeys

| Journey | What was checked |
| --- | --- |
| Sign in, New project | The app opens, and a preset creates a project |
| Upload and speakers | A 2 second wav uploads, and 3 speaker names are confirmed |
| Accept, edit, decline, undo | All 4 results show, and `Restore` appears after undo |
| Task, feature, board, timeline | Both items save, and both views open |
| Home and scope | A scope line is added, moved out and opened on the scope page |
| Objectives and portfolio | A new objective gets a preset and 1 more key result |
| Templates and privacy | A preset opens, and the audit log shows |
| Note quotes, content policy | A quote requests the audio, and the console has no policy errors |
| Context and decisions | Entries, a decision and its follow-up task save |
| Task links and roadmap | 2 links save, a loop is refused, and the roadmap shows what waits |
| Project share | The signed-out guest page shows the picked task, and closes after `Turn off link` |
| Invite dialog | The 20 address limit works, and nothing was sent |
| AI, email and audio deletion | `Cancel` in the confirm box sends no save request, and no email is sent |
| General settings | Saving unchanged values shows `Saved.` |
| Feature switches | All 14 turn off and back on, and all 14 are on now |

3 journeys failed on the first pass and passed on a rerun. The portfolio and PRD tests needed corrections. The third got 1 WebSocket `ERR_NO_BUFFER_SPACE` error from this PC.

## Button test

The test clicked 193 buttons and found no real dead button. Its 3 reports are false alarms, because 2 Inbox quotes belong to an already selected row and `Rank` is the current sort order.

## Not covered

- Real transcription, AI proposals, microphone recording and audio that can be heard
- Real keys, `Test connection`, test emails and sent invites
- Export and CSV downloads
- Buttons that save or delete, apart from those in the journeys
- Repeated button names, because each name is clicked once
- Check boxes, switches and links in the button test
- A signed-in guest or second member, because there is 1 test account
- Project value, portfolio timeline, comments on objectives and file uploads on tasks
- Dragging cards, iPad Safari, Firefox and widths other than 1440, 1024 and 390

## How to run

Run these from `C:\Projects\CircleAI` in Git Bash with the tunnel to the Pi open.

1. To run everything, which takes about an hour, use `sh e2e/playwright/run.sh`.
2. To run the journeys only, use `sh e2e/playwright/run.sh '[1234789]-'`.
3. To run 1 test, use `sh e2e/playwright/run.sh -g 'privacy'`.

`run.sh` reads the test account from the Pi into environment variables. Sign-in state, screenshots and `findings.txt` go to `%TEMP%\circleai-pw`, outside the repo.

The config uses the cached `chromium_headless_shell`, because the installed Playwright expects a build that is not on this PC. Nothing was downloaded.

The tests share data, so run journeys 1 to 4 once before running a later file on its own. Full runs add `PW test` data that nothing deletes.

The switch tests change the whole workspace for a few seconds. If a run stops during them, check that all switches are on at `/settings/features`.
