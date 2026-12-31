# Harness options research, part 2 (everything except Hatchet and Asterism)

Date checked: 2026-12-31. Stars and last push come from the GitHub API on that date. Licences come from the repo licence files. Resource and Pi numbers for products I did not run are estimates and marked "est.".

## What CircleAI already has

The base app already documents an MCP endpoint (Streamable HTTP, same server, no extra process) and a public REST API with scoped workspace tokens (`base/docs/mcp.md`, `base/docs/public-api.md`). So the "CircleAI as MCP server" part exists. Claude Code and Codex can already connect to it today. The open work is the loop that runs agents, the approval step, and the GitHub step.

## Key finding on auth and hosting

Anthropic's terms say third-party products may not offer claude.ai login or route users through Free, Pro, Max or Ultra plan credentials. Customers can bring their own API keys, Bedrock or Vertex credentials. Source: https://code.claude.com/docs/en/legal-and-compliance and https://code.claude.com/docs/en/agent-sdk/overview.

So there are two modes:

1. Hosted CircleAI (sold by you): agents run on API keys only (yours, metered, or the customer's own).
2. The owner's own Claude Code Desktop: fine for the owner, because the owner drives it with their own login and CircleAI is only the MCP server. CircleAI must not hold or relay the subscription login.

## Comparison table

Stars are in thousands where rounded. "SaaS ok" means you may sell a hosted service built on it. Pi fit: Good = under about 150 MB and no extra runtime on the Pi; Ok = a Python or Node sidecar of 150 to 400 MB; Poor = needs a database cluster or more than 1 GB.

| Option | Licence | SaaS ok | Stars / last push | Language | Weight (est.) | Pi fit | Human approval | GitHub commit/PR | MCP tools | Effort |
|---|---|---|---|---|---|---|---|---|---|---|
| Claude Agent SDK (Python) | MIT wrapper, runs Claude under Anthropic terms | Yes, with API keys | 8.9k / 2026-12-28 | Python | Needs the Claude Code CLI (Node) per run, 200-400 MB per active run | Ok (one run at a time) | Yes: `canUseTool` callback and hooks | Yes through Bash and git, or GitHub MCP | Native client (`mcp_servers`) | Low |
| Claude Agent SDK (TypeScript) | No SPDX on repo, Anthropic terms | Yes, with API keys | 2.0k / 2026-12-28 | TS | Same as above | Ok | Same | Same | Native | Low |
| Claude Code headless `claude -p` | Anthropic terms | Yes, with API keys | 161k / 2026-12-31 | TS | Same CLI | Ok | `--permission-prompt-tool`, `--permission-mode`, `--allowedTools` | Yes | `--mcp-config` | Lowest |
| claude-code-action (GitHub Actions) | MIT | Yes | 11.3k / 2026-12-30 | TS | Runs on GitHub runners, 0 on Pi | Best (runs off the Pi) | PR review is the approval | Yes, native: branches, PRs, comments | Yes | Low |
| MCP (spec and SDKs) | MIT/Apache | Yes | servers repo 93k / 2026-12-31 | many | Tiny, in-process in Go | Best | Per-tool approval in clients | Via GitHub MCP server | It is the protocol | Done already |
| OpenHands | MIT (core), `enterprise/` dir separate | Core yes | 96.8k / 2026-12-31 | Python + TS | Heavy: Docker sandbox per run, 2 GB+ | Poor | Yes (confirmation mode) | Yes, resolver opens PRs | Yes | Medium |
| LangGraph | MIT | Yes | 47k / 2026-12-31 | Python | 100-250 MB with deps (est.) | Ok | Best in class: `interrupt()` plus checkpoints in SQLite | Through tools | Via MCP adapters | Medium |
| CrewAI | MIT | Yes | 62k / 2026-12-31 | Python | 200-400 MB (est.) | Ok | Basic (`human_input`) | Through tools | Yes | Medium |
| AutoGen | CC-BY-4.0, archived | n/a | 62k / 2026-11-12 | Python | n/a | Skip | n/a | n/a | n/a | Skip: archived |
| AG2 (AutoGen fork) | Apache-2.0 | Yes | 5.2k / 2026-12-30 | Python | 200-400 MB (est.) | Ok | Yes (`human_input_mode`) | Through tools | Yes | Medium |
| Microsoft Agent Framework | MIT | Yes | 0.6k / 2026-12-31 | Python, .NET | Medium | Ok | Yes | Through tools | Yes | Medium, young |
| Mastra | Apache-2.0, `ee/` dirs under a separate licence | Core yes, avoid ee/ | 30k / 2026-12-31 | TypeScript | Node 150-300 MB (est.) | Ok | Yes: suspend and resume workflows | Through tools | Yes, client and server | Medium |
| Temporal | MIT | Yes | 25k / 2026-12-31 | Go | Server 300 MB+ plus database | Poor on a 400 MB unit | Yes (signals) | Through code | Via code | High |
| Inngest | SSPL with Apache delayed licence | Risky: SSPL has hosted-service terms | 6.2k / 2026-12-31 | Go | Medium | Ok | Yes (`waitForEvent`) | Through code | Via code | Medium, licence risk |
| Trigger.dev | Apache-2.0 | Yes | 17k / 2026-12-23 | TS | Self-host needs Postgres, Redis, Docker | Poor | Yes (wait tokens) | Through code | Yes | High |
| Restate | BSL 1.1: no public managed Restate service | Yes for your own product, not as a Restate platform | 4.9k / 2026-12-31 | Rust | Single binary, 50-100 MB (est.) | Good | Yes (awakeables) | Through code | Via code | Medium |
| n8n | Sustainable Use Licence | No for hosted resale of n8n itself | 216k / 2026-12-31 | TS | 300-500 MB | Poor | Yes (wait nodes) | Yes (GitHub node) | Yes | Low, but licence blocks bundling |
| Dify | Apache-2.0 with extra terms (no multi-tenant SaaS without licence) | Restricted | 164k / 2026-12-31 | Python + TS | Many containers, 4 GB+ | Poor | Yes | Plugins | Yes | High |
| Langflow | MIT | Yes | 157k / 2026-12-31 | Python | 500 MB+ | Poor | Limited | Through tools | Yes | Medium |
| Flowise | Repo flags archived on 2026-12-31, last push 2026-08-13 | Unclear | 55.6k | TS | 400 MB+ | Poor | Yes | Through tools | Yes | Skip until status is clear |
| Goose (now `aaif-goose/goose`) | Apache-2.0 | Yes | 58k / 2026-12-29 | Rust | Single binary, 50-150 MB | Good | Approval modes | Yes through shell and git | Native MCP, all tools are MCP | Low |
| Aider | Apache-2.0 | Yes | 50.7k / 2026-05-22 (stale 7 months) | Python | 150 MB | Ok | Confirm before commit | Commits locally, no PR | No | Low, but stale |
| Cline | Apache-2.0 | Yes | 72k / 2026-12-30 | TS | VS Code extension, CLI mode exists | Poor | Yes | Via MCP/CLI | Yes | Medium |
| Roo Code | Apache-2.0, archived | n/a | 24k / 2026-05-15 | TS | n/a | Skip | n/a | n/a | n/a | Skip: archived |
| SWE-agent | MIT | Yes | 21k / 2026-12-21 | Python | Docker per run | Poor | No | Yes, makes patches | No | Medium |
| Plandex | MIT | Yes | 15.9k / 2025-10-03 (stale 14 months) | Go | Server plus Postgres | Poor | Yes (staged changes) | Local commits | No | Skip: stale |
| Open WebUI pipelines | Custom licence with branding clause | Restricted | 162.6k / 2026-12-30 | Svelte + Python | 500 MB+ | Poor | Chat only | No | Yes | Not a fit |
| Pydantic AI | MIT | Yes | 22k / 2026-12-31 | Python | 80-150 MB (est.) | Good | Yes: deferred tool approval | Through tools | Yes, client | Low-medium |
| smolagents | Apache-2.0 | Yes | 31k / 2026-12-29 | Python | 100-200 MB (est.) | Ok | Minimal | Through tools | Yes | Medium |
| OpenAI Agents SDK | MIT | Yes | 31.7k / 2026-12-31 | Python | 80-150 MB (est.) | Good | Yes: tool approval, handoffs | Through tools | Yes | Low-medium, model-agnostic through LiteLLM |
| OpenAI Codex CLI | Apache-2.0 | Yes | 140.8k / 2026-12-28 | Rust | Single binary | Good | Approval modes | Yes | Yes | Low (alternative coder) |
| Gemini CLI | Apache-2.0 | Yes | 110k / 2026-12-31 | TS | Node | Ok | Yes | Yes | Yes | Low (alternative coder) |
| OpenCode (`anomalyco/opencode`) | MIT | Yes | 238k / 2026-12-31 | Rust/TS | Medium | Ok | Yes | Yes | Yes | Low (alternative coder, any model) |
| LangChain open-swe | MIT | Yes | 11.4k / 2026-12-31 | Python | Heavy | Poor | Yes, plans need approval | Yes, opens PRs | Yes | Medium, shows the pattern |
| LiteLLM | MIT, `enterprise/` dir separate | Yes | 66k / 2026-12-31 | Python | 300 MB+ as proxy | Ok as library only | n/a | n/a | Gateway | Optional |

## What the table means

Two different jobs get mixed up in "agent harness".

The first is the control plane: queue, state, approvals, audit trail, who may do what. CircleAI already owns this in Go and SQLite, and it is what you sell. Do not replace it with Temporal, n8n or Dify, because they are heavy, or have licence limits, or both.

The second is the worker: the thing that thinks and edits code. Claude Code (through the Agent SDK or `claude -p`) is the strongest worker for coding. Goose, Codex CLI, Gemini CLI and OpenCode are open alternatives for people without an Anthropic key. For plain analysis and document writing, a direct API call with tool use is enough, and LangGraph or Pydantic AI are only needed if the flows grow branches that must pause and resume.

Coding workers are too big for a 400 to 500 MB unit while they run (a Node CLI, a git checkout, test runs). So they should not run inside the unit.

## Ranked top 5

1. Claude Agent SDK plus `claude -p`, driven by a small CircleAI runner, with CircleAI's own MCP endpoint as the tool set. Best code quality, native approval callbacks, native MCP, lowest effort. Needs API keys when hosted.
2. claude-code-action on GitHub. Gives commits, branches, PRs and review comments with zero load on the Pi, and the PR is the human approval. Trigger it from a CircleAI work item through the GitHub API (dispatch event or an `@claude` comment).
3. CircleAI MCP server (already exists). Lets the owner's Claude Code Desktop, Codex or Grok create work, read it and write documents with no new code in the harness. Extend it with approval tools (`request_approval`, `propose_pr`).
4. Goose (or Codex CLI as second choice). Apache-2.0 single binary, MCP-native, any model. This is the open-source worker for customers with no Anthropic key.
5. LangGraph or Pydantic AI, only if needed later. `interrupt()` with SQLite checkpoints gives pause and resume for multi-step flows. Pydantic AI is lighter (MIT, Pi-friendly). Add only when a flow needs real branching.

Rejected on licence: n8n (Sustainable Use), Dify (multi-tenant limits), Inngest (SSPL), Open WebUI (branding clause), Restate (BSL, usable only inside your own product). Rejected on weight: Temporal, Trigger.dev, OpenHands, Dify, Langflow. Rejected as stale or archived: AutoGen, Roo Code, Plandex, Aider (stale), Flowise (flagged archived).

## Recommended layered design

Layer 1, on the Pi (CircleAI, Go plus SQLite, always on, under 100 MB extra):
- Tables for `agent_run`, `agent_step`, `approval` and `audit`. A run has a state: queued, running, waiting_approval, done, failed.
- Existing MCP endpoint and public API with scoped tokens. Add tools: `create_task`, `write_document`, `request_approval`, `propose_pr`.
- Approval inbox in the web UI. Nothing that writes outside CircleAI (PR, merge, email) runs until a person approves.
- A job queue in SQLite with one worker slot per unit, a per-workspace spend cap, and a kill switch.
- Small Python service (already there) for light jobs: analyse a note, draft a document, through a direct API call with tool use. This needs only an API key and no CLI.

Layer 2, runners that are not on the Pi (heavy work):
- Owner mode: the owner's Claude Code Desktop connects to the CircleAI MCP endpoint over Tailscale or HTTPS. The owner uses their own login. CircleAI sees only tool calls, not credentials.
- Hosted or team mode: a runner on a separate small server or container (outside the 400 MB unit) pulls jobs from the Pi over the API, runs the Agent SDK with the customer's API key, and posts steps back. The runner uses `canUseTool` to ask CircleAI for approval and blocks until the answer arrives.
- Open-source mode: the same runner starts Goose or Codex CLI instead, for customers with another model key.

Layer 3, GitHub:
- Coding jobs run in a fresh clone on the runner, on a branch named `circleai/<task-id>`, and push through a fine-grained token limited to one repo (contents and pull requests only). The runner opens a draft PR and links it on the work item. Merge stays with a person.
- Alternative with no runner at all: CircleAI dispatches claude-code-action on GitHub, which runs on GitHub's machines using the repo's own secret.

Order to build:
1. Add the `agent_run` and `approval` tables plus the approval inbox, with a fake worker. Tests first.
2. Add the MCP tools and test them from Claude Code Desktop (owner mode, no new runner).
3. Add the Agent SDK runner with API keys and the approval callback, for analysis and documents.
4. Add the GitHub branch and draft PR step, then claude-code-action dispatch.
5. Add the Goose option and spend caps for hosted customers.

Not verified: real memory use of every product on a Pi (figures marked est. are guesses), and whether Anthropic would approve a special arrangement for subscription login in a hosted product (the written terms say no).

## Sources

- https://code.claude.com/docs/en/headless
- https://code.claude.com/docs/en/legal-and-compliance
- https://code.claude.com/docs/en/agent-sdk/overview
- GitHub repository pages and licence files for every row (read through the GitHub API on 2026-12-31)
