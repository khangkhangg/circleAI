import { ProjectTimelineRow } from '../components/okr'
import type { Portfolio, ProjectFacts } from './api'
import { axis, periodStart, place, type Zoom } from './timeline'
import { day } from './words'

const BADGE = { at_risk: 'at-risk', on_track: 'on-track', done: 'done' } as const
// the track starts after the name column and its gap
const TRACK = 'absolute inset-y-0 right-0 left-72'

const dayMonth = (value: string) => day(value).replace(/^\D+ /, '')

/** Portfolio-timeline-1440: every project on 1 strip of days, read only. */
export function Timeline({ data, rows, zoom, onOpen }: { data: Portfolio; rows: ProjectFacts[]; zoom: Zoom; onOpen: (id: string) => void }) {
  const start = periodStart(data.period)
  const at = new Date().toLocaleDateString('en-CA')
  const today = place(at, start, zoom)
  const { top, bottom, grid } = axis(start, zoom)

  return (
    <section aria-label="Timeline" className="flex flex-col gap-3">
      {/* a phone scrolls the months sideways, which else print on top of each other */}
      <div className="overflow-x-auto"><div className="flex flex-col max-md:min-w-240">
        <div className="relative h-13 bg-sunken text-xs">
          <span className="absolute bottom-2 left-2 flex gap-3 font-medium text-muted-foreground"><span className="w-6">Rank</span>Project</span>
          <div className={TRACK}>
            <svg width="100%" height="100%" role="img" aria-label="Months">
              {top.map((item) => <text key={item.at} x={`${item.at}%`} dx={8} y={18} className="fill-foreground font-semibold">{item.name}</text>)}
              {bottom.map((item) => <text key={item.at} x={`${item.at}%`} dx={6} y={43} className="fill-muted-foreground">{item.name}</text>)}
              <svg x={`${today}%`} overflow="visible">
                <rect x={-24} y={30} width={48} height={18} rx={9} className="fill-primary" />
                <text y={43} textAnchor="middle" className="fill-primary-foreground font-semibold">{dayMonth(at)}</text>
              </svg>
            </svg>
          </div>
        </div>
        {rows.map((row) => {
          const current = row.milestones.find((milestone) => milestone.total === 0 || milestone.done < milestone.total)
          const proposed = row.milestones.find((milestone) => milestone.proposed)?.proposed
          return (
            <ProjectTimelineRow key={row.id} rank={row.rank} name={row.name} badge={BADGE[row.state]} onOpen={() => onOpen(row.id)}
              detail={[row.state === 'at_risk' && current?.due ? `${current.name}, ${day(current.due)}, at risk.` : row.reason, proposed ? `Proposed ${day(proposed)}.` : null].filter(Boolean).join(' ')}
              label={`${row.done} of ${row.total}${proposed ? `, Proposed ${dayMonth(proposed)}` : ''}`}
              from={place(row.start ?? start, start, zoom)} to={place(row.due ?? row.start ?? start, start, zoom)}
              done={row.total ? row.done / row.total : 0} diamonds={row.milestones.flatMap((milestone) => (milestone.due ? [place(milestone.due, start, zoom)] : []))}
              proposed={proposed ? place(proposed, start, zoom) : undefined} today={today} grid={grid} />
          )
        })}
      </div></div>
      <p className="px-2 text-sm text-muted-foreground">Dates change in the project.</p>
    </section>
  )
}
