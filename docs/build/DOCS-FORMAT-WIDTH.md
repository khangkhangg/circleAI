# Docs format and width, 23 Dec 2026

Tested on the Pi, build 6313c1a, as the owner (Maya Okafor, workspace Harbor & Finch). The spec is `e2e/playwright/zz-docs-format.spec.js` (run with `sh e2e/playwright/run.sh zz-docs-format`). Pictures are in `docs/build/shots-pi/2026-12-23-docs/`. The given doc `01a2a193-...` was only opened to read. Everything else was made as "UX test 2026-12-23 docs ..." and removed (pages purged, tasks deleted). Go server source is not in this repo, so Go causes below come from what the server returned, not from reading its code.

## Root causes in five lines

1. Width: the page column is fixed at 760 px plus 54 px side padding on each side (`DocEditor.tsx:1147`, `max-w-[760px]`). A "Full width" checkbox exists, but only inside the "Page options" menu, per page, default off (`DocEditor.tsx:199, 1014-1022`).
2. Page editor round trip is sound: all 36 marks and blocks I wrote survived save, reload and the locked view, in the stored JSON and on screen.
3. The loss is in the second renderer. `RichField.tsx:48-50` turns editor blocks into markdown with `blocksMarkdown.ts` on every change, and that function drops tables, mentions, math, images, underline, colours and callout boxes.
4. The task description keeps the JSON, but its markdown copy (made by the Go server) drops colours, highlight, merged cells and toggle nesting, and the task editor schema (`packages/editor/src/schema.ts`) has no `page` or `database` block, so a doc pasted into a task loses those.
5. Templates are plain markdown (`templates.ts`) appended after the empty first paragraph (`DocEditor.tsx:428-433`), so every template starts with a blank "Enter text" line and empty "List" bullets.

## Width, measured

| Width | Main pane | Text column, default | Text column, Full width | Notes |
| --- | --- | --- | --- | --- |
| 1440 | 1180 | 868 | 872 (editor 920) | Comments panel open: editor 580 |
| 1920 | 1660 | 868 (526 empty on the left) | 1400 | The default does not grow |
| 1024 | 764 | 564 | 504 | Full width is narrower than default here |
| 390 | 390 | 366, no padding | 366 | Same either way, correct |

- Toggle: Page options > "Full width" (a checkbox in the same list as Lock page, Export, Duplicate). It is saved on the page (`full_width: true` after one click) and shared by everyone who opens that page. A new page starts false. There is no per-user default, no workspace default and no key. A database page is always full width.
- Tables: the wrapper never scrolls. An 8 column table is squeezed to the column width at every size (729, 1261, 335 px), so at 390 each column is about 2 letters wide ("he/ad", `width-default-390.png`). BlockNote column widths of 200 px are ignored.
- Task panel: the description editor is 515 px wide in a 515 px panel at 1440, and it sits below all property rows, so the task page needs a scroll before the description starts (`task-description-all-blocks-1440.png`). A heading 1 in the description is as large as the task title.

### Recommendation (checked against public help pages)

- Notion: "Full width" is a per-page toggle in the page menu, also with "Small text", and Notion's help page says it cannot yet be set as a default for all pages (notion.com/help/customize-and-style-your-content, read). Confluence Cloud: admins can make full width the default for new pages, and each user has a personal default (Atlassian community posts, no official page found, not verified). Linear and Jira: not verified, no page read.
- So CircleAI already matches Notion's model, but hides it. Proposal, in order: (1) keep the per-page toggle and add a visible "Full width" icon button in the page header next to the star, with the tooltip "Full width"; (2) add a per-person default in Settings (like Confluence), applied to pages that have no choice yet, so `full_width` becomes null / true / false (Go change); (3) default max width 860 px for text (now 868 with padding, keep) and a "Wide" step of 1100 px before "Full"; (4) tables, databases and code blocks scroll sideways inside the column and keep a minimum cell width of 120 px; (5) per page choice is already remembered, so no extra memory is needed; (6) mobile stays full, no toggle.

## What is lost, by place

The test doc held 36 items: H1 to H3, toggle heading, bold, italic, underline, strike, code, bold+italic, text colour, highlight, link, task link, mention, math, block colour, alignment, bullet, nested bullet, numbered, checked and open checkbox, toggle list, quote, callout, code block, table (header row and column, merged cell, cell colour), image, page block, database block. Date and columns blocks do not exist in the schema, so they could not be tested ("not built").

| Place | What is lost | Proof |
| --- | --- | --- |
| Page editor, after API write, after editor save, after reload, locked view | Nothing found (36 of 36 kept in JSON and on screen) | `doc-all-blocks-*.png`, results rows B |
| Search result snippet | All marks (plain text by design, 24 words) | `palette-search-uxbold.png` |
| Page export (markdown zip) | Text colour, highlight, block colour, alignment, cell colour, merged cell (becomes an empty cell), the database block (gone, no link). Underline becomes `<u>`, the sub page becomes a link | `docs-export.md` |
| Task description, stored JSON | Nothing for the same 33 blocks, but `page`, `database` blocks are dropped and an image from a page file loses its URL | C2 rows |
| Task description, markdown copy (search, Ask, preview before sync, requirements list) | Text colour, highlight, block colour, alignment, cell colour, merged cell, toggle nesting (child shown flat), callout box | `docs-task-description.md` |
| Description, decision, note, context and check-in fields (`RichField`) on every save | Tables (whole table gone), mentions, math, images, underline, colours, callout box (becomes plain text), toggle nesting, block colour | `blocksToMarkdown` run on the test content |
| Read-only markdown view (`MarkdownText.tsx`, used on the Context page) | Headings are only "medium weight" at body size, no strike, no underline, no table, no numbered markers (bullets only), no code block | code read, not run on the Pi |

Not tested: the sharing or guest view of a doc, hover cards, Home, Insights, Inbox and Timeline/Roadmap previews (code search found they show titles only, not doc content), the Test matrix template (my click on "More templates" did not apply it, see `template-test-matrix-reload-1440.png`, so this may be my script), and the member and guest roles.

## Template look

All 11 templates I applied (PRD, Test plan, Bug report, User story, Meeting notes, Project brief, Decision record, Weekly update, Retro, Checklist) behave the same way:

- The first block is an empty paragraph with the placeholder "Enter text or type '/' for commands" between the title and the first heading, so the template starts with a gap (`template-prd-edit-1440.png`).
- Empty bullets show italic grey "List". Headings with no list (Problem, Users in PRD) leave a bare gap, so sections look uneven.
- Headings are 24 px bold, the same weight as the page title (about 36 px), with no divider or spacing step, so the page reads as a list of headings.
- Only 4 of 12 templates show as chips (PRD, Meeting notes, Project brief, Decision record). The chips disappear after the first click or any typing.
- Test plan and Test matrix are described in the kit as tables but the Test plan is the same heading and bullet layout.

Fixes to propose: replace the first empty paragraph instead of appending; seed each section with one real hint line (grey, deleted on typing) instead of an empty bullet; use `heading 2` with 8 px more space above; give Meeting notes and Decision record a small callout (owner, date, status) at the top; make Test plan use a real table.

## Build list

| # | Change | Files | Size | Go? |
| --- | --- | --- | --- | --- |
| 1 | Visible "Full width" button in the page header | `DocEditor.tsx` | S | No |
| 2 | Per-person default width in Settings, three-state `full_width` | Settings page, `DocEditor.tsx`, page API | M | Yes (user setting, page field) |
| 3 | Wide step (1100 px) | `DocEditor.tsx` | S | No |
| 4 | Tables, code and database scroll inside the column, min cell width | `index.css`, table CSS | S | No |
| 5 | Replace the empty first paragraph when a template is applied | `DocEditor.tsx:431-434` | S | No |
| 6 | Template hints and Test plan as a table, spacing | `templates.ts` | M | No |
| 7 | `RichField`: stop saving through `blocksToMarkdown`, send `description_json` (or keep the JSON next to the markdown) | `RichField.tsx`, `blocksMarkdown.ts`, callers, API | L | Yes (fields need a JSON column) |
| 8 | Add tables, underline, mentions, callout to `blocksToMarkdown` as the minimum if 7 waits | `blocksMarkdown.ts` | S | No |
| 9 | Markdown copy keeps colours (HTML span), merged cells, toggle nesting; export keeps the database block as a link | Go server converter | M | Yes |
| 10 | Task schema takes `page` and `database` as a link card, not a drop | `packages/editor/src/schema.ts`, `content.ts` | M | Yes (server sanitizer) |
| 11 | `MarkdownText.tsx`: heading sizes, strike, tables, numbers, code blocks | `MarkdownText.tsx` | M | No |
| 12 | Task page: description above the property grid on wide panels, H1 smaller than title | `ItemPage`, `TaskDescriptionEditor.tsx` | M | No |

## Test list (round trip)

For each block type, one test in `zz-docs-format.spec.js` (already written, run as the whole file): write the page, open it, edit and save, reload, read the JSON, export, and read the task copy. Add per renderer: `blocksToMarkdown` unit test with the 36-item doc and an expected-loss list that shrinks to empty, a `MarkdownText` test with a table and numbered list, a template test that the first block is the first template heading, and a width test at 1440, 1920, 1024 and 390 that checks the column width, the toggle and the 8 column table scroll.

## Data left on the Pi

None from this run. Pages from the "UX test 2026-12-23 docs" runs were trashed and purged, the 6 test tasks were deleted. Earlier failed runs of mine may have left the same, cleaned by title in the last step.
