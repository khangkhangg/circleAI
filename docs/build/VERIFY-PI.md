# Verification on the Pi (app v0.5.1, 2026-12-13)

Sign-in, the sidebar, the task views, the task page, task search and single docs work. None of the CircleAI meeting, AI or project-summary screens are built yet.

Screenshots are in `docs\build\shots-pi\`. `app-*` is the running app and `board-*` is the canvas board.

## Sample data

`e2e\seed.py` added the Meridian project to Harbor & Finch. It can run again without making copies.

- 76 tasks (41 done), 3 sub-tasks, 5 milestones, 2 comments, 3 blocker links and 10 docs. A last change reopened the timezone task, so the app should show 9 in progress.
- Features are labels, because the app has no feature record.
- Every task is assigned to Maya, the only account. The sample owner is in the task description.
- Tasks that the facts do not name have numbered titles, such as "Secure messaging task 5".
- Lukas, the 3 proposals, decisions and meeting notes are not added, because there is nowhere to store them.
- The overdue marks differ from the boards, because the app uses 2026-12-13 and the sample uses 2026-12-03.
- The script creates the Harbor & Finch workspace only if the sign-in has none. A fresh database still needs the first account.

The script uses the app's HTTP API under `/api/v1`, not `/api/public/v1`, which needs an API token. The last script version was not run from start to end, and it was not run on a fresh database.

To run it, set `CIRCLEAI_ACCOUNT` to the account file, or `CIRCLEAI_EMAIL` and `CIRCLEAI_PASSWORD`, then run `python e2e/seed.py`.

## Problems with the Pi

1. Saving is very slow. The server log has queries of up to 49 seconds and many "database is locked" errors. The first runs got 500 and 408 errors.
2. Pages often showed a spinner for 10 to 30 seconds.
3. The app closes a parent task when all its sub-tasks are done, and a new open sub-task does not reopen it. The script now adds the open sub-task first.

## Features against the boards

| Feature | Works | Differs or missing | Shots |
| --- | --- | --- | --- |
| Sidebar and header | Matches the board layout at 1440, 1024, 768 and 390 | No Inbox or My tasks counts, no doc tree. At 390 the Home page has no project links | `app-home-*`, `board-Shell-*` |
| Home | The address opens | The page is blank. Progress, decisions, milestones and scope are missing | `app-home-1440`, `board-Home-default-1440` |
| Work list | Tasks by status, labels, dates, all 4 widths | The board groups by milestone and feature, with owners, progress and "At risk" | `app-work-*`, `board-Work-list-1440` |
| Work board and timeline | Both open with Ctrl+B and show the data | Not compared with their boards in detail. Checked at 1440 only | `app-work-board-1440`, `app-work-timeline-1440` |
| Task page | Title, description, sub-tasks, links, comments, dates, no sideways scroll at 390, 768 and 1024 | No quote, "Applied by AI", feature field or PRD suggestion. "Delete" is a large red button | `app-task-*`, `board-TaskPage-default-1440` |
| My tasks | Lists assigned tasks | No "From meetings this week" or project groups | `app-mytasks-*`, `board-Tasks-mytasks-default-1440` |
| Inbox | Opens the activity list | No "To decide", "Applied by AI" or accept and decline | `app-inbox-1440`, `board-Shell-phone-390` |
| Search (Ctrl+K) | Finds tasks by title | No notes or "Said in meetings" results. The command groups differ | `app-palette-search-1440`, `board-Shell-palette-1440` |
| Docs | A doc opens from its address, with the page tree | The sidebar does not link to docs under the project | `app-doc-1440` |
| Settings | Workspace name, Members, Danger zone | No privacy and AI settings, and no feature switches yet | `app-settings-1440` |
| Record | The button is there | Clicking it does nothing | `app-home-390` |
| Roadmap, Notes, Decisions, Context, Activity | The links are there | The pages are blank | none |

The `/preview/components` pages are not in the Pi build, so the Components boards were not checked. Flows, guest views and the AI-off states were not checked either.

## Orbit controls that no board shows

- Commands for Change layout, Go to Members, Go to Sessions and Go to Profile.
- "Create workspace", "Account settings" and "Log out" menus.
- Task fields for priority, cycle, estimate, repeat, source and parent, and the Delete button.
- Saved view "+" on My tasks, and row checkboxes.
- Doc icon, cover, share, favorite, private space and Trash.

## Orbit features hidden today

These come from `HIDDEN` in `base\apps\web\src\app\shell\productNavigation.ts`. They are not defects, because admins will switch them in `/settings`.

- Chat, direct messages, mail, saved views list, custom pages and admin.
- Task trash, doc trash, the docs list and pull requests.
- Settings for emoji, stickers, reports, GitHub, webhooks, custom pages and mail.
- Profile pages for appearance, agentic, notifications, shortcuts, blocked people, storage and GitHub.
- Task views for current week, my week, overdue and due soon.
- Commands for theme, sprint, estimate, time logging, labels and saving views.
