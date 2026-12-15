import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { ProjectTimelineRow } from '../components/okr'
import type { Portfolio, ProjectFacts } from './api'
import { axis, behindPill, frame, periodStart, place, type Zoom } from './timeline'
import { day } from './words'
import { t } from '@/features/circleai/i18n'

const BADGE = { at_risk: 'at-risk', on_track: 'on-track', done: 'done' } as const
// the track starts after the name column and its gap
const TRACK = 'absolute inset-y-0 right-0 left-72'

const dayMonth = (value: string) => day(value).replace(/^\D+ /, '')

/** Portfolio-timeline-1440: every project on 1 strip of days, read only. */
export function Timeline({ data, rows, sections, zoom, onOpen }: { data: Portfolio; rows: ProjectFacts[]; sections?: { name: string; rows: ProjectFacts[] }[]; zoom: Zoom; onOpen: (id: string) => void }) {
  const at = new Date().toLocaleDateString('en-CA')
  const dates = rows.flatMap((row) => [row.due, ...row.milestones.flatMap((milestone) => [milestone.due, milestone.proposed])]).filter((date): date is string => Boolean(date))
  const { start, days } = frame(periodStart(data.period), zoom, at, dates)
  const end = new Date(Date.parse(start) + days * 86_400_000).toISOString().slice(0, 10)
  const on = (date: string) => date >= start && date < end
  const where = (date: string) => place(date, start, days)
  // off the track, where the rows clip it, when today is outside the days on screen
  const today = on(at) ? where(at) : -10
  const { top, bottom, grid } = axis(start, days, zoom)
  const strip = useRef<HTMLDivElement>(null)
  const [track, setTrack] = useState(1000)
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
        detail={[row.state === 'at_risk' && current?.due ? `${current.name}, ${day(current.due)}, at risk.` : row.reason, proposed ? `Proposed ${day(proposed)}.` : null].filter(Boolean).join(' ')}
        label={`${row.done} of ${row.total}${proposed ? `, Proposed ${dayMonth(proposed)}` : ''}`}
        offLeft={Boolean(row.start) && row.start! < start}
          offRight={Boolean(row.due ?? row.start) && (row.due ?? row.start!) >= end}
          track={track} from={where(row.start ?? start)} to={where(row.due ?? row.start ?? start)}
        done={row.total ? row.done / row.total : 0} diamonds={row.milestones.flatMap((milestone) => (milestone.due && on(milestone.due) ? [where(milestone.due)] : []))}
        proposed={proposed && on(proposed) ? where(proposed) : undefined} today={today} grid={grid} />
    )
  }

  return (
    <section aria-label={t('Timeline')} className="flex flex-col gap-3">
      {/* a phone scrolls the months sideways, which else print on top of each other */}
      <div className="overflow-x-auto"><div className="flex flex-col max-md:min-w-240">
        <div className="relative h-13 bg-sunken text-xs">
          <span className="absolute bottom-2 left-2 flex gap-3 font-medium text-muted-foreground"><span className="w-6">{t('Rank')}</span>Project</span>
          <div ref={strip} className={TRACK}>
            <svg width="100%" height="100%" role="img" aria-label={t('Months')}>
              {top.map((item) => <text key={item.at} x={`${item.at}%`} dx={8} y={18} className="fill-foreground font-semibold">{item.name}</text>)}
              {bottom.filter((item) => !behindPill(item.at, today, track)).map((item) => <text key={item.at} x={`${item.at}%`} dx={6} y={43} className="fill-muted-foreground">{item.name}</text>)}
              {on(at) ? (
                <svg x={`${today}%`} overflow="visible">
                  <rect x={-24} y={30} width={48} height={18} rx={9} className="fill-primary" />
                  <text y={43} textAnchor="middle" className="fill-primary-foreground font-semibold">{dayMonth(at)}</text>
                </svg>
              ) : null}
            </svg>
          </div>
        </div>
        {sections
          ? sections.map((part) => (
            <Fragment key={part.name}>
              <h3 className="border-b border-border bg-sunken px-2 py-1 font-semibold">{part.name}</h3>
              {part.rows.map(line)}
            </Fragment>
          ))
          : rows.map(line)}
      </div></div>
      <p className="px-2 text-sm text-muted-foreground">{t('Dates change in the project.')}</p>
    </section>
  )
}
