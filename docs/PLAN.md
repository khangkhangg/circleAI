# CircleAI implementation plan

Written 2026-12-13. Product behaviour is in `docs\SPEC.md`, which another agent writes. This plan orders the work, and `docs\CHECKLIST.md` tracks it.

Implementation can start with 3 tests that change no product code, which are S0 (base), S1 (speech) and S2 (language model). No feature unit starts until S0 passes, because the base decides every file path below.

Sources are under `design-debate\`. Where they conflict, the later ruling in `design\RULINGS.md` wins over an earlier one and over `PROPOSAL.md`.

## 1. What the code and this PC show

### 1.1 The 2 bases

Both were read in `design-debate\research\clones\`. Orbit is at commit `484b74f` (2026-12-02) and Paca at `1c05582` (2026-12-02).

| | Orbit (first) | Paca (second) |
| --- | --- | --- |
| Licence file | Apache-2.0 | Apache-2.0 |
| Server | Rust (axum, sqlx), `apps/server`, `crates/` | Go (chi, pgx), `services/api` |
| Web | React with Vite and Bun, `apps/web` | React with Vite and Bun, `apps/web` |
| Other parts | Expo phone app, `apps/mobile` | Node realtime service, MCP server, agent services |
| Database | SQLite by default, Postgres optional | Postgres and Redis, both required |
| Schema | 138 SQLite and 93 Postgres migration files | 104 SQL files |
| Levels of work | Milestones, sub-issues (`tasks.parent_task_id`) | Sprints, no milestones, `parent_task_id` |
| Task links | `task_relations` with `blocks` | `task_links` |
| Invite | Reusable invite link | Admin creates the account and passes on a password |
| Runs on this PC | No. 4 builds ran out of memory on 2026-12-03 | Yes, on 2026-12-03, with miniredis in place of Redis |

The Apache licence does not give the right to use Orbit's name or logo (`LICENSE` section 6). Neither clone has a `NOTICE` file. Licences of their packages were not checked.

### 1.2 Facts about Orbit that shape the plan

- The server binary contains the built web app (`apps/server/src/static_assets.rs`). Daily web work can run through the Vite dev server, which forwards API calls to one built server.
- The public API is `/api/public/v1` with tokens that an owner or admin creates. Tasks and comments record a service account as author.
- Outgoing webhooks cover `task.created`, `task.updated` and `task.deleted` only. Changes to pages, comments and milestones must be read by polling.
- Deleting a parent task also deletes its sub-issues. Milestone counts include sub-issues, so they are wrong for CircleAI's levels (D102).
- A guest role exists, but it does not know CircleAI's guest limits (D11, D45, D91). If guests sign in to Orbit, they can call its API directly.
- `apps/web/src/index.css` has the design tokens, and `apps/web/src/app/App.tsx` has the routes.
- Orbit's web app has no translation library, so Vietnamese screen text would be new work.
- Orbit's `AGENTS.md` tells agents to copy every web change to the phone app. The CircleAI fork drops that rule, because the phone is for capture and quick review only.

### 1.3 This PC

| Item | Found on 2026-12-13 |
| --- | --- |
| Memory | 16 GB, with 1.6 GB free and 13.1 GB free virtual memory |
| Disk C | About 30 GB free. Orbit's build folder already uses 4.1 GB |
| Installed | Node 24.20.0, Bun 1.4.3, PHP 8.4.25, Rust (cargo), Python 3.15.2 |
| Missing | Docker, any WSL distro, Go (a portable copy is in `run\tools`), ffmpeg, Ollama |
| GPU | Intel UHD only in the Windows device list |

`C:\Projects\CLAUDE.md` says that PHP and Node are not installed, which is out of date.

## 2. Open decisions

**Decided by the owner, 2026-12-13:** K2 Orbit is the base (S0 passed). K9 guests get no Orbit account. K10 meeting notes live in the CircleAI service, and the service sends its own notifications. The built screens must match the canvas boards: nothing is shipped that the boards do not show.

**Also decided, 2026-12-13:** The base moves to Orbit `v0.6.0` (server rewritten in Go). Orbit's features are no longer hidden. An admin turns each one on or off in Settings, and they start on. This replaces the earlier rule that nothing beyond the canvas boards ships, for Orbit's own features only.

The owner is you. The lead is whoever runs the implementation.

| ID | Decision | Who | Needed before | Recommendation |
| --- | --- | --- | --- | --- |
| K1 | Which units are in version 1 | Owner | U01 | Section 6. The 8 weeks in `PROPOSAL.md` have no source and were set before most of the boards |
| K2 | Orbit (Rust) or Paca (Go) | Lead proposes, owner signs | U01 | Orbit, if S0 passes |
| K3 | Where builds run, this PC or a Linux CI runner | Owner | S0 | This PC with other apps closed. Never `spo2x`, which is production |
| K4 | Approval to install Python packages and models, and to create a Hugging Face account for pyannote | Owner | S1 | Approve both |
| K5 | May audio go to a rented GPU | Owner | S1 | Open |
| K6 | Vietnamese or English first, for speech and screen text | Owner | S1 | Open |
| K7 | Language of the CircleAI service | Lead | U01 | Python, because the speech tools are Python |
| K8 | Database of the service | Lead | U01 | SQLite, to match Orbit's one-file self-host. Choose Postgres if hosted sign-up is in version 1 and S0 shows write waits |
| K9 | Where guest limits are enforced | Lead proposes, owner signs | U01 | Guests get no Orbit account. The service serves guest screens. The cost is that their comments are stored under a service account |
| K10 | Where meeting notes live | Lead | U04 | In the service, unless S0 shows that Orbit can limit a page to 2 people (D12) |
| K11 | Speech model | Lead, from S1 results | U04 | Open |
| K12 | Language model and its server | Lead, from S2 results | U06 | Smallest model that passes the 20 tasks. No second model (D207) |
| K13 | Product name, logo and the licence of CircleAI's own code | Owner | U13 | Open. Orbit's name and logo must go |
| K14 | Hosting region, price, plan and mail provider | Owner | U13 | Open |
| K15 | Which 5 to 10 teams with sensitive data you talk to | Owner | Before going past version 1 | Required by ruling 13, because demand is unproven |
| K16 | Retire the old `Tasks-*` boards (D249, D251) | Owner | U09 | Retire them, because `Work-*` boards replace them (D100) |
| K17 | Is screen text translated to Vietnamese in version 1, or only content | Owner | U02 | Content only. `SPEC.md` says projects, tasks and docs work in both languages |
| K18 | Protection against instructions hidden in transcripts, docs and uploads | Lead | U06 | Treat all such text as data, and let the model propose only. Test with planted text |
| K19 | Account and workspace deletion, backup and transcript retention, upload size limit | Owner | U12 | Open |
| K20 | Embedding model for project memory | Lead | U16 | Open |

`SPEC.md` section 7 lists conflicts between rulings and says which to follow, and section 8 lists more open questions. Settle each before the unit it affects.

One conflict needs your eye. Ruling 5 says to start with the base unchanged, but D75 and D122 require changes to Orbit's work views. This plan follows D122, so the web app is forked from U02 and the Orbit server stays unchanged.

## 3. Test S0, prove the base

Work in `design-debate\run\orbit`. Close other apps first, because builds failed with 5.6 GB of free virtual memory.

1. Run `CARGO_PROFILE_DEV_DEBUG=0 cargo build -p orbit-server -j 2`.
2. If it still runs out of memory, stop and ask the owner for K3. A Linux CI runner was not tried.
3. Create the root account and a workspace, using the `e2e` recipe in `justfile`.
4. With an API token, create the sample project from `design\FACTS.md`, which includes a milestone, a feature, a task, a sub-task, a `blocks` link, a comment and a page.
5. Receive a `task.updated` webhook after a status change.
6. Sign in as a member, then have a small script behind the same proxy identify that member from the session cookie.
7. Test whether a page can be limited to 2 people, and whether an API comment with a mention creates a notification.
8. Sign in as an Orbit guest and record every API call that returns data D11 forbids.
9. Change one colour token, add one empty route, and confirm that both appear in the built server.
10. Record build time, idle memory and page load time.

S0 passes when steps 1 to 6 and 9 work. Steps 7, 8 and 10 decide K9, K10 and later estimates.

If Orbit fails, run steps 3 to 10 on Paca, which already builds here. Paca then needs milestones and a blocked state added, and it has no invite link.

Write results in `docs\spike\base.md`.

## 4. Tests S1 and S2, choose the models

Both tests run beside S0 in `eval\`. They install software, so they wait for K4.

### S1 speech

1. The owner records 3 real meetings, with mixed Vietnamese and English if that is how the team talks. Everyone recorded must agree.
2. Type a correct transcript of each, or at least 10 minutes of each.
3. Run Whisper large-v3, large-v3-turbo, PhoWhisper-large and Parakeet-CTC-0.6B Vietnamese (ruling 7).
4. Record word error rate, error rate on English words, minutes of compute per hour of audio and peak memory.
5. Run `pyannote community-1` speaker split on the same files and count lines with the wrong speaker.
6. Record each model's licence from its own page.

The research estimate for turbo is 30 to 60 minutes of compute per hour of audio on 8 CPU cores (`research\02-ai-pipeline.md` section 4.2). It is scaled from a small-model benchmark and was not measured, so large-v3 runs may need to run overnight. Parakeet's model page lists an NVIDIA GPU, so it may not run here without one (K5).

Python 3.15 may be too new for these packages, which was not checked. If so, install an older Python for `eval\` only.

The result is K11, written in `docs\spike\speech.md`. Audio and transcripts stay out of git.

### S2 language model

1. Label 20 tasks by hand from those meetings, each with owner, spoken date and quote.
2. Run 2 model sizes (`PROPOSAL.md` next steps).
3. Count missed tasks, invented tasks, wrong owners and wrong dates, with and without forced JSON output.

The result is K12 in `docs\spike\llm.md`. A pass mark is OPEN, and the lead sets it with the owner before the run.

## 5. Layout and rules for every unit

**Styling: Tailwind driven by design tokens (owner, 2026-12-13).** Keep Orbit's Tailwind 4. Colours, type, spacing, radius and shadow come from the tokens in `design-debate/design/DESIGN-SYSTEM.md`, defined once in the web app's `src/index.css` `@theme`. Tailwind's default palette and scales are switched off, and a check fails on arbitrary values such as `text-[13px]` or a hex colour in a component. The token move belongs to U02.

`C:\Projects\CircleAI` is not a git repository yet, so U01 creates it.

```
base\      Orbit fork at the commit S0 proved
service\   CircleAI service (api, worker, migrations, tests)
eval\      S1 and S2 scripts
e2e\       Playwright journeys
docs\
```

Paths below assume Orbit and Python (K2, K7).

- New screens go in `base\apps\web\src\features\circleai\<unit>\`, so that upstream merges touch few shared files.
- Orbit's tables do not change in version 1 (ruling 5). New data goes in service tables keyed by `workspace_id` and the Orbit ID.
- Service migrations are named `YYYYMMDDHHMMSS_<name>.sql`, so that parallel worktrees do not collide.
- Every read in the service passes one function, `can_read(reader, item)`, and its tests include a guest and a 1:1 outsider.
- Every screen with AI works with the AI off (D76).
- Tests are written first and fail before the code. Service tests use `pytest`, web tests use `bun test src`, and journeys use Playwright.
- A screen is done when it matches its boards in `design-debate\project\` at each width that has a board. Sample data comes from the `design\FACTS*.md` files.
- Screens also follow `design\DESIGN-SYSTEM.md` and `design\RULES.md`, including 44 px touch targets.

Board names below leave out `.dc.html`. Boards ending in `-rivals` are comparisons and are not built.

## 6. Version 1 units

This is the proposal for K1. It contains the areas `SPEC.md` marks `[V1]`, and some of those marks are inferred, so confirm them.

`SPEC.md` marks decisions (U10), task links and roadmap (parts of U03 and U09) as `[OPEN]`. Build those parts only if K1 includes them. U16 to U18 are further down, after U13.

### U01 Skeleton, sign-in and reader rules

| Part | Content |
| --- | --- |
| Files | `git init`, `base\`, `service\api`, `service\migrations`, proxy config, CI config |
| Tables | `audit_events` (insert only), `project_rules` |
| Tests first | Signed-out call is refused. Member of another workspace is refused. `can_read` blocks a guest and a 1:1 outsider. Audit rows cannot be updated or deleted |
| Done when | One address serves Orbit and `/ai/health`. The service knows the signed-in member. Both test suites run with one command each |
| Needs | S0, K1, K2, K7, K8, K9 |
| Beside | Nothing, because every unit depends on it |

### U02 Look and shell

| Part | Content |
| --- | --- |
| Files | `base\apps\web\src\index.css`, `app\shell\`, `app\App.tsx`, `components\ui\` |
| Tables | None |
| Tests first | Sidebar shows the CircleAI links per role. Controls are at least 44 px on a touch screen. Contrast of the token pairs is at least 4.5 to 1 for text |
| Done when | `Shell-default-1440`, `Shell-default-1024`, `Shell-rail-panel-1024`, `Shell-portrait-768`, `Shell-phone-390`, `Shell-guest-1024` and the `Components-*-1440` boards match. No Orbit name or logo shows |
| Needs | U01 |
| Beside | U04 service part |

### U03 Work list and task pages

| Part | Content |
| --- | --- |
| Files | `features\circleai\work\`, `features\tasks\`, `service\api\work` |
| Tables | `feature_marks`, `task_extras` (blocked reason, date reason), `task_opens` |
| Tests first | Counts leave out features and sub-tasks (D102). Feature state and "At risk" follow D33 and D89. A link loop is refused (D236). Deleting a feature detaches its tasks first (D105) |
| Done when | `Work-list-1440`, `Work-list-1024`, `Work-list-panel-1440`, `Work-empty-1440`, `Work-empty-ai-off-1440`, `TaskPage-default-1440`, `TaskPage-default-1024`, `TaskPage-links-1440`, `Feature-default-1440`, `Feature-default-1024`, `Feature-new-1440` and `Create-task-row-1024` match. All of it works with the AI off |
| Needs | U02 |
| Beside | U05 |

### U04 Upload a recording and read the transcript

| Part | Content |
| --- | --- |
| Files | `service\api\recordings`, `service\worker`, `features\circleai\notes\` |
| Tables | `notes`, `recordings`, `recording_chunks`, `jobs`, `transcript_lines` |
| Tests first | A repeated chunk is stored once. An mp4, mov or webm file gives a sound track. A failed job can be retried without a second transcript. The note type and readers are set before processing (D12) |
| Done when | A real file becomes a note with timed lines. `Flow-05-upload-recording`, `Record-processing-1440`, `Note-default-1440`, `Note-default-1024`, `Note-transcript-1440`, `Note-error-1440` and `Note-no-access-1440` match |
| Needs | U01, K10, K11. The screen part also needs U02 |
| Beside | U02 |

### U05 Speaker names

| Part | Content |
| --- | --- |
| Files | `service\worker\speakers`, `service\api\voices`, `features\circleai\notes\` |
| Tables | `voices`, `series_names` |
| Tests first | No voiceprint is saved after the job (ruling 8). Drafts apply nothing before names are confirmed (D15). 2 voices in a "Meeting" hold drafts (D28). One line can move to another speaker (D51) |
| Done when | `Note-speakers-1440`, `Note-drafts-1440` and `Note-two-voices-1440` match, and naming costs 1 tap per voice |
| Needs | U04 |
| Beside | U03 |

### U06 Proposals, inbox, proof and undo

| Part | Content |
| --- | --- |
| Files | `service\worker\extract`, `service\api\proposals`, `features\circleai\inbox\` |
| Tables | `proposals`, `proofs`, `changes` (old value, new value, Orbit version) |
| Tests first | A task whose quote is not in the transcript is dropped (ruling 9). Code resolves spoken dates. Only a speaker's own item is applied alone (rule 4). Undo is refused after a person edits the task (D18). A declined proposal can be restored for 30 days |
| Done when | A meeting file ends as tasks in Orbit. `Inbox-default-1440`, `Inbox-default-1024`, `Inbox-applied-1440`, `Inbox-declined-1440`, `Inbox-date-change-1440`, `Inbox-mentions-1440`, `Inbox-empty-1440`, `TaskPage-proposed-1440`, `TaskPage-undo-1440` and `Flow-07-proposals-inbox` match |
| Needs | U03, U05, K12 |
| Beside | U07 |

### U07 Record in the browser and capture on a phone

| Part | Content |
| --- | --- |
| Files | `features\circleai\record\` |
| Tables | Consent and people fields on `recordings` |
| Tests first | Chunks upload during recording. A closed tab can resume. No start without the consent tick. Silent tab audio warns after 5 seconds (D43). Members in the meeting get a notice (D13) |
| Done when | `Record-default-1440`, `Record-bar-1440`, `Record-bar-1024`, `Record-error-mic-1440`, `Record-tab-silent-1440`, `Record-safari-1024`, `Record-notice-member-1440`, `Record-phone-record-390`, `Record-phone-recording-390` and `Inbox-default-390` match. Real tests run in Chrome, Edge and iPad Safari with the screen locked, with results written down |
| Needs | U04 |
| Beside | U06, U08 |

### U08 Project home and scope

| Part | Content |
| --- | --- |
| Files | `features\circleai\home\`, `service\api\home` |
| Tables | `scope_lines`, `milestone_date_history` |
| Tests first | "At risk" shows its reason. A scope item appears once and a refused one stays "Out of scope" (D246). A milestone date change keeps its proof. Members see no money (D173) |
| Done when | `Home-default-1440`, `Home-default-1024`, `Home-panel-1024`, `Home-accepted-1440`, `Home-no-milestones-1440`, `Home-ai-off-1440`, `Home-portrait-768`, `Scope-list-1440`, `Scope-list-1024` and `Scope-move-note-1440` match. The "Objectives and value" section waits for L4 |
| Needs | U03. Scope and date proposals need U06 |
| Beside | U07, U09 |

### U09 Board, timeline, links and roadmap

| Part | Content |
| --- | --- |
| Files | `features\tasks\`, `features\circleai\roadmap\` |
| Tables | None. Links use Orbit's `task_relations` |
| Tests first | A chip reads "Waits on 1". A blocker due later draws in the danger colour. Every drag has a button path (D58, D118) |
| Done when | `Work-board-1440`, `Work-board-1024`, `Work-board-drag-1440`, `Work-timeline-1440`, `Work-timeline-links-1440`, `Roadmap-default-1440`, `Roadmap-default-1024` and `Roadmap-no-links-1440` match |
| Needs | U03 |
| Beside | U08, U12 |

### U10 Decisions

| Part | Content |
| --- | --- |
| Files | `features\circleai\decisions\`, `service\api\decisions` |
| Tables | `decisions`, `decision_links` |
| Tests first | A decision is replaced and never edited. A 1:1 decision shows to its 2 people only. State follows the linked tasks (D237) |
| Done when | `Decisions-project-1440`, `Decisions-project-1024`, `Decisions-all-1440`, `Decisions-project-panel-1440`, `Decisions-project-empty-1440` and `Decisions-project-ai-off-1440` match |
| Needs | U06 |
| Beside | U14, U15 |

### U14 My tasks, activity, notes list, 1:1 and voice memo

| Part | Content |
| --- | --- |
| Files | `features\circleai\activity\`, `features\circleai\notes\` |
| Tables | None new |
| Tests first | An outsider sees "From a private 1:1" with no date or time (D233). A voice memo stays with its author until shared (D38). Activity merges Orbit and service rows by time |
| Done when | `Tasks-mytasks-default-1440`, `Notes-list-default-1440`, `Notes-activity-default-1440`, `Notes-activity-private-1440`, `Note-1on1-1440`, `Work-private-1on1-1440` and `Flow-13-record-one-to-one` match |
| Needs | U06 |
| Beside | U10, U15 |

`Tasks-mytasks-default-1440` is the only "My tasks" board, so K16 must keep it.

### U15 Templates and new project

| Part | Content |
| --- | --- |
| Files | `features\circleai\templates\`, `service\api\templates` |
| Tables | `templates` |
| Tests first | A preset creates everything or nothing. Starter tasks have no owner or date (D126). A 1:1 item saves as "Only me" (D134). No project rule is looser than the workspace |
| Done when | `Templates-1440`, `Templates-1024`, `Create-project-1440`, `Create-project-ai-off-1024`, `Create-palette-1440` and `Create-error-1440` match |
| Needs | U03 |
| Beside | U10, U14 |

### U11 Guest

| Part | Content |
| --- | --- |
| Files | `features\circleai\guest\`, `service\api\guest` |
| Tables | `shares`, `guest_sessions` |
| Tests first | A table of every endpoint called as a guest, with the allowed rows only. Guests get no transcript or full audio (D11). The sign-in link expires. Email has no meeting content (D48) |
| Done when | `Flow-11-share-with-guest`, `Home-guest-1024`, `Work-guest-view-link-1024`, `TaskPage-guest-1024`, `Feature-guest-1024` and `Note-guest-1440` match. A security review of this unit passes |
| Needs | K9, and U03, U06, U08 |
| Beside | U12 |

### U12 Privacy, audit, export and deletion

| Part | Content |
| --- | --- |
| Files | `features\circleai\privacy\`, `service\api\privacy`, `service\worker\retention` |
| Tables | `settings`, `export_jobs` |
| Tests first | The data map is built from live settings. A remote model address shows a warning (ruling 15). The nightly job deletes audio and keeps proof clips unless "Delete clips too" is on (D18). Export leaves out 1:1 transcripts and says how many (D47) |
| Done when | `Setup-privacy-default-1440`, `Setup-privacy-default-1024`, `Setup-privacy-audit-all-1440` and `Setup-privacy-exporting-1440` match |
| Needs | U04 |
| Beside | U09, U11 |

### U13 Sign-up, self-hosting and invites

| Part | Content |
| --- | --- |
| Files | `features\circleai\setup\`, `service\api\setup`, `deploy\` |
| Tables | `setup_checks` |
| Tests first | The setup code works once. Sign-in uses an email link with no password (D62). Two hosted workspaces cannot read each other |
| Done when | A clean Linux machine installs from the written steps. `Setup-hosted-sign-up-1440`, `Setup-self-host-setup-1440`, `Setup-data-check-1440`, `Setup-invite-1440`, `Flow-01-hosted-sign-up`, `Flow-02-self-host-first-run` and `Flow-03-invite` match |
| Needs | U12, K13, K14, and a Linux machine or CI that can build an image |
| Beside | Nothing |

### U16 Search and project memory

| Part | Content |
| --- | --- |
| Files | `service\worker\memory`, `service\api\memory`, `features\circleai\memory\` |
| Tables | `memory_passages` (source, version, text, speaker, time, word index, embedding) |
| Tests first | Rights are checked when the question is asked (D147). No search covers 2 projects (D77). Deleting a recording deletes its passages (D152). With the AI off, search uses words only (D153) |
| Done when | `Memory-default-1440`, `Memory-default-1024`, `Memory-ai-off-1440`, `Memory-empty-1440`, `Memory-error-1440` and `Memory-no-access-1024` match |
| Needs | U06, U14, K20 |
| Beside | U18 |

### U17 Ask

| Part | Content |
| --- | --- |
| Files | `service\api\ask`, `features\circleai\ask\` |
| Tables | `questions`, `answers` (source IDs, no quotes) |
| Tests first | A quote comes from the service, not the model (D162). A weak answer says there is not enough in memory (D165). A shared answer is rewritten for its new readers (D159). Guests have no Ask (D156) |
| Done when | `Ask-answer-1440`, `Ask-answer-1024`, `Ask-sources-first-1440`, `Ask-check-failed-1440`, `Ask-audience-check-1440`, `Ask-error-1440` and `Ask-ai-off-1440` match |
| Needs | U16 |
| Beside | U18 |

### U18 Objectives, portfolio and insights

| Part | Content |
| --- | --- |
| Files | `service\api\objectives`, `features\circleai\portfolio\` |
| Tables | `objectives`, `key_results`, `check_ins`, `serves_links`, `project_values`, `insight_states` |
| Tests first | A hidden objective appears in no count (D174). Money is shown by account role (D173). A closed quarter reports achieved and missed (D172). A rank change moves 1 place (D181) |
| Done when | `Portfolio-default-1440`, `Portfolio-default-1024`, `Objectives-default-1440`, `Objectives-default-1024`, `Objectives-close-quarter-1440`, `Insights-default-1440`, `Insights-default-1024` and `Home-value-panel-1440` match |
| Needs | U08 |
| Beside | U16, U17 |

## 7. Worktrees and merge order

One agent works on one unit in its own git worktree and branch.

| Wave | Runs in parallel | Merge in this order |
| --- | --- | --- |
| 0 | S0, S1, S2 | S0, S1, S2 |
| 1 | U01 | U01 |
| 2 | U02, U04 | U02, then U04 |
| 3 | U03, U05 | U03, then U05 |
| 4 | U06, U07 | U06, then U07 |
| 5 | U08, U09, U12 | U08, U09, U12 |
| 6 | U10, U14, U15 | U10, U14, U15 |
| 7 | U16, U18 | U18, U16 |
| 8 | U17 | U17 |
| 9 | U11 | U11 |
| 10 | U13 | U13 |

- Run 2 worktrees at most on this PC, because memory and disk are short. Waves with 3 units run the third after one of them merges.
- Each worktree needs its own `node_modules`. Share one Rust build folder through `CARGO_TARGET_DIR`, and run one Rust build at a time.
- `App.tsx`, the sidebar, `index.css`, the service route list and `can_read` are shared files. A unit adds only its own lines, and the second unit of a wave rebases before it merges.
- A unit merges when its tests, the earlier tests and its boards pass.
- U11 comes late because guest rules apply to screens built in earlier units.

## 8. Other units

`SPEC.md` marks the first 3 as `[OPEN]` and the last 2 as version 2 or later. Each needs its file, table and test plan written before it starts.

| ID | Unit | Mark | Boards | Needs |
| --- | --- | --- | --- | --- |
| L1 | Project context page | Open | `Context-*` | U10 |
| L3 | Organised questions, debates and meetings from questions | Open | `Ask-organised-*`, `Ask-make-meeting-1440`, `Ask-debate-typed-1440` | U17 |
| L5 | Connect AI through MCP | Open | `Connect-*` | L1 |
| L6 | Native phone recorder, then watch apps | Version 2, then later | None | U07 |
| L7 | Reminders, stale tasks, briefs and calendar sync | Version 2 | None | U06 |

## 9. Time estimates

There is no estimate for any unit, because nothing has been built on either base. After U01 and U02 merge, record how long each took and estimate the rest from that.

The only figures with a basis are the speech compute estimate in S1 and the research's "a few minutes" for the Orbit rebuild, which is also unmeasured.

## 10. Not verified

- Orbit has never run here, so its screens, API and guest behaviour were read from code and docs only.
- The Orbit server build was not retried for this plan.
- The S0 assumptions on cookie sign-in, 2-person pages, mentions through the API and SQLite write load are untested.
- Not every spec or board was opened. Unit acceptance rests on board names, spec backend notes and rulings, so read the matching `design\specs\` file before each unit.
- Board images were not viewed.
- Python package support on this PC, pyannote on CPU and every processing time are unknown.
- Speech and language model licences come from the research report and were not re-read.
- `docs\SPEC.md` appeared while this plan was written. Only its headings, version marks, conflicts and open questions were compared.
