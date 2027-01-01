# U0 spike: where the data lives and what U2 needs

Date: 2026-12-31. Read-only. Paths are from the repo root. Line numbers are from the working tree.

## Verdict for U2

Medium size, 3 to 3.5 days, not 2. Roadmap and work are in Go, so two of the three tools are cheap. Project context is in Python and only answers a browser cookie, so `get_project_context` needs a server-to-server call (about 1 day).

## 1. Who serves context, roadmap and work

| Page | Component | Data comes from |
|---|---|---|
| `/projects/:id/context` | `base/apps/web/src/features/circleai/context/ContextPage.tsx:59` | Python: `GET /ai/.../projects/{id}/context`, routed at `service/circleai/api.py:443-449` to `context.view` (`service/circleai/context.py:20`) |
| `/projects/:id/roadmap` | `.../circleai/roadmap/RoadmapPage.tsx:38-39` | Go: `useWork` and `useLinks` read tasks, statuses and milestones from the base app |
| `/projects/:id/work` | `.../circleai/work/WorkPage.tsx` (route `App.tsx:223`) | Go: the tasks API |

Context text is in Python tables `context_entries` and `context_versions`. Policy and guardrails are the "rules" returned by `context._rules` (`context.py:36`). Company documents are Go docs.

## 2. Is the data reachable by API token?

- Go data (tasks, milestones, statuses, docs): yes, through `/api/public/v1` and MCP (175 tools, `base/server/internal/mcp/tools.json`).
- Context: no. Python reads the session `Cookie` header only (`api.py:130`, `api.py:993`). Its calls back to Go forward that cookie, and Go refuses cookie-less writes (`api.py:995`).
- Python also gates by role: `decisions.staff(reader)` in `context.view`.

Decision: add one Go to Python read call. Go sends a short-lived signed header (workspace id, project id, acting member id) that Python accepts only on a read-only `GET /ai/internal/context/{project}`, and Python builds the same `Reader` as for a cookie. Size: about 1 day. The alternative, porting context to Go, is 3 days or more and moves live data.

## 3. Similar-task search

- Tasks: no FTS and no embeddings. The only search is `LIKE` on lowercased title and description (`base/server/internal/taskfilter/sql.go:522-540`, whole-phrase match, plus ticket number). A multi-word ticket text matches almost nothing.
- Python search (`service/circleai/memory.py`): table `memory_passages` (workspace_id, project_id, source_id, seq, version, text, model, embedding). Tasks are source kind "Tasks" (`memory.py:166-177`). Search scans every passage in Python with word overlap, and a word match needs more than 2 letters (`memory.py:248-262`). A comment says add an index above about 20,000 passages. It is per project, and `collect` first makes HTTP calls to Go per task (`memory.py:145-170`), so it is wrong for a workspace-wide call.
- Not measured: speed on 686 projects. I did not run anything. The per-project HTTP fan-out in `collect` is the reason not to use it.

Cheapest correct ranking, Go and SQLite only:

1. Take the ticket text, lowercase it, drop stop words and words under 3 letters, keep up to 8 words.
2. SQL: `WHERE workspace_id = ? AND deleted_at IS NULL AND (lower(title) LIKE ? OR lower(description) LIKE ? ...)` per word, `LIMIT 300`, ordered by `updated_at DESC`. Include closed tasks updated in the last 90 days.
3. Score in Go: `score = round(100 * (2 * hits_in_title + hits_in_description) / (2 * words))`, capped at 100. Words in the title count double. Return the top 5.

Index `tasks_workspace_updated` exists (`0007_tasks.sql:39`), so the scan stays bounded. Later upgrade: SQLite FTS5 on title and description, as pages already do (`0027_page_search_fts.sql`).

## 4. Migrations, audit, MCP

- Migration naming: files in `base/apps/server/migrations/`, a 4 digit number up to `0099_project_positions.sql`, then `YYYYMMDDHHMMSS_name.sql`. Each change has a SQLite file there and a Postgres twin in `migrations/postgres/`. The newest is `20261222000000_task_relation_quality_types.sql`. Next free: any timestamp after it, for example `20261231000000_agent_drafts.sql` and `20261231000100_audit_channel.sql`, in both folders. Python has its own folder, `service/migrations/` (latest `20270203000000_note_reminders.sql`).
- Audit writes: `audit.Record` / `RecordMutation` in `base/server/internal/audit/audit.go:37-51`. Task writes go through `tasks/store.go:133` (`recordWrite`), which calls `attribution` (`store.go:115`). Metadata is capped at 2048 bytes (`audit.go:14`).
- Correction to report 03: token attribution already exists for task writes. For a token, metadata gets `api_token_id`, and for a service account also `actor_service_account_id` and name, with `actor_id` null. What is missing is a channel ("mcp" or "api") and a rate or write cap. So U1 is smaller than planned: add `channel` into `attribution`, check doc and other stores use the same path, add the caps and the `tasks:draft` scope.
- MCP tools: handlers are `register("name", func...)` calls in `base/server/internal/mcp/tools_*.go` (for example `tools_tasks.go:415`, `get_task`). Steps to add a tool:
  1. Add the entry (name, scope, `inputSchema`) to `mcp/tools.json`. It is embedded and loaded at start (`tools.go:16,40`). `requiredScope` reads the scope from it (`tools.go:96`), and an unknown name needs `tasks:read`.
  2. Add a `register` call in a `tools_*.go` file that calls a method on `tokenapi.Authorized`.
  3. Add that method in `base/server/internal/tokenapi/` (checks project access from the token).
  4. Add a test in `mcp/handlers_test.go` style, and regenerate OpenAPI only if a REST route is added. `gen_tools.py` is a legacy script for the old Rust server and is not needed.
- Side finding for U2 "limit" fix: `clampQueryLimit` clamps list limits to 1..100 (`tasks/core_list.go:151`), so `limit=2` should pass there. The 400 comes from somewhere else. I did not find it.

## 5. Plan for U2

| Step | Work | Days |
|---|---|---|
| 1 | `get_roadmap`: milestones, statuses, tasks per key result in Go; gap = milestone with no task | 0.5 |
| 2 | `find_similar_tasks`: SQL and score above, plus a test with a seeded 700 project workspace and a timing check | 1 |
| 3 | Go to Python signed read for context, Python route, role check kept | 1 |
| 4 | `get_project_context` tool, short excerpts only, no secrets | 0.5 |
| 5 | Find and fix the `limit=2` 400 on `/tasks` and `/docs` | 0.5 |

Total 3.5 days. Key results live in Python (`objectives.py`), so `get_roadmap` in phase 1 returns milestones and work only. Progress per key result waits for the phase 2 token bridge. Update the plan text, which says key results are included.
