# CircleAI code audit: can an external agent drive it?

Read-only audit of C:\Projects\CircleAI. No secrets were printed. Paths below are relative to the repo root. Line numbers are from the working tree on 2026-12-31.

## Short answer

An agent with an API token can already create and update tasks, projects, docs and mail through a real MCP server (175 tools) and through a REST API with an OpenAPI file. It cannot touch objectives, key results, voice notes, decisions, risks or Ask, because those live in the Python service, which accepts only a browser session cookie. It cannot push code or open pull requests, because the GitHub integration only reads and reviews. There is no agent identity in the audit log and no per-token rate limit.

## Architecture in one paragraph

Two servers sit behind Caddy (`deploy/Caddyfile:3-4`). The Go server ("Orbit", `base/server`) takes `/` on port 8080. It owns tasks, docs, chat, mail, GitHub, webhooks, tokens, MCP. The Python service (`service/circleai`) takes `/ai/*` on port 8787. It owns objectives, notes, voice, Ask, decisions, requirements, planning. Python checks the user's session cookie (`service/circleai/api.py:9`) and then calls Go for data (`api.py:37-42`, `notes.py:33`).

## The three settings pages

| Page | React route | Component | Backend |
|---|---|---|---|
| /settings/api | `base/apps/web/src/app/App.tsx:332` (`api`; `agentic` and `api-tokens` redirect here, lines 333-334) | `features/settings/pages/ApiMcpPage.tsx` | Go: `apitokens`, `mcp`, `webhooks`, `oauth` |
| /settings/github | `App.tsx:331` | `features/settings/pages/GithubPage.tsx`, `GithubAccountPage.tsx` | Go: `integrations/routes.go`, `integrations/webhook.go`, `github/*` |
| /settings/ai | `App.tsx:322` (`models` redirects here) | `features/circleai/settings/AiSettingsPage.tsx` | Python: `providers.py`, `settings.py` |

The nav entry for AI needs the `workspace.update` permission (`features/settings/settingsNav.ts:48`).

## (1) API tokens and scopes

- Scopes: `tasks:read`, `tasks:write`, `tasks:import`, `docs:read`, `docs:write`, `chat:read`, `mail:read`, `mail:write`, `workspace:export`, `workspace:export:personal`, `webhooks:manage` (`base/server/internal/apitokens/scope.go:33-46`). A write scope includes its read scope (`principal.go:136-148`).
- No scope exists for objectives, notes, GitHub, or AI settings.
- Task access is limited to chosen projects or all projects (`principal.go:117-121`). Docs, mail and chat are not limited by project.
- Two kinds of token: personal (acts as its creator) and service account (a named non-login identity, `principal.go:126-133`, `store.go:60-62`). A service account token is checked against the workspace owner's access (`principal.go:19-24`). It can only hold task scopes plus a few others (`ApiMcpPage.tsx:128-141`).
- Storage: only a SHA-256 hash and a prefix are stored (`apitokens/store.go:249-258`). Tokens can expire (`expires_at`) and record `last_used_at`.
- OAuth for MCP clients: dynamic client registration, PKCE, metadata at `/.well-known/oauth-authorization-server` (`oauth/routes.go:60-62,116-119`). Access tokens start with `orbit-mcp-a-` (`mcp/mcp.go:65-66`).

## (2) REST, OpenAPI, MCP, webhooks

- REST and OpenAPI: `base/packages/api/src/generated/openapi.json` has 558 paths, 136 of them under `/api/public/v1/` with `bearerAuth`. Groups: docs 40, tasks 23, mail 24, projects 20, chat 4, views 3, webhooks 5, plus databases, members, notifications, time-entries, exports. A test keeps the file and the routes in step (`base/server/internal/app/openapi_test.go:25`).
- MCP server: exists. Route mounted in `app/mount_mcp.go:16-28`. Stateless streamable HTTP with host and origin checks (`mcp/transport.go:40`). Bearer auth (`mcp/mcp.go:65-104`). 175 tools in `mcp/tools.json`: tasks:write 51, docs:write 40, tasks:read 25, mail:write 20, docs:read 17, mail:read 17, chat:read 4, get_me 1.
- MCP covers: tasks, projects, cycles, milestones, labels, statuses, relations, time entries, comments, custom fields, views, task attachments, docs (CRUD, versions, comments, favorites, teamspaces, locks, trash), doc databases, mail, notifications, `list_task_github_links`.
- MCP does not cover: objectives, key results, notes, voice, decisions, requirements, risks, Ask, GitHub write, AI settings. A grep for objective, voice, note and risk in `internal/mcp`, `tokenapi`, `publicapi` returns nothing.
- Outgoing webhooks: yes. Task events are captured in the audit write and delivered as a job (`app/mount_webhooks.go:9-16`, `audit/audit.go:35`). Signing secret is encrypted with the app key (`webhooks/delivery.go:31,194`). Needs `webhooks:manage`.
- Incoming webhook: GitHub only (`integrations/routes.go:60`, `webhook.go:224-340`, HMAC check at `webhook.go:635`). Discord events exist too.

## (3) What the GitHub integration really does

- It is a GitHub App created from a manifest by the workspace admin (`integrations/routes.go:570-590`). Requested permissions: issues read, pull_requests write, contents write, checks read, statuses read, metadata read. Events: issues, pull_request, review events, check_suite, check_run, status.
- Each member signs in with GitHub (user-to-server OAuth, `github/client.go:46,172-219`). Their token is stored encrypted and refreshed before expiry (`github/user_tokens.go:3,19`). GitHub applies that person's own permissions (`client.go:3`).
- What the code calls on GitHub: read pull requests, files, threads, comments and compare (`pulls.go`). Review actions: create review, comment, reply, edit comment, resolve thread, merge, delete head branch (`reviews.go:107,172,205,234,253,378,403`).
- What it never does: create a branch, push a commit, create a pull request, write file contents. No call to `git/refs` POST, `git/commits`, `contents` PUT or `pulls` POST exists, although the app manifest asks for `contents: write`.
- Task links: tasks hold GitHub issue links and pull request links in `github_issue_links` and a pull request table (`tasks/core_github_links.go:15-22`). The webhook syncs state and writes inbox notices only for members who connected their account (`github/notify.go:3-5`). Pull request content is not stored.
- Not exposed to agents: the review and merge routes are session routes for the web app. MCP only has `list_task_github_links` (read).

## (4) /settings/ai

- Stores: for each of two parts (language model, speech) a provider (`none`, `local`, `openai`, `deepseek`, `gemini`, `groq`, `openrouter`), base URL, model name, API key, and an optional embedding model (`providers.py:15-30,66-103`).
- Key storage: plain text. The settings row is one JSON document per workspace, merged with `json_patch` (`settings.py:20-26`). No encryption call exists in the service (grep for encrypt, Fernet, AES finds nothing). The page and API return only `has_key` (`providers.py:43-56`). A stored key is reused only if the address is unchanged (`providers.py:96-99`). Compare Go, which seals webhook secrets and GitHub tokens with `secretbox`.
- Who may set it: only the workspace owner or an admin (`settings.py:29-31`, `providers.py:70`). A custom address needs the server owner, unless the address is listed in `CIRCLEAI_MODEL_URLS` (`providers.py:63-90`). Public hosts and no-credential URLs only; redirects are blocked (`providers.py:49-52`).
- It is the OpenAI-compatible chat API only (`/chat/completions`, `/embeddings`, audio, `providers.py:137-160,189-200`). No Anthropic-native endpoint, no tool calling.

## (5) Where the AI service calls a model, and what it does with the result

| Call | Place | Result |
|---|---|---|
| Transcription (speech to text with speakers) | `providers.py:195` | Stored as note segments |
| Extract summary, tasks, date changes from a transcript | `providers.py:236` via `extract.py` | Saved as proposals; a person accepts or declines (`notes.py` accept/decline) |
| Ask: answer with sources | `ask.py:57` | Returned to the asker |
| Embeddings for search | `memory.py:219,240` | Stored for meaning search |
| Settings test | `providers.py:299` | "ok" check |

All calls are single prompts, JSON out. There is no loop, no tool use, no planning, no memory across steps. The AI never writes to work items itself: it only proposes, and a human accepts (this is a deliberate product rule).

## (6) Audit log, rate limits, permissions

- Audit: Go writes `audit_events` with actor_id, action, outcome, resource, request id, 2 KB metadata (`audit/audit.go:20-60`). For a token request, actor_id is the token's member (`principal.go:19-24`). Nothing records which token or whether the change came from MCP, so a bot's work looks like the owner's. Python has its own small `audit_events` table (`service/migrations/20261213000000_skeleton.sql:1`, `settings.py:26`).
- Rate limits: per minute per IP or session: authentication 30, recovery 10, invitation 60, upload 120, general 600, workspace multiplier 10 (`platform/config/config.go:128-136`; limiter in `httpx/ratelimit.go:110-148`). No per-token or per-agent budget, no cost cap on AI calls.
- Permissions: roles owner, admin, member, guest (`policy/role.go`). A personal token inherits its creator. A service account inherits the owner's access, narrowed by scopes and projects. There is no bot user in member lists, no per-agent role.

## (7) Earlier decisions in docs/build

- `docs/build/GO-DELETE-AUDIT-30-Dec.md:20-50`: token and MCP delete paths act as the token owner and were checked.
- `docs/build/COMPETITORS-OKR.md:55`: marketing line that AI agents flag at-risk goals. Not built.
- `docs/build/GAPS.md:482,570,655`: speech and embedding provider notes; AI proposes only, no agent loop.
- `docs/build/DESIGN-SYSTEM.md:233`: a line telling an AI agent to connect to an MCP server was found in Linear text, used as a pattern.
- No document decides on agents, a harness, Hatchet, or GitHub writes.

## Gaps, most important first

| # | Gap | Size |
|---|---|---|
| 1 | Objectives, key results, check-ins, notes, decisions, risks, Ask are cookie-only in Python. No token, REST contract or MCP tool reaches them. Fix: accept Go-issued tokens in Python (or move the routes behind Go) and add scopes `okr:read/write`, `notes:read/write`. | Large |
| 2 | No GitHub write path: no branch, commit, push, pull request create. App already asks for `contents: write`. Add server-side helpers (create branch, commit files, open PR, comment, link to task) and expose as MCP tools. Alternative: let the agent use `gh` or its own git and only record the link. | Medium |
| 3 | No agent identity in audit: add token id, service account id and channel ("mcp", "api") to audit metadata; show in the activity feed with a bot badge. | Small |
| 4 | No orchestration layer: no run, job-queue-for-agents, step log, retry, budget, approval gate, or agent-to-agent hand-off. The AI service makes single JSON calls. Needs an agent run table, a worker, and either an embedded loop or an external harness (Hatchet, Temporal, Claude Agent SDK). | Large |
| 5 | AI settings: key stored in plain text; no Anthropic-native provider; no tool calling; no per-agent model or budget. Seal the key like `secretbox`, add an Anthropic entry in `CLOUD`, add usage counters. | Medium |
| 6 | No per-token rate limit or cost cap; general limit is per IP or session. Add per-token buckets and a daily write cap per service account. | Small |
| 7 | Service account is checked as the owner, no least-privilege role (for example "agent: can create but not delete"). Add a role or per-scope delete bit. | Small to medium |
| 8 | No approval flow for agent writes (draft, review, apply). AI proposals exist for notes only; reuse that pattern for MCP writes. | Medium |
| 9 | MCP lacks `docs` from templates, bulk create, and idempotency keys on write tools (`publicapi/idempotency.go` exists for REST; confirm MCP uses it). | Small |
| 10 | Inbound webhook (GitHub) only notifies; no event to wake an agent (task assigned, PR opened, CI failed). Add an "agent trigger" on outgoing webhooks or a poll tool `list_events_since`. | Medium |
| 11 | OpenAPI covers Go only; Python `/ai/*` is undocumented. | Medium |

## Proposed minimal MCP tool list (new tools only)

The 175 existing tools already cover tasks, docs, mail, chat, views. These are the additions, in build order. Inputs are JSON; all return JSON.

| Tool | Scope | Input | Output |
|---|---|---|---|
| `list_objectives` | okr:read | project_id?, quarter?, status? | [{id, title, owner, progress, status, key_result_ids}] |
| `get_objective` | okr:read | objective_id | objective with key results, check-ins, linked projects and tasks |
| `create_objective` | okr:write | title, project_id?, quarter, owner_id? | objective |
| `update_key_result` | okr:write | key_result_id, current?, target?, status?, note? | key result |
| `add_check_in` | okr:write | key_result_id, value, comment | check-in |
| `list_notes` | notes:read | project_id?, since?, kind? | [{id, title, date, summary, state}] |
| `get_note` | notes:read | note_id | note with summary, segments, proposals |
| `list_proposals` | notes:read | note_id | proposed tasks and date changes |
| `ask` | notes:read | question, project_id? | {answer, sources[]} |
| `list_risks` | okr:read | project_id | [{id, title, severity, owner, due}] (needs a risks source; today only decisions and requirements exist) |
| `list_events_since` | tasks:read | cursor | {events[], next_cursor} (poll replacement for a webhook) |
| `github_create_branch` | github:write | repo, base, name | {ref, sha} |
| `github_commit_files` | github:write | repo, branch, message, files[{path, content}] | {commit_sha} |
| `github_open_pull_request` | github:write | repo, head, base, title, body, task_id? | {number, url} and the task link |
| `github_comment_pull_request` | github:write | repo, number, body | {id} |
| `link_task_pull_request` | tasks:write | task_id, repo, number | link |
| `agent_report` | tasks:write | task_id, status, summary, run_id | comment plus an activity event with the bot badge |

Write tools should accept `idempotency_key` and `dry_run`.

## Answers to the five questions

| Goal | Today | Needs |
|---|---|---|
| Create and update work | Yes, MCP and REST with `tasks:write` | Gap 3, 6 for control |
| Analyze (tasks, objectives, notes, risks) | Tasks and docs yes. Objectives, notes, risks no | Gap 1 |
| Create documents in Docs | Yes, 40 docs tools and REST | None |
| Multi-agent harness | No | Gap 4, 8, 10; run the harness outside and call MCP, or build inside |
| Write code, commit, PR on GitHub | No | Gap 2 (or agent uses its own git and CircleAI records the link) |
