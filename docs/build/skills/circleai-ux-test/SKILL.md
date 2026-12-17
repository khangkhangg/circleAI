---
name: circleai-ux-test
description: Test or review a CircleAI screen or flow against the CircleAI design system, Linear and Notion, using the Neo browser on the Raspberry Pi deployment only. Use when the owner says UX test, review this screen, does it feel like Notion or Linear, team scenario, or asks whether a screen matches its board.
---

# CircleAI UX test

You judge a screen against a written standard, so the review can be repeated and is not opinion. The standard is `references/rubric.md` (80 checks). Philosophy and patterns are in `docs/build/DESIGN-SYSTEM.md` of the repo `C:\Projects\CircleAI` (the rubric is copied here so this skill works alone).

## Hard rules

1. Test only the Pi deployment, through the SSH tunnel at `http://localhost:5275`. Never start a dev server on the Pi. Never judge a screen from board HTML (`design-debate\project\*.dc.html`), only from the running app.
2. Drive the browser with the Neo tools (`mcp__browseros-neo__*`): `tabs`, `navigate`, `snapshot`, `act`, `screenshot`, `read`, `evaluate_in_page`. Take a screenshot of every step and open the picture yourself before you write a finding.
3. Neo cannot do hover, drag or touch (its overlay blocks them) and cannot resize a window. Use Playwright for those (step 4 below). Say "not tested" for what neither can do.
4. Playwright: from `C:\Projects\CircleAI` in Git Bash, run `sh e2e/playwright/run.sh -g '<test name>'`. It reads the test account from the Pi. Pictures go to `%TEMP%\circleai-pw`. Use `e2e/playwright/*.spec.js` as examples for hover, drag and touch steps.
5. Use the test account that `run.sh` reads. Never print its password, never type it in chat, never save it in a file. Accounts named in `~/circleai-data/test-accounts.json` on the Pi are test accounts that may be used, and `sh e2e/playwright/run.sh role <name>` signs in as one without printing the password. Never print them either.
6. Never delete real data. Make your own data named `UX test <date> ...` and delete only that. Never change settings, billing or models. Send no email, so do not invite anyone.
7. Do not commit.
8. On every control try inline edit, add, delete with Undo, the "..." menu and the keyboard, and judge each against C41 to C51.

## Steps

0. Visual pass first (before any rubric row). Take full-page pictures at 1440, 1024 and 390 wide (Playwright: set the viewport to the height of the scroll area so the picture holds the whole page, and also scrolled viewports). Open every picture yourself and write in plain words what you see in each section, top to bottom, before you look at a rule. Say what the eye hits first, what is loud, what is flat, where the left edges and columns do not line up. Compare with the Linear and Notion principles (calm document, hierarchy by size and weight, quiet controls until hover, one accent) and with the board picture. Measure the elements you name with `getBoundingClientRect` and `getComputedStyle` (size, weight, colour, `x`, `y`, gaps). Only then run C01 to C80. Rubric checks C61 to C72 are the measured form of this pass.

1. Read `references/rubric.md`. Pick the checks for the screen (all 80 for a full pass).
2. Open a fresh tab for each screen, because a long tab crashes on the Pi. Name the session first (`name_session`).
3. Read the build commit on `/settings` and write it in the report.
4. Walk the screen at 1440, 1024 and 390 wide. Neo has no resize, so take the widths with Playwright pictures when Neo is stuck at one width, and say which tool made each picture.
5. For each check read the pass rule, measure with `evaluate_in_page` (computed sizes, `scrollWidth` against `clientWidth`, transition durations) or from the picture, and mark Pass, Fail or Not tested.
6. For a "team working together" test follow `references/team-scenario.md`.
7. Write the findings with `references/report-template.md` into `docs/build/GAPS.md` under a new heading, and the pictures into `docs/build/shots-pi/<date>-ux/`. Do not edit rows that other agents wrote.
8. A screen counts as "matching its board" only after you look at your screenshot beside the board picture (`docs/build/shots-pi/canvas/boards/board-<name>-<width>.jpg`) and the rubric. If there is no board picture, write "not judged".

## Useful measurements

Run these in the page with `evaluate_in_page`.

- Sideways scroll: `[...document.querySelectorAll('main, [role=dialog]')].map(e => [e.tagName, e.scrollWidth, e.clientWidth])`
- Font sizes in use: collect `getComputedStyle(el).fontSize` over `main *` and list the distinct values (check C27).
- Durations in use: collect `transitionDuration` and `animationDuration` (check C03).
- Control sizes: `getBoundingClientRect()` of buttons, inputs and rows (checks C37, C28).
- Layout shift: a `PerformanceObserver` for `layout-shift` entries, summed (check C04).

## Linear and Notion

Compare with Linear and Notion by the rubric rows and by `docs/build/DESIGN-SYSTEM.md` Part D. If you need a fresh fact, use the public pages `linear.app/docs` and `notion.com/help`, write the claim in your own words, add the URL, and say "not verified" when you could not read the page. Never copy long text from them.

## What a good report looks like

Short rows. Each row has a rubric ID, a picture path you looked at, a severity and a one sentence fix. Counts at the end: passed, failed, not tested out of 80. Say plainly what you could not test.
