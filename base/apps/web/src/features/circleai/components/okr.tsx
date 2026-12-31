import type { ReactNode } from 'react'
import { cn } from 'cn'
import { Tip } from '@/components/common/Tip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { focusRing } from '../shell/Sidebar'
import { Avatar, ProgressBar, StatusBadge, type BadgeKind } from './labels'
import { rowState } from './lists'
import { t } from '@/features/circleai/i18n'
import { placeLabels } from '../planning/timeline'

export interface ProjectData { id?: string; rank: number; name: string; serves: string; more?: number; done: number; total: number; badge: BadgeKind; due: string; lead: string; value: string; roi?: string; reason?: string }

/** C70: line 2 gives the reason. */
export function ProjectRow({ project, onOpen, onRank, rankMenu, compact, selected, className, flags, money = true }: { money?: boolean; flags?: ReactNode[]; project: ProjectData; onOpen?: () => void; onRank?: () => void; rankMenu?: ReactNode; compact?: boolean; selected?: boolean; className?: string }) {
  return (
    <div role="row" data-project-row={project.id} onClick={onOpen} className={cn(rowState(selected), 'grid-cols-1 gap-1 pl-2 py-0', className)}>
      <div className={cn('proj-cols items-center', money && 'proj-cols-money', compact && 'proj-cols-compact')}>
        {rankMenu ?? (onRank ? <Button variant="outline" className="h-8 w-8 min-w-0 touch:min-h-control touch:min-w-control" aria-label={t('Rank {rank}', { rank: project.rank })} onClick={onRank}>{project.rank}</Button> : <span className="w-8 text-center text-muted-foreground touch:w-11">{project.rank}</span>)}
        <button type="button" className={cn('block min-w-0 truncate touch:min-h-11 @max-2xl:basis-3/4 rounded-sm text-left font-medium', focusRing)}>{project.name}</button>
        <span className={cn('min-w-0 flex-1 truncate @max-5xl:hidden', compact && 'hidden')}>{project.serves}{project.more ? <span className="text-muted-foreground"> {t('and {more} more', { more: project.more })}</span> : null}</span>
        <span aria-hidden className="hidden h-0 basis-full @max-2xl:block" />
          <ProgressBar done={project.done} total={project.total} className="w-12" />
        <Tip label={project.reason}><span tabIndex={0} className={cn('relative w-24 @max-2xl:h-5 after:absolute after:-inset-3', focusRing)}><StatusBadge kind={project.badge} /></span></Tip>
        <span className="w-24 tabular-nums @max-2xl:w-auto">{project.due}</span>
        {compact ? null : <span className="flex w-16 text-sm text-muted-foreground @max-3xl:hidden">{project.lead ? <Avatar name={project.lead} /> : t('No lead')}</span>}
        {money ? <span className={cn('w-20 text-right tabular-nums @max-5xl:hidden', compact && 'hidden')}>{project.value}</span> : null}
        {money ? <span className={cn('w-10 tabular-nums @max-5xl:hidden', compact && 'hidden')}>{project.roi}</span> : null}
      </div>
      {flags?.length ? <p className="flex flex-wrap gap-x-3 pl-12">{flags}</p> : null}
{project.reason ? <p className="pl-12 text-sm text-muted-foreground">{project.reason}</p> : null}
    </div>
  )
}

/** C72: a progress bar with a 2 px mark for where the period stands today. */
export function PaceBar({ percent, pace }: { percent: number; pace: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span role="img" aria-label={t('{percent} percent, pace {pace} percent', { percent, pace })} data-progress className="relative block h-1.5 w-14 min-w-16 shrink-0 overflow-hidden rounded-full bg-hover @5xl:w-24">
        <span className={cn('block h-full rounded-full', percent >= 100 ? 'bg-ok' : 'bg-primary')} style={{ width: `${Math.min(percent, 100)}%` }} />
        {pace > 0 && percent < pace ? <span data-pace-marker className="absolute inset-y-0 w-0.5 bg-foreground/60" style={{ left: `${pace}%` }} /> : null}
      </span>
      <span className="tabular-nums">{percent}%</span>
    </span>
  )
}

/** The Objectives columns. The header, the objective rows and the key result rows use one template, so each column has one x. */
/** The owner cell of the header, objective rows and key result rows: 4.5rem wide (the last kr-cols track), so the avatars line up at every width. */
export const OWNER_CELL = 'w-18 shrink-0'
export const KR_COLS =
  'kr-cols flex items-center gap-x-3 @max-2xl:flex-wrap @2xl:grid @2xl:grid-cols-(--kr-columns) @2xl:gap-3'

/** C71: the Actual cell of a typed result turns into a number field. */
export function KeyResultRow({ name, tag, actual, target, percent, pace, badge, badgeText, source, owner, note, editing, onEdit, editingTarget, targetValue, onEditTarget, onSaveTarget, onCancelTarget, onSave, onCancel, onOpen, selected, className }: { name: string; tag?: string; actual: string; target?: string; percent?: number; pace?: number; badge?: BadgeKind; badgeText?: string; source?: ReactNode; owner: string; note?: string; editing?: boolean; onEdit?: () => void; editingTarget?: boolean; targetValue?: string; onEditTarget?: () => void; onSaveTarget?: (value: string) => void; onCancelTarget?: () => void; onSave?: (value: string) => void; onCancel?: () => void; onOpen?: () => void; selected?: boolean; className?: string }) {
  // The unit sits in its own fixed slot so every number ends at one x.
  const unit = actual?.endsWith('%') ? '%' : ''
  const number = unit && actual ? actual.slice(0, -1) : actual
  return (
    <div onClick={onOpen} data-key-result title={note || undefined} className={cn(rowState(selected), 'grid-cols-1 gap-1 pl-2 py-0', className)}>
      <div className={KR_COLS}>
        {onOpen ? <button type="button" data-col="name" title={name} className={cn('touch:min-h-11 flex min-w-36 grow basis-full items-start touch:items-center rounded-sm pl-6 text-left @2xl:basis-auto', focusRing)}><span className="min-w-0 truncate">{name}</span>{tag ? <span className="ml-2 inline-flex shrink-0 rounded-md bg-sunken px-1.5 text-xs text-muted-foreground">{tag}</span> : null}</button> : <span data-col="name" title={name} className="flex min-w-0 grow basis-full items-center pl-6 @2xl:basis-auto"><span className="min-w-0 truncate">{name}</span></span>}
        <span data-col="actual" onClick={(event) => event.stopPropagation()} className="flex min-w-0 items-center justify-end gap-1 tabular-nums">
          {editing ? <Input aria-label={t('Actual value of {name}', { name })} defaultValue={actual} inputMode="decimal" autoFocus={Boolean(onSave)} onBlur={onCancel} onKeyDown={(event) => { if (event.key === 'Enter') onSave?.(event.currentTarget.value); else if (event.key === 'Escape') onCancel?.() }} className="w-24 @max-2xl:w-20" /> : onEdit ? <Button variant="ghost" className={cn('min-w-0 justify-end overflow-hidden px-1 font-normal touch:min-w-11', actual && 'text-foreground')} aria-label={`Actual value of ${name}: ${actual || 'none'}`} onClick={onEdit}>{number || t('No value yet')}</Button> : <span className="px-1">{number}</span>}
          <span className="w-3 shrink-0 text-left">{unit}</span>
          <span className="w-20 shrink-0">{editingTarget ? <Input aria-label={t('Target of {name}', { name })} defaultValue={targetValue} inputMode="decimal" autoFocus onBlur={onCancelTarget} onKeyDown={(event) => { if (event.key === 'Enter') onSaveTarget?.(event.currentTarget.value); else if (event.key === 'Escape') onCancelTarget?.() }} className="w-20" /> : target ? onEditTarget ? <Button variant="ghost" className="min-w-0 justify-start px-1 font-normal touch:min-w-11" aria-label={t('Target of {name}: {target}', { name, target })} onClick={onEditTarget}>{t('of {target}', { target })}</Button> : <span className="whitespace-nowrap">{t('of {target}', { target })}</span> : null}</span>
        </span>
        <span data-col="progress" className="hidden @4xl:block">{target === undefined && percent === undefined ? null : <PaceBar percent={percent ?? 0} pace={pace ?? 0} />}</span>
        <span data-col="state" className="@max-2xl:w-24">{badge ? <StatusBadge kind={badge}>{badgeText ?? (percent === undefined ? t('No value yet') : undefined)}</StatusBadge> : null}</span>
        <span data-col="setby" className="hidden min-w-0 items-center gap-4 text-sm text-muted-foreground @3xl:flex">
          {percent === undefined ? null : <span className="hidden tabular-nums @max-2xl:inline">{percent}%</span>}
          <span className="min-w-0 flex-1 truncate">{source}</span>
        </span>
        <span data-col="owner" className={cn(OWNER_CELL, 'flex items-center gap-2')}>
          <Avatar name={owner} />
          <span className="hidden min-w-0 truncate @max-2xl:inline">{owner}</span>
        </span>
      </div>
    </div>
  )
}

/** C73: a linked sentence, the owner and 1 button. Line 2 gives the numbers. */
export function InsightRow({ icon, title, detail, owner, action, onAction, control, onOpen, waitingFor, selected, className, children }: { icon: ReactNode; title: string; detail: string; owner: string; action?: string; onAction?: () => void; control?: ReactNode; onOpen?: () => void; waitingFor?: string; selected?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={cn(rowState(selected), '@container grid-cols-1 gap-1 px-2 py-2', className)}>
      <div className="flex items-center gap-3 @max-2xl:flex-wrap">
        {icon}<button type="button" onClick={onOpen} className={cn('touch:min-h-11 min-w-0 flex-1 wrap-break-word @max-2xl:basis-4/5 rounded-sm text-left font-medium', focusRing)}>{title}</button>
        {owner ? <Avatar name={owner} /> : null}
        {control ?? (waitingFor ? <span className="text-sm text-muted-foreground">{t('Waiting for {waitingFor}', { waitingFor })}</span> : <Button variant="outline" onClick={onAction}>{action}</Button>)}
      </div>
      <p className="pl-7 text-sm text-muted-foreground">{detail}</p>
      {children ? <div className="pl-7">{children}</div> : null}
    </div>
  )
}

/** C74: read only, and the row is the 1 target. Places are percents of the track. */
export function ProjectTimelineRow({ flag, rank, name, badge, detail, from, to, done, diamonds, proposed, today, late, lead, objective, objectiveNone, objectiveMore = [], label, labels = [], grid = [], offLeft, offRight, track = 1000, onOpen, className }: { flag?: ReactNode; rank: number; name: string; badge: BadgeKind; detail?: string; from: number; to: number; done: number; diamonds: { at: number; state: string }[]; proposed?: number; late?: boolean; lead?: string; objective?: string; objectiveNone?: boolean; objectiveMore?: string[]; today: number; label?: string; labels?: { at: number; text: string; below?: boolean }[]; grid?: number[]; offLeft?: boolean; offRight?: boolean; track?: number; onOpen?: () => void; className?: string }) {
  const end = Math.max(to, proposed ?? to, ...diamonds.map((item) => item.at))
  const [ground, bar] = late ? ['fill-danger-tint stroke-destructive', 'fill-destructive']
    : badge === 'at-risk' ? ['fill-warn-tint stroke-warn', 'fill-warn'] : ['fill-ok-tint stroke-ok', 'fill-ok']
  const px = (Math.min(end, 100) * track) / 100
  const wide = (label?.length ?? 0) * 6.5 + 18
  const gap = offRight ? 28 : 8
  const [near, far] = end > 80 ? [px - wide - gap - 20, px - gap - 10] : [px + 8, px + 8 + wide]
  const hidden = Boolean(label) && (today * track) / 100 >= near && (today * track) / 100 <= far
  // a count over the Today line moves right of it, 8 px clear
  const nudge = end <= 80 && hidden ? (today * track) / 100 - px : 0
  return (
    <button type="button" onClick={onOpen} className={cn('flex min-h-10 w-full border-b border-border text-left hover:bg-hover', focusRing, className)}>
      <span className="flex w-75 shrink-0 gap-3 border-r xl:w-90 border-border px-2 py-1">
        <span className="rank-col w-8 shrink-0 leading-6 text-muted-foreground">{rank}</span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-2 font-medium"><span className="truncate">{name}</span><StatusBadge kind={badge} />{flag}</span>
          {objective ? (
            <span className="flex min-w-0 items-center gap-1 pt-1">
              <span className={cn('inline-flex h-5 min-w-0 items-center rounded-md border px-2 text-xs font-medium', objectiveNone ? 'border-dashed border-control-edge text-muted-foreground' : 'border-border bg-sunken')}>
                <span className="truncate">{objective}</span>
              </span>
              {objectiveMore.length ? <span title={objectiveMore.join(', ')} className="inline-flex h-5 shrink-0 items-center rounded-md border border-border bg-sunken px-1.5 text-xs font-medium text-muted-foreground">+{objectiveMore.length}</span> : null}
            </span>
          ) : null}
          {detail || lead ? (
            <span className="flex min-w-0 items-center gap-1.5 pt-1 text-xs text-muted-foreground">
              {lead ? <Avatar name={lead} /> : null}
              <span title={detail} className="truncate">{detail}</span>
            </span>
          ) : null}
        </span>
      </span>
      <span className="relative min-w-0 flex-1 self-stretch">
        <svg className="absolute inset-0 size-full overflow-hidden" aria-hidden="true">
          {grid.map((at) => <line key={at} x1={`${at}%`} x2={`${at}%`} y1="0" y2="100%" className="stroke-border" />)}
          <line x1={`${today}%`} x2={`${today}%`} y1="0" y2="100%" className="stroke-primary" />
          <g data-centre style={{ transformBox: 'view-box', transform: 'translateY(calc(50% - 16px))' }}>
          {/* 16 px down is the middle of the first line of the name */}
          {to > from ? <rect x={`${from}%`} y={13} width={`${to - from}%`} height={6} rx={3} className={ground} /> : null}
          {to > from && done > 0 ? <rect x={`${from}%`} y={13} width={`${(to - from) * done}%`} height={6} rx={3} className={bar} /> : null}
          {late && today > to ? (
            <>
              <defs><pattern id="row-late" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={3} height={7} className="fill-destructive opacity-30" /></pattern></defs>
              <rect x={`${to}%`} y={13} width={`${Math.min(today, 100) - to}%`} height={6} fill="url(#row-late)" />
            </>
          ) : null}
          {diamonds.map(({ at, state }) => <svg key={at} x={`${at}%`} y={16} overflow="visible"><path d="M-8 0l8 -8 8 8 -8 8z" strokeWidth={1.5} className={state === 'Done' ? 'fill-foreground' : state === 'At risk' ? 'fill-destructive stroke-destructive' : 'fill-surface stroke-control-edge'} /></svg>)}
          {proposed === undefined ? null : <svg x={`${proposed}%`} y={16} overflow="visible"><path d="M-8 0l8 -8 8 8 -8 8z" strokeDasharray="3 2" className="fill-warn-tint stroke-warn" /></svg>}
          {/* the count has a ground, so a bar or the Today line does not cross it */}
          {offRight ? (
            <svg x="100%" overflow="visible">
              <rect x={-22} y={5} width={22} height={22} rx={5} className="fill-surface stroke-border" />
              <text x={-11} y={21} textAnchor="middle" className="fill-foreground text-base">&rarr;</text>
            </svg>
          ) : null}
          {offLeft ? <g><rect x={0} y={5} width={22} height={22} rx={5} className="fill-surface stroke-border" /><text x={11} y={21} textAnchor="middle" className="fill-foreground text-base">&larr;</text></g> : null}
          {label ? (
            <svg x={`${Math.min(end, 100)}%`} overflow="visible">
              {/* a ground, so the bar end and the Today line do not touch the count */}
              <rect x={end > 80 ? -label.length * 6.5 - 28 - (offRight ? 28 : 0) : 8 + nudge} y={3} width={label.length * 6.5 + 18} height={26} rx={6} className="fill-surface" />
              <text x={end > 80 ? -18 - (offRight ? 28 : 0) : 17 + nudge} y={20} textAnchor={end > 80 ? 'end' : 'start'} className="fill-foreground text-xs">{t(label)}</text>
            </svg>
          ) : null}
        {placeLabels(labels, track).map(({ left, text, below }) => (
            <text key={text} x={left} y={below ? 43 : 0} className={below ? 'fill-warn text-xs font-medium' : 'fill-foreground text-xs font-medium'}>{text}</text>
          ))}
        </g>
        </svg>
      </span>
    </button>
  )
}
