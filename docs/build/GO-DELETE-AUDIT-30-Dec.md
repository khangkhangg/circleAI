# Go delete audit, 30 Dec 2026

Read-only audit of the pending `CanDeleteTask` rule (worktree `agent-abf243b1ce8325eb4`). Go is not installed, so nothing was run. Line numbers are from the worktree.

## Rule and type check

- `CanDeleteTask(creatorID *id.ID)` is true for the creator, Owner or Admin. A nil creator (service-made) leaves only Owner or Admin.
- `current` in `deleteTask` and `task` in `purgeTask` are `TaskRecord` (`internal/tasks/records.go:77`), which has `CreatorID *id.ID` (line 95). Types match.
- `actor` comes from `access.Require`, which returns `*policy.Actor` with `UserID id.ID` and `Role WorkspaceRole`. `Owner`, `Admin` and `Member` are constants in the same package, so the code compiles. The value receiver works on the pointer.
- Token API and service-account tasks store the acting user in `creator_id` (the service account goes in `creator_service_account_id`). So `CreatorID` is nil only when the creator row is empty, not for token tasks.
- `purgeTask` checks the new rule only in the `default:` branch (a live task, moved to trash first). Purging a task already in the trash is not creator-checked. Say so in the PR text if the owner wants "purge" to mean both.
- `CanPurgeTask` runs first, so a plain member still gets 403 before the new rule.

## Code paths

| Path | Actor | Behaviour change |
|---|---|---|
| `tasks/core_trash.go:49` `deleteTask`, used by HTTP `DELETE /tasks/{id}` (handler line 426) | any member with project access | Yes. Non-creator Member or Guest gets ErrForbidden (403 `task_action_forbidden`) |
| `tasks/core_trash.go:103` `purgeTask` live branch, HTTP `DELETE /tasks/{id}/permanent` (handler line 465) | holder of `CanPurgeTask` (Owner, Admin, project lead, pages.purge) | Yes, only for live tasks. A lead who is not creator, Owner or Admin now gets 403 |
| `tokenapi/tasks.go:759` `DeleteTask` (trash) | token actor (acts as the token owner) | Yes. Same rule, applied to the token owner. Reached by public API `publicapi/core.go:458` and MCP `delete_task` (`mcp/tools_tasks.go:248`) |
| `tokenapi/tasks.go:761` `PurgeTask` (`permanent=true`) | same | Yes, live branch only |
| `tasks/core_trash.go:116` and `:328` trash empty and 30-day retention (`purgeTaskInTx`) | Owner/Admin or system | No. Calls `purgeTaskInTx` directly |
| `tasks/meta_projects.go:493` project purge cascade | Owner/Admin | No. Calls `purgeTaskInTx` directly |
| Project delete (trash) and archive | member | No. Does not touch task rows |
| `workspaces/retention.go:122` via `hooks.PurgeTaskInTx` | system | No |
| Integrations (GitHub, Linear, Discord sync) | service account | No. None calls DeleteTask, PurgeTask or trashInTx. Sync closes tasks by status update |
| Importers (Notion, Obsidian, Asana, Linear, importpeople) | importer | No. None deletes tasks |
| Bulk delete | none exists | n/a |

So 2 store methods change, reached through 5 entry points: HTTP trash, HTTP permanent, public API, MCP, token API.

## Tests

| file:line | actor | result | fix needed |
|---|---|---|---|
| `internal/tasks/core_trash_test.go:38` (`TestTrashDeleteAndRestore`) | `e.member` (Member), task creator is `f.owner` (`foundation_test.go` insertTask) | Now 403, test expects 204. WILL BREAK | Yes |
| `internal/tasks/core_trash_test.go:94` | member purge, expects 403 `task_action_forbidden` | Still 403 (`CanPurgeTask` fails first) | No |
| `internal/tasks/core_trash_test.go:20,28,91,98,109,112` | `e.owner` | Owner allowed | No |
| `internal/tasks/core_trash_test.go:117` (`TestTrashEmpty`) | owner, `purgeTaskInTx` | Not affected | No |
| `internal/tasks/meta_test.go:175-200` | member deletes and purges projects, not tasks | Not affected | No |
| `internal/integrations/integrations_api_test.go:213` (`f.deleteTask`, used at 305 and 431) | `f.user`, owner of the workspace made by `testdb.Workspace` | Owner allowed | No |
| `internal/integrations/integrations_api_test.go:678` | raw SQL `UPDATE tasks SET deleted_at` | Bypasses the store | No |
| `internal/publicapi/content_test.go:181` | token `all`, acts as owner, deletes a task it created | Owner and creator, allowed | No |
| `internal/publicapi/core_test.go:94,130` | tokens, bad ref or missing scope | 400, 403 or 404 come before the new check | No |
| `internal/publicapi/content_test.go:106` | deletes a comment | Not a task | No |
| `internal/taskfilter/filter_db_test.go:260` | raw SQL | Bypasses the store | No |
| `internal/importpeople/importpeople_test.go:146` | raw SQL | Bypasses the store | No |
| `internal/tasks/core_write_integrations_test.go:70,156`, `core_subissues_test.go`, `core_relations_test.go` | raw SQL | Bypasses the store | No |
| `internal/policy/policy_test.go:168` `TestCanDeleteTask` (new) and `:302-325` `CanPurgeTask` | pure policy | Pass | No |
| `internal/tokenapi`, `internal/mcp` tests | none call delete_task or DeleteTask | Not affected | No |
| `internal/billing/billing_test.go:69` | route classification only | Not affected | No |

Tests at risk: 1 (`TestTrashDeleteAndRestore`, once per backend run by `testdb.EachBackend`).

## Edits that keep CI green

1. `internal/tasks/core_trash_test.go:38`: change the actor from the member to the owner.

   ```go
   if status, resp := e.owner.call("DELETE", parent+"?expected_version=3", ""); status != http.StatusNoContent {
   ```

2. Before that line, add the new rule as an assertion (task `f.a` is still live and version 3):

   ```go
   if status, resp := e.member.call("DELETE", parent+"?expected_version=3", ""); status != 403 || resp["code"] != "task_action_forbidden" {
       t.Errorf("member who did not create it: %d %v", status, resp)
   }
   ```

   Optional: add a member-created task (insert with `creator_id` = `f.member`) and assert the member can trash it (204). Also optional: `TestTrashPurge` live-task purge by a non-creator project lead gets 403.

3. No change in `integrations`, `taskfilter`, `importpeople`, `publicapi`, `policy`, `tokenapi` or `mcp`.

## Not checked

Web and Playwright end-to-end tests under `base/apps` that delete a task as a plain member were not read. Go tests were not run.
