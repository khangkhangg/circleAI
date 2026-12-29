# Panels audit: docs, notes, meeting proposals, intake

Written 25 Dec 2026. Source of the audit: pictures in `docs/build/shots-pi/2026-12-23-docs`, `2026-12-23-uxE` and the code in `base/apps/web/src/features/docs`, `circleai/notes`, `circleai/intake`. Nothing was driven live. Boards: `Panels-docs-<name>-1440.dc.html` and `-390.dc.html`, plus `Panels-docs-components-1440.dc.html`.

## Panel by panel

| Panel | What feels dated and why | Picture | Fix | New component |
| --- | --- | --- | --- | --- |
| Doc header | "Add icon" and "Add cover" are loose text links above the title. Owner, status and last editor are not on the page, so people open History to learn them. Title sits at 28 px beside a 56 px bar that only has a breadcrumb. | shots-pi/2026-12-23-docs/width-full-comments-1440.png | Property strip under the title, 96 px cover band, outline at right | Doc header with property strip |
| Format toolbar | None found in the pictures. Formatting is by keys only, so Comment is hidden. | doc-all-blocks-editor-1440.png | Floating toolbar on selection | Selection toolbar |
| Block handle | `BlockSideMenu` is 197 lines but nothing in the pictures shows it. Hover only, so no touch path. | none | Handle shows on hover, focus and touch | Block handle and block menu |
| Slash menu | Plain list. No preview, no hint line. Names like "Database - inline" are hard to tell apart. | none, code only (`slashMenu.tsx`) | 44 px rows, hint, shortcut, preview | Slash menu with preview |
| Comments panel | Empty state is a grey circle and a line. Threads are not tied to the text. Tabs Open 0 and Resolved 0 look like buttons. | width-full-comments-1440.png | Quote and number marker, Resolve as a button, dashed "how to start" card | Comment thread card |
| History | `PageHistoryPane` lists versions by day but has no change view and no summary of what changed. | none, code only | Timeline with word counts, Show changes, Restore keeps a copy | Version row and change view |
| Template picker | Chips (`TemplateChips`), no preview, so a template is chosen by name only. | task-template-chips-1440.png | Gallery with thumbnails, categories, search | Template card and gallery |
| Page tree | Many rows named "Untitled" and "UX test ..." cut at 20 characters, so pages cannot be told apart. | doc-all-blocks-editor-1440.png | Untitled rows show the first words in grey | none (row variant) |
| Meeting proposals | `Note-panel` is one long page, and proposals open a 440 px side panel one at a time. No bulk, no keys. | design-debate/project/Note-panel-1440.dc.html | Review queue with quote proof, scrubber, A, E, R, J, K | Review card with quote proof |
| Intake builder | One long page of fields, preview and settings. | Intake-builder-1440.dc.html | Three columns: fields, live form, field settings | Field row |
| Palette search | Result rows have no icon per type and "New task" shows even for a doc search. | palette-search-uxbold.png | Not boarded | none |

## Compared with

Notion: floating toolbar, block handle, slash menu with groups, template gallery. Craft: cover and header calm, outline at right. Linear docs: property strip, keyboard-first. Coda: templates with thumbnails. Apple Notes: simple sheet on a phone. Granola and Fireflies: transcript line with a time you can play and a summary above it. These are from memory, no page was read.

## Top 10 changes by impact

1. Review queue with quote proof for meeting proposals (the product's main promise).
2. Property strip in the doc header.
3. Floating selection toolbar with Comment and Ask AI.
4. Comment threads tied to text with a margin marker.
5. History with a change view and word counts.
6. Template gallery with thumbnails.
7. Slash menu rows with hint and preview.
8. Block handle that works on focus and touch.
9. Intake builder in three columns.
10. Untitled pages show their first words in the tree.

## Not looked at, and invented values

- Not looked at: the real block handle, slash menu, history pane and the intake builder (no picture on disk), the Chat thread panel, dark theme, Vietnamese text.
- Invented values, not in the design system: tint of ok `#E6F2EA`, tint of danger `#FBE9E7`, text selection `#D6E2FA`, cover band `#E9EEF9`, the 560 px slash menu and 880 px template dialog sizes, the 3 template categories and counts, the version summaries and word counts. The facts (Meridian, Maya, Daniel, Lukas, the three proposals, the Bug report form) come from the existing boards.
- Every key (J, K, A, E, R, X, Ctrl Alt M) is proposed, not checked against `commands.ts`.
