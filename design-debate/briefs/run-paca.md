# Brief: run Paca locally from its GitHub source and capture its screens

The owner asked to pull Paca from GitHub, run it on this Windows machine, and take screenshots with the BrowserOS neo browser. Today is 2026-12-03.

## Facts about this machine (checked by the lead)

- Windows 11, Git Bash shell. No Docker, no Podman, no WSL distro, no Go, no Postgres.
- Present: node 24.20.0, bun 1.4.3, rustc and cargo, python.
- Another agent is running Orbit on port 8899. Do not touch that port or its processes.

## Rules

- Change nothing system-wide: no installers, no services, no PATH edits in the registry, no WSL, no admin prompt.
- Portable tools are allowed only from their official source and only inside `C:\Projects\CircleAI\design-debate\run\tools\`: the Go toolchain zip from https://go.dev/dl/ and the PostgreSQL Windows binaries zip from the official PostgreSQL download page. Check the published checksum for Go. Use them through the session's PATH only.
- If Paca needs any other service to start (for example Redis, a message queue, an object store or an agent sandbox), first check whether a setting turns it off. If it cannot be turned off, stop and report what is needed. Do not download anything else.
- Bind everything to 127.0.0.1. Stop only the processes you started, by process id.

## Steps

1. Clone https://github.com/Paca-AI/paca into `C:\Projects\CircleAI\design-debate\run\paca` (a fresh clone; do not touch `research\clones\`).
2. Read `docker-compose.yml`, the env example, the README and the dev docs to learn the services, the build commands and the migrations. Read what a script does before you run it.
3. Start a portable Postgres with its data folder under `run\paca-pgdata`, on a free local port. Build and start the API and the web app from source. Serve the web app on port 8898.
4. Create the first account and one workspace. Generate test credentials yourself and save them in `C:\Projects\CircleAI\design-debate\run\paca-test-login.txt`. Do not print the password in your report.
5. Seed the sample data from `C:\Projects\CircleAI\design-debate\design\FACTS.md` through the UI or the API: workspace Harbor & Finch, project Meridian patient portal, the milestones or sprints the app offers, about 12 tasks including the 7 from the meeting table with owners and due dates, and 2 doc pages (one named "Meridian weekly sync 2026-12-01").
6. With the BrowserOS neo browser tools (`mcp__browseros-neo__*`, load them with ToolSearch), take screenshots at 1440 by 900 and at 1024 by 768 (iPad landscape) of: sign-in, first run or onboarding, sidebar shell with project list, backlog or task table, board, timeline or sprint view, task detail, docs editor, search or command palette, notifications, AI agent screens, settings and members, and any project overview or report. Save them as PNG in `C:\Projects\CircleAI\design-debate\research\shots\paca-live\`, named `<screen>-1440.png` and `<screen>-1024.png`.
7. Walk these flows and count the clicks: create a project, create and assign a task, change a status, create a doc, invite a member. Note anything slow, confusing or broken at iPad width.
8. Leave the servers running and report the URL.

## Output

Write `C:\Projects\CircleAI\design-debate\research\07-paca-live.md`: the exact commands that worked, what you downloaded (file, source, size, checksum result), a table of screen and screenshot file, the click counts, what you observed on the real screens, and what you could not do. If a build or start fails, write the full error and the 2 most likely fixes, and stop.

## Final report to the lead

Plain short words: whether Paca runs and at what URL, what you downloaded, how many screenshots you saved, the 5 strongest observations from the real app, and what failed.
