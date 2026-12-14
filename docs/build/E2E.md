# End-to-end tests with Playwright

Commit `9ca4128` fixes all 4 earlier failures. The new screens work in the journeys, and 3 app problems remain.

The run was on 14 Dec 2026 against the live app at `http://localhost:5275`, which is the Raspberry Pi. No speech or language model is set, so meetings get a sample transcript and sample proposals. These runs show nothing about transcription or proposal quality.

## Earlier problems, checked again

| Problem | Now |
| --- | --- |
| No way to add another key result | Fixed |
| Quote buttons on a note did nothing | Fixed, a click requests the audio |
| Content security policy refused fonts and styles | Fixed, no policy errors in the console, drop-downs included |
| Home 8 px too wide at 1024 and 390 | Fixed |
| 2 `h1` headings on Templates and Privacy | Fixed, but both pages have no `main` area |
| No `main` area on note pages | Fixed |
| `404` for `view-preferences/preset%3Amine` on `/tasks?view=mine` | Still there |
| `429 Too Many Requests` during fast page loads | Still there |

## Journeys that passed

29 of 31 journeys passed. The other 2 are in failure 2.

| Journey | What was checked |
| --- | --- |
| Sign in, New project | The app opens, and a preset creates a project |
| Upload and speakers | A 2 second wav uploads, and 3 speaker names are confirmed |
| Accept, edit, decline, undo | All 4 results show, and `Restore` appears after undo |
| Task, feature, board, timeline | Both items save, and both views open |
| Home and scope | A scope line is added, moved out and opened on the scope page |
| Objectives and portfolio | A new objective gets a preset and 1 more key result |
| Templates and privacy | A preset opens, and the audit log shows |
| Context | An entry is added, edited and restored |
| Decisions | A decision and follow-up task are added, and both lists show them |
| Task links and roadmap | 2 links save, a loop is refused, and the roadmap shows what waits |
| Project share | The signed-out guest page shows the picked task, and fails to open after `Turn off link` |
| Invite dialog | The 20 address limit works, and nothing was sent |
| AI, email and audio deletion | A confirm box appears, `Cancel` sends no save request, and no email is sent |
| General settings | Saving unchanged values shows `Saved.` |
| Feature switches | All 14 turn off and back on, and all 14 were on afterwards |

The guest page also had no console errors and no sideways scroll at 1024 or 390.

## Failed

### 1. A note page is too wide at 1024

The page is 29 px wider than its space (`MAIN 793>764`). The `Edit` control beside the due date is cut off at the right edge, under `Waits for a decision`.

The other 24 pages had no sideways scroll at 1440, 1024 or 390.

### 2. Switched-off pages log a `403`

When Decisions or Context is off, its address goes to Home as it should. It first requests the hidden data, so the console shows `403 (Forbidden)` for `.../decisions` or `.../context`.

### 3. A rate limit shows as `502 Bad Gateway`

During the button test, the app answered `429`, and `/ai/` addresses such as `inbox`, `notes` and `portfolio` answered `502`. In `service/circleai/api.py`, any base app error other than `401`, `403` or `404` becomes `502`.

The link between the `429` and the `502` comes from the code, not from a server log. The button test reloads pages faster than a person does.

## Button test

The test clicked 168 buttons and found no real dead button. It still fails on 4 reports that are false alarms:

- 3 quote buttons in the Inbox belong to a row that the test had already selected.
- `Rank` on the portfolio is the current sort order, so a click changes nothing.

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

1. To run everything, which takes about 50 minutes, use `sh e2e/playwright/run.sh`.
2. To run the journeys only, use `sh e2e/playwright/run.sh '[123478]-'`.
3. To run 1 test, use `sh e2e/playwright/run.sh -g 'privacy'`.

`run.sh` reads the test account from the Pi into environment variables. Sign-in state, screenshots and `findings.txt` go to `%TEMP%\circleai-pw`, outside the repo.

The config uses the cached `chromium_headless_shell`, because the installed Playwright expects a build that is not on this PC. Nothing was downloaded.

The tests share data, so run journeys 1 to 4 once before running a later file on its own. Full runs add `PW test` data that nothing deletes.

The switch tests change the whole workspace for a few seconds. If a run stops during them, check that all switches are on at `/settings/features`.
