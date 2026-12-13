# Brief: study one open-source app's UI and user flows

You are a senior product designer. A CRITIC will check your report, so every claim needs its source: a file path in the repo, a screenshot file, or a URL. Today is 2026-12-03.

## Context

The owner is building CircleAI, a product to sell worldwide and also open source to self-host. It is a Notion-like workspace plus project management where AI records meetings, writes notes, creates and assigns tasks, and keeps each project's progress and scope clear. It must be clean and as simple as Notion, on desktop and iPad. The base will be a fork of Orbit (first choice) or Paca (second choice). Read `C:\Projects\CircleAI\design-debate\PROPOSAL.md` for the rulings.

## Your app

The task that started you names ONE app, its repo and its output file. Study only that app.

## How to study it

1. Make a shallow, blobless clone into a new empty folder under `C:\Projects\CircleAI\design-debate\research\clones\<app>` (`git clone --depth 1 --filter=blob:none`). Do not run install scripts or build tools inside the clone, and do not install software. Docker, Node and Rust are not available on this machine.
2. Read the web app's source: route table, layout and shell components, the main screen components, the design tokens (CSS variables, Tailwind config, theme files, fonts), the component library in use, and the mobile app's screens.
3. Look at every screenshot and image in the repo and on the project's website and docs. If a public demo exists, open it. Copy the useful screenshots to `C:\Projects\CircleAI\design-debate\research\shots\<app>\` and name them by screen.
4. Read the docs for the flows you cannot see.

## What to write

One Markdown file at the output path the task gives you, with these sections:

1. **Shell.** Sidebar, header, tabs, command palette, search, how you switch workspace and project. Sizes in pixels where the code gives them.
2. **Screen list.** Every screen with its route, its one job, and its layout in 2 lines.
3. **Design tokens.** Fonts and sizes, colours (light and dark), radii, spacing scale, shadows, icon set, component library. Quote the real values and the file they come from.
4. **User flows, step by step.** Sign-up and first run, create workspace, invite a member, create a project, create and assign a task, change status, create a page and edit together, comment and mention, search, notifications, and the phone app's main flow. Count the clicks for each.
5. **Tablet behaviour.** What happens at 768 to 1024 pixels wide: breakpoints in the code, hover-only controls, touch target sizes.
6. **Progress and scope views.** How a user sees where a project stands: timelines, boards, milestones, dashboards, reports.
7. **What is good** (keep), **what is weak** (change), and **what is missing for CircleAI**: recording, meeting notes, transcripts, the AI proposals inbox, and one project home page.
8. **Fork cost.** Where a recording button, a note type and a proposals inbox would attach in the code (file paths), and how hard each looks.
9. **What you could not verify.** You did not run the app, so say which claims rest on code or screenshots only.

Write only inside `C:\Projects\CircleAI\design-debate\research\`.

## Final report to the lead

Plain short words: the file path, the 5 best patterns to keep, the 5 weakest points, how Notion-like it feels on a scale of 1 to 5 with the reason, and what you could not verify.
