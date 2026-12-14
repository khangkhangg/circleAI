import type { ReactNode } from 'react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { focusRing } from '../shell/Sidebar'
import { Avatar, ProgressBar, StatusBadge, type BadgeKind } from './labels'
import { rowState } from './lists'

export interface ProjectData { rank: number; name: string; serves: string; more?: number; done: number; total: number; badge: BadgeKind; due: string; lead: string; value: string; roi?: string; reason?: string }

/** C70: line 2 gives the reason. */
export function ProjectRow({ project, onOpen, onRank, rankMenu, compact, selected, className }: { project: ProjectData; onOpen?: () => void; onRank?: () => void; rankMenu?: ReactNode; compact?: boolean; selected?: boolean; className?: string }) {
  return (
    <div role="row" onClick={onOpen} className={cn(rowState(selected), 'grid-cols-1 gap-1 px-2 py-2', className)}>
      <div className="flex items-center gap-4 @max-2xl:flex-wrap @max-2xl:gap-2">
        {rankMenu ?? (onRank ? <Button variant="outline" className="w-8 min-w-0" aria-label={`Rank ${project.rank}`} onClick={onRank}>{project.rank}</Button> : <span className="w-8 text-center text-muted-foreground">{project.rank}</span>)}
        <button type="button" className={cn('w-44 wrap-break-word @max-5xl:flex-1 @max-2xl:basis-3/4 rounded-sm text-left font-medium', focusRing)}>{project.name}</button>
        <span className={cn('min-w-0 flex-1 truncate @max-5xl:hidden', compact && 'invisible')}>{project.serves}{project.more ? <span className="text-muted-foreground"> and {project.more} more</span> : null}</span>
        <ProgressBar done={project.done} total={project.total} className="w-12" />
        <span className="w-24"><StatusBadge kind={project.badge} /></span>
        <span className="w-24 tabular-nums">{project.due}</span>
        {compact ? null : <span className="flex w-16 text-sm text-muted-foreground @max-5xl:hidden">{project.lead ? <Avatar name={project.lead} /> : 'No lead'}</span>}
        <span className={cn('w-20 text-right tabular-nums @max-5xl:hidden', compact && 'hidden')}>{project.value}</span>
        <span className={cn('w-10 tabular-nums @max-5xl:hidden', compact && 'hidden')}>{project.roi}</span>
      </div>
      {project.reason ? <p className="pl-12 text-sm text-muted-foreground">{project.reason}</p> : null}
    </div>
  )
}

/** C72: a progress bar with a 2 px mark for where the period stands today. */
export function PaceBar({ percent, pace }: { percent: number; pace: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg role="img" aria-label={`${percent} percent, pace ${pace} percent`} viewBox="0 0 100 12" preserveAspectRatio="none" className="h-3 w-14">
        <rect y="3" width="100" height="6" className="fill-hover" /><rect y="3" width={percent} height="6" className="fill-foreground" /><rect x={pace - 2} width="4" height="12" className="fill-foreground" />
      </svg>
      <span className="tabular-nums">{percent}%</span>
    </span>
  )
}

/** C71: the Actual cell of a typed result turns into a number field. */
export function KeyResultRow({ name, actual, target, percent, pace, badge, badgeText, source, owner, note, editing, onEdit, onSave, onCancel, onOpen, selected, className }: { name: string; actual: string; target?: string; percent?: number; pace: number; badge?: BadgeKind; badgeText?: string; source?: ReactNode; owner: string; note?: string; editing?: boolean; onEdit?: () => void; onSave?: (value: string) => void; onCancel?: () => void; onOpen?: () => void; selected?: boolean; className?: string }) {
  return (
    <div onClick={onOpen} className={cn(rowState(selected), 'grid-cols-1 gap-1 px-2 py-2', className)}>
      <div className="flex flex-wrap items-center gap-4 @max-2xl:gap-2">
        {onOpen ? <button type="button" className={cn('w-48 wrap-break-word @max-5xl:min-w-48 @max-5xl:flex-1 @max-2xl:min-w-0 @max-2xl:basis-full rounded-sm pl-6 text-left', focusRing)}>{name}</button> : <span className="w-48 wrap-break-word pl-6 @max-5xl:min-w-48 @max-5xl:flex-1 @max-2xl:min-w-0 @max-2xl:basis-full">{name}</span>}
        <span onClick={(event) => event.stopPropagation()} className="flex w-52 items-center gap-1 tabular-nums @max-2xl:w-44">
          {editing ? <Input aria-label={`Actual value of ${name}`} defaultValue={actual} inputMode="decimal" autoFocus={Boolean(onSave)} onBlur={onCancel} onKeyDown={(event) => { if (event.key === 'Enter') onSave?.(event.currentTarget.value); else if (event.key === 'Escape') onCancel?.() }} className="w-24 @max-2xl:w-20" /> : onEdit ? <Button variant="outline" aria-label={`Actual value of ${name}: ${actual || 'none'}`} onClick={onEdit}>{actual}</Button> : <span>{actual}</span>}
          {target ? <span className="whitespace-nowrap">of {target}</span> : null}
        </span>
        <span className="contents @max-2xl:hidden">{target === undefined && percent === undefined ? null : <PaceBar percent={percent ?? 0} pace={pace} />}</span>
        <span className="w-28 @max-2xl:w-24">{badge ? <StatusBadge kind={badge}>{badgeText ?? (percent === undefined ? 'No value yet' : undefined)}</StatusBadge> : null}</span>
        <span className="flex min-w-32 flex-1 items-center gap-4 text-sm text-muted-foreground @max-5xl:basis-full @max-5xl:pl-6">
          {percent === undefined ? null : <span className="hidden tabular-nums @max-2xl:inline">{percent}%</span>}
          <span className="min-w-0 flex-1 @max-5xl:flex-none">{source}</span>
          <Avatar name={owner} />
          <span className="hidden @max-5xl:inline">{owner}</span>
        </span>
      </div>
      {note ? <p className="pl-6 text-sm text-muted-foreground">{note}</p> : null}
    </div>
  )
}

/** C73: a linked sentence, the owner and 1 button. Line 2 gives the numbers. */
export function InsightRow({ icon, title, detail, owner, action, onAction, control, onOpen, waitingFor, selected, className, children }: { icon: ReactNode; title: string; detail: string; owner: string; action?: string; onAction?: () => void; control?: ReactNode; onOpen?: () => void; waitingFor?: string; selected?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={cn(rowState(selected), '@container grid-cols-1 gap-1 px-2 py-2', className)}>
      <div className="flex items-center gap-3 @max-2xl:flex-wrap">
        {icon}<button type="button" onClick={onOpen} className={cn('min-w-0 flex-1 wrap-break-word @max-2xl:basis-4/5 rounded-sm text-left font-medium', focusRing)}>{title}</button>
        {owner ? <Avatar name={owner} /> : null}
        {control ?? (waitingFor ? <span className="text-sm text-muted-foreground">Waiting for {waitingFor}</span> : <Button variant="outline" onClick={onAction}>{action}</Button>)}
      </div>
      <p className="pl-7 text-sm text-muted-foreground">{detail}</p>
      {children ? <div className="pl-7">{children}</div> : null}
    </div>
  )
}

/** C74: read only, and the row is the 1 target. Places are percents of the track. */
export function ProjectTimelineRow({ rank, name, badge, detail, from, to, done, diamonds, proposed, today, className }: { rank: number; name: string; badge: BadgeKind; detail?: string; from: number; to: number; done: number; diamonds: number[]; proposed?: number; today: number; className?: string }) {
  return (
    <button type="button" className={cn(rowState(), 'w-full grid-cols-1 px-2 py-1 text-left', focusRing, className)}>
      <span className="flex items-center gap-3">
        <span className="w-6 text-muted-foreground">{rank}</span>
        <span className="flex w-60 min-w-0 flex-col"><span className="flex items-center gap-2 font-medium">{name}<StatusBadge kind={badge} /></span>{detail ? <span className="text-sm text-muted-foreground">{detail}</span> : null}</span>
        <svg className="h-10 flex-1" aria-hidden="true">
          <line x1={`${today}%`} x2={`${today}%`} y1="0" y2="100%" className="stroke-primary" />
          <line x1={`${from}%`} x2={`${to}%`} y1="50%" y2="50%" strokeWidth="4" className="stroke-control-edge" />
          <line x1={`${from}%`} x2={`${from + ((to - from) * done) / 100}%`} y1="50%" y2="50%" strokeWidth="4" className="stroke-foreground" />
          {diamonds.map((at) => <svg key={at} x={`${at}%`} y="50%" overflow="visible"><path d="M0-6 6 0 0 6-6 0z" className="fill-foreground" /></svg>)}
          {proposed === undefined ? null : <svg x={`${proposed}%`} y="20%" overflow="visible"><path d="M0-6 6 0 0 6-6 0z" className="fill-surface stroke-warn" /></svg>}
        </svg>
      </span>
    </button>
  )
}
