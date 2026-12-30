# Objectives v2: service gaps (31 Dec 2026)

Boards read: `design-debate/project/objectives-v2.dc.html` and the 24 `Objectives-*-1440/1024.dc.html` boards (default, edit-cell, saved, panel, panel-counted, panel-money, new-preset, ai-off, close-quarter, closed, year-2027, empty, loading, error, member, daniel, maya, no-access, rivals). Plan: `OBJECTIVES-ALIGNMENT-MYOKRS-BUILD-PLAN.md` A2 and C.

Rules kept: additive response fields only, no key renamed or removed. Private projects stay hidden from members. No new table, so no migration file was needed. Dates go through `dates.py`. `file:line` is `service/circleai/objectives.py` unless noted.

## Table

"Done" means built in this batch with a test in `service/tests/test_objectives_v2.py`.

| Board element | Data needed | Exists? | Response shape or change |
|---|---|---|---|
| Move to top in row menu | `POST objectives/{id}/move` with `direction: "top"` | Yes before this batch, `move()` ~1090. Test added. Unknown direction stays 400 | none |
| Row rank (Move up off on first row, Move down off on last) | position of each row | No | Done: `objectives[].rank` (1-based, in the order of the list). The web decides the two buttons |
| Header "3 of 6 key results on track. At risk: M3 ..., Invoiced ..." and "Mine 6" | totals and the at risk names | No, the web had to count | Done: `summary: {objectives, key_results, mine, on_track, at_risk: [{id, name, objective_id}]}` |
| Title "Q4 2026", "2027", period dropdown text | label for the period | No | Done: `period_label` ("Q4 2026", "2027", "Dec 2026") and `scope` ("quarter", "year", "month") |
| Year view `period=2027` ("starts on Fri 1 Jan, in 29 days", key results "not started") | period range for a year, list of the quarters' objectives, `starts_in`, state `not_started` | Yes, `period_range`, `shown`, `view` already handle a year. Test added | none |
| Year key result "Sum of quarters: 1 quarter key result exists: Invoiced in Q1, target $170,000" | the quarter key results that the sum adds up | Only the total (`measure`, ~453) | Done: `key_results[].parts: [{id, period, target, target_text}]` for `how: "sum"`, else `null`. Quarter key results on a project the reader cannot open are left out of `parts` (the total still counts them, as before) |
| Money panel "Start $0, Target $180,000, Expected by today $125,217, Pace today 70%" | formatted money, pace per key result | Raw numbers only (`start`, `target`, `actual`, `expected`) | Done: `key_results[].text: {actual, target, start, expected}` formatted by the same `amount()` as `reason`, and `pace` (percent of the period gone) |
| "Owners and admins" label on a money or admin-only objective | flag per key result | No (only hidden for members) | Done: `key_results[].admins_only` |
| Panel "This number is counted. Open the project to change it." | flag | `can_type` and `source` exist | Done: `key_results[].counted` (true when `how` is not `typed`) |
| Panel History "Mon 30 Nov, Hana Kimura $122,400 note" | formatted value per entry | `GET objectives/key-results/{id}/history` has raw `value` | Done: `history[].text` |
| Row "last check-in" text | date of the last check-in | `quiet_days` only | Done: `key_results[].last_check_in` (UTC stamp or null) |
| Edit cell "People hired is now 1 of 2. Undo" | what the save wrote | `POST key-results/{id}/check-ins` returned only `{id}` | Done: also `value, previous, unit, target, text, target_text`. Undo is `DELETE objectives/check-ins/{id}` (exists) |
| New objective: Serves = Meridian patient portal | link projects when the objective is created | Only `PATCH objectives/{id}` could set `project_ids` | Done: `POST objectives` accepts `project_ids`. Ids the reader cannot open are dropped |
| New objective from a preset ("Deliver on time", "Hire", ...), "Pick source", "Asks for the project, then the milestone" | the list of presets, their key results, and what the owner must pick | `PRESETS` only in code. Creating still takes `POST objectives` then `POST objectives/{id}/key-results {preset}` (exists) | Done: `presets: [{name, title, key_results: [{name, unit, how, target, needs}]}]` where `needs` is `"project"`, `"milestone"` or `null` |
| AI off: no "Suggest key results" button | AI switch of the project chosen in the form | `context.ai_off()` is per project and was not in this response | Done: `projects[].ai_off` (one query for all rows) |
| Suggest key results ("Reads the brief of Meridian patient portal") | an endpoint | No | Not built, see decision 1 |
| Close quarter dialog: "6 key results to close", each with Achieved or Missed, "You can reopen the quarter for 14 days" | the result each key result would get | Only `close()` (writes), `can_close` missing | Done: `close_preview` (admins only, quarter ended and not closed, else `null`): `{ends, reopen_days, achieved, missed, open, key_results: [{id, name, objective_id, objective, owner, actual, target, percent, text, outcome}]}`. `outcome` is `achieved`, `missed` or `open` (no target) and uses the same test as `close()`. Close itself is `POST objectives/periods/{period}/close {values}` (exists) |
| Closed quarter "4 achieved, 2 missed. Closed by Hana Kimura on Mon 4 Jan 2027. Can be reopened for 14 days" | counts and the last day to reopen | `closed: {by_name, at}`, `can_reopen` | Done: `closed` also has `achieved, missed, reopen_days, reopen_until` (date). Reopen is `POST objectives/periods/{period}/reopen` (exists) |
| Member board (Priya): 4 key results, no money | money key results hidden | Yes, `sees()` (D173). Test added | Done: `objectives[].hidden_results` (how many the reader cannot see) so the web can grey or hide the row. See decision 2 |
| Daniel and Maya boards: "Set by Owner", cannot type | `can_type`, `owner` | Yes | none |
| Viewer in header (HK, PN, DR) | role and admin flag | The web has it from the session | Done: `viewer: {id, role, admin}` |
| No access (guest): "You cannot see this page. Ask for access" | 403 on the page | Yes, `view()` raises `Refused(403)`. Test added | Ask for access is not built, see decision 3 |
| Empty quarter, Loading, Error boards | none | Client states | none. The empty case already returns `objectives: []`, `starts_in`, `period_label` |
| Lead filter, objective chips, count line | filter on the client | Plan C3: client side. `owner`, `key_results[].owner`, `project_ids` are in the response | none |
| Teams dropdown | `teams` | Yes, `teams.listing` | none |
| Alignment numbers | `coverage` | Yes, `api.py` objectives route adds `portfolio.coverage` | none |
| Show 3 more, Show fewer | client | Yes | none |
| Save view | storage for a saved filter set | No | Left out. Plan C16 default: not in this batch. No table was created |

## Endpoints after this batch

No new route. Changed responses:

- `GET /{ws}/objectives?period=2026-Q4|2027|2026-12`: new keys `scope, period_label, summary, viewer, close_preview, presets`, `objectives[].rank`, `objectives[].hidden_results`, `projects[].ai_off`, and the new key result keys above. `closed` gained keys.
- `POST /{ws}/objectives`: accepts `project_ids`.
- `POST /{ws}/objectives/key-results/{id}/check-ins`: richer answer.
- `GET /{ws}/objectives/key-results/{id}/history`: `history[].text`.

## Owner decisions pending (the web needs them, the service cannot decide)

1. Suggest key results. Needs a model call that reads the project brief. D76 says no model writes a number, so it could return names only. Not built. Question: build `POST objectives/suggest {project_id, name}` returning names and units only, and return `{"ai_off": true}` when the project has AI off?
2. Member sees an objective whose key results are all money. The board member view drops it. The service shows it with `key_results: []` and an existing test (`test_a_hidden_objective_and_a_money_result_reach_owners_and_admins_only`) locks that. This batch only adds `hidden_results`. Question: should the service drop such objectives for members?
3. Ask for access (guest board). Only project access requests exist (`POST projects/{id}/access-request`). Question: who gets the request for the Objectives page (all admins by mail, or a workspace request)?
4. Saved views (Save view button). No storage. Default is out of scope. Question: build `saved_views` per user (needs migration `20270127...`) or keep filters in the URL only?
5. `parts` for a sum key result adds up every quarter key result with the same unit in that year (the existing rule of `measure()`), not only the same name. Question: should the sum match on name too?
6. Create an objective from a preset in one call (`POST objectives {preset}`). Today it is two calls. Not needed if the web accepts two calls.
7. `can_move_up` and `can_move_down` are not returned. `rank` is the position in the list the reader sees, which equals the position among siblings unless another reader's private objective sits between.
8. The "Comment" field on the New objective form has no home on the objective row. Question: store it as the first comment (comments module) or drop it?
