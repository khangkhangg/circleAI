# Walbox design audit of commit c3cc713 (26 Dec 2026)

Method: code read of the 10 files the commit added or changed on the board, projects and rail screens, checked against `docs/build/DESIGN-SYSTEM.md` and `docs/build/WALBOX-REVIEW.md`. The Walbox preview at https://walbox.teasted.com/preview/ only showed its sign-in page without a login, so no live Walbox screen was compared. No screen was run in a browser for this audit.

Files read: `work/BoardView.tsx`, `Lanes.tsx`, `BulkBar.tsx`, `LoadStrip.tsx`, `AssignPicker.tsx`, `planning/ProjectPanel.tsx`, `ProjectsPage.tsx`, `components/okr.tsx`, `components/work.tsx`, `shell/Rail.tsx`.

Clean: no emoji, no `x!.y`, no module-level `t()`, no raw hex colours or arbitrary px or ms values, no `duration-<number>` classes, durations use `--dur-*` tokens, radii stay on 6, 10 or full, shared parts (`PanelShell`, `PropertyRow`, `ItemMenu`, `ChoiceRow`, `SearchPicker`, `Button`) are used in the panel, icons are inline SVG as in the codebase, copy is sentence case.

## Findings

| ID | Sev | Where | Rule | Finding | Fix | Status |
| --- | --- | --- | --- | --- | --- | --- |
| WB01 | medium | `work/LoadStrip.tsx:21` | C28 control height 32 px, 44 px touch | Person pills were `h-9` (36 px), a size no token has, and stayed 36 px on touch. | Use `min-h-control`. Test added in `LoadStrip.test.tsx`. | Fixed |
| WB02 | medium | `components/okr.tsx:106` | C28 row height 40 px | Objective row button was `min-h-8` (32 px) on desktop. | Use `min-h-10`. | Fixed |
| WB03 | medium | `work/AssignPicker.tsx:54`, `work/BoardView.tsx:231` | C37 touch targets 44 px | Card owner button and card select button are `size-6` (24 px) with no larger hit area on touch. | Add a hit area like the `after:-inset-*` pattern in `work.tsx:52`. Needs a phone check so neighbours do not overlap. | Open |
| WB04 | low | `planning/ProjectPanel.tsx:112,116` | C3 task panel title 24 px, C27 scale | Project panel title uses `text-2xl` (28 px token) while the panel guide says 24 px for the title. The 28 px token is the page title size. | Decide with the owner: panel title 20 or 24 px. | Open |
| WB05 | low | `planning/ProjectPanel.tsx:140`, `work/BoardView.tsx:231`, `components/work.tsx:54,260` | Icons 16 px (20 touch) | Icons at `size-3`, `size-3.5` (12 and 14 px) next to text: lock, check, calendar. | Use `size-4`. Left as is because the 14 px icons sit in 12 px text chips and need a visual check. | Open |
| WB06 | low | `shell/Rail.tsx:55` | C30 contrast 4.5, tokens only | Pinned tile colour comes from `style={{ background: color }}` with fixed `text-white`. Any user colour can fail 4.5 to 1. | Limit pinned colours to a token palette with checked contrast, or pick text colour from the tile. | Open |
| WB07 | low | `components/okr.tsx:106` | No arbitrary `[..]` values | Uses `[html[lang=vi]_&]:w-14` (arbitrary variant) for the Vietnamese rank column. | Replace with the container or a token like the Due column (`--work-columns`). | Open |
| WB08 | low | `work/Lanes.tsx` LoadBar | C33 colour not alone | Lane bar turns red when over capacity, and the chip beside it says "Over by n", so the meaning is carried by words too. Pass. | none | Pass |
| WB09 | info | `vi.ts` | Duplicate key `'Add to {name}'` | Only one copy remains (line 132). The second copy, reported at about line 4627, is already gone. | none | Done by another fixer |

## Counts

Findings: 0 high, 3 medium (WB01 to WB03), 4 low (WB04 to WB07). WB08 is a pass and WB09 is info. Fixed: 2 (WB01, WB02). Remaining: WB03 to WB07.

## Not checked

- Dark theme tokens, focus ring on each new control, and Esc and focus return on the assign picker (read as using `SearchPicker`, not run).
- Hover and drag, because the Neo overlay blocks them.
- Sentences in Vietnamese beyond a key check.

## Verification

`bun test` on `work`, `components`, `planning` and `shell` ran 729 tests. 728 passed and 1 failed. The failure is `NotesPage` ("drops its When and People columns when it is narrow"), in a file outside this audit that another fixer is editing. `tsc -b` printed no errors and lint printed only warnings in `WorkPage.tsx` and `mail/api/mutations.ts`, which are not in the allowed file list.
