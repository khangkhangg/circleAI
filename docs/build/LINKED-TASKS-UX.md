# Linked tasks placement, 23 Dec

## Question

Should linked tasks sit in the main column of the task page or in the side column under Properties, and should the list collapse? How do Notion, Linear and Jira do it?

## Our behaviour today

- Component: `LinkedTasks` in `base/apps/web/src/features/circleai/components/work.tsx`, placed by `work/ItemPage.tsx` in the main column, between Sub-tasks and Description. The side column holds Properties only.
- Six types, three inverse pairs: Blocked by / Blocks, Caused by / Causes, Tests / Tested by (server: `base/server/internal/tasks/core_relations.go`; `related` and `duplicate` exist there but this block does not show them).
- Group headings are always open. No count, no collapse, no remembered state.
- The Pi build (checked 23 Dec, 1440 and 390 px, pictures in `docs/build/shots-pi/2026-12-23-links/`):
  - 0 links: heading and one "Add relation" menu. Clean.
  - 1 link: all six groups appear, each with its own "Add link" row.
  - 5 links: the block is about 540 px tall at 1440 and 640 px at 390, so Description is pushed below the first screen. Empty groups still cost 60 px each.
- The working tree differs from the Pi: it hides empty groups except Blocked by and Blocks. The Pi has not been redeployed with it.
- No status icon beyond the circle, no "blocked" mark on the task itself, no keyboard key to add a link.

## How others do it

| Product | Where | Add | Grouping and collapse | Source |
|---|---|---|---|---|
| Linear | Relations section of the issue (third-party text says details panel, not verified in official docs) | Keys M then B (blocked by), M then X (blocking), M then M (duplicate); related also made by mentioning an issue | Each relation is a row. A resolved blocker turns green and moves to Related. Collapse: not verified | https://linear.app/docs/issue-relations (page itself not read, only a search summary) |
| Jira | Work item view, under the description | "Add linked work item" button, link button by the title, or the command palette (Ctrl K) | Table with Relationship column first, sortable, up to 7 columns, preview panel. Link types set by admins, include blocks, causes, duplicates, relates to, and more. Board cards show a linked-items icon. Collapsible sections: not verified | https://support.atlassian.com/jira-software-cloud/docs/link-issues/ |
| Notion | A relation is a property: a column in the database and a field on the page. Sub-items nest under the parent in views | Click the property, search and pick pages; two-way option adds the matching property | Property visibility per page: always, hide when empty, always hide. Blocked by / Blocking labels: not verified (page does not mention them) | https://www.notion.com/help/relations-and-rollups , https://www.notion.com/help/tasks-and-dependencies |

Not verified: Linear's exact placement and collapse, Jira's collapsible sections, Notion's dependency labels. Pictures of the products were not available.

## Recommendation

Main column, not side. Links are items you read and open (title, status, owner), and the side column is 220 px of short key-value rows, which cuts titles. Jira and Linear also put them with the content. Notion puts a relation in Properties, but it is a short field there, and our six types would not fit.

Option A, picked: one list with a type per row.
- One "Linked tasks" heading with a count, one "Add link" button with a type menu (Blocked by, Blocks, Caused by, Causes, Tests, Tested by), shown whenever there is a link or not.
- Rows are grouped by type in the fixed order, a group heading only for types that have links. Empty groups never show.
- 0 links: the section is one quiet line, as now.
- Open with links, up to 5 rows. Over 5 rows: show the first 5 and "Show N more". Collapsing the whole section by its heading, state remembered per user.
- Quality links (Tests, Tested by, Caused by, Causes) show on Bug and Test tasks first in the order; on other tasks they sit after Blocked by and Blocks.
- Blocked by an open task: a red "Blocked" mark by the task title and in lists (already in My tasks), with the blocker name as its tooltip.
- 390 px: same list, rows 44 px, the menu is a bottom sheet, the section starts collapsed when over 3 links.
- Keyboard: `L` opens the link menu (type, then search). Status icon on each row opens the status picker as in Linear.

Option B: keep six per-type groups with their own "Add link" rows (today's Pi build). Honest about types, but 540 px for 5 links and the add rows repeat. Not recommended.

Wireframe for A:

```
Linked tasks 5                         [+ Add link v]
Blocked by
  o  Build reschedule screens   PN  Fri 11 Dec   x
Tests
  o  Acceptance test            DR  Wed 9 Dec    x
Caused by
  o  Old slot stays booked      DR  Mon 7 Dec    x
```

## Build size

About 4 files:
- `components/work.tsx`: rewrite `LinkedTasks` to one list with count, one add menu, show-more, collapse (about 80 changed lines).
- `work/ItemPage.tsx`: placement and the `L` key, blocked mark by the title (about 20 lines).
- `vi.ts`: new strings (about 5 lines).
- `linkedTasks.test.tsx`: update tests (about 40 lines).
Most of the 6-group logic stays. No server change.

## Sources

- https://support.atlassian.com/jira-software-cloud/docs/link-issues/ (read)
- https://www.notion.com/help/relations-and-rollups (read)
- https://www.notion.com/help/tasks-and-dependencies (read)
- https://linear.app/docs/issue-relations (404 on fetch, search summary only, not verified)
- Our code: `components/work.tsx`, `work/ItemPage.tsx`, `core_relations.go`, board `design-debate/project/Quality-links-1440.dc.html`
