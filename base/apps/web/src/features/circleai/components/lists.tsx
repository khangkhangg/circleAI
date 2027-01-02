import { Pill } from '@/components/common/Pill'
import { Shortcut } from '@/shortcuts/Shortcut'
import type { CommandId } from '@/shortcuts/commands'
import { useState, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from 'cn'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { focusRing } from '../shell/Sidebar'
import { BlockedIcon, ChevronDownIcon, ChevronRightIcon, DocIcon, TrashIcon, DoneIcon, MoreIcon, PlusIcon, ProgressIcon, TodoIcon } from '../shell/icons'
import { TypeIcon } from './TypeIcon'
import { AiBadge, Avatar, ProgressBar, StatusBadge, type BadgeKind } from './labels'
import { shortName } from '../work/LoadStrip'
import { t } from '@/features/circleai/i18n'
import { SECTION_TITLE } from './SectionTitle'

export type TaskStatus = 'todo' | 'in-progress' | 'blocked' | 'done'
const statusWords = () => ({ todo: [t('To do'), TodoIcon], 'in-progress': [t('In progress'), ProgressIcon], blocked: [t('Blocked'), BlockedIcon], done: [t('Done'), DoneIcon] }) as const

/** C43: the status icon, a button only for readers who can change the task. */
export function StatusButton({ status, onClick, className }: { status: TaskStatus; onClick?: () => void; className?: string }) {
  const [word, Icon] = statusWords()[status]
  if (!onClick) return <span role="img" aria-label={word} className={cn('inline-flex shrink-0 items-center justify-center', className ?? 'size-control')}><Icon /></span>
  return <button type="button" aria-label={t('Status: {word}', { word })} onClick={(event) => { event.stopPropagation(); onClick() }} className={cn('inline-flex shrink-0 items-center justify-center rounded-md hover:bg-hover', className ?? 'size-control', focusRing)}><Icon /></button>
}

/** C8: 32 px and sticky. */
export function TableHeader({ columns, className, narrowHidden = [] }: { columns: ReactNode[]; className: string; narrowHidden?: number[] }) {
  return (
    <div role="row" className={cn('sticky top-0 z-10 grid h-8 items-center bg-sunken text-xs font-medium text-muted-foreground', className)}>
      {columns.map((column, index) => <span role="columnheader" key={index} className={narrowHidden.includes(index) ? 'narrow-list:hidden' : undefined}>{column}</span>)}
    </div>
  )
}

const rowBase = 'grid min-h-row items-center border-b border-border'
export const rowState = (selected?: boolean) => cn(rowBase, selected ? 'bg-selected shadow-bar' : 'hover:bg-hover')

/** C9: a closed group shows a right chevron. With `grid` it has the milestone's date, progress and add. */
export function GroupHeader({ name, icon, meta, open, onToggle, due, done, total, onAdd, grid, wrap, heading = true, after }: { after?: ReactNode; heading?: boolean; name: string; icon?: ReactNode; meta?: ReactNode; open: boolean; onToggle?: () => void; due?: string; done?: number; total?: number; onAdd?: () => void; grid?: string; wrap?: boolean }) {
  const toggle = (
    <button type="button" aria-expanded={open} onClick={onToggle} className={cn('flex min-w-28 gap-3 rounded-md px-2 text-left touch:min-h-11', wrap ? 'items-start py-1' : 'items-center', focusRing)}>
      {open ? <ChevronDownIcon /> : <ChevronRightIcon />}{icon}{wrap ? <span className="min-w-0"><span className="font-semibold">{name}</span>{meta ? <span className="text-muted-foreground"> {meta}</span> : null}</span> : <><span className={cn('font-semibold', !wrap && 'truncate')}>{name}</span>{meta ? <span className={cn('text-muted-foreground', !wrap && 'truncate')}>{meta}</span> : null}</>}
</button>
  )
  // the group name is a heading that holds the toggle; callers that already sit in a heading pass heading={false}
  const title = heading ? <h3 className="contents">{toggle}</h3> : toggle
  if (!grid) return (
    <div className={cn(rowBase, 'group flex gap-2 px-1 hover:bg-hover')}>
      {title}{after}
      {onAdd ? <Button variant="ghost" size="icon" className="ml-auto" aria-label={t('Add to {name}', { name })} onClick={onAdd}><PlusIcon /></Button> : null}
    </div>
  )
  return (
    <div className={cn(rowBase, 'group hover:bg-hover', grid)}>
      <span className="flex min-w-0 px-1 max-md:col-span-full max-sm:flex-wrap">{title}{after}</span>
      <span className="tabular-nums">{due}</span>
      <span className="pr-2 font-semibold">{total === undefined ? null : <ProgressBar done={done ?? 0} total={total} plain className="w-12 narrow-list:hidden" />}</span>
      {onAdd ? <Button variant="ghost" size="icon" className="ml-2 shrink-0" aria-label={t('Add to {name}', { name })} onClick={onAdd}><PlusIcon /></Button> : <span />}
    </div>
  )
}

export interface TaskRowData {
  title: string
  status: TaskStatus
  severity?: string
  labels?: { name: string; color: string }[]
  type?: string
  owner?: string
  due?: string
  overdue?: string
  ai?: boolean
  unread?: boolean
  badge?: BadgeKind
  subtasks?: string
  /** The parent's key and title, when the sub-task is listed away from it. */
  parent?: string
  waitsOn?: number
  blocks?: number
  note?: string
}

export const TASK_GRID = 'grid-cols-(--task-columns)'

/** C7: a click anywhere opens the task. */
const PAD = ['', 'pl-4', 'pl-8', 'pl-12', 'pl-16']

/** A row action runs at once, or opens a submenu of choices (Owner, Status, Priority...). */
export type RowAction = [string, (() => void) | [string, () => void][], CommandId?, boolean?]

function RowMenuItems({ actions }: { actions: RowAction[] }) {
  return (
    <>
      {actions.map(([label, run, hint, danger]) => Array.isArray(run) ? (
        <DropdownMenuSub key={label}>
          <DropdownMenuSubTrigger>{label}{hint ? <Shortcut id={hint} className="ml-auto" /> : null}</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>{run.map(([name, pick]) => <DropdownMenuItem key={name} onClick={pick}>{name}</DropdownMenuItem>)}</DropdownMenuSubContent>
        </DropdownMenuSub>
      ) : <DropdownMenuItem key={label} variant={danger ? 'destructive' : undefined} onClick={run}>{danger ? <TrashIcon /> : null}{label}</DropdownMenuItem>)}
    </>
  )
}

export function TaskRow({ cursor, task, onOpen, onStatus, selected, ticked, onTick, grid = TASK_GRID, className, indent, depth = 0, fold, leading, rowId, actions }: { cursor?: boolean; task: TaskRowData; onOpen?: () => void; onStatus?: () => void; selected?: boolean; ticked?: boolean; rowId?: string; actions?: RowAction[]; onTick?: (ticked: boolean) => void; grid?: string; className?: string; indent?: boolean; depth?: number; fold?: { open: boolean; onToggle: () => void }; leading?: ReactNode }) {
  const [at, setAt] = useState<{ x: number; y: number }>()
  const rightClick = actions?.length ? (event: MouseEvent) => { event.preventDefault(); setAt({ x: event.clientX, y: event.clientY }) } : undefined
  return (
    <div role="row" onContextMenu={rightClick} data-task-id={rowId} title={t('Move with J and K, open with O')} data-cursor={cursor ? '' : undefined} tabIndex={rowId ? -1 : undefined} aria-selected={selected || undefined} onClick={onOpen} className={cn(rowState(selected || ticked), cursor && 'bg-selected shadow-focus', 'group/row relative h-row outline-none focus-visible:shadow-focus', actions?.length && 'touch:pr-10', grid, onOpen && 'cursor-pointer', className)}>
      <span className="flex items-center justify-center">
        {ticked === undefined ? null : <Checkbox title={t('Shortcut: {key}', { key: 'X' })} aria-label={t('Select {title}', { title: task.title })} checked={ticked} onCheckedChange={onTick} onClick={(event) => event.stopPropagation()} />}
        {leading ?? <StatusButton status={task.status} onClick={onStatus} />}
      </span>
      <span className={cn('flex min-w-0 flex-col justify-center', PAD[(indent ? 2 : 0) + depth])}>
        <span className="flex min-w-0 flex-nowrap items-center gap-x-2 overflow-hidden whitespace-nowrap">
          {fold ? <button type="button" data-fold aria-expanded={fold.open} aria-label={`${fold.open ? t('Collapse') : t('Expand')} ${task.title}`} onClick={(event) => { event.stopPropagation(); fold.onToggle() }} className={cn('inline-flex h-control w-5 touch:w-11 shrink-0 items-center justify-center rounded-md hover:bg-hover', focusRing)}>{fold.open ? <ChevronDownIcon /> : <ChevronRightIcon />}</button> : null}
          <button type="button" className={cn('min-w-12 max-w-full truncate rounded-sm text-left touch:min-h-11', focusRing, task.status === 'done' && 'text-muted-foreground')}>{task.title}</button>
          <span className="flex items-center gap-2 narrow-list:hidden">{task.ai ? <AiBadge /> : null}
          {task.unread ? <StatusBadge kind="new" /> : null}
          {task.badge ? <StatusBadge kind={task.badge} /> : null}
          {task.type ? <TypeIcon type={task.type} /> : null}
            {task.severity ? <Pill tone="warn">{task.severity}</Pill> : null}
                {task.labels?.map((label) => <Pill key={label.name} color={label.color}>{label.name}</Pill>)}
          {task.subtasks ? <span className="text-sm whitespace-nowrap text-muted-foreground">{task.subtasks}</span> : null}</span>
          {task.parent ? <span title={task.parent} className="truncate text-sm text-muted-foreground narrow-list:hidden">{task.parent}</span> : null}
          {task.note ? <span title={task.note} className="truncate text-sm text-muted-foreground narrow-list:hidden">{task.note}</span> : null}
                  </span>
        {task.waitsOn || task.blocks ? (
          <span className="flex gap-2 narrow-list:hidden">
            {task.waitsOn ? <AiBadge>{t('Waits on {waitsOn}', { waitsOn: task.waitsOn })}</AiBadge> : null}
            {task.blocks ? <AiBadge>{t('Blocks {blocks}', { blocks: task.blocks })}</AiBadge> : null}
          </span>
        ) : null}
      </span>
      <span className="flex min-w-0 items-center gap-2 pl-2 max-md:hidden narrow-list:hidden">{task.owner ? <><Avatar name={task.owner} /><span title={task.owner} className="truncate narrow-list:sr-only">{shortName(task.owner)}</span></> : null}</span>
      <span className="flex flex-nowrap items-center gap-x-2 whitespace-nowrap tabular-nums"><span className={cn('shrink-0 whitespace-nowrap max-md:ml-2', task.overdue && 'narrow-list:text-destructive')}>{task.due}</span>{task.overdue ? <span className="text-destructive narrow-list:hidden">{task.overdue}</span> : null}</span>
      {actions?.length ? (
        <div className="absolute right-1 top-1/2 -translate-y-1/2 opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100 touch:opacity-100" onClick={(event) => event.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('Actions for {n1}', { n1: task.title })} className="touch:size-11" />}><MoreIcon /></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <RowMenuItems actions={actions} />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : null}
      {at && actions ? (
        <div onClick={(event) => event.stopPropagation()}>
          <DropdownMenu open onOpenChange={(open) => { if (!open) setAt(undefined) }}>
            <DropdownMenuTrigger render={<span className="fixed size-0" style={{ left: at.x, top: at.y }} />} />
            <DropdownMenuContent align="start"><RowMenuItems actions={actions} /></DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : null}
    </div>
  )
}

/** C26: 16 px indent per level; the chevron opens the branch and the name opens the page. */
export function TreeRow({ to, title, level, open, onToggle, current, className }: { to: string; title: string; level: 1 | 2 | 3; open?: boolean; onToggle?: () => void; current?: boolean; className?: string }) {
  return (
    <div className={cn('flex min-h-control items-center gap-1 rounded-md', ['pl-1', 'pl-5', 'pl-9'][level - 1], current && 'bg-selected font-semibold shadow-bar', className)}>
      {open === undefined ? <span className="w-5" /> : <button type="button" aria-label={`${open ? t('Close') : t('Open')} ${title}`} aria-expanded={open} onClick={onToggle} className={cn('w-5 rounded-md', focusRing)}>{open ? <ChevronDownIcon /> : <ChevronRightIcon />}</button>}
      <Link to={to} className={cn('flex min-w-0 flex-1 items-center gap-2 rounded-md pr-2 text-sm', !current && 'text-muted-foreground', focusRing)}><DocIcon /><span className="truncate">{title}</span></Link>
    </div>
  )
}

/** The track cells of a milestone row. Feature rows under it use the same strings, so bars and chips share columns. */
export const MILESTONE_DATE_CELL = 'whitespace-nowrap text-right tabular-nums'
export const MILESTONE_BAR_CELL = 'inline-flex min-w-0 items-center gap-x-2'
/** The bar of a milestone or feature row: 120 px, 80 px when the list is narrow. */
export const BAR_WIDTH = 'w-30 narrow-list:w-20'
export const MILESTONE_CHIP_CELL = 'whitespace-nowrap max-md:col-span-full max-md:empty:hidden tight-list:hidden'

/** C30 */
export function MilestoneRow({ name, due, done, total, badge, selected, className, children, countHref }: { /** Makes the count a link (to the Work list of this milestone). */ countHref?: string; name: ReactNode; due: string; done: number; total: number; badge?: BadgeKind; selected?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={cn(rowState(selected), 'grid-cols-(--milestone-columns) gap-2 px-2', className)}>
      <span className="min-w-0 max-md:col-span-full"><span className="block truncate font-medium narrow-list:whitespace-normal">{name}</span>{children}</span>
      <span className={MILESTONE_DATE_CELL}>{due}</span>
      {countHref ? (
        <span className={MILESTONE_BAR_CELL}>
          <ProgressBar done={done} total={total} plain count={false} className={BAR_WIDTH} />
          <Link to={countHref} onClick={(event) => event.stopPropagation()} className="w-16 shrink-0 text-right tabular-nums whitespace-nowrap text-muted-foreground hover:underline touch:inline-flex touch:min-h-11 touch:items-center">{t('{done} of {total}', { done, total })}</Link>
        </span>
      ) : <ProgressBar done={done} total={total} plain className={BAR_WIDTH} />}
      <span className={MILESTONE_CHIP_CELL}>{badge ? <StatusBadge kind={badge} /> : null}</span>
    </div>
  )
}

/** C45: the whole row is the target; `at` is the diamond's place in percent. */
export function TimelineRow({ title, status, ai, overdue, at, today, selected, className, onOpen }: { title: string; status: TaskStatus; ai?: boolean; overdue?: string; at: number; today: number; selected?: boolean; className?: string; onOpen?: () => void }) {
  return (
    <button type="button" onClick={onOpen} className={cn(rowState(selected), 'w-full grid-cols-(--timeline-columns) text-left', focusRing, className)}>
      <span className="flex min-w-0 items-center gap-2 px-2"><StatusButton status={status} /><span className="truncate">{title}</span>{ai ? <AiBadge /> : null}{overdue ? <StatusBadge kind="overdue">{overdue}</StatusBadge> : null}</span>
      <svg className="h-row w-full" aria-hidden="true">
        <line x1={`${today}%`} x2={`${today}%`} y1="0" y2="100%" className="stroke-primary" />
        <svg x={`${at}%`} y="50%" overflow="visible"><path d="M0-5 5 0 0 5-5 0z" className={overdue ? 'fill-destructive' : 'fill-foreground'} /></svg>
      </svg>
    </button>
  )
}

/** C31: one link at most, on the right. */
export function SectionHeader({ title, meta, action }: { title: string; meta?: ReactNode; action?: ReactNode }) {
  return <div className="flex w-full items-baseline gap-3"><h2 className={SECTION_TITLE}>{title}</h2>{meta ? <span className="text-sm text-muted-foreground">{meta}</span> : null}<span className="ml-auto">{action}</span></div>
}

/** C29: a mention is the name in weight 500 on the hover ground. */
export function CommentLine({ author, at, children, onReply, menu }: { author: string; at: string; children: ReactNode; onReply?: () => void; menu?: ReactNode }) {
  return (
    <div className="group/comment flex gap-2">
      <Avatar name={author} />
      <div className="min-w-0">
        <div><span className="font-medium">{author}</span> <span className="text-sm text-muted-foreground">{at}</span></div>
        <div>{children}</div>
        {onReply ? <Button variant="ghost" className="min-w-0 px-0 opacity-0 focus-visible:opacity-100 group-hover/comment:opacity-100 group-focus-within/comment:opacity-100 touch:opacity-100" onClick={onReply}>{t('Reply')}</Button> : null}
          {menu}
      </div>
    </div>
  )
}
