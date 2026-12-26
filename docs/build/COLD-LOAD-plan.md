# Cold load plan (UE01, UE02, UD21, UA10, UB01, NF46, NF47)

Not built. This needs a Go change, so only the proposal is here.

## What the web already does (read from code, 26 Dec)

- Tasks page and Home read statuses for at most 10 projects (`STATUS_PROJECTS_CAP` in `tasksLib.ts`), milestones and cycles the same.
- Sidebar, My tasks page and header share one query key, so their numbers cannot differ.
- Sidebar waits 1 s before the page tree and teamspaces, so the page's own data goes first.
- New in this pass: blocked-task links read at most 20 tasks (`LINK_FETCH_CAP`).

## What is left

Projects load as 100 per page (3 requests for 252). Statuses are still one call per project, up to 10 per page.

## Proposal

Route `GET /api/v1/workspaces/{workspace_id}/statuses?project_ids=a,b,c` (ids capped at 50).

Shape: `{ items: [{ project_id, id, name, category, position }] }`, same fields as the per-project status record.

Query: one `SELECT ... FROM task_statuses WHERE workspace_id = ? AND project_id = ANY(?) ORDER BY project_id, position`, checking each project's read permission once.

Web change after it exists: `useAllStatuses` calls this once and seeds each `queryKeys.statuses(projectId)` cache entry, so the per-project hooks stay unchanged.
