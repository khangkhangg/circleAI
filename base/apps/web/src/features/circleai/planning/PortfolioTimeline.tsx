import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ProjectTimelineRow } from '../components/okr'
import type { Portfolio, ProjectFacts } from './api'
import { axis, behindPill, frame, periodStart, place, type Zoom } from './timeline'
import { day } from './words'
import { locale, t } from '@/features/circleai/i18n'

const BADGE = { at_risk: 'at-risk', on_track: 'on-track', done: 'done' } as const
// the track starts after the name column and its gap
const TRACK = 'absolute inset-y-0 right-0 left-75 xl:left-90'

const dayMonth = (value: string) => day(value).replace(/^\D+ /, '')
// a Today pill is 48 px wide, so Vietnamese shows day/month in numbers
const pillDate = (value: string) => (locale() === 'vi-VN' ? new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString(locale(), { day: 'numeric', month: 'numeric' }) : dayMonth(value))

const Key = ({ className, children }: { className: string; children: string }) => (
  <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`inline-block shrink-0 ${className}`} />{children}</span>
)

/** Portfolio-timeline-1440: every project on 1 strip of days, read only. */
export function Timeline({ data, rows: all, sections, zoom, onOpen }: { data: Portfolio; rows: ProjectFacts[]; sections?: { name: string; rows: ProjectFacts[] }[]; zoom: Zoom; onOpen: (id: string) => void }) {
  const at = new Date().toLocaleDateString('en-CA')
  const dates = all.flatMap((row) => [row.due, ...row.milestones.flatMap((milestone) => [milestone.due, milestone.proposed])]).filter((date): date is string => Boolean(date))
  const { start, days } = frame(periodStart(data.period), zoom, at, dates)
  const end = new Date(Date.parse(start) + days * 86_400_000).toISOString().slice(0, 10)
  const on = (date: string) => date >= start && date < end
  const where = (date: string) => place(date, start, days)
  // off the track, where the rows clip it, when today is outside the days on screen
  const today = on(at) ? where(at) : -10
  const { top, bottom, grid } = axis(start, days, zoom)
  const strip = useRef<HTMLDivElement>(null)
  const [track, setTrack] = useState(1000)
  const [only, setOnly] = useState('all')
  const match = (row: ProjectFacts) => only === 'all' || (only === 'none' ? !row.serves.length && !row.hidden_objective : row.serves.some((item) => item.id === only))
  const rows = all.filter(match)
  const chips: [string, string][] = [['all', t('All objectives')], ...data.objectives.map((item): [string, string] => [item.id, item.name]), ['none', t('No objective')]]
  useLayoutEffect(() => {
    const watch = new ResizeObserver(() => setTrack(strip.current!.clientWidth || 1000))
    watch.observe(strip.current!)
    return () => watch.disconnect()
  }, [])

  const line = (row: ProjectFacts) => {
    const current = row.milestones.find((milestone) => milestone.total === 0 || milestone.done < milestone.total)
    const proposed = row.milestones.find((milestone) => milestone.proposed)?.proposed
    return (
      <ProjectTimelineRow key={row.id} rank={row.rank} name={row.name} badge={BADGE[row.state]} onOpen={() => onOpen(row.id)}
        detail={[row.reason, row.flags?.map((flag) => flag.title).filter(Boolean).join(', '), current?.due ? t('Next {name}, {n1}', { name: current.name, n1: day(current.due) }) : null].filter(Boolean).join(' · ')}
        lead={row.lead?.name ?? undefined} late={row.state !== 'done' && row.days !== null && row.days < 0}
        objective={row.serves[0]?.name ?? (row.hidden_objective ? t('Not shown to you') : t('No objective'))}
        objectiveNone={!row.serves.length} objectiveMore={row.serves.slice(1).map((item) => item.name)}
        label={`${row.done} of ${row.total}${proposed ? t(', Proposed {n1}', { n1: dayMonth(proposed) }) : ''}`}
        offLeft={Boolean(row.start) && row.start! < start}
          offRight={Boolean(row.due ?? row.start) && (row.due ?? row.start!) >= end}
          track={track} from={where(row.start ?? start)} to={where(row.due ?? row.start ?? start)}
        done={row.total ? row.done / row.total : 0} diamonds={row.milestones.flatMap((milestone) => (milestone.due && on(milestone.due) ? [{ at: where(milestone.due), state: milestone.state }] : []))}
        proposed={proposed && on(proposed) ? where(proposed) : undefined} today={today} grid={grid} />
    )
  }

  return (
    <section aria-label={t('Timeline')} className="flex flex-col gap-3">
      <div role="group" aria-label={t('Objective')} className="flex flex-wrap gap-2">
        {chips.map(([id, name]) => <Button key={id} variant="outline" aria-pressed={only === id} className={only === id ? 'border-foreground' : undefined} onClick={() => setOnly(id)}>{name}</Button>)}
      </div>
      {/* a phone scrolls the months sideways, which else print on top of each other */}
      <div className="overflow-x-auto"><div className="flex flex-col max-md:min-w-240">
        <div className="relative h-13 bg-sunken text-xs">
          <span className="absolute bottom-2 left-2 flex gap-3 font-medium text-muted-foreground"><span className="w-8 shrink-0 whitespace-nowrap [html[lang=vi]_&]:w-14">{t('Rank')}</span>{t('Project')}</span>
          <div ref={strip} className={TRACK}>
            <svg width="100%" height="100%" role="img" aria-label={t('Months')}>
              {top.map((item) => <text key={item.at} x={`${item.at}%`} dx={8} y={18} className="fill-foreground font-semibold">{item.name}</text>)}
              {bottom.filter((item) => !behindPill(item.at, today, track)).map((item) => <text key={item.at} x={`${item.at}%`} dx={6} y={43} className="fill-muted-foreground">{item.name}</text>)}
              {on(at) ? (
                <svg x={`${today}%`} overflow="visible">
                  <rect x={-24} y={30} width={48} height={18} rx={9} className="fill-primary" />
                  <text y={43} textAnchor="middle" className="fill-primary-foreground font-semibold">{pillDate(at)}</text>
                </svg>
              ) : null}
            </svg>
          </div>
        </div>
        {sections
          ? sections.filter((part) => part.rows.some(match)).map((part) => (
            <Fragment key={part.name}>
              <h3 className="border-b border-border bg-sunken px-2 py-1 font-semibold">{part.name}</h3>
              {part.rows.filter(match).map(line)}
            </Fragment>
          ))
          : rows.map(line)}
      </div></div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-2 text-xs text-muted-foreground">
        <Key className="h-2.5 w-6 rounded-full bg-ok">{t('On track')}</Key>
        <Key className="h-2.5 w-6 rounded-full bg-warn">{t('At risk')}</Key>
        <Key className="h-2.5 w-6 rounded-full border border-destructive bg-danger-tint">{t('Past its due date')}</Key>
        <span>{t('Fill shows tasks done')}</span>
        <Key className="size-2.5 rotate-45 bg-foreground">{t('Milestone done')}</Key>
        <Key className="size-2.5 rotate-45 border-2 border-foreground bg-surface">{t('Milestone due')}</Key>
        <Key className="size-2.5 rotate-45 bg-destructive">{t('Milestone at risk')}</Key>
        <Key className="size-2.5 rotate-45 border border-dashed border-warn bg-warn-tint">{t('Proposed date')}</Key>
        <Key className="h-3.5 w-0.5 bg-primary">{t('Today')}</Key>
      </div>
      <p className="px-2 text-sm text-muted-foreground">{t('Dates change in the project.')}</p>
    </section>
  )
}
