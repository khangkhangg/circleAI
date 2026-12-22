import type { ReactNode } from 'react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { focusRing } from '../shell/Sidebar'
import { CalendarIcon, CheckIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, DocIcon, DoneIcon, MoreIcon, PlusIcon, UndoIcon } from '../shell/icons'
import { AiBadge, Avatar, MenuButton, ProgressBar, StatusBadge, moveInBar, type BadgeKind } from './labels'
import { rowState, StatusButton, type TaskStatus } from './lists'
import { t } from '@/features/circleai/i18n'

const owner = (name?: string) => (name ? <span className="flex min-w-0 items-center gap-2"><Avatar name={name} /><span className="truncate narrow-list:sr-only">{name}</span></span> : null)

/** The one way a person is drawn in a table: avatar, then the name (the name is for readers only on a phone). */
export function Person({ name, className }: { name?: string; className?: string }) {
  return name ? <span className={cn('flex min-w-0 items-center gap-2', className)}><Avatar name={name} /><span className="truncate max-md:sr-only">{name}</span></span> : null
}

export interface FeatureData { name: string; owner?: string; done: number; total: number; badge?: BadgeKind; blocked?: number; reason?: string }

/** C46: a tree row with a chevron, the reason when at risk, and a progress bar. The due cell stays empty. */
export function FeatureRow({ feature, open, onToggle, onOpen, onAdd, selected, className, grid = 'grid-cols-(--task-columns)', dueCell, moves }: { moves?: ReactNode; feature: FeatureData; open: boolean; onToggle?: () => void; onOpen?: () => void; onAdd?: () => void; selected?: boolean; className?: string; grid?: string; dueCell?: boolean }) {
  return (
    <div role="row" tabIndex={-1} onClick={onOpen} className={cn('group', rowState(selected), grid, onOpen && 'cursor-pointer', className)}>
      <span className="flex justify-center">
        <button type="button" data-fold aria-expanded={open} aria-label={`${open ? t('Collapse') : t('Expand')} ${feature.name}`} onClick={(event) => { event.stopPropagation(); onToggle?.() }} className={cn('inline-flex size-control items-center justify-center rounded-md', focusRing)}>{open ? <ChevronDownIcon /> : <ChevronRightIcon />}</button>
      </span>
      <span className="flex min-w-0 items-center gap-2">
        <DocIcon />
        <button type="button" className={cn('truncate rounded-sm text-left font-medium max-md:whitespace-normal', focusRing, feature.badge === 'done' && 'text-muted-foreground')}>{feature.name}</button>
        {feature.blocked ? <StatusBadge kind="blocked">{t('Blocked {blocked}', { blocked: feature.blocked })}</StatusBadge> : feature.badge ? <StatusBadge kind={feature.badge} /> : null}
        {feature.reason ? <span className="truncate text-sm text-muted-foreground">{feature.reason}</span> : null}{moves}
      </span>
      <span className="min-w-0 max-md:hidden narrow-list:hidden">{owner(feature.owner)}</span>
      {dueCell ? <span className="max-md:hidden" /> : null}
      <span className="flex items-center justify-between gap-2 narrow-list:hidden">
        {feature.total ? <><ProgressBar done={feature.done} total={feature.total} count={false} className="w-12 narrow-list:hidden" /><span className="whitespace-nowrap tabular-nums text-muted-foreground">{t('{done} of {total} sub-tasks', { done: feature.done, total: feature.total })}</span></> : <span className="text-muted-foreground">{t('No tasks yet')}</span>}
        {onAdd ? <Button variant="ghost" size="icon" aria-label={t('Add task to {name}', { name: feature.name })} onClick={(event) => { event.stopPropagation(); onAdd() }}><PlusIcon /></Button> : null}
      </span>
    </div>
  )
}

/** C47: a box, the title and a More menu. Another owner shows as an avatar. */
export function SubtaskRow({ title, done, owner: who, due, onToggle, actions, className, moreClass }: { title: string; done: boolean; owner?: string; due?: string; onToggle?: (done: boolean) => void; actions?: [string, () => void][]; className?: string; moreClass?: string }) {
  return (
    <div className={cn('flex min-h-row items-center gap-3 border-b border-border px-3', className)}>
      <Checkbox aria-label={title} checked={done} onCheckedChange={onToggle} disabled={!onToggle} />
      <span className={cn('min-w-0 flex-1 truncate', done && 'text-muted-foreground')}>{title}</span>
      {due ? <span className="shrink-0 rounded-md bg-hover px-2 text-xs tabular-nums text-muted-foreground">{due}</span> : null}
      {who ? <Avatar name={who} /> : null}
      {actions ? (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('More for {title}', { title })} className={moreClass}><MoreIcon /></Button>} />
          <DropdownMenuContent align="end">{actions.map(([label, run]) => <DropdownMenuItem key={label} onClick={run}>{t(label)}</DropdownMenuItem>)}</DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  )
}

export function AddSubtask({ onAdd }: { onAdd?: (title: string) => void }) {
  return (
    <form className="group flex items-center gap-3 border-b border-border px-3 py-1" onSubmit={(event) => { event.preventDefault(); const field = event.currentTarget.elements.namedItem('title') as HTMLInputElement; if (field.value.trim()) onAdd?.(field.value.trim()); field.value = '' }}>
      <PlusIcon /><Input className="min-w-0 flex-1 border-0 bg-transparent" name="title" aria-label={t('Add sub-task')} placeholder={t('Add sub-task')} />
      <span className="hidden shrink-0 text-xs text-muted-foreground group-focus-within:inline">{t('Enter to add')}</span>
    </form>
  )
}

export interface LinkedTask { id: string; title: string; status: TaskStatus; owner?: string; due?: string; warning?: string }

/** D236: under Sub-tasks. A link never changes a status or a count. */
export type LinkSide = 'blocked_by' | 'blocks' | 'tests' | 'tested_by' | 'caused_by' | 'causes'

export function LinkedTasks({ blockedBy, blocks, extra = {}, onRemove, onAdd }: { blockedBy: LinkedTask[]; blocks: LinkedTask[]; extra?: Partial<Record<LinkSide, LinkedTask[]>>; onRemove?: (task: LinkedTask) => void; onAdd?: (side: LinkSide) => void }) {
  const groups = ([['Blocked by', 'blocked_by', blockedBy], ['Blocks', 'blocks', blocks], ['Caused by', 'caused_by', extra.caused_by ?? []], ['Causes', 'causes', extra.causes ?? []], ['Tests', 'tests', extra.tests ?? []], ['Tested by', 'tested_by', extra.tested_by ?? []]] as const)
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium text-muted-foreground">{t('Linked tasks')}</h3>
      {onAdd && groups.every(([, , tasks]) => !tasks.length) ? (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" className="self-start" />}><PlusIcon />{t('Add relation')}</DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => onAdd('blocked_by')}>{t('Blocked by')}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAdd('blocks')}>{t('Blocks')}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAdd('caused_by')}>{t('Caused by')}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAdd('causes')}>{t('Causes')}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAdd('tests')}>{t('Tests')}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAdd('tested_by')}>{t('Tested by')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <>
      {groups.filter(([, side, tasks]) => side === 'blocked_by' || side === 'blocks' || tasks.length > 0 || onAdd).map(([label, side, tasks]) => (
        <div key={side}>
          <h4 className="text-sm text-muted-foreground">{t(label)}</h4>
          {tasks.map((task) => (
            <div key={task.id} className="flex min-h-row items-center gap-2 border-b border-border">
              <StatusButton status={task.status} />
              <span className="flex min-w-0 flex-1 flex-col"><span className="truncate">{task.title}</span>{task.warning ? <span><StatusBadge kind="overdue">{task.warning}</StatusBadge></span> : null}</span>
              {task.owner ? <Avatar name={task.owner} /> : null}
              <span className="tabular-nums">{task.due}</span>
              {onRemove ? <Button variant="ghost" size="icon" aria-label={t('Remove link to {title}', { title: task.title })} onClick={() => onRemove(task)}><CloseIcon /></Button> : null}
            </div>
          ))}
          {onAdd ? <Button variant="ghost" onClick={() => onAdd(side)}><PlusIcon />{t('Add link')}</Button> : null}
        </div>
      ))}
        </>
      )}
    </section>
  )
}

/** C49: 1 changed date or scope line, 3 rows at most, no primary button. */
export function ChangeReceipt({ title, from, to, later, by, told, notChanged, onUndo, tell, undone, onRestore }: { title: string; from?: string; to?: string; later?: string; by?: string; told?: ReactNode; notChanged?: string; onUndo?: () => void; tell?: { label: string; onClick?: () => void }; undone?: string; onRestore?: () => void }) {
  const toldRow = told ? <div className="flex items-center gap-4 border-t border-border p-3 text-sm"><span className="w-24 text-muted-foreground">{t('Told')}</span><span className="flex-1">{told}</span>{tell ? <Button variant="outline" onClick={tell.onClick}>{t(tell.label)}</Button> : null}</div> : null
  return (
    <div className="w-full max-w-3xl rounded-lg border border-border bg-surface">
      {undone ? (
        <div className="flex items-center gap-3 p-3"><UndoIcon /><span className="flex-1">{undone}</span><Button variant="ghost" onClick={onRestore}>{t('Restore')}</Button></div>
      ) : (
        <div className="flex items-center gap-3 p-3">
          <DoneIcon className="text-ok" />
          <div className="min-w-0 flex-1">
            <p><span className="font-semibold">{title}</span>{from ? <> <span className="text-muted-foreground">{from}</span> {t('to')} <span className="font-semibold">{to}</span></> : null}{later ? <span className="ml-2 text-sm text-muted-foreground">{later}</span> : null}</p>
            {by ? <p className="text-sm text-muted-foreground">{by}</p> : null}
          </div>
          <Button variant="outline" onClick={onUndo}><UndoIcon />{t('Undo')}</Button>
        </div>
      )}
      {toldRow}
      {notChanged ? <div className="flex gap-4 border-t border-border p-3 text-sm"><span className="w-24 text-muted-foreground">{t('Not changed')}</span><span className="flex-1">{notChanged}</span></div> : null}
    </div>
  )
}

export interface DisplayRow { label: string; value: string; note?: string; disabled?: boolean; direction?: boolean }

/** C50: 320 px under the Display button. */
export function DisplayPanel({ rows, emptyGroups, onEmptyGroups, properties, onRow, onProperty }: { rows: DisplayRow[]; emptyGroups: boolean; onEmptyGroups?: (on: boolean) => void; properties: [string, boolean][]; onRow?: (label: string) => void; onProperty?: (name: string) => void }) {
  return (
    <div className="flex w-80 flex-col gap-2 rounded-lg border border-border bg-surface p-3 text-sm shadow-float">
      {rows.map((row) => (
        <div key={row.label} className="flex flex-wrap items-center gap-x-3">
          <span className="w-24 shrink-0 text-muted-foreground">{t(row.label)}</span>
          <MenuButton aria-label={t(row.label)} disabled={row.disabled} onClick={() => onRow?.(row.label)} className={cn('min-w-0 flex-1', row.disabled && 'text-disabled')}>{row.value}</MenuButton>
          {row.direction ? <Button variant="ghost" size="icon" aria-label={t('Direction')}>&darr;</Button> : null}
          {row.note ? <span className="w-full pl-27 text-muted-foreground">{row.note}</span> : null}
        </div>
      ))}
      <label className="flex min-h-control items-center justify-between">{t('Show empty groups')}<Switch checked={emptyGroups} onCheckedChange={onEmptyGroups} /></label>
      <span className="text-muted-foreground">{t('Properties')}</span>
      <div className="flex flex-wrap gap-2">
        {properties.map(([name, on]) => (
          <button key={name} type="button" aria-pressed={on} onClick={() => onProperty?.(name)} className={cn('inline-flex h-control items-center gap-1 rounded-md border px-2', focusRing, on ? 'border-foreground' : 'border-control-edge text-muted-foreground')}>{on ? <CheckIcon /> : null}{name}</button>
        ))}
      </div>
    </div>
  )
}

/** C51: field, operator, value and remove in 1 edge. */
export function ConditionChip({ field, value, onRemove, valueClass }: { field: string; value: string; onRemove?: () => void; valueClass?: string }) {
  return (
    <span className="inline-flex h-control items-center divide-x divide-border rounded-md border border-control-edge bg-surface text-sm">
      <span className="px-2 text-muted-foreground">{field}</span><span className="px-2 text-muted-foreground">{t('is')}</span>
      <button type="button" className={cn('h-full px-2 hover:bg-hover', focusRing, valueClass)}>{value}</button>
      <button type="button" aria-label={t('Remove {field}', { field })} onClick={onRemove} className={cn('h-full px-2', focusRing)}><CloseIcon /></button>
    </span>
  )
}

export interface CardData { title: string; severity?: string; status: TaskStatus; ai?: boolean; owner?: string; feature?: string; due?: string; subtasks?: string; overdue?: string; priority?: string; waitsOn?: number; blocks?: number; waiting?: string }

/** C52: status and avatar, then the title, then the feature and date. */
export function BoardItem({ card, onOpen, onStatus, selected, className, titleClass, statusSlot }: { card: CardData; onOpen?: () => void; onStatus?: () => void; selected?: boolean; className?: string; titleClass?: string; statusSlot?: ReactNode }) {
  return (
    <div onClick={onOpen} className={cn('flex w-full flex-col gap-1 rounded-lg border p-2 text-left', selected ? 'border-primary bg-selected' : 'border-border bg-surface', onOpen && 'cursor-pointer hover:bg-hover', className)}>
      <div className="flex items-start gap-1">
        {statusSlot ?? <StatusButton status={card.status} onClick={onStatus} />}
        <button type="button" className={cn('min-w-0 flex-1 rounded-sm py-1 text-left', focusRing, card.status === 'done' && 'text-muted-foreground', titleClass)}>{card.title}</button>
        <span className="flex min-h-control items-center gap-1 text-xs text-muted-foreground">{card.priority}{card.owner ? <Avatar name={card.owner} /> : null}</span>
      </div>
      {card.waiting ? <p className="text-sm text-muted-foreground">{card.waiting}</p> : null}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        {card.severity ? <span className="rounded-full bg-warn-tint px-2 text-xs font-medium text-warn">{card.severity}</span> : null}{card.feature ? <span className="max-w-full truncate">{card.feature}</span> : null}
        {card.due ? <span className="inline-flex items-center gap-1 whitespace-nowrap"><CalendarIcon className="size-3" />{card.due}</span> : null}
        {card.subtasks ? <span className="whitespace-nowrap">{card.subtasks}</span> : null}
        {card.ai ? <AiBadge /> : null}
      </div>
      {card.overdue ? <span><StatusBadge kind="overdue">{card.overdue}</StatusBadge></span> : null}
      {card.waitsOn || card.blocks ? <span className="flex gap-2">{card.waitsOn ? <AiBadge>{t('Waits on {waitsOn}', { waitsOn: card.waitsOn })}</AiBadge> : null}{card.blocks ? <AiBadge>{t('Blocks {blocks}', { blocks: card.blocks })}</AiBadge> : null}</span> : null}
    </div>
  )
}

/** C53: a range bar. Places are percents of the row. */
export function TimelineBar({ from, width, late, done, grips }: { from: number; width: number; late?: boolean; done?: boolean; grips?: boolean }) {
  return (
    <svg className="h-6 w-full" aria-hidden="true">
      <rect x={`${from}%`} y="4" width={`${width}%`} height="16" rx="3" className={cn('fill-surface', late ? 'stroke-destructive' : done ? 'stroke-control-edge' : 'stroke-foreground')} />
      {grips ? <><rect x={`${from}%`} y="4" width="4" height="16" className="fill-foreground" /><rect x={`${from + width}%`} y="4" width="4" height="16" className="fill-foreground" /></> : null}
    </svg>
  )
}

/** C54: pinned to the bottom centre of the list while rows are selected. */
export function SelectionBar({ count, actions, onClear, ordering, focus, extras }: { count: number; actions: [string, ((() => void) | [string, () => void][])?][]; onClear?: () => void; ordering?: boolean; focus?: string; extras?: Record<string, ReactNode> }) {
  return (
    <div role="toolbar" aria-label={t('Selection')} onKeyDown={moveInBar} className="flex w-fit items-center gap-1 rounded-lg border border-border bg-surface p-1 pl-3 shadow-float">
      <span className="mr-2 font-medium">{t('{count} selected', { count })}</span>
      {ordering ? <><Button variant="ghost" size="icon" aria-label={t('Move up')}>&uarr;</Button><Button variant="ghost" size="icon" aria-label={t('Move down')}>&darr;</Button></> : null}
      {actions.map(([label, run]) => {
        const button = <Button key={label} variant="ghost" onClick={Array.isArray(run) ? undefined : run} className={label === focus ? 'shadow-focus' : undefined}>{t(label)}<ChevronDownIcon /></Button>
        if (!Array.isArray(run)) return button
        return <DropdownMenu key={label}><DropdownMenuTrigger render={button} /><DropdownMenuContent>{extras?.[label]}{run.map(([name, pick]) => <DropdownMenuItem key={name} onClick={pick}>{name}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
      })}
      <Button variant="ghost" onClick={onClear}>{t('Clear')}</Button>
    </div>
  )
}
