# Panels system: the merged component set

Written 25 Dec 2026. This merges the four reviews (`PANELS-work.md`, `PANELS-planning.md`, `PANELS-docs.md`, `PANELS-shell.md`) into one set, so no component is built twice. Nothing was driven live: no Pi, no Neo, no app code. The one board is `Panels-system-overview-1440.dc.html`. I opened it in the browser pane and found no clipped text inside the cards, but `support.js` is missing in this folder, so look at it once in the canvas.

Rules used: `docs/build/DESIGN-SYSTEM.md` (type 11, 12, 13, 14, 16, 20, 28, radius 3, 6, 10, 4 px grid, one floating shadow, 44 px touch). Code names come from `base/apps/web/src/components/ui` and `common`, which I listed but did not read. Anatomy on the four component sheets was not re-opened, so I took it from the four md files.

## 1. Merged component list

16 components replace the 40 or so that the four reviews proposed.

| # | Component | Built on today | Replaces | Anatomy | States | Sizes | Used by | From |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Property row and list | none (Pane layouts) | work property list, shell SettingRow, docs property strip, planning inline fields | label, value, key hint on hover | rest, hover, focus, editing, saving, error | row 32 px (44 touch), label 96 px. Settings variant 48 px | task panel and page, objective and key result panel, settings, doc header | work, shell, docs, planning |
| 2 | Command list | `ui/command`, `SearchPicker` | work command picker, shell palette sections, docs slash menu, planning panel actions | search field, groups, rows with icon, name, right meta, key | empty, loading, no match, selected | picker 280 px, slash menu 320 px (560 px with preview), palette 640 px, row 32 px | every picker, palette, slash menu | work, shell, docs, planning |
| 3 | Split pane and Sheet | `common/SideSheet`, `ui/dialog` | fixed 440 px panel, drawer with tabs, pinned footer, inbox master pane | title, tabs, body, pinned footer, drag edge | closed, open, pinned, dragging, full-height at 390 | 360 to 640 px, default 440 (400 below 1200) | task, key result, objective, decision panels, dialogs, inbox | work, planning, shell |
| 4 | Feed row | none | activity feed, comment thread card, version row, bell rows | avatar, line, time, optional bubble or quote | event, comment, version, resolved, unread | row 32 px for events, auto for bubbles | task and doc comments, history, bell, project feed | work, docs, shell |
| 5 | Floating bar | `common/UnsavedBar` | select bar, settings save bar | count or message, actions, key hint | selection, dirty, success | 40 px high | Work lists, settings | work, shell |
| 6 | Avatar and stack | `ui/avatar`, `common/UserAvatar` | bare circles, presence dot | 24 px circle, ring, overlap, +n | stack, presence | 24 px (28 on touch) | board cards, project card, members | work, planning, shell |
| 7 | Skeleton and optimistic row | `ui/skeleton`, `ShellSkeleton` | blank wait, rows that wait for the server | skeleton bars, pending row | loading, pending, failed | row 40 px | all lists | work, shell |
| 8 | Toast stack | `ui/sonner` | single toast, 3 undo patterns | message, Undo or Try again | info, undo, failed | stack of 3, 6 s | all writes | work, shell |
| 9 | Pane header | `ui/breadcrumb`, `common/Pane` | back arrow plus breadcrumb | breadcrumb, copy link, pin, N of M, J K, More, Close | rest, first, last | 56 px | every panel and page | work |
| 10 | Kbd | `ui/kbd` | key hint, keycap, shortcut hint | one keycap or a chord | rest, on dark | 20 px box, 12 px text | everywhere an action has a key | work, shell, docs |
| 11 | Stat tile | none | plain tiles, project card numbers | label, value, delta chip, sparkline | normal, empty, loading | 20 px value | Home quality, project card, portfolio | planning |
| 12 | Progress ring and segmented bar | `ui/progress` | single bars | segments, pace marker | normal, behind, done | 8 px bar | key results, releases, project card | planning |
| 13 | Status pill with why | `common/StatusMark` | bare state chips | icon, word, popover with reason | each state | 24 px | every state chip | planning |
| 14 | Step list | none | release check row, sign-off steps | state chip, text, unfold detail | open, waiting, done, blocked | row 40 px | release gate, record go | planning |
| 15 | Empty state and first run | `common/EmptyState` | grey circle, blank tab, setup page | sentence, one primary, key, optional 5-step ring | empty, first run | n/a | every empty list | shell, planning |
| 16 | Docs only parts | none | selection toolbar, block handle, template card, review card | built from 1, 6, 10 and the floating bar | per part | toolbar 36 px | docs, notes | docs |

Comparison card (planning, before and after) is dropped from the shared set. Use two Stat tiles side by side until a second screen needs it.

## 2. Conflicts and rulings

| Conflict | Ruling | Reason |
| --- | --- | --- |
| Property list (work) against settings row (shell) | One Property row with a size prop | Same anatomy: label left, value or control right. A second component would drift. |
| Label width 104 px (work) against 96 px (design system C3) | 96 px | The design system is the standard and testers check it. |
| Toast with undo (work) against undo in lists (planning, shell) | One toast stack | One place for undo, the guideline "one place for one thing". |
| Key hint (work), keycap (shell), shortcut hint (docs) | One Kbd, 12 px text | The system allows 11 px only for avatar initials, so shell's 11 px keycap is rejected. |
| Command picker (work) against palette sections (shell) against slash menu (docs) | One Command list, three widths | They differ only in width, groups and a preview pane. |
| Side sheet (work) against split pane (work) against inbox master pane (shell) against drawer (planning) | One Split pane and Sheet | Same job: a body beside a list, with tabs and a pinned footer. |
| Select bar (work) against save bar (shell) | One Floating bar, two modes | Same look and place. Dark ink fill is already agreed in the work review. |
| Activity feed (work), comment thread (docs), version row (docs), bell rows (shell) | One Feed row | All are avatar, line, time, optional words. |
| Empty state kit (shell) against guided first run (planning) | One Empty state with a first-run variant | Extends the existing component. |
| Popover with tabs (shell) | No new component | Popover plus Tabs already cover it. |
| Skeleton (work) against shell skeleton | Existing skeleton, add the 150 ms rule and the pending row | Both reviews describe the same behaviour. |

## 3. New tokens and sizes

| Proposal | Source | Recommendation | Mapping |
| --- | --- | --- | --- |
| 52 px list row | shell | Accept for two-line rows only, after an owner ruling | New `--row-h-2`. Single-line rows stay 40 px (48 touch). |
| 640 px palette | shell | Accept as a component size, no token | Dialog width. |
| 560 px slash menu | docs | Accept only with a preview pane, otherwise 320 px | Popover width. |
| 880 px template dialog | docs | Accept as a dialog size | Dialog size prop, not a token. |
| 11 px keycap text | shell | Reject | Use `--text-xs` 12 px. |
| Tint `#E6F2EA` | docs | Reject | `--ok-tint`. |
| Tint `#FBE9E7` | docs | Reject | `--danger-tint`. |
| Text selection `#D6E2FA` | docs | Reject | `--selected` `#EAF0FD`. |
| Cover band `#E9EEF9` | docs | Reject | `--selected` or `--sunken`. |
| Ink bar fill | work | Accept | Existing `--text`. |
| 24 px title in the panel | work | Accept, clamp to 2 lines | Already C3 in the design system. |

## 4. Build order in 4 phases

All phases can be checked on the Pi after a deploy. Items that need data are marked.

| Phase | What | Risk | Screens touched | Testable on the Pi |
| --- | --- | --- | --- | --- |
| 1. Foundations | Kbd (12 px, hide on touch), Avatar stack, Skeleton after 150 ms plus pending row, Toast stack with Undo and Try again, `--row-h-2` | Low. Small parts, no layout moves. | Work list, board, all write toasts | Yes: throttle to 2 s, change a status, see Undo. |
| 2. Panel kit | Property row, Pane header with J K, Split pane and Sheet (tabs, pinned footer, drag, pin), Feed row | Medium. Every panel changes at once. | Task panel and page, objective, key result, decision, doc comments and history, bell | Yes, at 1440, 1024 and 390. Check no sideways scroll. |
| 3. Pickers and palette | Command list for pickers, palette and slash menu, load per person in owner picker, palette Recent, panel actions | Medium. Owner load needs workload data that the Workload page already reads. | All pickers, palette, slash menu | Yes. Load rows need a project with 2 or more members. |
| 4. Lists and planning | Floating bar, one settings sidebar, grouped Inbox with keys, Stat tile, segmented bar, Status pill, Step list, template gallery, docs toolbar, review queue | High. Layout moves in Settings and Inbox. | Settings, Members, Inbox, Home quality, release gate, templates, docs, notes | Partly. Review queue and record go need recordings and a second member (see GAPS U06). |

## 5. Top 15 changes by impact

Gap ids come from a keyword grep of `docs/build/GAPS.md`. "none" means the grep found no gap for it.

| # | Change | Areas | Gap id |
| --- | --- | --- | --- |
| 1 | Property row with inline edit and key hints | task, objective, key result, doc header, settings | none (design system C3 and check C13) |
| 2 | Command list with load per person | pickers, palette, slash menu | none |
| 3 | One settings sidebar, cards of rows, save bar only when dirty | settings | U02 (look and shell) |
| 4 | Inbox as one grouped list with unread dots and keys, look-alike check-ins folded | inbox | U06 |
| 5 | Review queue with quote proof for meeting proposals | notes, inbox | U06 |
| 6 | Toast stack with Undo for every write and batch | all | U06 (Undo) |
| 7 | Feed with day groups and filter, comment on text with a marker | task, docs, bell | none |
| 8 | Optimistic rows and skeleton after 150 ms, no blank first paint | all lists | U01, UI-TEST 170 and 179 |
| 9 | Split pane with drag width and pin, full-height sheet at 390 | all panels | none |
| 10 | Floating bar for select and save | Work, settings | U03 (select) |
| 11 | Pane header with breadcrumb, J, K and N of M | task, decision | none |
| 12 | Template gallery with thumbnails | new task, docs | U15 |
| 13 | Release gate with segmented bar, check rows that unfold, record go with a reason | release | none |
| 14 | Phone More sheet so every screen is 2 taps away | shell | UI-TEST 10 |
| 15 | Stat tile with delta and sparkline, status pill that says why | Home, projects, key results | none |

## 6. Open questions for the owner

1. May we add one new row height, 52 px, for two-line rows in Inbox and Members?
2. Should key hints show always, or only after a person presses a key once, with a switch in Settings?
3. Should panel width and pin be remembered per person, or per screen?
4. Settings has 24 items. Keep all in one sidebar, or hide the rarely used ones under a "More" group?
5. May we add the pace line ("will miss by 5 tasks")? It is a new calculation that no screen has today.

## Not looked at

The four component sheets (anatomy was read from the md files), the code of the components, dark theme, Vietnamese, hover and drag. The 16-component count is mine from merging the tables, so recount if the reviewers change theirs.
