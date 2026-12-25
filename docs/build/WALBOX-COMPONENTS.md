# Walbox component audit

Question: were our shared components redesigned to match https://walbox.teasted.com/preview/, so that updating them updates many screens?

## Answer

No. Only the motion tokens match Walbox. Shape, border, colour, shadow and spacing of the shared components are shadcn defaults wearing our own tokens, so nothing was redesigned.

Why the Key result panel still looks dated: the panels are mostly hand-built from raw classes (`rounded-md`, `rounded-lg`, 459 uses in the app), not from a shared Panel or Field component. Changing the shared components alone fixes the controls inside the panels, but not the panel shell, the property rows or the spacing.

## How it was measured

Walbox was walked in the browser pane at 1440 px (My tasks, task detail sheet #tasks/t1, Board, status popover). Values come from computed styles and the page's own CSS rules. Not verified: command palette (did not open), tooltips, avatar stack hover, sheet open animation (no keyframe in its CSS, so it is probably script driven), dark theme (Walbox has none), phone layouts. Ours was measured from code, not from the live app on localhost:5275.

## Comparison

Reach is the number of non-test files that import the component.

| Component | Walbox | Ours | Gap | Reach |
|---|---|---|---|---|
| Button | 35 px, pill, 0.67 px border #E8E8E3, primary ink #14151A, hover bg only, press scale 0.965 in 75 ms | 32 px, radius 6, border #85857F, primary blue #2F56C8, press scale 0.97 | big | 368 |
| Input, Textarea | radius 10, border #E8E8E3, focus 2 px ink outline offset 2 | radius 6, border #85857F, focus blue halo | small | 124, 29 |
| Select, Field trigger | property rows have no box until hover, radius 9, hover #FAFAF9, 32 px | boxed, radius 6 | big | 51, 50 |
| DropdownMenu | radius 12, padding 6, row 32 radius 8, shadow 0 12 32 -8 at 12 percent, hairline border | radius 6, padding 4, row 28 radius 6, shadow 0 8 24 at 12 percent plus ring | medium | 78 |
| Popover | same shell as menu | radius 6 | medium | 43 |
| Dialog, Modal | radius 18, padding 24, shadow as menu, scrim ink 28 percent | radius 10, black 10 percent plus blur | big | 58, 26 |
| Side panel | 500 px, white, left border 1 px, ink scrim, borderless property rows | 440 px, hand-built rows | big | 3 SideSheet plus every planning and work panel |
| Badge | pill, 12 percent tint, 6 px dot | rounded 10, solid tint | small | 47 |
| Checkbox | 18 px, radius 6, tick animates | 16 px, radius 4, tick animates | small | 38 |
| Switch | 34 x 20, ink when on | 32 x 18, blue when on | small | 31 |
| Tabs | 2 px underline, 46 px tall, count chip | 2 px underline fades in, no slide | medium | 8 |
| Segmented control | pill track, white thumb | does not exist (ToggleGroup, 10 files, is the nearest) | missing | 0 |
| Toast | ink, radius 12, pill action | ink, radius 6 | small | 1 file, all screens |
| Skeleton | glint sweep 1.4 s, waits 150 ms | pulse | small | 15 |
| Card, SettingsCard | radius 12, 0.67 px border, shadow xs on board cards | radius 10, 1 px border | small | 70 |
| Motion curve and times | 170 ms, 0.2/0.75/0.25/1, appear 5 px, tick, filter chip | the same values | none | n/a |

Per component: none are redesigned. Button, Select, Dialog and the side panel have the biggest gaps. Overall: not redesigned.

## Plan, ordered by reach divided by effort

1. Token layer in `src/index.css` (1 file, reaches everything). Add `--radius-pill` 999 px, `--radius-field` 10, `--radius-pop` 12, `--radius-dialog` 18, `--radius-card` 12, `--control-h` stays 32 (44 on touch), `--shadow-pop` 0 12 32 -8 at 12 percent plus 0 2 6 -2 at 4 percent, `--border-control` #E8E8E3, `--focus` 2 px ink outline offset 2. Keep the existing `--radius-*` names so the 459 hand-written uses do not move.
2. Button (1 file, 368 files): pill radius, 35 px height on desktop, hairline border, ink primary. Only if the owner agrees on question 1 and 2.
3. Popover, DropdownMenu, Select popup, Tooltip (4 files, about 170 files): one shared shell class with radius 12, padding 6, row 32 radius 8.
4. Input, Textarea, Select trigger (3 files, about 200 files): radius 10, light border, ink focus outline.
5. Dialog and Modal (2 files, 84 files): radius 18, ink scrim 28 percent, no blur.
6. New SegmentedControl with sliding thumb, then Tabs indicator slide (2 files, 18 usages, plus the view switches on Objectives, Work and Projects).
7. New PropertyRow (borderless, hover fill) and a shared PanelShell (500 px, scrim, close) used by Key result, Objective, Task, Project panels. This is the step that fixes the panel the owner called dated. Other designer owns the Key result boards, so coordinate before editing those panels.
8. Badge, Checkbox, Switch, Toast, Skeleton, Card (6 files, small each).

Risk and tests that will break: `features/circleai/tokens.test.ts`, `motion.test.ts`, `components/ui/button.test.ts`, `okr.test.tsx`, `layout.test.tsx`, `richFieldFrame.test.tsx`, `narrowColumns.test.tsx`. There are 0 snapshot tests, and about 12 files assert class names. Steps 2 and 5 carry the most risk because of reach. Do step 1 first, view on one screen, then one component per commit.

## Motion tokens

Exist already: `--dur-fast` 120 ms, `--dur-base` 170 ms, `--dur-slow` 250 ms, `--ease-out`, `--ease-in-out`, `--ease-drawer`, global reduced motion, `animate-appear`, `animate-tick`, filter chip enter, Button press 0.97.

Add: `--dur-press` 75 ms and the press scale 0.965 on icon buttons, menu rows, tabs and chips. `--ease-strong` cubic-bezier(.23,1,.32,1), now written inline in 5 keyframes. A 40 ms stagger on list appear. A sliding thumb for segmented control and tabs. A digit roll for number inputs. A scaleX fill for progress bars. `--dur-slow` 250 to 220 ms to match the drawer.

## Components to add

SegmentedControl with sliding thumb, NumberStepper (value, unit, tabular figures, roll), PropertyRow (label, borderless value, hover fill), PanelShell, InlineEditableTitle, ToastWithAction (sonner already supports it, only styling).

## Boards

`design-debate/project/Components-walbox-1440.dc.html` shows 12 components before and after. `design-debate/project/Components-walbox-motion-1440.dc.html` shows the motion demos and the token table. Font Awesome loads from a CDN, so icons do not show offline.

## Questions for the owner

1. Primary action colour: switch to Walbox ink (#14151A) or keep our blue #2F56C8?
2. Buttons: pill everywhere (368 files change look at once), or pill only for toolbar and primary actions and radius 10 inside forms?
3. Dark theme: Walbox is light only. Keep our dark pairs and adjust them to the new tokens, or leave dark as it is for now?
