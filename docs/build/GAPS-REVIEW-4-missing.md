# GAPS review 4: what GAPS.md does not list

Read only. Written 25 Dec 2026. No app was run, so every status comes from file names and a keyword search of `base/server/internal`, `base/apps/web/src`, `service` and `e2e`, plus a keyword count in `GAPS.md`. "Built" means code exists for it, not that it works in the CircleAI screens. Check each row on the Pi before you trust it.

## Summary

The Orbit base server already holds much of the buyer checklist: admin, API tokens, backups, billing guard, inbound mail, push, Slack, GitHub, imports and rate limits. `GAPS.md` has 0 hits for SSO, 2FA, password reset and metrics, and 1 hit each for backup and offline.

The gaps that block a sale are not the screens. They are the buyer's first week: a sign-up and first-run path, a billing page, import from the tools they leave, security (2FA, SSO, reset), and proof that it holds at 1,000 projects.

Counts below cover the 26 rows.

| Status | Rows |
| --- | --- |
| Built | 3 |
| Partly | 16 |
| Missing | 7 |
| P1 | 8 |
| P2 | 11 |
| P3 | 7 |

## Table, sorted by priority

| # | Area | Status | Evidence | Priority | Next step |
| --- | --- | --- | --- | --- | --- |
| 1 | Scale at 1,000 projects and 100,000 tasks | Missing | The Pi test had 133 projects and was slow (Home fill 5 to 8 s in `GAPS.md` timing notes). `service/tests` has no load test, and `e2e` has none | P1 | Seed 1,000 projects and 100,000 tasks, time Home, Work and search, then add indexes and paging for what is slow |
| 2 | Password reset and account recovery | Partly | `features/auth/pages/RecoveryPage.tsx` exists. No "forgot password" link found by search, and no mail template for it | P1 | Add a forgot-password flow with a mailed link, and test it with the mail server banner off and on |
| 3 | Two-factor sign-in (TOTP) | Missing | Only passkeys (`auth/passkey.ts`) and OAuth providers (`auth/oauth.ts`). No TOTP code in the web app. Admin store mentions it, not the sign-in | P1 | Add TOTP enrol and verify, with recovery codes, and an owner rule "require 2FA" |
| 4 | Single sign-on (SAML, OIDC) and SCIM | Partly | OIDC appears in `admin/settings_store.go` only. No sign-in page for it and no SCIM | P1 | Add an OIDC login button per workspace and a settings form. Put SAML and SCIM after it |
| 5 | Billing and plans screen | Partly | `internal/billing` and `app/mount_billing.go` exist, and the web has a billing query key. Search found no billing page in `features/settings` | P1 | Build Settings > Plan: seats, invoices, change plan, cancel. Hide it on self-host |
| 6 | Hosted sign-up and first-run | Partly | `features/onboarding` and `features/auth/pages/AcceptInvitationPage.tsx` exist. `GAPS.md` has U13 for it, but no row tests the hosted path end to end with a new buyer | P1 | Run sign-up to first project to first invite with a fresh account, and time it. Target 5 minutes |
| 7 | Import from Notion, Linear, Jira and CSV | Partly | `internal/linear`, `internal/notion`, `internal/asana`, `app/mount_taskimports.go` and web `orbitImports.ts` exist. No Jira, and no mapping screen | P1 | Add one import wizard (choose source, map fields, dry run, commit) and a Jira CSV mapper |
| 8 | Backup, restore and disaster test | Partly | `admin/backups_routes.go` exists. `GAPS.md` has 1 mention. No restore drill in `e2e` or `deploy` | P1 | Script a nightly backup, a restore into a clean host, and a check that task counts match. Run it in CI |
| 9 | Public API and API docs | Partly | `internal/apitokens` (scopes, auth) and `publicapi` exist. No OpenAPI file for the CircleAI routes, only mentions in `PORTING.md` | P2 | Generate an OpenAPI file, add a docs page and a token screen with scopes |
| 10 | Outgoing webhooks | Missing | Webhook words appear in token scope and mail transport code only. No event delivery, retry or signing | P2 | Add events (task, decision, objective), HMAC signing, retry with backoff and a delivery log |
| 11 | Calendar integration | Missing | `GAPS.md` mentions calendar in notes only. No `.ics` feed or Google or Outlook sync found | P2 | Ship a per-user `.ics` feed for due dates and milestones first, two-way sync later |
| 12 | Slack integration for CircleAI events | Partly | `internal/chat/slack.go` and `bots.go` exist (Orbit chat). Nothing posts CircleAI decisions or due tasks | P2 | Add a channel link per project and post: decision made, task blocked, milestone slipped |
| 13 | Email and push notifications for assignments and due dates | Partly | `app/mount_push.go`, `internal/mail`, a service worker `sw.js` and `manifest.webmanifest` exist. No per-user settings for what to send, no digest | P2 | Add a notification settings page, a daily digest and an "assigned to you" push |
| 14 | Search across workspace | Built | Counted 84 mentions in `GAPS.md`, and U16 covers it | P2 | None here. Add to the scale test in row 1 |
| 15 | Member and role management at scale | Partly | Admin users routes and `access` exist. `GAPS.md` has 3 mentions of "viewer", and a viewer role is not built (`DESIGN-SYSTEM.md` C20) | P2 | Add the viewer role, bulk invite from CSV, deactivate (not delete) and a list of who has what access |
| 16 | Security hardening review | Partly | `internal/httpx/ratelimit.go` exists and `SECURITY.md` is new. No headers, lockout or session-list proof in `GAPS.md` | P2 | Test lockout after failed sign-ins, CSP and cookie flags, and the session list at `/profile/sessions` |
| 17 | Observability and admin health | Partly | `app/health.go`, `admin/alerts.go` exist. No metrics endpoint or log format found | P2 | Add `/metrics`, structured logs and an admin health page with queue and disk numbers |
| 18 | Accessibility audit | Partly | 522 files use `aria-`. `DESIGN-SYSTEM.md` has 40 checks, and `GAPS.md` marks C30 to C33 not tested | P2 | Run axe on the 10 main screens and fix contrast and name failures. Test with a screen reader once |
| 19 | Data deletion and retention (GDPR) | Missing | Search found delete-account code only in admin stores. No retention setting, no "delete my data" in `GAPS.md` | P2 | Add a per-user export and delete, plus a workspace retention rule for recordings |
| 20 | Audit log screen for admins | Partly | `internal/audit` and `GAPS.md` row on codes such as `key_result.add` exist. Raw codes show, and no filter or CSV | P3 | Show words not codes, add filter by person and date, add export |
| 21 | Offline and flaky network | Partly | `sw.js` exists. `GAPS.md` has 1 offline mention and no test | P3 | Cache the shell, queue writes for later and show a "Offline" bar. Test with network off |
| 22 | Mobile app | Partly | `base/apps/mobile` exists. `GAPS.md` has 4 mentions and no CircleAI screens there | P3 | Decide: web phone layout only for sale 1, or ship the Expo app |
| 23 | Self-host docs and upgrade path | Built | `service/SELF-HOSTING.md`, `deploy` and a Dockerfile exist. `GAPS.md` has 6 mentions | P3 | Add an upgrade and rollback page, and test it from v0.6.0 |
| 24 | Language: Vietnamese and English | Built | 43 mentions in `GAPS.md`, and rounds of word checks done | P3 | None. A native speaker should confirm the listed words |
| 25 | Admin console for the seller (tenants) | Missing | `admin` is per workspace. No view across hosted customers, plans or usage | P3 | Add an internal page: tenants, seats, last active, storage |
| 26 | Templates marketplace and public sharing | Missing | Templates exist inside the app (U15). No gallery to share between workspaces | P3 | Defer until after row 6 |

## Top 10 to build next

1. Scale test at 1,000 projects and 100,000 tasks (row 1). Home already took 5 to 8 s with 133 projects, so a large buyer sees a slow product on day 1.
2. Hosted sign-up to first value in 5 minutes (row 6). A buyer who cannot start alone never reaches the other features.
3. Billing and plans page (row 5). Without it you cannot take money from a hosted customer.
4. Forgot password (row 2). Every account locks out sooner or later, and it is a support call each time.
5. Two-factor sign-in (row 3). Security teams ask for it before a trial, so it blocks larger buyers.
6. OIDC single sign-on (row 4). The code half-exists in admin settings, so a sign-in button closes the gap cheaply.
7. Import wizard for Notion, Linear, Jira and CSV (row 7). Nobody moves a team by retyping tasks, and the importers already exist on the server.
8. Backup and restore drill (row 8). A buyer's first question is "can I get my data back", and no test answers it.
9. Public API docs and token screen (row 9). Integrations sell the product to engineering teams, and the tokens already exist.
10. Calendar feed and notification settings (rows 11 and 13). Deadlines are the product's promise, so a user must see them outside the app.

## Not checked

- Whether the Orbit server routes listed above are mounted and reachable from the CircleAI screens.
- Whether `GAPS.md` mentions that use the same words (for example "calendar") describe a real gap or only a note.
- The remaining 40 percent of `canvas.json` boards, which were skimmed by name only. Board names show no sign-up, billing, 2FA, SSO or import screen.
