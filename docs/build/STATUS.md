# Build status

Start the web app from `C:\Projects\CircleAI` with `bun run --cwd base/apps/web dev --port 5273 --strictPort`. It is running now.

Preview addresses use sample data, need no sign-in and exist only in the dev server. Console errors with status 500 on them are expected, because no base server is running behind them. The page content below the header belongs to U03 and later.

| What | URL (http://localhost:5273) | Board |
| --- | --- | --- |
| Sidebar and header | /preview/shell | Shell-default-1440, Shell-default-1024 |
| Rail with a side panel | /preview/shell?panel=1 | Shell-rail-panel-1024, Shell-portrait-768 |
| Phone bar | /preview/shell/inbox | Shell-phone-390 |
| Guest shell | /preview/shell?role=guest | Shell-guest-1024 |
| Buttons, icon buttons, links | /preview/components/actions | Components-actions-1440 (C1 to C3) |
| Fields, checkboxes, switches | /preview/components/inputs | Components-inputs-1440 (C5, C6) |

U01 service: run `python -m circleai.api` in `service\` (port 8787), and `python -m unittest` for its tests.

## Updates

- The header now spans the list and the side panel, as `Shell-rail-panel-1024` draws it.
- The signed-in app runs at http://localhost:5273, with the base server on port 8080 and the service on port 8787. The test login is `hana@example.com`, and its password is in `impl\accounts.json` in the session scratchpad. It shows real data, so it has no inbox or task counts and no doc tree.
- `http://localhost:5273/ai/health` answers through the same address.
- State at 17:20: service tests 44 of 44 pass. Web tests have 1,940 pass and 38 fail, and the unchanged Orbit copy fails 40 on this PC. No failing test is new.
- Not built yet: `Components-*` parts other than C1, C2, C3, C5 and C6, the content inside the side panel, and the doc tree and counts in the signed-in app.
- Fixed after the verifier's report: the clipped Record circle, Record for guests, left-out pages and commands, the sidebar person, the `/data` links, and more parts on the actions and inputs previews.
- `/profile/sessions` stays reachable, because it is where people sign out other devices.
