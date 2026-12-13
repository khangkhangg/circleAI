# Verification of U01 and U02

U01 passes on this PC, except that 40 web tests fail, and they also fail in the unchanged Orbit copy. U02 does not pass yet: the shell matches its boards on preview pages with sample data, but the signed-in app and several Components boards do not.

Checked against `docs\PLAN.md` section 6, the Shell and Components boards, `design\specs\Shell.md`, `design\DESIGN-SYSTEM.md` and `design\RULINGS.md`.

The evidence folders are short here:

- `SP` = `<local temp>`. Board renders are in `SP\boards`, headless app shots (taken before the last fixes) in `SP\app`.
- `TR` = `<local temp>`. These are BrowserOS neo shots, named `mcp-browseros-neo-blob-<id>.jpg`.

## U01 Skeleton, sign-in and reader rules

| ID | Check | Result | Evidence |
| --- | --- | --- | --- |
| A1 | Repo, `base\`, service, migrations, proxy config, CI config | PASS | The API is `service\circleai\api.py`, not `service\api`. The Caddyfile and CI have never run (Caddy is not installed). `base\` is not committed |
| A2 | `audit_events`, `project_rules`, migration name | PASS | `service\migrations\20261213000000_skeleton.sql` |
| A3 | One address serves the app and `/ai/health` | PASS | Through the Vite dev proxy only |
| A4 | Signed-out and forged cookie refused | PASS | 401 against a real base server |
| A5 | Service knows the member | PASS | Owner, member and guest returned with their roles |
| A6 | Other workspace refused | PASS | 403 |
| A7 | `can_read` blocks a guest and a 1:1 outsider | PASS | Unit tests. No other reads exist yet |
| A8 | Audit rows cannot change | PASS | Triggers cover update, delete and replace, with a test |
| A9 | Service tests | PASS | 44 of 44, `python -m unittest` |
| A10 | Web tests | FAIL | Last run had 1,940 pass and 40 fail. All 40 also fail in the unchanged Orbit copy. `tsc`, lint (0 errors) and build pass |
| A11 | Orbit server and tables unchanged | PASS | `crates` and `apps\server` are identical to the Orbit copy |
| A12 | No secret tracked by git | PASS | None found in tracked files |

## U02 Tokens

| ID | Check | Result | Evidence |
| --- | --- | --- | --- |
| T1 | Token values | PASS | Shell colours and sizes match the boards' computed values |
| T2 | Tailwind defaults off | FAIL | Colour, text, radius and shadow are reset. The spacing scale is not |
| T3 | Check for arbitrary values and hex | FAIL | It covers `features\circleai` and 5 `components\ui` files only |
| T4 | Inter and type sizes | PASS | Shell only |
| T5 | Contrast test | PASS | `tokens.test.ts` |
| T6 | Light only, no theme setting | PASS | `/profile/appearance` redirects |

## U02 Shell

| ID | Board and check | Result | Evidence |
| --- | --- | --- | --- |
| S1 | Sidebar, `Shell-default-1440` | FAIL | Preview matches (`SP\app\default-1440.png`). The signed-in app has no Inbox or My tasks counts and no doc tree |
| S2 | Header and project links | PASS | Link positions differ by up to 17 px from the text widths |
| S3 | `Shell-default-1024` | PASS | `SP\app\default-1024.png`. Privacy line is 4 px shorter than the board |
| S4 | Rail with side panel | FAIL | Rail and 400 px panel match (`TR` 1797157234381-1xdxfy). "Close panel" does nothing, and the signed-in app has no side panel |
| S5 | Rail "Projects" overlay | PASS | Opens, and Esc closes it |
| S6 | `Shell-portrait-768` | PASS | `SP\app\portrait-768.png` |
| S7 | `Shell-phone-390` bottom bar | PASS | Record circle whole in the signed-in app (`TR` 1797158287010-xhh8sr) |
| S8 | `Shell-guest-1024` | PASS | Preview only (`SP\app\guest-1024.png`). A signed-in guest sees no project and a blank page |
| S9 | 1440 keeps the sidebar with a panel | PASS | |
| S10 | Invite for owner and admin, Record for members | PASS | Guest has no Record at 390 after the fix |
| S11 | List scrolls, foot pinned | PASS | No sideways scroll (249 of 249 px) |

## U02 Components boards

| ID | Check | Result | Evidence |
| --- | --- | --- | --- |
| C1 | Actions (C1 to C4 menu, C36) | PASS | `TR` 1797158291246-47dvvf |
| C2 | Inputs (C5, C4 select, C6) | PASS | `TR` 1797158286972-m6zsh8 |
| C2b | Inputs C33 speaker field, C34 upload area, copy block | FAIL | Not built |
| C3 | Labels | FAIL | No preview, so not checked |
| C4 | Overlays | FAIL | No preview, so not checked |
| C5 | States | FAIL | No preview, so not checked |
| C6 | Focus ring | PASS | 2 px ground, 2 px accent |
| C7 | Icons in the shell | PASS | |

The work, OKR, memory, proof, list and create boards are for later units and were NOT RUN.

## U02 Behaviour, and nothing that was not agreed

| ID | Check | Result | Evidence |
| --- | --- | --- | --- |
| N1 | No Orbit name or logo | FAIL | Screens and icons are clean. Email subjects in `base\apps\server\src\mail.rs` say "Orbit" |
| N2 | No left-out items in the sidebar | PASS | |
| N3 | Left-out routes not reachable | PASS | Docs, chat, emoji, webhooks, custom pages and agentic redirect. `/profile/sessions` is kept on purpose |
| N4 | Palette | FAIL | Orbit's commands (Change layout, Members, Profile, Sessions), not the board's 5 groups |
| N5 | Shortcuts and help | FAIL | Left-out pages redirect, but `?` still lists Orbit features such as Save view, cycle, estimate and log time |
| N6 | Workspace and user menus | FAIL | "Create workspace", "Account settings", "Log out". No board draws these menus |
| N7 | 44 px on touch | PASS | 0 smaller controls on the preview shell at 1024, 768 and 390. Orbit pages were not measured |
| N8 | Links per role have a test | PASS | `Shell.test.tsx` |
| N9 | No sideways page scroll | PASS | |

## Still differs

1. The Record button does nothing, because recording is U07.
2. Home, Roadmap, Notes, Decisions, Context and Activity links open blank pages.
3. Inbox, My tasks and Work show Orbit's own page content (U03 and U06).
4. The privacy line is fixed text and no longer a link, although C18 draws hover and focus states.
5. The FAIL rows above.

## Questions the boards do not settle

- May U02 change the server's email text? The plan keeps the server unchanged.
- The boards show Roadmap, Decisions and Context links, but `SPEC.md` marks those pages open. Do the links stay?
- What goes in the workspace menu and the user menu?
- `can_read` never gives a guest a note, but U11 has `Note-guest-1440`. That rule will need a change.
