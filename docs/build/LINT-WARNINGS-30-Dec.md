# Lint warnings, 30 Dec

`bun run lint` (oxlint) on the main checkout: 0 errors, 263 warnings. After one fix, 262 remain.
There are far more than the 10 expected, because oxlint's default rules also run. The rules-of-hooks error is already gone in main.

## Fixed

- `features/workspaces/api.ts:193` unused parameter `_` removed.

## Left, by rule, with a recommendation

| Rule | Count | Where | Recommendation |
| --- | --- | --- | --- |
| react/jsx-key | about 150 | `circleai/preview/Components.tsx`, `preview/Labels.tsx`, `missingProject.test.tsx`, `emptyPayloads.test.tsx`, `headingOrder.test.tsx` | Static preview and test arrays. Add keys, or turn the rule off for `preview/` and `*.test.tsx` in `.oxlintrc.json`. |
| react/only-export-components | about 60 | `shell/icons.tsx:6`, `context/similar.tsx:6`, `MemoryPage.tsx:24`, `SearchPicker.tsx:46`, `LoadStrip.tsx`, `AssignPicker.tsx`, `ViewIcon.tsx`, `labels.tsx`, `pageListWidth.ts`, `codeBlock.tsx` and others | Move non-component exports to a sibling file. Low value, only costs hot reload. |
| react/set-state-in-effect | 8 | `RouteProgress.tsx:15,21`, `WorkloadPage.tsx:126`, `useWorkspaceEvents.ts:48`, `TasksPage.tsx:184`, `HeaderActions.tsx:7`, `CommandPalette.test.tsx:43` | Real behaviour. Fix one by one with a test. |
| react-hooks/exhaustive-deps | 5 | `Palette.tsx:64` (project), `RoadmapPage.tsx:46` (zoom), `useUndoToast.ts:16` (start), `KeyResultPanel.tsx:456` (fresh), `HeaderActions.tsx:7` (no deps) | Not safe to add. These effects run on one change on purpose, so adding the dependency would re-run them. Leave, or add a one-line disable with a reason. |
| react/refs | 8 | `NewProjectPage.tsx:87`, `PullDiffList.tsx:50,53`, `ShortcutProvider.tsx:123,126`, `useRemoveMilestone.ts:19`, `useAutosave.ts:12`, `Record.tsx:176` | Ref read during render. Move the read into an effect or handler. |
| react/static-components | 3 | `docs/editor/BlockSideMenu.tsx:143-145` | Components made during render reset state. Hoist them. |
| react/immutability | 3 | `shortcuts/taskTarget.ts:64,79`, `TasksPage.tsx:303` | Check each, likely a real mutation. |
| react/globals | 2 | `workloadDedupe.test.tsx:17`, `removeUndo.test.tsx:13` | Test files, reassigning an outer variable. Leave. |
| react/purity | 2 | `PageLinkDialog.tsx:65` (Date.now in render), `ObjectivesPage.tsx:253` | Move the time read to state or an effect. |
| react/incompatible-library | 5 | `ThreadList.tsx:114`, `TaskList.tsx:199`, `TeamLoadBlock.tsx:22`, `TaskBoard.tsx:430`, `VirtualList.tsx:19` | TanStack virtual and table, compiler note only. Leave. |
| eslint/no-unused-expressions | 2 | `ProjectsPage.tsx:225`, `ObjectivesPage.tsx:95` | ProjectsPage is owned by others. Check `a && b()` style statements, turn into `if`. |
| eslint/no-unused-vars | 1 | `WorkPage.tsx:633` (`_` in a rest-omit) | Intended. Set `ignoreRestSiblings` or leave. |
| react/no-this-alias | 6 | `useWorkspaceEvents.test.tsx` | Test mocks. Leave. |
| typescript/no-non-null-asserted-optional-chain | 1 | `PortfolioTimeline.tsx:39` | Remove the `!`, handle undefined. Needs a look at the data. |
| react-hooks `LeadStack.tsx:41`, `PageEditor` | 1 | complex dependency expression | Owned by others. |
| TDZ access | 3 | `WorkPage.tsx:252-253` | Variable read before init inside a closure. Check, may be a real bug. |

Counts are approximate, taken from one run. Run `bun run lint` for exact lines.

## After CM

Count went from 140 to 134 warnings (`bun run lint`, one run).

Fixed:

| Rule | File | Fix |
| --- | --- | --- |
| react/purity | `docs/components/PageLinkDialog.tsx` | `Date.now()` read once in a `useState` initializer, so "Edited {when}" holds still while the dialog is open. New `PageLinkDialog.test.tsx` |
| no-unused-expressions | `planning/ObjectivesPage.tsx` | ternary used as a statement became `if / else` |
| no-unused-expressions | `workload/TeamLoadBlock.tsx` | same |
| react/globals | `work/removeUndo.test.tsx`, `workload/workloadDedupe.test.tsx` | the test probe now writes its outer variable in an effect, not in render |
| exhaustive-deps | `palette/Palette.tsx:64` | effect keys on `openProjectId`, the same value it already used |

No-unused-vars: the only one left is `WorkPage.tsx:633`, which this batch was told not to touch.

Not fixed, exhaustive-deps:

| File | Reason |
| --- | --- |
| `home/undoToast.tsx:16` | `start` and `stop` are new functions each render. Adding them would restart the Undo timer on every render. Needs refs or `useEffectEvent` |
| `roadmap/RoadmapPage.tsx:48` | adding `zoom` would reset a zoom the user just picked if the address has not caught up yet. Needs a test of the address round trip first |
| `shell/HeaderActions.tsx:7` | no dependency list on purpose: the slot node may appear after the first render. Switch to a callback ref, not `[]` |
| `planning/LeadStack.tsx:41`, `planning/KeyResultPanel.tsx:456` | owned by another batch |

Not fixed, only-export-components (80). Each fix is the same move: put the non-component exports (constants, hooks, helpers, variants) in a new sibling `.ts` file and import them back. Top 10 files:

| Warnings | File | Plan |
| --- | --- | --- |
| 4 | `work/LoadStrip.tsx` | move `standingWord`, `loadText`, `whoHint`, `shortName` to `loadText.ts` |
| 4 | `shell/Rail.tsx` | move `tileInk`, `TILE_HUES`, `pinColors`, `tileColor` to `railTiles.ts` |
| 3 | `views/components/ViewIcon.tsx` | move `VIEW_ICONS`, `VIEW_ICON_NAMES`, `VIEW_COLORS` to `viewIcons.ts` |
| 3 | `work/groupBy.tsx` | move `groupTasks`, `ownerGroups`, `nextGroup` to `groupBy.ts`, keep `GroupMenu` in the `.tsx` |
| 3 | `work/AssignPicker.tsx` | move `LoadScopeContext`, `loadOf`, `assignOptions` to `assignHelpers.ts` |
| 3 | `planning/ProjectCard.tsx` | move `CARD`, `placeCard`, `flagText`, `finePointer` to `projectCard.ts` |
| 3 | `app/shell/pageListWidth.tsx` | move the range type, `PAGE_LIST_WIDTH`, `NAV_WIDTH`, `useSidebarWidth` to `pageListWidth.ts` |
| 2 | `tasks/newTask.tsx` | move `useOpenNewTask`, `useCreateTaskDefaults` to `newTask.ts` |
| 2 | `docs/editor/codeBlock.tsx` | move `codeBlockOptions` to `codeBlockOptions.ts` |
| 2 | `docs/database/cells/CellEditor.tsx` | move `usePopoverClose`, `withNewOption` to `cellEditing.ts` |

Next in line: `components/ui/badge.tsx` and `button.tsx` export `badgeVariants` and `buttonVariants` next to the component. Move them to `badgeVariants.ts` and `buttonVariants.ts`. Many files import them, so do it in one batch with an import sweep.
