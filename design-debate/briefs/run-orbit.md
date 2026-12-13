# Brief: run Orbit locally and capture its screens

The owner asked to pull Orbit, run it on this Windows machine, and take screenshots with the BrowserOS neo browser. Today is 2026-12-03.

## Facts about this machine (checked by the lead)

- Windows 11, Git Bash shell. No Docker, no Podman, no WSL distro, no Go, no `just`.
- Present: rustc 1.99.1 and cargo, bun 1.4.3, node 24.20.0, python.
- Orbit's README asks for Rust 1.97.1, Bun 1.4.4+ and Just, and says `just setup` then `just dev`. Orbit publishes Linux binaries only, so build from source.

## Steps

1. Clone https://github.com/coollabsio/orbit into `C:\Projects\CircleAI\design-debate\run\orbit` (a fresh clone; do not touch `research\clones\`).
2. Read the `justfile`, `README.md` and `docs/` to learn the real setup and dev commands. Run those commands directly, because `just` is not installed. Do not install system software. `cargo install` or `bun install` inside the project is fine. If bun 1.4.3 is refused, say so and stop on that point.
3. Build and start Orbit with SQLite on port 8899, bound to 127.0.0.1 only. Run long builds in the background. Stop only the processes you started, by process id.
4. Create the root account and one workspace. Generate test credentials yourself and save them in `C:\Projects\CircleAI\design-debate\run\orbit-test-login.txt`. Do not print the password in your report.
5. Seed the sample data from `C:\Projects\CircleAI\design-debate\design\FACTS.md` through the UI or the API: workspace Harbor & Finch, project Meridian patient portal, the 5 milestones if the app has them, about 12 tasks including the 7 from the meeting table with owners and due dates, and 2 doc pages (one named "Meridian weekly sync 2026-12-01" with a few lines of notes).
6. With the BrowserOS neo browser tools (`mcp__browseros-neo__*`, load them with ToolSearch), take screenshots at 1440 by 900 and at 1024 by 768 (iPad landscape) of: sign-in, first run or onboarding if you can still reach it, sidebar shell with project list, task list or table, board, timeline, task detail, docs page tree and editor, slash menu open, search or command palette, notifications or inbox, chat, settings and members, and any project overview. Save them as PNG in `C:\Projects\CircleAI\design-debate\research\shots\orbit-live\`, named `<screen>-1440.png` and `<screen>-1024.png`.
7. Walk these flows and count the clicks: create a project, create and assign a task, change a status, create a page, invite a member. Note anything slow, confusing or broken at iPad width.
8. Leave the server running and report its URL.

## Output

Write `C:\Projects\CircleAI\design-debate\research\06-orbit-live.md`: the exact commands that worked, a table of screen and screenshot file, the click counts, what you observed on the real screens, and what you could not do. If the build fails, write the full error and the 2 most likely fixes, and stop.

## Final report to the lead

Plain short words: whether Orbit runs and at what URL, how many screenshots you saved, the 5 strongest observations from the real app, and what failed.
