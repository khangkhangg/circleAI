# Playwright spec for 3ee03b0 (31 Dec)

File: `e2e/playwright/zz-verify-3ee03b0.spec.js`. It reuses the helpers and selectors of `zz-verify-6abc02a.spec.js`. Test data is named `PW test 2026-12-31 ...` and removed at the end. Pictures go to `docs/build/shots-pi/2026-12-31-pw-3ee03b0/`.

Run all cases, or one case with `ONLY`:

    sh e2e/playwright/run.sh owner zz-verify-3ee03b0.spec
    ONLY=sticky-height sh e2e/playwright/run.sh owner zz-verify-3ee03b0.spec

Set `PW_BASE` to the Pi address. Each case prints one `EA <case> PASS|FAIL|NOT TESTED <details>` line. Only run it when no other browser agent is using the Pi.

| Case | What it checks |
| --- | --- |
| `alignment-title-cards` | Title has "projects serve an objective", 4 cards, each 80 px or less at 1440 |
| `alignment-tree` | Tree items with aria-level 1 to 4, collapse a parent, Not aligned group still visible |
| `alignment-scope-period` | Period menu lists only quarters, no Month, Year or Table |
| `alignment-filters` | Objectives and Team filters narrow the tree, URL gets `objective=` and `team=` |
| `alignment-map` | At 1280 the Map toggle shows 3 columns, at 390 the toggle is absent |
| `alignment-panel-widths` | Panel 440 px at 1440, 400 px at 1200, overlay at 1000 |
| `sticky-height` | Projects sticky block 120 px or less at 1440, 1280, 1024, 768 with 0 and 1 objective chip |
| `dropdown-labels` | Select triggers show 6 or more visible characters, not clipped, at 1024 and 768 |
| `no-objective-counts` | Count line total, headline total and "No objective" menu count agree |
| `docs-click-below` | Click below the last block puts focus in the editor, `c` then `Dependencies` opens no New task dialog |
| `work-toolbar-390` | Work toolbar `scrollWidth <= clientWidth` at 390 and 360, no page sideways scroll |
| `chat-menu-390` | Chat menu rows are 44 px or more at 390 |
| `home-empty-while-loading` | No "No key results to look back on yet" text while a skeleton shows (API slowed 1.5 s) |
| `insights-load` | Seconds to the summary sentence (up to 25 s), rows 50 or fewer before Show more |

Known guesses, not checked on the live app: the Map toggle name `Map`, the Period and Team comboboxes named by label, the `#not-aligned` id, and the panel being an `aside`. If a case says FAIL with null values, fix the selector first.
