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
- Items 1 to 4 (palette, `?` list, sidebar counts, doc tree) are built with passing tests. The counts and doc tree are not yet checked in the signed-in app, and the palette is checked on `/preview/shell?palette` only.
- Started the owner's new orders before item 5: move `base\` to Orbit v0.6.0, then add admin on/off settings for Orbit features.
- Owner order A: `base\` is Orbit v0.6.0 with our changes. The S0 checks pass (`docs\spike\base.md`). The Go server does not compile on Windows, so local runs use a patched copy in `design-debate\run\port\winbuild`.
- Owner order B: `/settings/features` turns 11 Orbit features on or off per workspace. Only owners and admins can change them (server test), and off features lose their menu entries and pages. 7 of them also have their API routes refused.
- Items 1 to 4 were checked in the signed-in app on `http://localhost:5274` (server 8081, service 8788, database in `design-debate\run\port\live`). Doc tree and palette doc search work. The counts had no data to show.
- Item 7: `DisplayPopover` no longer needs a workspace, which was the error in all 10 GitHub annotations; its 11 tests pass here. 15 web tests still fail on this PC and also fail in an unchanged v0.6.0 copy. Whether they pass on GitHub is unknown until a push.
- Not started: items 5, 6, 8, 9 and 10. `docs\build\VERIFY-PI.md` had not appeared.
