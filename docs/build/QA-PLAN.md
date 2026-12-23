# QA plan: build order for the top 5

From the review "QA, test plan and release readiness review 22 Dec" in `GAPS.md` (ids 348 to 357). Goal: a QC manager and a project manager can see progress, trust the test plan and know whether it is safe to deploy. Steps 1 to 3 need little code. Step 6 (native test cases and runs) waits until these prove people tag and count.

## 1. Quality kit (small)

- Work: a "Set up quality tracking" action in project settings. It adds statuses In QA (started group), Verified and Reopened, labels Bug and Sev1 to Sev4, and three workspace fields Severity (select), Found in build (text), Environment (select).
- Change the Bug template so it also sets the labels and field values, and adds Expected and Actual headings.
- Touch: `features/settings/pages/TaskFieldsPage.tsx`, `features/tasks/components/ProjectFieldsCard.tsx`, `features/circleai/templates/builtin.ts`.
- Done when: a new task from the Bug template shows Severity and Found in build in the panel, and the board has an In QA column.
- Risk: templates set no field values today. Fields are workspace-wide, so say so in the action.

## 2. Relation types (small)

- Add Tests, Tested by, Caused by, Relates to to the Add relation menu next to Blocked by and Blocks.
- Done when: a bug can show "Caused by" a feature task and the other task shows the reverse.
- Risk: Home counts "Blocked by links"; keep new types out of that count.

## 3. Test plan and test matrix doc templates (small)

- Add "Test plan" (scope, risks, entry and exit criteria, schedule, owners) and "Test matrix" to `features/docs/templates/templates.ts`. The matrix is an inline database: Case, Feature, Platform, Browser, Role, Result (Pass, Fail, Blocked, Not run), Build, Run by, Run on, Evidence (files). Default view grouped by Result with count footer.
- Done when: the template opens with the database built and a pass rate visible in the footer.
- Risk: results live in Docs, not in the project. Put a one-line note in the template.

## 4. Quality block on project Home and Insights (medium)

- Home: open bugs by severity, age of oldest open Sev1 and Sev2, found vs fixed this week.
- Insights: new rules in `insights()` in `service/circleai/portfolio.py`, for example Sev1 open more than 3 days, or Sev1 open with launch inside 14 days.
- Objectives: the "Open bugs at release" key result counts open tasks with label Bug instead of a typed number.
- Touch: `features/circleai/home/HomePage.tsx`, `service/circleai/portfolio.py`, `service/circleai/objectives.py`.
- Done when: tagging a task Sev1 changes the Home block and, past the age limit, adds an Insights row that can be snoozed like the others.
- Risk: counts depend on tagging, which step 1 makes cheap.

## 5. Release readiness gate (medium)

- A checklist on project Home with items tied to counts: test plan exists, Sev1 and Sev2 open = 0, latest run complete, rollback tested. A Go or no-go record in Decisions with named signers and a date.
- Project shows At risk with the reason while an item is red.
- Touch: Decisions page, the "Go or no-go meeting" seed task, Context rule "QA signs off".
- Done when: the gate shows red items, a decision records who signed, and a signed Go with red items shows a warning.
- Risk: start as a visible status, not a hard block.

## After the top 5

Native test case and test run per build (large), requirement coverage (needs it), weekly quality summary, risk register, burn-up, escape rate and flaky tests. See the ranked table in `GAPS.md`.

## Owner decisions 22 Dec

1. "Record go" needs all three sign-offs and "Record no-go" needs one. Until a go is complete the button is disabled and reads "Waiting on Maya Okafor" (the pending name), or "Waiting on 2 sign-offs" for several. The owner sets required signers per project, with a small "Required signers" link beside the sign-off block.
2. Phone Home shows the top 3 attention rows and a "See all" link under the 4 tiles and the verdict line.
3. The weekly summary stays a Docs page and also arrives as a short Inbox notice: what changed, top risk, link "Open the weekly summary".
4. The gate gets its own "Release" project tab, shown only when Quality tracking is on. Home keeps the verdict line that links to Release. The Release tab shows the gate and a "Past decisions" list that links to Decisions.

What this changes for item 4 (Quality block): Home shows the verdict line only, and the tab flag decides whether it appears.

What this changes for item 5 (gate): the decision logic reads the signer list, and the page lives on the Release tab.

Data needed:
- Required signers per project (a list of people, set by the owner).
- A weekly Inbox notice job that writes the 3-line notice and links to the summary doc.
- A Release tab flag on the project, on when Quality tracking is on.
