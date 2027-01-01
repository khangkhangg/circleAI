# Public release notes: proposal

Written 2027-01-01. Builds on `01-research.md` and `RELEASE-SCOPE.md`. Nothing is built.

## Summary

Public notes are a new object, a Release note, that belongs to a Release. A release lead drafts it from the release's finished tasks, a person edits it, and "Publish notes" makes it public. Nothing reaches the public page without that click.

## Where notes come from

1. The lead opens a Release (planned or shipped) and the Notes tab.
2. "Draft from tasks" lists the release's done tasks (scope rules from `RELEASE-SCOPE.md`: milestone, label or Fix version). Only tasks the lead ticks go in. Each becomes one line with an editable customer wording.
3. Optional "Draft with AI": an Agent writes the lines. They carry the existing AI badge, and the lead must open and accept each one. No line is published while it is marked AI draft.
4. The lead sets tag per line (New, Improved, Fixed), an optional image, then Publish.
5. A second person may be required to approve (setting, off by default). Publishing then waits in status "In review".

## What is public and what is never shown

| Shown | Never shown |
|---|---|
| Release name, shipped date, lead-written title, summary, lines, tags, images | Private project names, project ids, task ids or keys (`MER-12`) |
| Lines exactly as published | Names of people, assignees, commenters, emails |
| Language versions that exist | Task titles. A line is new text, and is never a copy of the title unless the lead kept it |
| The lead's display name, only if the lead turns "Show author" on | Counts of tasks, bugs, test results, sign-offs, the Go or No-go verdict |
| | Draft lines, AI draft marks, anything from the Quality gate |

Rule check against `PRIVATE-DATA-AUDIT`: the public endpoint reads only the published note rows. It does not join to tasks, so it cannot leak by a later bug in a count. The link from a note line to a task (for the lead's editor only) sits in a separate table the public route never reads. A test must assert the public JSON holds none of the fields in the right column.

## Public URL options

| Option | Good | Bad |
|---|---|---|
| A. `/changelog` on the app host, SaaS | One place, no new host. Also works for open source installs. | Mixed with the logged-in app's cookies and CSP. |
| B. `changelog.<domain>` subdomain | Clean cookies, can sit behind a cache or CDN. | One more DNS and certificate for each install. |
| C. Self-host setting | Each install chooses on or off and a path. | Needs a config key. |

Recommended default: A plus C. The route `/changelog` is served by the Go server without login, cached for 60 seconds. A self-host setting `PUBLIC_CHANGELOG=on|off` (default off for self-host, on for the SaaS) and `PUBLIC_CHANGELOG_PATH` (default `/changelog`). The SaaS product's own notes are one workspace's notes, flagged as "product notes", the rest of the workspaces may turn on their own page at `/changelog/<workspace-slug>` later.

Two scopes are needed, and the first build covers only the first:

1. Product notes: CircleAI tells everyone what changed in CircleAI (SaaS and open source, from the product's own workspace).
2. Customer notes: a workspace publishes its own project's notes to its customers. Same tables, a workspace id on each row. Later.

## Feeds and email

- `/changelog/feed.xml` (Atom) and `/changelog/feed.json` (JSON Feed 1.1). Per language with `?lang=vi`. Items: id, title, date, link, content as plain HTML with no scripts.
- Email box: later job. It needs double opt-in and an unsubscribe link and reuses the mail.send job.

## In-app "What's new"

- A button in the sidebar footer, with a dot when the newest entry's id is not the last one the person saw. Stored per person (`last_seen_note_id`).
- A popover with the latest 5 entries: title, date, tag chips, one line each, a "See all" link to the public page.
- The in-app list reads the same published data. No separate authoring.
- Guests see the button only if the workspace allows it. The popover has no edit links for non-leads.

## Backend plan

Tables, in one new migration file:

- `release_notes(id, workspace_id, release_id, slug, version, title_en, title_vi, summary_en, summary_vi, status, published_at, published_by, created_at, updated_at)` with status `draft`, `in_review`, `published`, `archived`.
- `release_note_items(id, note_id, position, tag, text_en, text_vi, image_id, alt_en, alt_vi, ai_drafted, ai_accepted)`.
- `release_note_sources(item_id, task_id)` editor only, never read by the public route.
- `release_note_seen(user_id, note_id)` or one column on the profile for the dot.

Routes:

| Route | Who | Purpose |
|---|---|---|
| `GET /changelog`, `/changelog/{slug}` | anyone | HTML page and entry, server-rendered |
| `GET /changelog/feed.xml`, `feed.json` | anyone | feeds |
| `GET /api/public/changelog` | anyone | JSON, 60 s cache, rate limited |
| `GET/POST/PATCH /api/projects/{id}/release-notes` | release lead, admin | draft, edit |
| `POST .../release-notes/{id}/publish`, `/unpublish` | lead (or approver) | publish |
| `POST .../release-notes/{id}/draft-from-tasks` | lead | fills items, optional `ai=true` |
| `POST /api/me/whats-new/seen` | signed-in | clear the dot |

Permissions: managers and the named release lead can draft. Publish needs manager or admin (and the approver when review is on). Moderation: unpublish at any time, edits to a published note are saved as a new revision and shown with "Updated <date>". Hard delete is admin only.

## Effort

| Part | Days |
|---|---|
| Tables, store, public read route, feeds, rate limit, privacy test | 3 |
| Editor API, publish, unpublish, revisions | 2 |
| Editor page with live preview and checklist | 3 |
| Public page (server HTML, SEO, Open Graph, responsive) | 2 |
| In-app popover, dot, seen state | 1 |
| Images upload with alt text | 1 |
| Vietnamese strings and tests | 1 |
| AI draft with accept per line | 2 |
| Email subscribers (later) | 4 |
| Total first build (without AI and email) | 13 |
| With AI draft | 15 |

## Owner decisions, with my default

1. Is the first public page only CircleAI's own product notes, or may each workspace publish? Default: product notes only, workspaces later.
2. Path and host: `/changelog` on the app host (option A). Default yes.
3. Is a second-person approval needed? Default: off, a setting.
4. AI draft: in the first build or later? Default: later, behind the Agent toggle.
5. Email subscribe: include? Default: later.
6. Vietnamese required before publish? Default: no, fall back to English with a chip.
7. Show the author name? Default: off.
8. Keep a Security tag? Default: yes for open source releases only, otherwise three tags.
9. Images and GIF in the first build? Default: one image per entry, GIF later.
10. Who is the "release lead"? Default: the Release's owner field, or any manager.
