# Long task title debug (31 Dec 2026)

Run on the local QA stack (http://127.0.0.1:5291), not the Pi. Build is the working tree, not 71a7930.

## Result

A 91 character title is not rejected anywhere, so the lost third task is not a length limit. I could not reproduce the loss locally. The one real length bug is a mismatch between characters and bytes, below.

## Lengths sent to the create task route (API)

| Case | Chars | Bytes | Status |
| --- | --- | --- | --- |
| 1, 80, 90, 91, 100, 150, 255, 256 (ASCII) | same | same | 201 |
| 500 (ASCII) | 500 | 500 | 201 |
| 501 (ASCII) | 501 | 501 | 422 |
| Vietnamese, 91 chars | 91 | 127 | 201 |
| Vietnamese, 200 chars | 200 | 600 | 422 |
| Vietnamese, 255 chars | 255 | 765 | 422 |
| quotes, ampersand, angle brackets, backslash | 41 | 41 | 201, kept as typed |
| trailing spaces | 18 | 18 | 201, trimmed to 15 |
| duplicate of an existing title, twice | 15 | 15 | 201 both, duplicates are allowed |
| emoji | 10 | 13 | 201 |

## Through the UI (Playwright, Backlog column, 3 adds 60 ms apart, third title 97 chars and 130 bytes)

| Condition | Result |
| --- | --- |
| Normal | 3 POSTs, 3 x 201, 3 cards, no toast, no console errors |
| Every POST to tasks delayed 2.5 s | Banner shows only the one in flight ("Adding "Quick one alpha"..."), count stays flat until each saves, then 3 cards |
| Third POST answered 500 or 429 | Toast, plus a "was not added ... Retry" line, plus the same text in the page. The task is not saved and the count does not grow |

So the Pi symptom (banner with the full title, count 4, 7, 6) matches a failed third POST, not a length rule. Local only shows the failure when I force it.

## Root cause

1. Confirmed, but only for long Vietnamese titles: the web form allows 255 characters (`TASK_TITLE_MAX = 255`, `apps/web/src/features/tasks/api/tasks.ts:368`, used with `maxLength` in `WorkPage.tsx:94` and `ItemPage.tsx:613`). The server checks 500 characters and also 500 bytes: `httpx.Text(body.Title, 500, 500, "title")` at `base/server/internal/tasks/core_write_routes.go:125` (create) and `:268` (update). Vietnamese letters with marks take 2 to 3 bytes, so a title of about 170 to 250 characters passes the form and gets a 422. At 91 characters it passes.
2. Not confirmed, most likely for the 91 character case: the third write failed on the Pi (SQLite "database is locked" under load, a timeout or a 429). `seed.py` already documents 500 answers from locked writes on a slow disk. The UI then shows the failure as a toast and a retry line, which can read like a banner that never became a card. The local CPU is much faster, so it does not collide. To confirm on the Pi: read `orbit` log and the network response status for the third POST (Orbit Go server, cannot be run here).
3. A smaller gap: the "Adding ..." banner shows only the one add in flight. Adds queued behind it are invisible until saved, so three quick adds look like one.

## Patch

`docs/build/patches/long-task-title.patch` raises the byte limit to 2000 (500 characters at 4 bytes) for create and update. Apply with `git apply docs/build/patches/long-task-title.patch` from the repo root. The main tree is not edited. CI needs `go test ./server/internal/tasks/...` (Go cannot run on the Pi), plus one new test that a 255 character Vietnamese title is accepted.

## How to verify

1. `curl` the create route with 255 `Ắ` characters: before the patch 422, after 201.
2. In the UI, paste 255 `Ắ` characters in the Backlog add box: before, the "was not added" line; after, a card.
3. On the Pi, repeat the 3 quick adds with the network panel open and note the status of the third POST.

## Housekeeping

The temporary spec `e2e/playwright/zz-longtask.spec.js` is deleted. The 26 test tasks I created in the local Meridian project were deleted through the API.
