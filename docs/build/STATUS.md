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
- Item 5: `/preview/components/labels`, `states`, `overlays` and `lists` show the parts from those 4 boards. The parts are in `features/circleai/components/`. They are not wired to real data yet. Checked by screenshot at 1440 only.
- Item 6: `/preview/components/work`, `proof-and-ai`, `create`, `memory-and-ask` and `okr` show the parts from those boards, and `inputs` now has C33, C34 and the copy block. Checked by screenshot at 1440 only. The C53 timeline marks are bars only, and C28 is on `/preview/shell?palette`.
- Item 8 (U03, part): `/projects/:id/work` lists milestones, features and tasks, and `/work/:projectId/:taskId` is the task and feature page. A feature is a marked parent task (`feature_marks` in the service). Counts and "At risk" are computed in the web app (`features/circleai/work/work.ts`), not in the service. Checked in the signed-in app at 1440. Not built: task links and their loop test ([OPEN] in SPEC), `task_extras` and `task_opens`, Filter, Display, Select, the All work menu, drag, the side panel, the proof block, 1024 px checks. Board and Timeline open the Orbit task views. Links from My tasks and Ctrl K still open the Orbit task page.
- Item 9 (U04, part): upload at `/notes/upload`, notes list, note page with timed transcript, retry, processing bar and "Said in meetings" in Ctrl K. Tables are in `service/migrations/20261215000000_notes.sql`, code in `service/circleai/notes.py`. No speech model is installed, so every recording gets `sample/meeting.json` and the note says so. The job runs in a service thread, not `service/worker`. Video sound extraction needs ffmpeg; this PC has none, so its test is skipped here. Not built: recording (U07), playback, audio deletion after 30 days, summary and tasks (U06), link to an earlier upload of the same file, "Ask Maya" on the no-access page. 1 GB upload limit.
- Item 10 (U05, part): Who spoke, This is me, Change names, move 1 line to another speaker, and the 2-voices question. Only names are stored, no voiceprint. Not built: `service/worker/speakers` (the fake transcriber gives the speakers), voice enrolment and the `voices` enrolment API, Play sample, drafts on Note-drafts-1440 (needs U06), project lead as a namer. The 2-voices screen and the failed state are tested in the service, not seen in the app.

## U06 proposals, inbox, proof and undo

- Built: proposals are drafts until speaker names are confirmed, then own tasks are created in Orbit and the rest wait in `/inbox`. Accept, edit, decline, restore (30 days) and undo work, and a task page shows its quote and "Undo".
- Sample data only: no language model is installed, so `service/sample/proposals.json` is returned for the sample transcript and nothing for any other.
- Preview with sample data: `/preview/inbox`, `/preview/inbox?tab=applied`, `/preview/inbox?state=declined`, `/preview/inbox?state=empty`, `/preview/inbox/task-proposed`. Restart the dev server if a preview stays on the spinner.
- Restart the service on port 8787 to load the new code.
- Not built: "Play 10 seconds", "Tell", "Update that task", comments on a proposal, scope proposals, "done" proposals, phone inbox, undo lines in the activity feed.
- Stand-ins: the recorder, an owner or an admin acts as project lead, because Orbit has no lead.
