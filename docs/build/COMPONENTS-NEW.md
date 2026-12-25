# New shared components

All live in `base/apps/web/src/components/ui/`. Motion tokens come from `index.css` (`--dur-base`, `--ease-out`). Reduced motion turns every slide and fade off.

## PanelShell

Props: `label`, `crumb?`, `primary?`, `menu?`, `footer?`, `phone?`, `onClose`, `onExpand?`, `children`, `className?`.

Keyboard: Tab reaches Expand (only when `onExpand` is set) and Close. Escape handling stays in `SidePanel`.

Aria: Expand and Close buttons use `t('Expand panel')` and `t('Close panel')`. `label` names the panel.

Motion: `animate-panel-enter` (`--dur-base`, `--ease-out`). On phone it is a full sheet with 44 px controls.

```tsx
<PanelShell label={kr.name} onClose={close} onExpand={open} primary={<Button>Save</Button>}>
  <PropertyRow label="Owner" ... />
</PanelShell>
```

Replace next in: `src/features/circleai/planning/KeyResultPanel.tsx` (already uses it), `src/features/circleai/planning/ObjectivesPage.tsx`, `src/features/circleai/planning/ProjectsPage.tsx`, `src/features/circleai/planning/ProjectModal.tsx`, `src/features/circleai/work/ItemPage.tsx`, `src/features/circleai/inbox/InboxPage.tsx`, `src/features/circleai/workload/MemberPanel.tsx`, `src/features/circleai/preview/Overlays.tsx`.

## NumberStepper

Props: `value`, `onChange`, `label`, `step=1`, `min`, `max`, `unit?`, `className?`.

Keyboard: ArrowUp and ArrowDown change by `step`. Enter commits typed text. Blur commits. Values clamp to `min` and `max`.

Aria: group named by `label`. Buttons are named `Decrease {label}` and `Increase {label}` and disable at the limits. These two names are not yet wrapped in `t()`.

Motion: none.

```tsx
<NumberStepper label="Capacity" value={hours} onChange={setHours} min={0} max={80} unit="h" />
```

Replace next in: `src/features/circleai/workload/CapacityDialog.tsx`, `src/features/circleai/planning/ProjectModal.tsx`, `src/features/circleai/planning/ObjectivesPage.tsx`, `src/features/circleai/work/KitFields.tsx`, `src/features/tasks/components/RecurrenceEditor.tsx`, `src/features/admin/pages/AdminLimitsPage.tsx`.

## SegmentedControl

Props: `options` (`{ value, label, dot? }[]`), `value`, `onValueChange`, `label`, `className?`.

Keyboard: one Tab stop. Arrow keys move and wrap, Home and End jump to the first and last option.

Aria: `role="radiogroup"` named by `label`, each option is `role="radio"` with `aria-checked`. Only the active option is in the tab order.

Motion: the thumb slides with `transition-transform`, `--dur-base`, `--ease-out`.

```tsx
<SegmentedControl label="Range" value={range} onValueChange={setRange}
  options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }]} />
```

Replace next in: `src/features/circleai/home/ScopeSection.tsx`, `src/features/circleai/memory/MemoryPage.tsx`, `src/features/circleai/decisions/DecisionsPage.tsx`, `src/features/circleai/context/ContextPage.tsx`, `src/features/circleai/settings/WorkspaceCard.tsx`, `src/features/circleai/planning/PortfolioTimeline.tsx`, `src/features/circleai/work/WorkPage.tsx`.

## PropertyRow

Props: `label`, `children` (read view), `renderEditor`, `onSave?`, `onCancel?`, `readOnly?`, `className?`.

Keyboard: Enter or Space on the value opens the editor. Enter saves, Escape cancels and stays inside the row. Leaving the row saves.

Aria: the value button is named by `label`. The "Saved" chip is `role="status"`.

Motion: the chip uses `animate-tick` and clears after 1.5 s. The label column is `--panel-label` (6rem).

```tsx
<PropertyRow label="Due" renderEditor={() => <DateInput ... />} onSave={save}>{dueText}</PropertyRow>
```

Replace next in: `src/features/circleai/planning/KeyResultPanel.tsx` (already uses it), `src/features/circleai/work/ItemPage.tsx`, `src/features/circleai/work/KitFields.tsx`, `src/features/circleai/planning/ProjectModal.tsx`, `src/features/circleai/planning/ProjectsPage.tsx`, `src/features/circleai/inbox/InboxPage.tsx`.

## InlineEditableTitle

Props: `value`, `onSave`, `label='Title'`, `placeholder?`, `className?`.

Keyboard: Enter saves, Escape reverts, blur saves. An empty or unchanged title does not call `onSave`.

Aria: the input is named by `label`.

Motion: hover background only.

```tsx
<InlineEditableTitle label={t('Name')} value={item.name} onSave={(name) => apply({ name })} />
```

Replace next in (headings using `text-xl font-semibold`): `src/features/circleai/work/ItemPage.tsx`, `src/features/circleai/planning/ProjectModal.tsx`, `src/features/circleai/planning/ObjectivesPage.tsx`, `src/features/circleai/planning/ProjectsPage.tsx`, `src/features/circleai/work/WorkPage.tsx`.
