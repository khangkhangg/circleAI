# Chat thread: design note

Written 25 Dec 2026. Pictures are in `docs/build/shots-pi/2026-12-25-uxK/` (admin), `-member1` and `-guest` (role runs). Walbox values come from `WALBOX-COMPONENTS.md`, `PANELS-task.md` and `COMPONENTS-NEW.md`. The Walbox preview page (walbox.teasted.com/preview) is a script-drawn page, so a text fetch returned only its title: nothing new was read from it.

## What is dated today

| Part | Today (picture) | Target |
|---|---|---|
| Message text | Links written as paths showed as raw text (chat-1440.png) | Rendered link, fixed |
| Hover toolbar | Square-ish 8 px box, appears with no motion, tooltips without keys (chat-hover-1440.png) | Radius 10, fades in over `--dur-base`, tooltips name the key (R, T, Right arrow), 44 px targets on touch (already from `size-control`) |
| Composer | Textarea drew a second square blue box inside the rounded box (chat-mention-1440.png) | One rounded box that takes the focus ring; 36 px icon buttons (44 px on touch); a quiet hint line that fades in once there is text; Ctrl or Cmd+Enter always sends, also inside a code block |
| First load | A lone spinner (blank column for 300 ms) | Skeleton shaped like rows: avatar, name, one to three lines |
| Day chip at 390 | Two chips on top of each other (chat-390.png) | One chip, fixed |
| Thread pane | Appears without motion | Same `animate-panel-enter` as the panels |
| Sidebar | Section headings 12 px regular, long names cut with no way to read them (UK05) | Headings 14 px semibold, name tooltip on every row |

## Already at the target (measured, not changed)

Avatar once per group with name and time on the first line, time on the left on hover, soft full-row hover fill, reaction pills with count and tint for your own, 44 px targets at 390, draft kept after reload, jump to latest and "New" line, unread marker, safe-area padding on the composer.

## Not done in this pass

Header that gets its border only after scroll, a quick-add button on the reaction row, the thread pane inside `PanelShell` (the pane is a section of the right pane, not a side sheet, so wrapping changes layout), arrival motion for new rows, and the error and offline picture. These need a pass of their own with the new build on the Pi to judge.

## Notes

Chat text is written in English in the code and does not go through `t()`, so no line was added to `circleai/vi.ts`.
