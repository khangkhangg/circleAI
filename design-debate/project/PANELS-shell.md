# Panels review: shell, inbox, settings and people

Written 25 Dec 2026. Review only, no app code changed. Boards are `Panels-shell-<name>-<width>.dc.html` in this folder. All people, tasks and numbers inside the boards are sample values except the Inbox titles, which come from the Pi screenshot.

## How this was judged

Rules from `docs/build/DESIGN-SYSTEM.md` (type 11/12/13/14/16/20/28, radius 3/6/10, one floating shadow, 44 px touch, icon plus word for state). Pictures were read from `docs/build/shots-pi/`. The Pi and Neo were not driven. Code was not opened beyond the file lists and the settings nav.

Measurements marked "brief" came from the task text and were not re-measured by me.

## Per panel: what feels dated

| Panel | What feels dated and why | Picture | Measurement | Fix | New component |
| --- | --- | --- | --- | --- | --- |
| Settings page | Two sidebars side by side, so the page starts 485 px in. A form-field-per-row layout with no card grouping and a bare file input ("Choose File No file chosen"). Linear and Notion use one sidebar and grouped rows. | `shots-pi/2026-12-23-uxA/01-settings-general-1440.jpg` | 2 sidebars, 485 px (brief). Saw 5 section headings and 24 items in the second one. | One 240 px settings sidebar with a Back link and Find a setting, cards of labelled rows, a floating save bar only when dirty. | SettingsLayout, SettingRow, SaveBar |
| Settings, titles and shadows | Section titles are 13 px and underlined, and 21 pages carry 29 shadows in total (brief). A shadow on a card in the layout breaks the one-shadow rule. | not viewed | 13 px underlined titles, 21 to 29 shadows (brief) | Card title 14 px 600, no underline, no shadow. Only the save bar floats. | SettingsLayout |
| Members and roles | Not viewed as a picture. The code lists name, email, role select and Actions, so a person's load and last activity are missing and role is a plain select. | code only: `features/settings/pages/MembersPage.tsx` | none | Table with role chip (icon for Owner and Guest), last active, load this sprint. Row opens a member panel. Invite as a dialog with pinned footer. | SettingRow, Dialog, Avatar with presence |
| Inbox | A page of 156 near-identical bordered boxes, 40 px apart, so nothing groups and nothing can be scanned. The sample-data warning is a full-width block. Tabs show counts but rows show no unread state. Detail panel footer has Accept task, Edit and Decline but no snooze. | `shots-pi/2026-12-23-uxE/neo-07-inbox-1440.jpg` | 156 boxes (brief), each about 36 px with a 1 px border and 8 px gap | One list with day groups, unread dots, 52 px rows, a folded row for look-alike check-ins, keys j k e s #. Pinned panel footer with Snooze. | ListDetail master pane |
| Command palette | Results repeat group names ("Actions 1", "Go to 1", "Actions 1") and the first group is a project switch for a typed "inb". Scope chips show counts, not scopes. No recents on open, no inline actions. | `shots-pi/2026-12-23-uxE/neo-04-palette-typed-1440.jpg` | 3 groups for 3 results | Recent, Go to, Do on open. Tasks, Docs, People, Settings when typed. Scope tabs, match highlight, inline actions on the selected row. | Palette |
| Notification bell | A 2 tab popover with a large empty state and a footer link. No mentions or assigned tab, no day groups, no unread dot in the list. | `shots-pi/2026-12-23-uxE/neo-05-bell-empty-1440.jpg` | popover widths vary by screen (brief) | 380 px popover with 4 tabs, counts, day groups and a keyed footer link. Full screen on a phone. | PopoverWithTabs |
| Mobile More sheet | Not viewed. The design system says the phone bar has no route to other screens (check C39), so the owner call is to add More. | none | none | Bottom sheet with 84 px tiles for the 6 other destinations, rows for search, activity, invite, settings, and the account. | Dialog and Sheet |
| Onboarding | Not viewed as a picture. Setup is a page the user must visit, so it competes with Home. | none | none | A 5 step card with ring, count and one open step. Lives on first-run Home and folds to a row in the sidebar. | ChecklistCard, EmptyState |
| Confirm dialogs and toasts | Not viewed. The system already has toasts with Try again (C19), but no rule for when a dialog is needed. | none | none | Three levels: Undo toast, confirm dialog, typed-name confirm. Shared footer for dialogs and sheets. | Dialog and Sheet, Toast |
| Sidebar, rail, header, switcher, tabs, error and 404 pages, dark mode | Not reviewed. I did not open these pictures. | none | none | none | none |

## Top 10 changes by impact

1. One settings sidebar instead of two. It frees 245 px on every settings page and removes the busiest "dated" signal.
2. Inbox as one grouped list with unread dots, not 156 boxes. This is the page people use daily.
3. Fold look-alike check-ins into one row with Review all. It turns 156 rows into 1.
4. Pin the footer of every panel, dialog and sheet, with one primary on the right.
5. Keyboard triage in Inbox: j, k, e, s, #. It matches the Linear habit the design system names.
6. Settings cards with labelled rows and a save bar that shows only when dirty.
7. Palette with Recent, Go to, Do, scope tabs and inline actions.
8. A 5 step onboarding card in place of a Setup page.
9. Mobile More sheet so every screen is 2 taps away on a phone.
10. A Members table that shows role, last active and load, which links to the Workload page.

## Components proposed

New: SettingsLayout and SettingRow, SaveBar, ListDetail master pane, Palette sections and inline actions, PopoverWithTabs, ChecklistCard, EmptyState kit, ShortcutHint (keycap).
Upgraded: Dialog and Sheet (pinned footer, typed confirm), Toast (stack of 3, Undo, Try again), Avatar (presence dot, stack).
Anatomy, states, sizes and the screens each is used by are on `Panels-shell-components-1440.dc.html`. No new colours, radii or shadows were added. The 52 px list row and the 640 px palette are new sizes and need an owner ruling.

## Boards

`Panels-shell-settings-1440`, `-390`. `Panels-shell-members-1440`, `-390`. `Panels-shell-inbox-1440`, `-390`. `Panels-shell-palette-1440`, `-390`. `Panels-shell-bell-1440`, `-390`. `Panels-shell-more-sheet-390` (phone only). `Panels-shell-onboarding-1440`, `-390`. `Panels-shell-dialogs-1440`, `-390`. `Panels-shell-components-1440`.

I opened each board in the browser pane at its width and checked for clipped text and overflow with a script. Faults found and fixed: board heights, palette board 24 px too wide, button text colour, sidebar overflow on the onboarding board. Text at 11 px is used for keycaps and the phone bar labels only, as the design system allows 11 px for avatar initials, not for keycaps, so that is a deviation to rule on.

## What I could not look at, and what is invented

- Not viewed: Members page picture, mobile bottom bar and More sheet pictures, Setup page, sign-in and sign-up, error and 404 pages, dark mode, toasts, keyboard help overlay, project settings dialogs, role management. Rows for these say so.
- Not driven: the Pi, Neo, Playwright.
- Invented values: member names, emails, load percentages, task counts in the dialogs, the 5 onboarding steps, snooze times, the keys e, s and #, and the 1,204 task count in the delete dialog. The workload percentages are placeholders from the Workload boards' idea, not read from data.
- Not measured by me: 485 px, 21 to 29 shadows, 13 px titles, 156 boxes are from the brief. I saw the two sidebars and the long Inbox list in the pictures.
- The boards use no `support.js`, which is absent from this folder, so they were checked as plain HTML only.
