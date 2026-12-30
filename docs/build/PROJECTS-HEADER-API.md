# Projects header API (Builder batch BB, 30 Dec)

Request: `GET /ai/workspaces/{ws}/portfolio/projects?period=2026-Q4&lead=u1,u2&objective=o1,o2&team=t1&archived=1&cursor=50`
- `lead`: comma-separated user ids. A project matches when any chosen user leads it OR owns an objective it serves.
- `objective`: comma-separated objective ids. A project matches when it serves any of them.
- Filters AND together and with `team` and `archived`. Empty or missing = no filter.
- Paging: `cursor`/`next_cursor` work as before. Page 2 of a filtered list costs 0 extra base calls.

Response (existing fields unchanged, new ones marked):
- `projects`: the page of rows (rows unchanged, `rank` stays the global rank).
- `total` (new): rows after all filters. Same number as `counts.total`.
- `counts`: `{total, on_track, at_risk, done}` over the filtered rows.
- `total_projects`: whole non-archived count, ignores every filter.
- `truncated`, `next_cursor`: about the filtered list.
- `leads` (new): `[{id, name, avatar_url, projects, objectives}]`. People who lead a project or own an objective of the period. `projects` = projects led, `objectives` = objectives owned. Sorted by `projects` desc, then name. Not affected by filters or team. Counts only include what the viewer may see. `avatar_url` is always `null` for now (no avatar store exists): draw initials.

Objectives for the "All objectives" dropdown: `GET /ai/workspaces/{ws}/objectives?period=...` -> `objectives[]` each has `id`, `name`, `owner`, `project_ids` and `projects` (new, count of projects serving it).

Rank: `POST /ai/workspaces/{ws}/projects/{id}/rank-move` body `{"direction": "up" | "down" | "top"}`. `top` makes the project rank 1 and pushes the others down by one. Unknown direction = 400, unknown or archived project = 404, non-admin = 403. Already on top = no change.
