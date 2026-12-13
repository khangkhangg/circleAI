# Critique of 01 - Base candidates to fork

All checks below were made on 2026-12-03.

The GitHub API was rate-limited, so repo facts come from blobless git clones of each repo (`git clone --filter=blob:none --no-checkout`), read with `git log`, `git shortlog`, `git ls-tree` and `git show HEAD:<path>`.
Each path below is a file in the default branch of the named repo. The GitHub search API still worked and gave the star counts.

The report's top pick does not survive. The researcher missed two permissively licensed projects that already have issues plus docs, and one of them also has a phone app.

## Objections

### 1. Kaneo has no notes or docs feature, so it is not a Notion-like base

- Report line: "Fork **Kaneo** (MIT) as the app shell" and "Kaneo is the only candidate that is light (2 containers), permissively licensed, actively developed ... and already has a mobile app in the repo."
- Objection: I read the source tree, and Kaneo has no pages, notes, wiki or docs module at all. The owner asked for a Notion-like app, and that half is missing. Kaneo is also not "the only" light, permissive candidate with a mobile app. See objection 9.
- Evidence: `git ls-tree -r HEAD` on https://github.com/usekaneo/kaneo lists 5,932 files. Outside `apps/docs` and `apps/site`, no path holds a note, page, wiki or document model. The API folders are task, project, workspace, label, comment, time-entry, workflow-rule, custom-field and integrations (`apps/api/src/*`).
- Alternative: Rank Kaneo below any permissive base that already has docs. Keep it only as a reference for a clean task board.
- Severity: blocker
- Verdict: CHANGE

### 2. Kaneo's Tiptap setup is a task-description editor, not a page editor

- Report line: "Tiptap is already in its web app."
- Objection: The Tiptap use is small. It stores Markdown for task descriptions and has no live co-editing, no page tree and no databases. You would build the whole Notion part yourself, so Tiptap being present saves little.
- Evidence: `packages/editor/package.json` in https://github.com/usekaneo/kaneo depends on `@tiptap/starter-kit`, `@tiptap/markdown`, table, task-list, image and placeholder, all at ^3.32.0. `apps/web/package.json` adds link, list, underline, code-block-lowlight and suggestion. Neither file has `yjs`, `@hocuspocus/*` or any collaboration package. By contrast `packages/editor/package.json` in https://github.com/coollabsio/orbit has `@blocknote/core`, `yjs`, `y-prosemirror` and `y-websocket`.
- Alternative: State that Kaneo gives a Markdown rich-text field only.
- Severity: major
- Verdict: CHANGE

### 3. Kaneo's mobile app is 8 weeks old, has no recorder, and its official build charges self-hosters

- Report line: "The repo also has an Expo / React Native app in `apps/mobile`, so a phone recorder has a place to live."
- Objection: The app is real but very young, and it is a task client only. It has no audio module and no watch target. The official build also sells a "self-hosted unlock" as an in-app purchase. MIT lets a fork remove that, but then you publish and maintain your own store app.
- Evidence: `git log -- apps/mobile` in https://github.com/usekaneo/kaneo shows 41 commits, the first on 2026-10-11 and the last on 2026-11-29. Tags run `mobile-v0.2.0` to `mobile-v0.3.2`. `apps/mobile/package.json` has no `expo-audio` or `expo-av`. `apps/mobile/src/lib/purchases.ts` uses `react-native-purchases` with the entitlement `self_hosted`, and `apps/mobile/src/features/sign-in/self-hosted-unlock.tsx` shows the buy and restore screen. `apps/mobile/README.md` says the app has no mobile push service and checks about every 15 minutes on Android.
- Alternative: Say "a 2-month-old task client that a recorder could be added to". Compare it with Orbit's Expo app (175 commits since 2026-10-23, with docs and chat screens).
- Severity: major
- Verdict: CHANGE

### 4. Kaneo's maintainer count is wrong, and the report missed its schema churn

- Report line: "it is under 2 years old (created 2024-12-31) with one sponsored maintainer."
- Objection: Two people do most of the work, so the bus factor is better than stated. The risk the report missed is churn. The schema and code change so fast that a fork drifts within weeks.
- Evidence: `git shortlog -sn HEAD` on https://github.com/usekaneo/kaneo gives Andrej 1,118 (plus 282 as Andrej Acevski), Tin 717 (plus 265 as Tin Sever), dependabot 644, and 171 author names in all. In the last 90 days Tin has 504 + 194 commits and Andrej 241. Commits per month were 2 in 2025-09 and 9 in 2025-10, then 554, 503 and 763 in 2026-08 to 2026-10. `apps/api/drizzle` holds 79 SQL migrations, and 29 of the migration commits landed in 2026-10 alone. In its favour, 1,212 of 5,040 TypeScript files are tests. Latest app tag is v2.50.0, not "CLI v0.2.0".
- Alternative: Record two core maintainers, a near-dormant spell in late 2025, and a very high change rate since 2026-08.
- Severity: minor
- Verdict: CHANGE

### 5. Kaneo has a paid cloud inside the MIT repo

- Report line: "MIT. No copyleft, no open-core split found."
- Objection: The licence claim is right, and I found no closed code. The repo does contain the vendor's billing for a paid cloud, which a fork must strip or ignore.
- Evidence: `LICENSE` in https://github.com/usekaneo/kaneo is MIT, copyright 2024 Andrej Acevski. `apps/api/src/billing/config.ts` defines `personal` and `team` plans on Creem, switched on only when `isCloud()` is true.
- Alternative: Keep the licence line and add the billing note.
- Severity: minor
- Verdict: KEEP

### 6. Huly, AFFiNE and Outline are correctly ruled out

- Report line: "**Huly** is frozen, **AFFiNE** has a server under a paid Enterprise licence, and **Outline** is not open source (BSL 1.1)."
- Objection: None. I checked each source today and all three hold.
- Evidence: https://raw.githubusercontent.com/hcengineering/platform/develop/README.md says "This repository is frozen and is no longer actively maintained" and "Hosted Huly has shut down". https://raw.githubusercontent.com/toeverything/AFFiNE/canary/LICENSE puts `packages/backend` under the licence in `packages/backend/server/LICENSE`, which allows production use only with "a valid AFFiNE Enterprise Edition subscription". https://raw.githubusercontent.com/outline/outline/main/LICENSE is Business Source License 1.1 for Outline 1.13.0, bans a "Document Service", and changes to Apache-2.0 on 2030-11-15.
- Alternative: None.
- Severity: minor
- Verdict: KEEP

### 7. Plane CE has more in the open code than the report says, and it is heavier than the report says

- Report line: "Yes: work items, cycles, modules, views, pages. Wiki, nested pages and real-time collab are paid" and "9 containers."
- Objection: The report took the paid list from the pricing page and did not open the code. The open repo holds a page parent field, page versions, a live co-editing server and a bring-your-own-key AI endpoint. The compose file also has 13 services, not 9. There is still no mobile code and no workspace wiki screen that I found.
- Evidence: In https://github.com/makeplane/plane, `apps/api/plane/db/models/page.py` has `parent = models.ForeignKey(` on `Page`, plus `PageVersion` and `is_locked`. `apps/live/package.json` depends on `@hocuspocus/server` and `yjs`, and `packages/editor/src/components/editors/document/collaborative-editor.tsx` exists. `apps/api/plane/app/views/external/base.py` defines `OpenAIProvider`, `AnthropicProvider` and `GeminiProvider`. No path matches mobile, expo, flutter or react-native. `deployments/cli/community/docker-compose.yml` lists web, space, admin, live, api, worker, beat-worker, migrator, plane-db, plane-redis, plane-mq, plane-minio and proxy. `LICENSE.txt` is AGPL-3.0. I did not run the app, so I do not know which of these the CE screens expose.
- Alternative: Write "pages with versions, live co-editing server and own-key AI are in the open code; nested-page and wiki screens not confirmed; 13 compose services; no mobile code".
- Severity: major
- Verdict: CHANGE

### 8. The AGPL duty is stated correctly, but "publish your whole app" overstates it

- Report line: "AGPL forces you to publish your whole modified app to its users. Competitors can take it."
- Objection: The duty is to offer the source of the modified program to the users who use it over the network. A separate meeting service that calls the API is not the modified program. The competitor risk is real, because any user can pass the source on.
- Evidence: https://www.gnu.org/licenses/agpl-3.0.txt section 13 says "your modified version must prominently offer all users interacting with it remotely through a computer network ... an opportunity to receive the Corresponding Source of your version".
- Alternative: Say "you must offer the forked app's source to its users; a separate service stays yours". Drop the "not verified" line in section 7 of the report.
- Severity: minor
- Verdict: CHANGE

### 9. Missed candidate: Orbit (Apache-2.0) already has tasks, Notion-like docs, chat and a phone app

- Report line: "Kaneo is the only candidate that is light (2 containers), permissively licensed, actively developed ... and already has a mobile app in the repo."
- Objection: Orbit beats Kaneo on every point the owner named. It is new, one binary, permissively licensed, and has tasks plus a page tree with live co-editing. It comes from the author of Coolify. The costs are a Rust server, one main author and an age of 3.5 months.
- Evidence: https://github.com/coollabsio/orbit has 758 stars (GitHub search API), `LICENSE` Apache-2.0, 864 commits from 2026-08-15 to 2026-12-01, and tags up to v0.5.0. `README.md` says "A self-hosted workspace for teams: tasks, docs, chat, and mail in one app", lists "page tree with live collaborative editing, version history, search, and Notion import", and says "One binary. A Rust server serves the API and the embedded React app. Data is in SQLite (default) or Postgres". `apps/mobile` is an Expo 58 app with 410 files and Home, Tasks, Docs and Chat tabs. `packages/editor/package.json` uses BlockNote with Yjs. Screenshots in `marketing/app-store/screenshots/` show a clean dark Linear-style UI. Risks: Andras Bacsai wrote 649 of 864 commits, the repo has 231 migration files already, and mail is marked "in progress, mock data".
- Alternative: Make Orbit the first base to trial. Build the meeting AI as a separate service in any language, so little Rust is written at first.
- Severity: blocker
- Verdict: CHANGE

### 10. Paca, Taskosaur, Meet2Notes and Millet: one is a better base, three are not

- Report line: "Paca, Taskosaur, Meet2Notes and Millet. They appeared in search results, and I did not open their repos."
- Objection: Paca should have been opened, because it is permissive and has issues, docs and AI agents. The other three are correctly not bases.
- Evidence:
  - Paca, https://github.com/Paca-AI/paca: 2,122 stars, Apache-2.0, Go API and React web, created 2026-03-20, 2,713 commits, 45 authors, 114 tags up to v0.22.1, 783 test files. `README.md` promises "No paid tiers" and "No open-core bait-and-switch". It has docs (`apps/e2e/features/docs/docs.feature`, BlockNote and Yjs in `apps/web/package.json`), an MCP server and a WASM plugin system. It is Scrum-shaped, has no mobile app, and runs agents in OpenHands sandboxes, so it is heavier than Orbit.
  - Taskosaur, https://github.com/Taskosaur/Taskosaur: 635 stars. `LICENSE.md` is Business Source License, so it is not open source. Activity fell to 2 to 19 commits per month since 2026-06.
  - Meet2Notes, https://github.com/estebanstifli/Meet2Notes: 52 stars, MIT, Python, 50 commits. A local recorder with diarization adapters for pyannote, Sherpa-ONNX and Nemotron 3, and saved-voice matching. Useful to read for the "who said what" pipeline.
  - Millet, https://github.com/pretyflaco/millet: a command-line transcription tool under GPL-3.0. Not a base.
- Alternative: Add Paca as the second base to trial, cut Taskosaur and Millet, and move Meet2Notes to the pipeline research.
- Severity: major
- Verdict: CHANGE

### 11. It's a Plan is healthier than "5 months old" suggests, but three risks are missing

- Report line: "Choose it only if you accept AGPL and the risk of a 5-month-old project."
- Objection: The age warning is fair, yet the repo is active and tested. The report missed that the Pro code is closed, that contributors sign a CLA, and that telemetry is on by default. The report flagged telemetry for Worklenz only.
- Evidence: https://github.com/croffasia/itsaplan has 747 commits since 2026-07-15, and 733 of them carry a pull request number. Croff wrote 440 of 747, with 66 author names in all. Croff's commits fall in every hour of the day, which points to coding agents doing much of the work. There are 486 test files in 3,307 TypeScript files and 214 SQL migrations in `packages/db/drizzle` in 5 months. `docker-compose.pro.yml` says "The Pro source is not in this repository, so the images are pulled, never built". `ICLA.md` is a contributor licence agreement in favour of one person. `TELEMETRY.md` says "Telemetry is on by default". `README.md` lists docs with revision history, notes boards and agent chat in Community, so the free feature set is larger than the report's table shows.
- Alternative: Keep it at rank 3 or 4 as a feature reference. A fork must stay AGPL and can never get the Pro features.
- Severity: major
- Verdict: CHANGE

### 12. "Fork" is not clearly better than "build slim" for these young bases

- Report line: "Strategy 1. Fork one all-in-one app and add the meeting AI" ranked first, with "Each upstream merge gets harder as your fork drifts."
- Objection: The report names the merge cost but does not size it. Every young base here changes its schema several times a week, so a fork that edits core tables conflicts with upstream almost at once. For a solo developer the choice is to stay a thin layer on top and keep merging, or to hard-fork and stop merging. The report's "3 to 6 months" for building slim is also unsourced, and coding agents shorten plain CRUD work more than they shorten merge conflicts.
- Evidence: Migration counts today are 79 in Kaneo (29 migration commits in 2026-10), 214 in It's a Plan in 5 months, and 231 in Orbit in 3.5 months. Kaneo had 763 commits in 2026-10.
- Alternative: Rank a "thin fork" first. Add meeting notes as new tables and new routes only, keep the AI in a separate service, and never edit upstream tables. If a 2-day trial shows that this is not possible, go to strategy 2, not to a deep fork.
- Severity: major
- Verdict: CHANGE

### 13. Leantime is a weaker PHP option than it looks, and the report did not test it

- Report line: "Leantime when staying in PHP matters most" and "I did not judge its look and speed."
- Objection: PHP skill matters less when coding agents write the code, and the owner's first test was "looks very nice, fast and light". Leantime is an older server-rendered app, and AI, whiteboards and custom fields are paid plugins. In its favour it is active, it already ships Tiptap, and a plugin avoids a fork. So it stays a fallback, as the report has it, but for a different reason.
- Evidence: https://github.com/Leantime/leantime has 462 commits since 2026-06-01, 341 of them by Marcel Folaron and 89 by Gloria. The tree has 1,499 PHP files, 391 Blade views and 288 test files. `package.json` has `@tiptap/core` ^2.11.5, `htmx.org`, `jquery` 3.7.1, `tailwindcss` and `laravel-mix`. `app/Domain` includes Wiki, Tickets, Sprints, Plugins and Api. I did not open the demo, so its look is still unjudged.
- Alternative: Keep it as the PHP fallback, and say that its front end is htmx and jQuery, with Tiptap 2 already inside.
- Severity: minor
- Verdict: KEEP

### 14. Looks were never checked for any candidate

- Report line: "How good each UI looks and how fast it feels. I ran no app and saw no screenshot."
- Objection: "Looks very nice" was the owner's first requirement, so a ranking made without one screenshot is not finished.
- Evidence: I opened `screenshots/readme.png` in Kaneo, `marketing/app-store/screenshots/ipad-13/02-tasks.png` and `06-doc.png` in Orbit, and `assets/screenshots/board-app-dark.png` in It's a Plan. All three show a clean, dark, Linear-style UI. I ran no app, so speed is still unmeasured.
- Alternative: Add a looks column from screenshots now, and measure speed in the 2-day trial.
- Severity: major
- Verdict: CHANGE

## What the researcher got right

- The licence reading for Huly, AFFiNE, Outline, Kaneo, Plane, Taskosaur-class "source available" projects and the editor libraries is correct where I checked it.
- Keeping the meeting AI in its own service is right. It protects the web app from GPU load, keeps your own code out of any AGPL duty, and lets you change the base later.
- Plane CE is a poor fork target for one developer. It is AGPL, has 13 services and has no mobile code.
- The warning about a 5-month-old AGPL project is fair.
- Section 7 lists its gaps honestly, and those gaps pointed straight at the missed projects.
- Speakr and Scriberr as pipeline references, and BlockNote XL packages being GPL, are useful notes.

## My ranked top 3 base choices

1. **Orbit (Apache-2.0), thin fork, plus a separate meeting AI service.** It is the only candidate with tasks, Notion-like docs with live co-editing, a phone app, one binary and a permissive licence. Accept a Rust server, one main author and a 3.5-month age. Run a 2-day trial first.
2. **Paca (Apache-2.0), thin fork or plugin, plus the same service.** It has the largest contributor base of the new projects, a no-paid-tier promise, docs and agent support. It has no mobile app and is heavier.
3. **Build slim from libraries (BlockNote or Tiptap, Yjs) with Kaneo as the MIT code to copy from.** Choose this when neither trial fits the meeting-note data model. Kaneo's task board, auth and Expo shell are MIT, so parts can be lifted without duties.

It's a Plan is fourth, as an AGPL feature reference. Leantime stays the PHP fallback.

## What I could not check

- I ran no app, so speed, memory use and real UI quality are unmeasured.
- Live star, fork and issue counts for Kaneo and It's a Plan, because the GitHub API was rate-limited. Orbit, Paca, Taskosaur and Meet2Notes stars come from the search API.
- Whether Plane CE's screens expose nested pages and live co-editing. I only read the model and the server code.
- Orbit's Notion-style databases. A mobile route `docs/form/[database]/[view].tsx` exists, and I did not read the server code for it.
- Trademark rules for Orbit, Paca and Kaneo.
- Exact lines of code per project. I counted files, not lines.
- The Leantime demo.
- Any search beyond GitHub for 2026 projects. Six GitHub searches found Orbit and Paca, and other hosts were not searched.
