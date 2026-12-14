# End-to-end tests with Playwright

The run was on 14 Dec 2026 against the live app at `http://localhost:5275`, which is the Raspberry Pi. The core journeys work, but 4 app problems need fixes and 3 smaller ones are worth a look.

No speech or language model is installed, so meetings get a sample transcript and sample proposals. These runs show nothing about transcription or proposal quality.

## Journeys that passed

| Journey | What was checked |
| --- | --- |
| Sign in | The login form opens the app |
| New project | A preset creates a project and opens its Home |
| Upload and speakers | A 2 second wav uploads, and 3 speaker names are confirmed |
| Accept, edit, decline, undo | All 4 results show on the page, and `Restore` appears after undo |
| Task and feature | Both are saved, and the task opens in the side panel |
| Board and timeline | Both views open, and the zoom buttons click |
| Home and scope | A scope line is added and moved out of scope |
| Objectives | A new objective gets the `Hire` preset key results |
| Portfolio | The new project is listed and opens |
| Templates | A preset opens and closes |
| Privacy | The data table and full audit log show, and both export buttons are there |

These journeys had no failed requests and no console errors apart from the font error and the signed-out `401` below.

## Failed

### 1. You cannot add another key result

If an objective already has key results, there is no button that adds one. The `Details` panel has only owner, visibility, projects and delete.

The test `a second key result can be added to an objective` fails for this reason. In `ObjectivesPage.tsx`, `onAdd` goes to `GroupHeader`, which shows its add button only when it also gets `grid`.

### 2. Quote buttons on a note do nothing

On a note page, the quote under a task (such as `PW, 00:33: "update the privacy page..."`) is a button with no click action. `NotePage.tsx` renders `QuoteChip` without `onClick`.

### 3. The content security policy blocks fonts and styles

All pages log `Loading the font 'data:font/woff2;base64,...'` as refused. The policy has no `font-src`, so `default-src 'self'` applies to fonts.

Pages with drop-down lists also log `Applying inline style violates ... style-src`. That appeared on `/notes/upload`, `/projects`, `/projects/new` and `/objectives` during the button test.

### 4. Home is 8 px too wide at 1024 and 390

The milestone state badges, such as `Not started`, stick out past the right edge of the list. The test reports `DIV 724>716` at 1024 and `DIV 350>342` at 390.

The other 15 pages had no sideways scroll, and no page had it at 1440.

### Smaller findings

- `/tasks?view=mine` logs a `404` for `view-preferences/preset%3Amine`.
- Settings pages such as Templates and Privacy have 2 main headings (`h1`), and note pages have no `main` area.
- The server answered `429 Too Many Requests` during the button test, which reloads pages faster than a person does.

## Button test

The test clicked 156 buttons and fails on 2 kinds of report. The note quote buttons are failure 2.

The other reports are false alarms or unconfirmed:

- Quote buttons in the Inbox were reported as doing nothing, but a second check showed that they select their row.
- 4 board buttons, such as `List`, "cannot be clicked" in the sweep. `List` clicked normally on a fresh load, so an earlier click in the sweep probably covered the page. The other 3 were not rechecked.

## Not covered

- Real transcription, real AI proposals, microphone recording and audio playback
- Export and CSV downloads
- Buttons that save, delete, send or sign out, apart from those in the journeys
- Repeated button names, because each name is clicked once
- Check boxes, switches and links in the button test
- Guest and second-member views, because there is 1 test account
- Dragging cards, iPad Safari, Firefox and widths other than 1440, 1024 and 390
- Journeys at 1024 and 390, where only page width was checked

## How to run

Run these from `C:\Projects\CircleAI` in Git Bash with the tunnel to the Pi open.

1. To run everything, which takes about 30 minutes, use `sh e2e/playwright/run.sh`.
2. To run the journeys only, which takes about 9 minutes, use `sh e2e/playwright/run.sh '[1-4]-'`.
3. To run 1 test, use `sh e2e/playwright/run.sh -g 'privacy'`.

`run.sh` reads the test account from the Pi into environment variables. Sign-in state, screenshots and `findings.txt` go to `%TEMP%\circleai-pw`, outside the repo.

The installed Playwright expects a browser build that is not on this PC. The config uses the newest cached `chromium_headless_shell` instead, and nothing was downloaded.

The tests share data, so run journeys 1 to 3 once before running a later file on its own. Full runs each add a `PW test` project, meeting and objective, and nothing deletes them.
