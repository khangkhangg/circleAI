# Release notes: authoring and versioning

Written 2027-01-01. Research and advice only. Builds on `03-contract.md`, which the first build follows. Nothing here changes code.

## Short answer

Keep the contract's flow (lead drafts from done tasks, a person edits, Publish makes it public) and add four small things: a calendar version for the hosted product, a separate semver tag for self-host builds, a revision trail on every edit after publish, and a "Withdrawn" state that keeps the link alive. Approval, scheduling, beta channels and audiences are real needs but belong after the first build. Put the columns in the table now so no migration is needed later.

## What I could read and what I could not

Read on 2027-01-01: GitHub auto-generated notes docs, Keep a Changelog 1.1.0, semver.org, calver.org, the release-please README, the Changesets README. Not read or failed: Atlassian version release notes (page returned 404), LaunchNotes docs (host did not resolve), and Linear, GitLab releases, Notion, Vercel, Raycast, Productboard, Headway, Beamer, Canny, git-cliff, Conventional Commits. The rows for those products in the table below come from general knowledge, not from a page read today, and are marked "not verified". No page contained instructions for me.

## Comparison

| Product or tool | Where the draft comes from | Who can publish | Versioning | After publish | Notes |
|---|---|---|---|---|---|
| GitHub Releases (read) | Button generates a list of merged pull requests, grouped by label via a config file; a person edits | Repo write access (not stated on the page I read) | Git tag, any scheme | Editable; a draft and a pre-release flag exist | Closest model for "generate, then edit" |
| release-please (read) | Conventional commit messages, collected in a standing release pull request | Whoever merges that pull request | Semver computed from commit prefixes | New release for fixes | Merging is the approval |
| Changesets (read) | Contributors add a small note file with each change | Maintainers run version and publish | Semver per package | New version | Intent is captured at change time, not guessed later |
| Keep a Changelog (read) | Hand written, with an "Unreleased" section at the top | Maintainers | Semver recommended | A bad release stays listed and is tagged as yanked | Six kinds: added, changed, deprecated, removed, fixed, security |
| Semver (read) | n/a | n/a | Major.minor.patch, pre-release suffix | A released version is never edited; ship a new one | Needs someone to judge "breaking" |
| Calver (read) | n/a | n/a | Date segments | n/a | Fits time-driven releases and non-technical readers; padded months break strict semver tools |
| Jira versions (not verified) | Issues assigned to a version; notes generated from them | Project admins release a version | Free text per project | Not known | Version belongs to a project, like our project release |
| Linear (not verified) | Hand written by the team on their site; the product has release tracking for issues | Team | Dated posts | Not known | Editorial, not generated |
| LaunchNotes, Headway, Beamer, Canny, Productboard (not verified) | Editor with optional AI help; some link to work items | Usually roles like admin and editor; scheduling and audience segments are common | Dated posts | Not known | Headway and Beamer add an in-app widget and badge |
| Raycast, Vercel, Notion (not verified) | Hand written pages with version or date headings | Company staff | Raycast numbers by version, others by date | Not known | Versions per platform on Raycast |

Pattern across the ones I read: the best drafts are generated from structured work items, and a person always edits before it is public. Released versions are not rewritten silently. Corrections are new entries or visible marks.

## Recommendation by question

1. Draft source. Done tasks of the release first (already in the contract), manual lines always possible, AI optional and always marked until accepted. Commit messages only for the open source repo's own tags, later, using the same label-to-kind mapping idea as GitHub's config. Reason: tasks hold customer meaning; commits hold engineering words.
2. Roles. Four steps: author (writes lines), reviewer (checks wording and privacy), approver (allows publish), publisher (presses Publish). First build merges them: manager or release lead authors and publishes. Approval is the later setting already named in the contract. Hard rules: members never publish; only owner or admin can retract or hard delete.
3. Versioning. Two numbers for two things, never merged. See the rule below.
4. Edit after publish. Every save after publish writes a revision row. Small fixes show "Updated on <date>". A wrong or harmful note is retracted: the page stays at its link, shows "Withdrawn on <date>" and a reason, and the lines are hidden. This copies the "yanked" idea from Keep a Changelog and avoids broken links and feeds that lose an item.
5. Scheduling. Later: a "publish at" time plus a cron-style job. Embargo means draft or in-review until that time, and the public route must never read it. First build: none, publish is instant.
6. Beta and channels. Column now, UI later. Channel values `stable` and `beta`. Beta notes appear only under a "Beta" tab and in a separate feed, never in the main page or the "What's new" dot.
7. Tags and audience. Tags are the contract's four (new, improved, fixed, security). Audience is `public` in the first build and the only value the public route serves. Later `customers` (signed in, any workspace) and `internal` (staff only) reuse the same table.
8. Translations. English is the source. Vietnamese is filled by hand or AI-suggested, with a `vi_reviewed` mark. A note publishes with English only if Vietnamese is missing, flagged as fallback (already in the contract). Nobody is blocked by translation.
9. Links to tasks, pull requests and docs. Keep the contract's rule: the source link table is editor-only and never read by the public route. A line may carry one optional public link (a docs page) that the lead types by hand. Pull request numbers and task keys never leave the editor.
10. Audit and rollback. Append-only event table: who, what, when, from status, to status. Revisions hold the full previous text, so rollback is "restore revision N", which itself writes a new revision.

## Recommended flow for CircleAI

Roles named here: owner, admin, manager (a person allowed to manage the workspace plans; in the current Release page this is owner or admin, so until a separate manager flag exists treat manager as owner or admin plus the named release lead).

1. Open the Release (planned or shipped) and its Notes tab. Anyone who can see the release sees a draft button only if they are a manager or the release lead.
2. Draft. Lead presses "Draft from tasks". The lead ticks the done tasks to include. Each becomes one customer line with a kind. Optional "Draft with AI" adds marked lines.
3. Edit. Lead rewrites lines in plain words, adds a title, summary and optional image with alt text. Vietnamese fields are filled or left empty.
4. Preview and checks. The editor shows the public page as readers will see it and a checklist: title set, summary set, no empty lines, every line accepted, alt text present, Vietnamese present or fallback acknowledged.
5. Review (setting, off by default). Lead presses "Send for review". Status becomes `in_review`. An owner or admin (not the author) reads the preview, then approves or returns it with a comment.
6. Publish. Lead, admin or owner presses Publish. If review is on, only after approval. The page, the feed and the "What's new" dot update at once. An event row is written.
7. Update. A manager edits a published note. The save asks "Show as an update?" (default yes) and writes a revision and a new "Updated" date.
8. Retract. Admin or owner presses "Withdraw", types a reason. The link stays and shows the withdrawal notice. Unpublish (back to hidden, link gives 404) stays for mistakes caught within minutes. Hard delete is admin only and only for drafts or archived notes.
9. Release to next. When the next release is created, leftover unpublished lines are not carried over.

## Versioning rule

Two numbers, each with one job:

- Hosted version (the SaaS): calendar, `YYYY.M.N`, where `N` counts hosted release notes in that month starting at 1, month unpadded. The public slug is the same text with dots turned to dashes. Example: the second hosted release of January 2027 is `2027.1.2`, slug `2027-1-2`.
- Self-host tag (open source builds): semver on the git tag, `vMAJOR.MINOR.PATCH`, with `-rc.N` or `-beta.N` for pre-releases. Example: `v1.4.0`, and `v1.5.0-rc.1` goes in the beta channel.
- Link between them: a hosted note may say "Included in self-host v1.4.0" (field `selfhost_tag`). A self-host tag note may say "Live on hosted since 2027.1.2" (field `hosted_version`). Neither is computed from the other. Existing contract examples like `v1.4` are treated as self-host tags and are normalised to `v1.4.0`.
- Project release (inside a workspace, the current Release object): keeps its own free text name and launch date, for example "Launch 2" or "v3.2". It is a quality record. A project release never writes a public product version. If a future customer notes feature ships, it uses that workspace's own scheme, default calendar.

Why calendar for hosted: the SaaS ships continuously, nobody outside needs to judge "breaking", and readers care about when. Why semver for self-host: operators need to know if an upgrade can break their install, and Docker and package tools expect it. A copy of the rule as one sentence: dates for what we run, semver for what you install.

## Data changes versus 03-contract.md

A small diff, not a redesign.

- `release_notes`: add `scheme` (`calendar` or `semver`, default `calendar`), `selfhost_tag` (nullable), `hosted_version` (nullable), `channel` (default `stable`), `audience` (default `public`), `submitted_by`, `submitted_at`, `approved_by`, `approved_at`, `scheduled_for` (nullable, unused at first), `retracted_at`, `retract_reason`, `updated_note` (bool, "show as update").
- status values: keep `draft`, `in_review`, `published`, `archived`. Retraction is not a new status; it is `retracted_at` set on a published row. `scheduled` is added later.
- `release_note_items`: add `public_link` (nullable URL to docs only). Vietnamese reviewed flag `vi_reviewed` (bool).
- New table `release_note_revisions(id, note_id, revision, snapshot_json, edited_by, edited_at, reason)`.
- New table `release_note_events(id, note_id, actor_id, action, from_status, to_status, at)`, append only.
- Public JSON entry: add `"channel"`, `"updated_at"` is already there, add `"withdrawn": {"at","reason"}` when retracted (with lines removed). Still never any id, key, name or count.
- Editor API additions: `POST .../submit`, `POST .../approve`, `POST .../return`, `POST .../retract`, `GET .../revisions`, `POST .../revisions/{n}/restore`. Existing `publish` and `unpublish` stay.

## Permissions matrix

Y = allowed. L = only if named release lead. A = only when review is on and they are not the author. Guests never see the editor.

| Action | Owner | Admin | Manager or lead | Member | Guest |
|---|---|---|---|---|---|
| Read public page and feed | Y | Y | Y | Y | Y |
| See editor and drafts | Y | Y | Y | no | no |
| Create and edit draft | Y | Y | Y | no | no |
| Draft from tasks and AI | Y | Y | Y | no | no |
| Submit for review | Y | Y | Y | no | no |
| Approve or return | Y | Y | A (if allowed by owner) | no | no |
| Publish | Y | Y | Y (no review), A otherwise | no | no |
| Edit after publish (update) | Y | Y | Y | no | no |
| Unpublish | Y | Y | Y | no | no |
| Retract (withdraw) | Y | Y | no | no | no |
| Restore a revision | Y | Y | no | no | no |
| Hard delete | Y | Y | no | no | no |
| Change settings (review on or off, show author, public page on or off) | Y | Y | no | no | no |
| Mark "What's new" as seen | Y | Y | Y | Y | Y if workspace allows |

## First build versus later

First build (matches contract, plus cheap safety):

- Tables from the contract, plus the extra columns above as nullable so no second migration.
- Draft, edit, preview, Publish, Unpublish, and revisions written on every saved edit after publish.
- "Updated on" date, and Withdraw with reason (it is mostly a flag and one template).
- Event table written on each action (cheap, and useful for support).
- Calendar version for hosted, semver text allowed for self-host tags, with the two link fields shown in the editor.
- Manager or lead authors and publishes. Owner and admin only for retract and hard delete.
- Public route serves only `public`, `stable`, published, not retracted content.

Later:

- Approval step with submit, approve, return (setting off by default).
- Scheduling and embargo with a job.
- Beta channel tab and feed.
- Customers and internal audiences, plus workspace-own pages.
- Revision diff view and one click restore (the table exists from day one).
- Vietnamese review workflow and AI translate.
- Draft from the open source repo's commit history.
- Email subscribers.

## Owner decisions, with my default

| Decision | Default |
|---|---|
| Is approval by a second person needed? | Off, as an owner setting |
| Who may publish? | Owner, admin and the named lead |
| Who may retract? | Owner and admin only |
| Hosted version scheme | Calendar `YYYY.M.N` |
| Self-host version scheme | Semver tag `vX.Y.Z` |
| Show both numbers on a note? | Yes, as optional links between them |
| Retract keeps the link with a notice? | Yes; unpublish returns 404 |
| Show "Updated" date after a correction? | Yes, with a revision kept |
| Publish time in the first build | Instant only |
| Beta channel in the first build | Column only, no page |
| Audience in the first build | Public only |
| Translations block publishing? | No, English fallback with a chip |
| Show author name? | Off, as in the contract |
| Public link per line? | Docs link typed by hand, no pull request or task links |
