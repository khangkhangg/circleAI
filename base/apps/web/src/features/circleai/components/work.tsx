import { Pill } from '@/components/common/Pill'
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { focusRing } from '../shell/Sidebar'
import { CalendarIcon, CheckIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, DocIcon, DoneIcon, MoreIcon, PlusIcon, UndoIcon } from '../shell/icons'
import { TypeIcon } from './TypeIcon'
import { AiBadge, Avatar, MenuButton, ProgressBar, StatusBadge, moveInBar, type BadgeKind } from './labels'
import { rowState, StatusButton, type TaskStatus } from './lists'
import { PANEL_HEADING } from './SectionTitle'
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
    <div role="row" tabIndex={-1} onClick={onOpen} className={cn('group h-row', rowState(selected), grid, onOpen && 'cursor-pointer', className)}>
      <span className="flex justify-center">
        <button type="button" data-fold aria-expanded={open} aria-label={`${open ? t('Collapse') : t('Expand')} ${feature.name}`} onClick={(event) => { event.stopPropagation(); onToggle?.() }} className={cn('inline-flex size-control items-center justify-center rounded-md', focusRing)}>{open ? <ChevronDownIcon /> : <ChevronRightIcon />}</button>
      </span>
      <span className="flex min-w-0 items-center gap-2">
        <DocIcon />
        <button type="button" title={feature.name} className={cn('min-w-36 truncate touch:min-h-11 touch:py-3 rounded-sm text-left font-medium max-md:whitespace-normal', focusRing, feature.badge === 'done' && 'text-muted-foreground')}>{feature.name}</button>
        {feature.blocked ? <StatusBadge kind="blocked">{t('Blocked {blocked}', { blocked: feature.blocked })}</StatusBadge> : feature.badge ? <StatusBadge kind={feature.badge} /> : null}
        {feature.reason ? <span className="truncate text-sm text-muted-foreground">{feature.reason}</span> : null}{moves}
      </span>
      <span className="min-w-0 max-md:hidden narrow-list:hidden">{owner(feature.owner)}</span>
      {dueCell ? <span className="max-md:hidden" /> : null}
      <span className="flex min-w-0 items-center justify-between gap-2 narrow-list:hidden">
        {feature.total ? <><ProgressBar done={feature.done} total={feature.total} count={false} className="w-12 shrink-0 narrow-list:hidden" /><span className="truncate tabular-nums text-muted-foreground">{t('{done} of {total} sub-tasks', { done: feature.done, total: feature.total })}</span></> : <span className="whitespace-nowrap text-muted-foreground">{t('No tasks yet')}</span>}
        {onAdd ? <Button variant="ghost" size="icon" aria-label={t('Add task to {name}', { name: feature.name })} onClick={(event) => { event.stopPropagation(); onAdd() }}><PlusIcon /></Button> : null}
      </span>
    </div>
  )
}

/** C47: a box, the title and a More menu. Another owner shows as an avatar. */
export function SubtaskRow({ title, done, owner: who, due, onToggle, actions, className, moreClass }: { title: string; done: boolean; owner?: string; due?: string; onToggle?: (done: boolean) => void; actions?: [string, () => void][]; className?: string; moreClass?: string }) {
  return (
    <div className={cn('flex min-h-row items-center gap-3 border-b border-border px-3 touch:min-h-11', className)}>
      <Checkbox aria-label={title} className="size-5 after:-inset-x-2 after:-inset-y-1 touch:after:-inset-3" checked={done} onCheckedChange={onToggle} disabled={!onToggle} />
      <span className={cn('strike-fade min-w-0 flex-1 truncate', done && 'is-done text-muted-foreground')}>{title}</span>
      {due ? <Pill className="tabular-nums">{due}</Pill> : null}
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

export interface LinkedTask { id: string; title: string; status: TaskStatus; owner?: string; due?: string; warning?: string; taskId?: string }

/** D236: under Sub-tasks. A link never changes a status or a count. */
export type LinkSide = 'blocked_by' | 'blocks' | 'tests' | 'tested_by' | 'caused_by' | 'causes'

const LINKS_SHOWN = 5;
const LINKS_KEY = 'circleai.linked.open';

function savedLinksOpen(): boolean | undefined {
  try {
    const saved = localStorage.getItem(LINKS_KEY);
    return saved === null ? undefined : saved === '1';
  } catch {
    return undefined;
  }
}

function narrowScreen() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 639px)').matches;
}

/** LT1: one list with a count, one Add link menu, 5 rows then "Show more", collapsible and remembered. Narrow: starts collapsed over 3 links, bottom sheet menu, type label at the row end. */
function subscribeNarrow(listener: () => void) {
  const media = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 639px)') : null
  media?.addEventListener?.('change', listener)
  return () => media?.removeEventListener?.('change', listener)
}

function useNarrow() {
  return useSyncExternalStore(subscribeNarrow, narrowScreen, () => false)
}

function LinkSheet({ items, onPick, onClose }: { items: [string, LinkSide][]; onPick: (side: LinkSide) => void; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <button type="button" aria-label={t('Close')} className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div role="dialog" aria-label={t('Add link')} className="relative rounded-t-xl bg-background p-2 pb-4 shadow-lg">
        {items.map(([label, side]) => <button key={side} type="button" className="flex min-h-11 w-full items-center rounded-md px-3 text-left text-sm hover:bg-hover" onClick={() => onPick(side)}>{t(label)}</button>)}
      </div>
    </div>
  )
}

export function LinkedTasks({ loading = false, blockedBy, blocks, extra = {}, onRemove, onAdd, onOpen, statusSlot, menuOpen = false, onMenuOpenChange = () => {} }: { loading?: boolean; blockedBy: LinkedTask[]; blocks: LinkedTask[]; extra?: Partial<Record<LinkSide, LinkedTask[]>>; onRemove?: (task: LinkedTask) => void; onAdd?: (side: LinkSide) => void; onOpen?: (task: LinkedTask) => void; statusSlot?: (task: LinkedTask) => ReactNode; menuOpen?: boolean; onMenuOpenChange?: (open: boolean) => void }) {
  const groups = [['Blocked by', 'blocked_by', blockedBy], ['Blocks', 'blocks', blocks], ['Tests', 'tests', extra.tests ?? []], ['Tested by', 'tested_by', extra.tested_by ?? []], ['Caused by', 'caused_by', extra.caused_by ?? []], ['Causes', 'causes', extra.causes ?? []]] as const
  const rows = groups.flatMap(([label, side, tasks]) => tasks.map((task, index) => ({ label, side, task, first: index === 0 })))
  const narrow = useNarrow()
  const addGroups = groups.filter(([, side]) => side !== 'causes' && side !== 'tested_by') // the other task shows the reversed label
  const [pref, setPref] = useState(savedLinksOpen)
  const [all, setAll] = useState(false)
  const open = pref ?? (rows.length > 0 && !(narrow && rows.length > 3))
  const toggle = () => {
    setPref(!open)
    try { localStorage.setItem(LINKS_KEY, open ? '0' : '1'); } catch { /* storage off: the choice lasts until reload */ }
  }
  const shown = all ? rows : rows.slice(0, LINKS_SHOWN)
  const lead = rows[0]
  const more = rows.length - 1
  const summary = lead ? (more > 0 ? t('{first} and {n} more', { first: `${t(lead.label)} ${lead.task.title}`, n: more }) : `${t(lead.label)} ${lead.task.title}`) : ''
  return (
    <section className="flex flex-col gap-2">
      <div className="flex min-h-row items-center gap-1">
        <button type="button" aria-expanded={open} aria-label={open ? t('Collapse') : t('Expand')} onClick={toggle} className={cn('inline-flex size-control items-center justify-center rounded-md', focusRing)}>{open ? <ChevronDownIcon /> : <ChevronRightIcon />}</button>
        <h3 className={PANEL_HEADING}>{t('Linked tasks')}</h3>
        
        {rows.length ? <span className="text-sm tabular-nums text-muted-foreground">{rows.length}</span> : null}
        {!open && summary ? <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{summary}</span> : null}
      </div>
      {loading ? <Skeleton className="h-8 w-full" /> : null}
      {onAdd && narrow && menuOpen ? <LinkSheet items={addGroups.map(([label, side]) => [label, side])} onClose={() => onMenuOpenChange(false)} onPick={(side) => { onMenuOpenChange(false); onAdd(side); }} /> : null}
      {open ? (
        <div className="flex flex-col">
          {shown.map(({ label, side, task, first }, index) => (
            <div key={`${side}-${task.id}`}>
              {!narrow && (first || index === 0) ? <h4 className="pt-2 text-sm text-muted-foreground">{t(label)}</h4> : null}
              <div className={cn('group flex min-h-row items-center gap-3 border-b border-border', onOpen && 'cursor-pointer hover:bg-hover')} onClick={() => onOpen?.(task)}>
                {statusSlot?.(task) ?? <StatusButton status={task.status} />}
                <span className="flex min-w-0 flex-1 flex-col"><span className="truncate">{task.title}{task.warning ? <> <StatusBadge kind="overdue">{task.warning}</StatusBadge></> : null}</span></span>
                {task.owner ? <Avatar name={task.owner} /> : null}
                <span className="tabular-nums">{task.due}</span>
                {narrow ? <span className="shrink-0 text-xs text-muted-foreground">{t(label)}</span> : null}
                {onRemove ? <Button variant="ghost" size="icon" className="opacity-0 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100" aria-label={t('Remove link to {title}', { title: task.title })} onClick={(event) => { event.stopPropagation(); onRemove(task); }}><CloseIcon /></Button> : null}
              </div>
            </div>
          ))}
          {rows.length > LINKS_SHOWN ? <Button variant="ghost" className="self-start" onClick={() => setAll(!all)}>{all ? t('Show less') : t('Show {n} more', { n: rows.length - LINKS_SHOWN })}</Button> : null}
        </div>
      ) : null}
      {onAdd ? (
        narrow ? (
          <Button variant="ghost" className="w-full justify-start bg-sunken" onClick={() => onMenuOpenChange(true)}><PlusIcon />{t('Add linked task')}</Button>
        ) : (
          <DropdownMenu open={menuOpen} onOpenChange={onMenuOpenChange}>
            <DropdownMenuTrigger render={<Button variant="ghost" className="w-full justify-start bg-sunken" />}><PlusIcon />{t('Add linked task')}</DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {addGroups.map(([label, side]) => <DropdownMenuItem key={side} onClick={() => onAdd(side)}>{t(label)}</DropdownMenuItem>)}
              <p className="px-2 py-1 text-xs text-muted-foreground">{t('On the other task, the label is reversed.')}</p>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      ) : null}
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

export interface DisplayRow { label: string; value: string; note?: string; disabled?: boolean; direction?: boolean; options?: [string, string][]; onPick?: (id: string) => void }

/** C50: 320 px under the Display button. */
export function DisplayPanel({ rows, emptyGroups, onEmptyGroups, properties, onRow, onProperty }: { rows: DisplayRow[]; emptyGroups: boolean; onEmptyGroups?: (on: boolean) => void; properties: [string, boolean][]; onRow?: (label: string) => void; onProperty?: (name: string) => void }) {
  return (
    <div className="flex w-80 flex-col gap-2 rounded-lg border border-border bg-surface p-3 text-sm shadow-float">
      {rows.map((row) => (
        <div key={row.label} className="flex flex-wrap items-center gap-x-3">
          <span className="w-24 shrink-0 text-muted-foreground">{t(row.label)}</span>
          {row.options ? (
            <DropdownMenu>
              <DropdownMenuTrigger render={<MenuButton aria-label={t(row.label)} className="min-w-0 flex-1">{row.value}</MenuButton>} />
              <DropdownMenuContent align="start">
                {row.options.map(([id, name]) => <DropdownMenuItem key={id} onClick={() => row.onPick?.(id)}>{name}</DropdownMenuItem>)}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : <MenuButton aria-label={t(row.label)} disabled={row.disabled} onClick={() => onRow?.(row.label)} className={cn('min-w-0 flex-1', row.disabled && 'text-disabled')}>{row.value}</MenuButton>}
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

export interface CardData { title: string; severity?: string; labels?: { name: string; color: string }[]; type?: string; status: TaskStatus; ai?: boolean; owner?: string; feature?: string; due?: string; points?: string; subtasks?: string; overdue?: string; priority?: string; waitsOn?: number; blocks?: number; waiting?: string; idle?: number }

/** C52: status and avatar, then the title, then the feature and date. */
export function BoardItem({ card, onOpen, onStatus, selected, className, titleClass, statusSlot, ownerSlot }: { card: CardData; onOpen?: () => void; onStatus?: () => void; selected?: boolean; className?: string; titleClass?: string; statusSlot?: ReactNode; ownerSlot?: ReactNode }) {
  return (
    <div onClick={onOpen} className={cn('flex min-h-14 w-full flex-col gap-1 rounded-lg border p-2.5 text-left', selected ? 'border-primary bg-selected' : 'border-border bg-surface', onOpen && 'cursor-pointer hover-fine:hover:border-control-edge', className)}>
      <div className="flex items-start gap-1">
        {statusSlot ?? <StatusButton status={card.status} onClick={onStatus} />}
        <button type="button" data-card-title className={cn('min-w-0 flex-1 rounded-sm py-1 text-left touch:py-3', focusRing, card.status === 'done' && 'text-muted-foreground', titleClass)}><span className="line-clamp-2 leading-normal">{card.title}</span></button>
        {card.ai ? <span className="shrink-0"><AiBadge /></span> : null}
        {card.priority ? <span className="flex min-h-control items-center gap-1 text-xs text-muted-foreground">{card.priority}</span> : null}
      </div>
      {card.waiting ? <p className="text-sm text-muted-foreground">{card.waiting}</p> : null}
      {card.idle ? <Pill tone="warn" className="w-fit">{t('No updates in {n} days', { n: card.idle })}</Pill> : null}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        {card.type ? <TypeIcon type={card.type} /> : null}
          {card.severity ? <Pill tone="warn">{card.severity}</Pill> : null}
          {card.labels?.map((label) => <Pill key={label.name} color={label.color}>{label.name}</Pill>)}
        {card.feature ? <span className="min-w-0 truncate">{card.feature}</span> : null}
        {card.due || card.overdue ? <span className="inline-flex items-center gap-2 whitespace-nowrap">{card.due ? <span className="inline-flex items-center gap-1"><CalendarIcon className="size-3" />{card.due}</span> : null}{card.overdue ? <StatusBadge kind="overdue">{card.overdue}</StatusBadge> : null}</span> : null}
        {card.points ? <span className="whitespace-nowrap tabular-nums">{card.points}</span> : null}
          {card.subtasks ? <span className="whitespace-nowrap">{card.subtasks}</span> : null}
        {card.waitsOn || card.blocks ? <span className="flex gap-2">{card.waitsOn ? <AiBadge>{t('Waits on {waitsOn}', { waitsOn: card.waitsOn })}</AiBadge> : null}{card.blocks ? <AiBadge>{t('Blocks {blocks}', { blocks: card.blocks })}</AiBadge> : null}</span> : null}
        {ownerSlot || card.owner ? <span className="ml-auto shrink-0">{ownerSlot ?? <Avatar name={card.owner ?? ''} tint />}</span> : null}
      </div>
    </div>
  );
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
