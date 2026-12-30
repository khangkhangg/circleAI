# Private data audit, 30 Dec

Question: can a reader who cannot open a project or note (member or guest) see its ids, names, counts or titles in an API answer?
Rule for counts: owners and admins count everything, members count only what they can open.
Line numbers are from the worktree files before the fix. "Fixed" rows have a test in `service/tests/test_private_data_audit.py`.

| Endpoint | Field | Leaks? | How I know | Fix |
|---|---|---|---|---|
| GET portfolio | `objectives[].project_ids`, `projects` | no (fixed by BU) | portfolio.py:268 keeps only `base.projects` | none |
| GET portfolio | `leads[].projects/objectives` | no | leads_of reads `ranked(base, kept)`, only openable projects (portfolio.py:108-113) | none |
| GET portfolio | rows, counts, `total_projects` | no | rows come from `base.projects` (portfolio.py:152-168) | none |
| GET portfolio | row `proposals_waiting`, and the date-move count in `finding` | yes | SQL counted every note of the project, 1:1 notes and memos too (portfolio.py:229-231) | skip private notes unless admin or in the note |
| GET portfolio | row `hidden_objective` | no (by design) | boolean for an openable project only, stops a false "serves nothing" warning | none |
| GET insights | all rows, `owner`, counts | no | built from the same openable rows (portfolio.py:411-526) | none |
| GET objectives (alignment tree) | `key_results[].project_id`, `milestone_id` | yes | key_result() copied both raw (objectives.py:487-490) | set both to null when the project is not openable |
| GET objectives | `project_ids`, `projects` count, `moves` | no | filtered by `base.projects` (objectives.py:502, 582) | none |
| GET objectives | `parent_id` of an admins-only objective | unclear (low) | returned as stored (objectives.py:580); web may need it | none, report only |
| GET objectives | KR value, source, reason | no | measure() answers "Not shown to you" for unknown projects (objectives.py:388) | none |
| GET my-year (My OKRs) | quarters, objectives | no | built from view() (objectives.py:792-803) | none |
| GET check-ins, key-results history | check-ins | no | find_key_result needs `sees` (objectives.py:784-789) | none |
| GET channel-projects | `channels` map | yes | returned every row of the workspace (portfolio.py:372-374, api.py:656) | `channel_projects(base)` keeps openable projects |
| GET inbox | proposal items, quote, note | no | item() adds note and quote only if `may_read` (inbox.py:113-121); find() refuses others | none |
| GET inbox | `proposal_notices` (title, count) | yes | with_deciders told every owner and admin, also for a private 1:1 (inbox.py:19-31, 387-402) | tell only people who can read the note |
| GET inbox | `project_id` on an item for its owner | unclear (low) | a lead may pick a project the owner cannot open when accepting (inbox.py:438-445) | none, report only |
| POST proposals/* | accept, decline, restore, undo | no | all go through find() (inbox.py:127-135) | none |
| GET decisions | list, `replaces`, `replaced_by`, meeting | no | visible() checks project_open and note readability (decisions.py:16-32) | none |
| GET search | note lines and titles | no | search() lists notes through may_read (notes.py:259-268) | none |
| GET projects/id/activity | events, private tasks | no | needs project_open; private note lines show "From a private 1:1" only (activity.py:26-31, 71-76) | none |
| GET workload, team, member, matrix | rows, counts, `left_out` | no | `_scope` reads only `base.projects` (workload.py:322-333); non-admin sees only self (workload.py:209-216) | none |
| GET workload/rebalance, POST apply, undo | moves, loads | no | admin only (workload.py:535), same scope | none |
| GET workload help requests | `task_id` | unclear (low) | asker chose to send it, the colleague may not open the task (workload.py:390-410) | none, report only |
| GET admin/backups, drill | entries, status | no | owner or admin only, no project data (api.py:232-258) | none |
| GET privacy (summary) | `private_notes` | yes | counted every 1:1 for all non-guest roles (privacy.py:64) | members count only 1:1s they are in |
| GET privacy/audit, POST export | log, zip | no | admin only; private titles shown as "A private note"; rows filtered by project_open (privacy.py:114-130, 145-192) | none |
| quality weekly notice (digest) | project name and lines | unclear (low) | recipients are signers saved at snapshot time, a signer who lost access still gets it (quality.py:586-611) | none, report only |
| GET projects/id/release(s), quality | counts, titles | no | route needs project_open (api.py:476-509); counts read with the reader's own access (quality.py:1-4) | none |
| GET calendar feed (.ics) | events | unclear (low) | copy made with the person's own access; stays until the next refresh after access is lost (calendar_feed.py:106-146) | none, report only |
| GET projects/id/home, scope | lines, dates | no | home_route needs project_open (api.py:457) | none |
| GET templates, requirements, intake, shares, memory | project lists | no | each route builds `is_open` from project_open (api.py:352-455, 696) | none |
| GET teams | `member_count` | no | not project data | none |
