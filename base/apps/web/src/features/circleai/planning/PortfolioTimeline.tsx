import { projectFlags } from './projectFlags'
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ProjectTimelineRow } from '../components/okr'
import type { Portfolio, ProjectFacts } from './api'
import { axis, behindPill, thin, frame, periodStart, place, type Zoom } from './timeline'
import { ProjectCard, finePointer, flagText, placeCard } from './ProjectCard'
import { day } from './words'
import { locale, t } from '@/features/circleai/i18n'

const BADGE = { at_risk: 'at-risk', on_track: 'on-track', done: 'done' } as const
// the track starts after the name column and its gap
const TRACK = 'absolute inset-y-0 right-24 left-75 xl:left-90'

const dayMonth = (value: string) => day(value).replace(/^\D+ /, '')
// a Today pill is 48 px wide, so Vietnamese shows day/month in numbers
const pillDate = (value: string) => (locale() === 'vi-VN' ? new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString(locale(), { day: 'numeric', month: 'numeric' }) : dayMonth(value))

const Key = ({ className, children }: { className: string; children: string }) => (
  <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`inline-block shrink-0 ${className}`} />{children}</span>
)

/** Portfolio-timeline-1440: every project on 1 strip of days, read only. */
export function Timeline({ data, rows, sections, zoom, compact, onOpen }: { compact?: boolean; data: Portfolio; rows: ProjectFacts[]; sections?: { name: string; rows: ProjectFacts[] }[]; zoom: Zoom; onOpen: (id: string) => void }) {
  const at = new Date().toLocaleDateString('en-CA')
  const dates = data.projects.flatMap((row) => [row.due, ...row.milestones.flatMap((milestone) => [milestone.due, milestone.proposed])]).filter((date): date is string => Boolean(date))
  const { start, days } = frame(periodStart(data.period), zoom, at, dates)
  const end = new Date(Date.parse(start) + days * 86_400_000).toISOString().slice(0, 10)
  const on = (date: string) => date >= start && date < end
  const where = (date: string) => place(date, start, days)
  // off the track, where the rows clip it, when today is outside the days on screen
  const today = on(at) ? where(at) : -10
  const { top, bottom, grid } = axis(start, days, zoom)
  const [card, setCard] = useState<{ row: ProjectFacts; top: number; left: number } | null>(null)
  const timer = useRef(0)
  const hide = () => { window.clearTimeout(timer.current); setCard(null) }
  // the card opens after 300 ms of hover, at once on keyboard focus
  const show = (row: ProjectFacts, el: HTMLElement, wait: number) => {
    window.clearTimeout(timer.current)
    const scroller = el.parentElement!.parentElement!
    timer.current = window.setTimeout(() => setCard({ row, top: el.offsetTop + el.offsetHeight, left: placeCard((window.innerWidth >= 1280 ? 360 : 300) + 16, scroller.scrollLeft + scroller.clientWidth) }), wait)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])
  // WCAG 1.4.13: Escape closes the card wherever focus is
  useEffect(() => {
    if (!card) return
    const close = (event: KeyboardEvent) => event.key === 'Escape' && hide()
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [card])
  const strip = useRef<HTMLDivElement>(null)
  const [track, setTrack] = useState(1000)
  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    setTrack(strip.current!.clientWidth || 1000)
    const watch = new ResizeObserver(() => setTrack(strip.current!.clientWidth || 1000))
    watch.observe(strip.current!)
    return () => watch.disconnect()
  }, [])

  const line = (row: ProjectFacts) => {
    const current = row.milestones.find((milestone) => milestone.total === 0 || milestone.done < milestone.total)
    const proposed = row.milestones.find((milestone) => milestone.proposed)?.proposed
    return (
      <div key={row.id} data-project-row={row.id} className="relative flex" aria-describedby={card?.row.id === row.id ? 'project-card' : undefined} onPointerEnter={(event) => finePointer(event.pointerType) && show(row, event.currentTarget, 300)} onPointerLeave={hide}
      onFocus={(event) => show(row, event.currentTarget, 0)} onBlur={hide}>
      <ProjectTimelineRow className="min-w-0 flex-1" flag={projectFlags(row, ['feeds'])} rank={row.rank} name={row.name} badge={BADGE[row.state]} onOpen={() => onOpen(row.id)}
        detail={[row.reason, row.due ? t('Due {n1}', { n1: day(row.due) }) : null, row.flags?.map((flag) => flag.title).filter(Boolean).join(', '), current?.due ? t('Next {name}, {n1}', { name: current.name, n1: day(current.due) }) : null].filter(Boolean).join(' · ')}
        lead={row.lead?.name ?? undefined} late={row.state !== 'done' && row.days !== null && row.days < 0}
        objective={row.serves[0]?.name ?? (row.hidden_objective ? t('Not shown to you') : t('No objective'))}
        objectiveNone={!row.serves.length} objectiveMore={row.serves.slice(1).map((item) => item.name)}
        label={`${row.done} of ${row.total}${proposed ? t(', Proposed {n1}', { n1: dayMonth(proposed) }) : ''}`}
        offLeft={Boolean(row.start) && row.start! < start}
          offRight={Boolean(row.due ?? row.start) && (row.due ?? row.start!) >= end}
          track={track} from={where(row.start ?? start)} to={where(row.due ?? row.start ?? start)}
        done={row.total ? row.done / row.total : 0} diamonds={row.milestones.flatMap((milestone) => (milestone.due && on(milestone.due) ? [{ at: where(milestone.due), state: milestone.state }] : []))}
        proposed={proposed && on(proposed) ? where(proposed) : undefined} today={today} grid={grid}
        labels={[...(current?.due && on(current.due) ? [{ at: where(current.due), text: day(current.due) }] : []), ...(proposed && on(proposed) ? [{ at: where(proposed), text: t('Proposed {n1}', { n1: day(proposed) }), below: true }] : [])]} />
      {compact ? null : <span className="flex w-24 shrink-0 items-center px-2">{flagText(row) ? <span title={flagText(row)} className="flex flex-col rounded-md bg-danger-tint px-2 text-xs font-medium leading-5 text-destructive">{flagText(row).split(', ').map((part) => <span key={part}>{part}</span>)}</span> : null}</span>}
    </div>
    )
  }

  return (
    <section aria-label={t('Timeline')} className="flex flex-col gap-3" onKeyDown={(event) => event.key === 'Escape' && hide()}>
      {/* a phone scrolls the months sideways, which else print on top of each other */}
      <div className="overflow-x-auto"><div className="relative flex flex-col max-md:min-w-240">
        <div className="relative h-13 bg-sunken text-xs">
          <span className="absolute bottom-2 left-2 flex gap-3 font-medium text-muted-foreground"><span className="w-8 shrink-0 whitespace-nowrap [html[lang=vi]_&]:w-14">{t('Rank')}</span>{t('Project')}</span>
          <div ref={strip} className={compact ? TRACK.replace('right-24', 'right-0') : TRACK}>
            <svg width="100%" height="100%" role="img" aria-label={t('Months')}>
              {thin(top, track).map((item) => <text key={item.at} x={`${item.at}%`} dx={item.at > 85 ? -8 : 8} textAnchor={item.at > 85 ? 'end' : 'start'} y={18} className="fill-foreground font-semibold">{item.name}</text>)}
              {thin(bottom.filter((item) => !behindPill(item.at, today, track)), track).map((item) => <text key={item.at} x={`${item.at}%`} dx={item.at > 85 ? -6 : 6} textAnchor={item.at > 85 ? 'end' : 'start'} y={43} className="fill-muted-foreground">{item.name}</text>)}
              {on(at) ? (
                <svg x={`${today}%`} overflow="visible">
                  <rect x={-24} y={30} width={48} height={18} rx={9} className="fill-primary" />
                  <text y={43} textAnchor="middle" className="fill-primary-foreground font-semibold">{pillDate(at)}</text>
                </svg>
              ) : null}
            </svg>
          </div>
        </div>
        {card ? <ProjectCard row={card.row} top={card.top} left={card.left} /> : null}
        {sections
          ? sections.map((part) => (
            <Fragment key={part.name}>
              <h3 className="border-b border-border bg-sunken px-2 py-1 font-semibold">{part.name}</h3>
              {part.rows.map(line)}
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
        <Key className="size-2.5 rotate-45 border-2 border-control-edge bg-surface">{t('Milestone due')}</Key>
        <Key className="size-2.5 rotate-45 bg-destructive">{t('Milestone at risk')}</Key>
        <Key className="size-2.5 rotate-45 border border-dashed border-warn bg-warn-tint">{t('Proposed date')}</Key>
        <Key className="h-3.5 w-0.5 bg-primary">{t('Today')}</Key>
      </div>
      <p className="px-2 text-sm text-muted-foreground">{t('Dates change in the project.')}</p>
    </section>
  )
}
