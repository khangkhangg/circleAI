import { useState } from 'react'
import { ProjectTimelineRow } from '../components/okr'
import type { Portfolio, ProjectFacts } from './api'
import { Choose } from './common'
import { fitZoom, months, periodStart, place, type Zoom } from './timeline'
import { day } from './words'

const BADGE = { at_risk: 'at-risk', on_track: 'on-track', done: 'done' } as const

/** Portfolio-timeline-1440: every project on 1 strip of days, read only. */
export function Timeline({ data, rows, onOpen }: { data: Portfolio; rows: ProjectFacts[]; onOpen: (id: string) => void }) {
  const [picked, setPicked] = useState<Zoom>()
  const start = periodStart(data.period)
  const zoom = picked ?? fitZoom(rows.flatMap((row) => (row.due ? [row.due] : [])), start)
  const today = place(new Date().toLocaleDateString('en-CA'), start, zoom)
  return (
    <section aria-label="Timeline" className="flex flex-col gap-1">
      <div className="flex items-center justify-end">
        <Choose label="Zoom" value={zoom} onChange={(value) => setPicked(value as Zoom)} options={[['month', 'Month'], ['quarter', 'Quarter'], ['year', 'Year']]} />
      </div>
      {/* a phone scrolls the months sideways, which else print on top of each other */}
      <div className="overflow-x-auto"><div className="flex flex-col gap-1 max-md:min-w-240">
      <div className="flex gap-3 bg-sunken px-2 py-1 text-xs font-medium text-muted-foreground">
        <span className="w-6">Rank</span><span className="w-60">Project</span>
        <svg className="h-4 flex-1" role="img" aria-label="Months">
          {months(start, zoom).map((month) => <text key={month.at} x={`${month.at}%`} y="12" className="fill-current">{month.name}</text>)}
        </svg>
      </div>
      {rows.map((row) => {
        const current = row.milestones.find((milestone) => milestone.total === 0 || milestone.done < milestone.total)
        const proposed = row.milestones.find((milestone) => milestone.proposed)?.proposed
        return (
          <div key={row.id} onClick={() => onOpen(row.id)}>
            <ProjectTimelineRow rank={row.rank} name={row.name} badge={BADGE[row.state]}
              detail={[row.state === 'at_risk' && current?.due ? `${current.name}, ${day(current.due)}, at risk.` : row.reason, proposed ? `Proposed ${day(proposed)}.` : null].filter(Boolean).join(' ')}
              from={place(row.start ?? start, start, zoom)} to={place(row.due ?? row.start ?? start, start, zoom)}
              done={row.total ? row.done / row.total : 0} diamonds={row.milestones.flatMap((milestone) => (milestone.due ? [place(milestone.due, start, zoom)] : []))}
              proposed={proposed ? place(proposed, start, zoom) : undefined} today={today} />
          </div>
        )
      })}
      </div></div>
      <p className="text-sm text-muted-foreground">Dates change in the project.</p>
    </section>
  )
}
