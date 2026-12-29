# GAPS triage of UNKNOWN rows, 30 Dec 2026

Docs only. No code or other doc was edited, nothing was committed, no Pi or browser was used. Rows come from code reads of `base/apps/web/src` and `service/`, so BUILT-UNSEEN means the code does what the row asks and no Pi check has seen it.

How the 70 rows were picked: GAPS.md has no single UNKNOWN column. The 147 UNKNOWN rows of GAPS-STATUS-28-Dec.md are named only in GAPS-REVIEW-1 to 3, the gap closer tables in GAPS.md, and the owner lists in GAPS-STATUS-27-Dec.md and GAPS-STATUS-28-Dec.md. I took every row named there as UNKNOWN (about 70 ids are named), sorted numbers first, then letters. The other UNKNOWN rows (about 60 "needs a second member, microphone, key, iPad" boxes in GAPS-REVIEW-1) have no id and are not in this list. Some ids were already moved on by later sections (WG02, RG04b, UG17); they are kept and marked.

Classes: BUILT-UNSEEN (code does it, no Pi check), OPEN (not built), NEEDS-OWNER (a ruling, a device, a second member, a key, or a live Pi check that this pass cannot do), NEEDS-GO (needs the Go base app), WONT-FIX (by design).

Confidence: code read was shallow for rows marked "not traced". Paths are under `base/apps/web/src/features` unless they start with `service/`.

## Counts

| Class | Rows |
| --- | --- |
| BUILT-UNSEEN | 26 |
| OPEN | 7 |
| NEEDS-OWNER | 35 |
| NEEDS-GO | 0 |
| WONT-FIX | 2 |
| Total | 70 |

OPEN rows small enough for under 30 lines: PD13, RJ18. RJ17 may also be, once the picker is found (not located). Not small: 354, UA02, UE13, UM14.

## Table

| Row id | Class | File or reason | One-line fix (OPEN only) |
| --- | --- | --- | --- |
| 7 | WONT-FIX | No Blocked column when a project has no Blocked status, by design (GAPS-REVIEW-1 note) | |
| 45 | BUILT-UNSEEN | `circleai/planning/ProjectsPage.tsx:88` and `circleai/work/ItemPage.tsx:225` take J and K; `circleai/planning/panelEscape.ts:27` `focusRow` returns focus. No test found | |
| 239 | NEEDS-OWNER | Row says only "See 233"; no text to check, needs a live check on the Pi | |
| 277 | BUILT-UNSEEN | `circleai/planning/useArchiveProject.ts` PATCHes through `useSave`; `circleai/planning/api.ts:63` invalidates the lists. No test found | |
| 279 | BUILT-UNSEEN | `circleai/intake/IntakeFormsCard.tsx:49` links the card title to `form.link`. No test found | |
| 285 | NEEDS-OWNER | "Builder follows the board": `circleai/intake/IntakeBuilder.tsx` exists, not traced; needs a Neo check at 1440, 1024, 390 | |
| 291 | BUILT-UNSEEN | `tasks/api/tasks.ts:402` has an optimistic update (`onMutate`) for task edits; not traced to the Level and Parent fields | |
| 319-325 | BUILT-UNSEEN | `circleai/intake/PublicFormPage.tsx:104` `noValidate`; `circleai/intake/public.test.tsx` tests own error text, tab titles, thank-you page. 390 and 1715 widths unchecked | |
| 327-346 | BUILT-UNSEEN | `circleai/planning/CheckInPage.tsx:20,83,167` stack to a column, full-width fields and a full-screen sheet under `sm`; `CheckInPage.test.tsx` | |
| 354 | OPEN | `service/circleai/objectives.py:28` preset "Open bugs at release" is `typed` with target 0; no `how` counts tasks with the Bug label | Add a `bugs` value to `HOWS` that counts open tasks with the Bug label (service and key result form, more than 30 lines) |
| 357 | WONT-FIX | New task goes to the first open milestone by design (28 Dec file); `service/circleai/templates.py:111-122` puts template tasks in their own milestones | |
| 359 | BUILT-UNSEEN | `tasks/components/QualityKitCard.tsx:62` is a plain paragraph with `px-4`, no width limit; `QualityKitCard.test.tsx`. The 1 px width cannot come from this file | |
| 362 | BUILT-UNSEEN | `components/common/SearchPicker.tsx:102` clears the query on every close; `SearchPicker.reopen.test.tsx` | |
| 2002 | NEEDS-OWNER | Intake at 390: Neo cannot resize; needs a Playwright run | |
| 2003 | NEEDS-OWNER | Intake member and guest cases need a second member | |
| 2143-2173 | BUILT-UNSEEN | `service/circleai/objectives.py:364-369` `follow_up` covers quiet days and closed periods; hidden chip not traced. No test found | |
| C42, C44, C49 | BUILT-UNSEEN | `circleai/planning/ObjectivesPage.tsx:54` row menu with key hints, `:297` "No key results yet" hint. Not retested | |
| G01 | NEEDS-OWNER | Workload extra (strain streaks); owner ruling, 27 Dec recommends wait | |
| G02 | NEEDS-OWNER | Workload extra (time off); owner ruling, recommends wait | |
| G03 | NEEDS-OWNER | Workload extra (suggest assignee); owner ruling, recommends yes | |
| G05 | NEEDS-OWNER | Workload extra (My week); owner ruling, recommends wait | |
| G07 | NEEDS-OWNER | Workload extra (weekly digest); owner ruling, recommends wait | |
| G08 | NEEDS-OWNER | Workload extra (key result owner load); owner ruling, recommends wait | |
| Gap-3 state | NEEDS-OWNER | Marks never change state or counts: no test found; needs a live check | |
| Gaps batch 1-3 | NEEDS-OWNER | Rows 118 to 223 "built, awaiting deploy check": needs a Neo pass on the Pi, then a tick | |
| I-XFF | BUILT-UNSEEN | `service/circleai/api.py:302` takes the last `X-Forwarded-For` entry; `deploy/Caddyfile:3` proxies `/ai/*` and Caddy appends the client address. Prod proxy not checked | |
| N4-20 | NEEDS-OWNER | `circleai/work/WorkPage.tsx:181` binds `useCommand('task.create')`; whether it is live 6 s after load needs a live press | |
| N5-07 | BUILT-UNSEEN | `shortcuts/ShortcutProvider.tsx:84,123` open the key list on `?`; `ShortcutProvider.test.tsx` has no `?` case | |
| NF35 | BUILT-UNSEEN | `circleai/intake/PublicGone.tsx:50` links to `/`; `public.test.tsx` closed and wrong links test | |
| NF39-42 | NEEDS-OWNER | CSV click, confirm mail, guest forms and ALTCHA need a Neo walk and a mail provider; Playwright covers the API only | |
| NF48 | BUILT-UNSEEN | `circleai/planning/CheckInPage.tsx:167` `max-sm:fixed max-sm:inset-0` full-screen sheet; spec may be stale | |
| OKR-5 | NEEDS-OWNER | Roll-up rule (no value counts 0): owner decision | |
| PD13 | OPEN | `circleai/components/overlays.tsx:71` phone header shows only Back; the title is in the body (`ProjectPanel.tsx`) | In `SidePanel`, show `t(label)` beside Back when `phone` (about 3 lines) |
| RF08 | NEEDS-OWNER | First Create task click failed once; needs the server log of the 422 or 500 on the Pi | |
| RG04b | BUILT-UNSEEN | `circleai/vi.ts` plus `service/circleai/portfolio.py:397-398` now skip a missing build (`if n`); the 28 Dec file still lists it OPEN at line 349, which has moved. No test found in `service/tests` | |
| RJ05 | NEEDS-OWNER | `circleai/release/ReleasePage.tsx:26,115` show a risks gate; the phrase on the verdict was not traced; needs a live check | |
| RJ12, RK14b | NEEDS-OWNER | Quality block at 390 was never opened; needs Playwright at 390 | |
| RJ17 | OPEN | Board shows a "Releases" bottom sheet with handle and close X; `components/ui/dialog.tsx:66` already floats dialogs at the bottom on a phone, the release picker component was not located | Give the picker dialog a handle bar and a close button under `sm` |
| RJ18 | OPEN | `circleai/release/ReleaseScope.tsx:125` plain `Dialog`, so a short floating card on a phone; board is a full-height sheet with a full-width Save | Add `max-sm:h-[calc(100dvh-2.5rem)]` to `DialogContent` and `max-sm:w-full` to Save (about 3 lines) |
| RK17 | NEEDS-OWNER | Link picker "Searching..." 40 s was Pi load; rerun on an idle Pi | |
| S3-12 | NEEDS-OWNER | 9 nodes under 12 px on Home and My tasks, not located; needs a Pi picture after load | |
| Task slices 1-13 | BUILT-UNSEEN | Tests in `circleai/fixes.test.tsx` (task panel, editor); needs a Neo pass | |
| UA01 | BUILT-UNSEEN | `circleai/components/overlays.tsx:70-76` header is `shrink-0`, Close is the last item, body scrolls and `overflow-x-hidden`. No test found | |
| UA02 | OPEN | Panel hides Owner and Progress columns: same cause as UI13, the panel is a flex sibling so the list narrows | Let the panel overlay the list at 1024 (layout change, more than 30 lines) |
| UA04-06 | NEEDS-OWNER | Panel scroll 10 px, heading ladder, order: `circleai/headingOrder.test.tsx` covers headings only; rest needs a live look | |
| UA20 | BUILT-UNSEEN | `circleai/work/commentMention.test.tsx` and `circleai/fixes.test.tsx:447` ("typing @ offers workspace members") | |
| UB04, UE23 | NEEDS-OWNER | `docs/components/DocEditor.tsx:772-781` sets "Saving..." from `saveState`; when it returns to idle needs a live type-and-wait | |
| UD05, UD18 | BUILT-UNSEEN | `circleai/home/HomePage.tsx:145,150,307,383` use `touch:min-h-control`, `touch:size-11`, `max-sm:w-full`. Not retested | |
| UD08 | BUILT-UNSEEN | `circleai/release/ReleasePage.tsx:25,115` "Open coverage" opens the matrix doc, hidden without a doc id (641a354) | |
| UD10 | BUILT-UNSEEN | Same as UA01 (`circleai/components/overlays.tsx`). Toolbar squeeze behind the peek not read | |
| UD23 | BUILT-UNSEEN | `circleai/work/removeUndo.ts:91` builds one `undoToast` per delete | |
| UE07 | BUILT-UNSEEN | `index.css:835-838` hides `[data-row-menu]` until hover or focus | |
| UE13 | OPEN | 174 of 328 Projects controls are under 44 px at 390; `circleai/phoneTargets.test.ts:7` covers only two classes in `ProjectsPage.tsx` | Add `touch:min-h-control touch:min-w-control` to each Projects control (many controls, more than 30 lines) |
| UE25 | NEEDS-OWNER | 504 under load; rerun `roles run.sh` on an idle Pi | |
| UE26 | NEEDS-OWNER | Same as UE25 | |
| UF03 | NEEDS-OWNER | Should Rebalance look past the visible range (recommend yes) | |
| UF07 | NEEDS-OWNER | Judge the Rebalance dialog against the board | |
| UF11 | NEEDS-OWNER | Judge the Workload team view against the board | |
| UF24 | NEEDS-OWNER | Which date is launch: Home milestone or the Release page (recommend the Release page) | |
| UF32 | BUILT-UNSEEN | Release Build input takes the 44 px touch height (GAPS.md:6025); width at 390 not measured | |
| UG17 | BUILT-UNSEEN | `circleai/work/WorkComment.tsx` has Edit and Delete with Undo (GAPS.md:6042); Delete with Undo not run on the Pi | |
| UG20 | NEEDS-OWNER | What to show when the project has no quality fields | |
| UG21 | NEEDS-OWNER | May a plain member delete another person's task (recommend creator, admin, owner) | |
| UI08 | NEEDS-OWNER | Toast style: one global toast in `ui/sonner.tsx` against the board pill | |
| UI11 | NEEDS-OWNER | Comma as decimal mark in check-ins (recommend yes) | |
| UK12 | NEEDS-OWNER | Thread keeps its own `ThreadHeader` instead of `PanelShell` (owner call); rest built: `chat/components/thread/ThreadHeader.test.tsx`, `MessageListError.tsx` | |
| UM14 | OPEN | Task-field and import controls of 9 to 10 px in Settings at 390 were never checked | Raise the targets with `touch:min-h-control` on those controls (more than 30 lines until they are listed) |
| Who with no cards: empty lane | NEEDS-OWNER | Owner question 9/10 (recommend no; Group by Owner already shows every member) | |
| WG01 | NEEDS-OWNER | `service/circleai/workload.py:21-22` `MAX_PROJECTS = 50`, `MAX_SCAN = 200` probably cause 108 against 6; only Pi data can show it | |
| WG02 | BUILT-UNSEEN | Already FIXED on the Pi per GAPS-STATUS-27-Dec.md (316 and 316); row kept because the grouped GAPS.md row still says UNKNOWN | |
