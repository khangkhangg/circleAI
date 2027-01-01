# Phase 1 plan: agent triage through MCP, with a draft queue

Date: 2026-12-31. Status: plan, not started. Inputs: reports 01 to 03 in this folder, and the interactive mockup shown in chat.

## Goal

A user (or a meeting note) enters a ticket. An agent running outside the Pi (Claude Code Desktop, a small Agent SDK runner, later Goose) reads project context, roadmap and work through CircleAI's MCP server. It decides: duplicate, new, or blocked. It writes drafts, never live data. The user approves, edits or skips each draft. Approved drafts are applied by the server and logged as agent work.

## Out of scope for phase 1

- GitHub write tools and draft PRs (phase 2).
- Hatchet or any second datastore (phase 3, hosted only).
- Objectives, key results, notes, risks reachable by agents (needs a token bridge into the Python service: phase 2).
- Agent loop inside the Pi. The model always runs outside.

## Principles

1. Agents propose, people decide. Same rule as AI proposals on notes today.
2. Draft-only by default for agent tokens. Direct write stays possible only with a scope the owner grants on purpose.
3. Nothing new to host: Go server and SQLite only. Stay inside the 400 to 500 MB budget.
4. Every agent action is attributable: token, channel, run, approver.

## Units

Each unit is independent where possible. Test first. One writer per file set.

### U0. Spike (0.5 day, do first)

Find where the data behind `/projects/:id/context`, `/roadmap` and `/work` is served (Go or the Python service), and what a similarity search over tickets can use (title and description text, existing search index?). Output: a short note with file and line evidence, and a decision for U2. If roadmap or context data lives in Python, U2 needs a Go to Python read call (server to server, no cookie), sized in the note.

### U1. Agent identity and limits (Go, 1 day)

- Add token id, service account id and channel ("mcp" or "api") to audit event metadata. Show a bot badge in the activity feed.
- Per-token rate bucket and a daily write cap per service account (configurable, defaults 600 reads per minute, 200 writes per day).
- New scope `tasks:draft`: may create drafts only. Existing `tasks:write` keeps direct write.
- Done when: audit rows from an MCP call show the token and channel; a test proves the cap returns 429; a draft-only token gets 403 on a direct write.

### U2. Read tools (Go, 2 days, size depends on U0)

New MCP tools, read-only, scope `tasks:read`:

| Tool | Returns |
|---|---|
| `get_project_context` | policy, guardrails, latest update, linked company docs (titles, ids, short excerpts) |
| `get_roadmap` | milestones, key results with progress, scope dates, gaps (key result with no work) |
| `find_similar_tasks` | top 5 matches for a ticket text with score, status, owner, project; includes closed within 90 days |

Also fix: `GET /tasks?limit=2` and `/docs?limit=2` return 400 (found in the Neo test). Done when each tool has a test, and a 686-project workspace answers `find_similar_tasks` in under 1 second on the Pi.

### U3. Draft queue and approval (Go + web, 3 days)

- Table `agent_drafts`: id, project_id, run_id, kind (`comment`, `task`, `doc`, `context_update`, `risk`), payload JSON, reason text, status (`draft`, `approved`, `skipped`, `applied`, `failed`), created_by_token, decided_by, decided_at, applied_ref.
- MCP tools: `create_draft` (with `idempotency_key`), `list_drafts`, `get_draft`. Scope `tasks:draft`.
- Server apply step on approve: runs the real create (task, doc, comment, context text) through the existing services as the approver, with the agent marked in audit. Failure sets `failed` with the reason, nothing half-applied.
- Web: an "Agent drafts" list per project (Inbox style rows, approve, edit, skip, bulk approve), count badge in the project header, empty state, mobile 44 px rows. Follow the Walbox design system and use existing components; no new side panel.
- Who may approve: project lead, admin, owner. Members see drafts read-only.
- Drafts expire after 14 days (shown, then archived).
- Done when: Playwright run creates a draft by token, approves it in the UI, and the task exists with the bot marker; a skipped draft changes nothing; a failed apply shows the reason.

### U4. Context update draft (Go + web, 1 day)

`context_update` drafts append a dated line to project context (latest update, risk, guardrail note). Approve applies it; the previous text stays in version history. Done when the update is visible on `/context` with who approved it.

### U5. Settings page fixes (web + Go, 1.5 days)

From the Neo test of `/settings/api`, `/github`, `/ai`:

- MCP connection text uses the workspace's public URL, not the open tab's host and not "orbit"; copy button; separate tabs for Claude Code Desktop and generic clients.
- Create token: say why the button is disabled; project picker gets search and "Select all"; "All projects" stays off by default.
- Commands wrap by whole words at 390 px.
- `/settings/ai`: seal the API key like other secrets; add an Anthropic provider entry (settings and test only; it is used by the runner path in phase 2); show usage counters later.
- `/settings/github`: show app status, connected account and linked repositories (read-only). Writes come in phase 2.
- New "Agents" block on `/settings/api`: list service accounts, last used, daily write count, draft-only toggle.

### U6. Runner starter and docs (1 day)

A short `docs/agents/` guide and a sample prompt for Claude Code Desktop: add the MCP address, create a draft-only service account token, paste the triage prompt. The prompt tells the agent to read context, roadmap and work in that order, check similar tasks, create drafts only, and give reasons. Optional later: a 100 line Agent SDK runner that watches `list_events_since`.

## Order and parallel work

- Day 1: U0 and U1 in parallel (different files).
- Days 2 to 4: U2 and U3 backend in parallel; U5 web fixes in parallel (settings files only).
- Days 4 to 6: U3 web, U4.
- Day 7: U6, Neo verification at 1440, 1280, 1200, 1024, 768, 390 with real data entry, edit and delete; full Playwright flow; fixes.

Estimate: 8 to 10 working days for one builder, about 5 with parallel builders.

Migration numbers: reserve one Go migration for `agent_drafts` and one for audit columns; check the Go migration naming first (U0).

## Risks

| Risk | Handling |
|---|---|
| Context or roadmap data lives in Python and is cookie-only | U0 decides: server-to-server read call, or move reads behind Go |
| Agent floods the queue | Draft cap per run (10) and per day, idempotency keys, expiry |
| Prompt injection from ticket text or documents makes the agent write bad drafts | Draft-only default, approver sees the reason and the source text, no delete tools, no secrets in context reads |
| Wrong duplicate call | Show the match score and the matched ticket; approval is human |
| Plain-text AI key in settings | Sealed in U5 |
| SQLite write contention on the Pi | Drafts are small rows; apply runs through the existing write path |

## Decisions needed from the owner

1. Draft-only as the default for every new agent token? (Recommended: yes.)
2. Who may approve: project lead, admin and owner only? (Recommended: yes.)
3. Duplicate threshold: show a match from 60 percent, mark as duplicate from 80 percent? (Recommended.)
4. Daily write cap per service account: 200? (Recommended.)
5. Name for the feature in the UI: "Agent drafts" or "Suggestions"? (Recommended: "Agent drafts", sentence case.)

## Acceptance for phase 1 as a whole

A person with Claude Code Desktop and a draft-only token enters the ticket "Add SMS reminders 24 hours before an appointment" on a project. The agent reads context, roadmap and work, finds no match, and creates a ticket draft, a research document draft and a context update draft. The person approves two and skips one in the web app. The two approved items exist, carry the bot marker and the approver in the activity feed, and the skipped one left no trace in work. The whole flow passes Neo review at six widths and a Playwright run on the Pi.

## Update after U0 (31 Dec 2026)

Evidence in 05-u0-spike.md. Changes to the plan:

- U2 is about 3.5 days, not 2. Roadmap and work are served by Go. Project context is served by the Python service and is cookie-only: Go calls Python with a signed internal header for a read-only context GET (about 1 day).
- Key results live in Python, so phase 1 `get_roadmap` returns milestones and work only. Key results arrive in phase 2 with the token bridge.
- Similar tasks: tasks have no full-text search or embeddings. Rank in Go on SQLite with a word LIKE (LIMIT 300), score 0 to 100, title hits count double, top 5. Measure speed on 686 projects on the Pi before accepting.
- U1 is smaller: token id and service account were already recorded on task writes. Added: channel, per-token bucket, daily write cap, `tasks:draft` scope, Bot badge in the activity feed (built, Go not compiled yet).
- Migration for `agent_drafts`: a SQLite file in `base/apps/server/migrations/` plus a Postgres twin in `migrations/postgres/`, timestamp after 20261222000000.
- The `limit=2` 400 on `/tasks` and `/docs` was not explained by the code: reproduce it live first.
