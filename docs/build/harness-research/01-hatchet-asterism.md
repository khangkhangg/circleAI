# Hatchet and Asterism as the CircleAI agent engine

Checked 2026-12-31 from the GitHub pages, the Hatchet self-hosting docs and the GitHub API. RAM figures and the human-approval details for Hatchet are not confirmed from docs and need a spike.

## Verdict

Hatchet is the only one of the two that can be an engine. Asterism cannot, because it is a single-user desktop app. Neither fits the Raspberry Pi 4/5 budget of 400-500 MB per unit without a spike, because Hatchet needs Postgres as a second datastore next to SQLite. For a first release, a small durable job loop inside Orbit (Go, SQLite) is cheaper and fits the Pi better. Keep Hatchet as the scale-out option for the hosted SaaS only.

## Hatchet (hatchet-dev/hatchet)

What it is: an orchestration engine for background tasks, AI agents and durable workflows. Written in Go, with SDKs for Python, TypeScript, Go and Ruby. 8.7k stars, last push 2026-12-31 (active).

Licence: MIT. You can host it as a paid service and ship it in a self-host bundle.

Needs: Postgres is required and holds all state. RabbitMQ is optional. Redis is not listed. "Hatchet Lite" is one Docker image with engine and API, advertised for dev and low-throughput production. Idle RAM is not documented, so measure it.

Fit on a Pi: weak to medium. Lite plus Postgres is two processes on top of Orbit and the Python service, and Docker is needed locally. That probably breaks 400-500 MB per unit. It suits one shared server for many hosted tenants better than one Pi per customer.

LLM call: a task is plain code in a Go or Python worker. The worker calls the Anthropic or OpenAI API itself, or the existing Python AI service. Hatchet adds no LLM layer, which is fine.

CircleAI API call: the worker calls Orbit over HTTP with a scoped token. Easy, since workers are ordinary code.

Human approval: durable event waits and durable sleep exist, so a task can pause until Orbit sends an event when a person clicks Approve. The docs page did not describe a dedicated approval feature, so this is built by us on top of events.

Retries: yes, configurable, with optional exponential backoff. Also cron, DAGs, rate limits and priorities.

Run history and UI: real-time web UI, logs, alerting, OpenTelemetry and Prometheus. It is a separate UI, so CircleAI would link to it or mirror run status in its own screens.

Multi-tenant: built in (tenants, users, roles). Mapping one CircleAI workspace to one Hatchet tenant is natural but adds a sync step.

Effort: 8 to 12 days for a worker, approval event flow, run-status mirror, Pi packaging and a memory test. Add a Postgres install story for self-hosters.

## Asterism (d3ara1n/asterism)

What it is: a desktop environment for people and agents, built with Electron, React and TypeScript. Canvas of agent cards, SQLite branching history, MCP, chat bridges, plugin SDK. 70 stars, 1,281 commits, last commit date not shown.

Licence: MIT, so reuse is legal. Small, young project with one visible maintainer, which is a support risk.

Needs: Node 22 or newer and Electron. It runs on one user's machine and sends model requests straight to the provider with that user's key.

Fit on a Pi: poor. Electron needs a display and is not a server. No headless server mode was found on the page.

LLM call: built in, with the user's provider key. Multi-agent hand-off, "Mesh" channels and subagent pools exist, which are good ideas to copy.

CircleAI API call: only through MCP servers or plugins. A CircleAI MCP server would work, and that is useful on its own for the Claude Code Desktop path.

Human approval: not described. The page says its links are not a permission system.

Retries: not mentioned.

Run history and UI: strong, but a desktop canvas, not a web UI inside CircleAI.

Multi-tenant: none. One local user.

Effort: 15 or more days and a fork to make it headless, which is a rewrite. Not recommended as an engine. Use it as a design reference only.

## Scores (1 low, 5 high)

| Criterion | Hatchet | Asterism |
| --- | --- | --- |
| Licence for paid hosting | 5 | 5 |
| Maturity and activity | 5 | 2 |
| Pi resource fit | 2 | 1 |
| LLM step | 4 | 5 |
| Calls CircleAI API | 5 | 3 |
| Human approval | 3 | 1 |
| Retries | 5 | 1 |
| Run history and UI | 4 | 3 |
| Multi-tenant fit | 4 | 1 |
| Low integration effort | 3 | 1 |
| Total of 50 | 40 | 23 |

## Recommendation

1. Phase 1 (Pi and self-host): build a small run table in Orbit's SQLite (run, step, status, approval, retry count) with a Go worker loop and the Python service for LLM calls. About 5 to 7 days, no new datastore.
2. Phase 2 (hosted SaaS): put the same step interface behind Hatchet workers if volume needs it. Test Lite plus Postgres memory on the Pi before promising it.
3. Copy from Asterism: agent hand-off, bounded subagent pools and branching history, as ideas only.
