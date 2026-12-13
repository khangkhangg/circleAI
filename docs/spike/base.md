# S0 result, Orbit base

Run on 2026-12-13 on this PC, with Orbit at commit `484b74f` in `design-debate\run\orbit`.

**Orbit passes S0.** Steps 1 to 6 and 9 of `PLAN.md` section 3 work. Paca was not tried, because Orbit passed.

## Move to Orbit v0.6.0 (Go server), 2026-12-13

`base\` is now Orbit release `v0.6.0` with our changes merged in. The S0 checks below ran again with `spike\run.ps1` and passed. The sections after this one describe the old Rust server.

| Check | Result |
| --- | --- |
| Web build (`bun run build`) | Passes, 53 s |
| Linux arm64 server build | Passes (cross-built here, 66 MB) |
| Windows server build | Fails: the upstream code calls `syscall.Flock` and `syscall.Stat_t`, which Windows does not have |
| Sign-up, sign-in, sample project through API tokens, `task.updated` webhook with a valid signature | Pass |
| Private page: author 200, workspace owner and other member 404 | Same as before |
| Guest GET calls | 31 returned 200, the same count as before |
| Server start and memory after the calls | 0.6 s, 98 MB working set |

For the run on this PC, a copy of the server in `design-debate\run\port\winbuild` has the 3 file-lock calls removed, so it does not stop a second server from opening the same database. Use it for local checks only. `base\` is not changed for it. The build used Go 1.27.0, which the Go 1.26.11 in `design-debate\run\tools` downloaded into `design-debate\run\tools\gopath`.

## Build

The build ran with `CARGO_PROFILE_DEV_DEBUG=0` and `-j 2`. No Orbit file or Cargo profile needed a change.

| Build | Time | Peak compiler memory |
| --- | --- | --- |
| Clean, into an empty folder | 842 s (14 minutes) | 6.71 GB |
| With dependencies compiled on 2026-12-03 | 539 s | 6.71 GB |
| Server again after a web change | 79 s | 1.84 GB |
| Web app (`bun run build`) | 151 s | not measured |

The earlier builds failed with 5.6 GB of free virtual memory. The compiler alone needs 6.71 GB, so close other apps until more than 8 GB is free. The clean build folder was 4.3 GB and was deleted afterwards.

## Running cost

| Measure | Result |
| --- | --- |
| Server start to first answer | 0.6 s |
| Idle memory | 62 MB working set, 20 MB private |
| Memory after the S0 calls | 84 MB working set |
| Sign-in page, first load | load event at 241 ms, last file at 775 ms, 5.1 MB transferred |
| Signed-in page, cached | load event at 130 ms |

These figures are from a debug build on localhost with 1 user and almost no data. They say nothing about a real network or a larger workspace.

## Items

| Step | Item | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Server builds | Pass | `exit=0` for all builds |
| 3 | Root account and workspace | Pass | Setup token, then workspace "Harbor & Finch" |
| 4 | Sample project through API tokens | Pass | Project, milestone, feature, task, sub-task, `blocks` link, comment and page were created |
| 5 | `task.updated` webhook | Pass | Received after a status change, and its signature matched |
| 6 | Script identifies the member | Pass | `/ai/whoami` returned Daniel's email, and returned 401 with no cookie or a forged one |
| 7 | Page limited to 2 people | No | See below |
| 7 | API comment with a mention notifies | No | See below |
| 8 | Guest-visible calls | Partly listed | GET calls only, see below |
| 9 | Colour token and empty route | Pass | Both appeared in the rebuilt server |
| 10 | Build time, memory, page load | Recorded | Tables above |

## Step 7, what Orbit cannot do

Pages are either private to their author or readable by every member. The author got 200 on a private page, while the workspace owner and another member got 404. The API has no call to share a page with a second person.

Comments sent with an API token notify nobody when they contain `@Name`. This happened with a service account token and with a personal token. Orbit's public API passes an empty mention list (`apps\server\src\token_api.rs`, line 1624).

The same mention sent from a signed-in session, with the member's ID, did notify. The CircleAI service therefore cannot create notifications through the public API.

## Step 8, what an Orbit guest can read

Orbit invites guests only into a private chat channel. The guest called 194 GET paths, and 31 returned 200.

These returned data that D11 does not allow:

- `/api/v1/workspaces` and `/api/v1/workspaces/{id}` give the workspace name and the guest's role.
- `/members` gives the name and role of the owner, who shares the channel. The owner's email is blank.
- `/chat/conversations` gives the channel name and member IDs.
- `/chat/conversations/{id}/messages` gives the channel messages.

No project, task, milestone or page call returned data, so an Orbit guest also cannot see what D11 allows. Another private channel and the profile of a member outside the channel returned 404.

The list is incomplete, which is why the checklist item stays open. Write calls and the live socket were not tried. 54 GET paths were skipped because the sample has no such record, such as attachments, mail and imports. All status codes are in `spike\out\s0.json`.

## Decisions for K9 and K10

- K9 stays as recommended. Give guests no Orbit account, and serve guest screens from the service.
- K10 is meeting notes in the service, because Orbit cannot limit a page to 2 people (D12).

## Other findings that change the plan

- Service account tokens take task scopes only. Pages need a personal token, so a real person is recorded as their author.
- Writes by a service account create no notifications.
- Webhooks need a list of project IDs, so new projects have to be added to it.
- The milestone counted 4 tasks, which includes the feature and the sub-task (D102).
- 3 levels (feature, task, sub-task) work through `parent_task_id`.
- Light and dark themes have separate `--primary` values in `index.css`, and the test changed the light one.
- The session cookie was `orbit_session_dev` over plain HTTP. Production uses `__Host-orbit_session`, which needs HTTPS and was not tried.
- The proxy in step 6 was a small Python stand-in, not the production proxy.

## Run it again

1. To build, run `powershell -ExecutionPolicy Bypass -File spike\build.ps1`.
2. To run steps 3 to 8 on a fresh database, run `powershell -ExecutionPolicy Bypass -File spike\run.ps1`.
3. To repeat step 9, apply `spike\s0-step9.patch` in `design-debate\run\orbit`, then build the web app and the server.

The test logins are local values in `spike\out\accounts.json`, and git ignores that folder. The 2 step 9 edits were undone, but the built `orbit.exe` and `apps\web\dist` still contain them.
