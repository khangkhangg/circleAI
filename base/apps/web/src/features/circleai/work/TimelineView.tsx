import { useState } from 'react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Button } from '@/components/ui/button'
import { TimelineBar } from '../components/work'
import { TimelineRow, type TaskStatus } from '../components/lists'
import { scale, ZOOMS, type Zoom } from './timeline'
import { shortDate, type Group } from './work'

const ROW = 'grid grid-cols-(--timeline-columns) min-h-row items-center border-b border-border'

/** Work-timeline-1440: milestones, features and tasks on weeks. A feature takes its dates from its tasks. */
export function TimelineView({ groups, today, info, onOpen }: {
  groups: Group[]
  today: string
  info: (task: TaskRecord) => { status: TaskStatus; overdue?: string }
  onOpen: (task: TaskRecord) => void
}) {
  const [zoom, setZoom] = useState<Zoom>('month')
  const { ticks, at } = scale(today, zoom)
  const now = at(today)
  const all = groups.flatMap((group) => [...group.features.flatMap((feature) => feature.children), ...group.tasks])
  const undated = all.filter((task) => !task.due_at)

  const row = (item: TaskRecord) => (
    <TimelineRow key={item.id} title={item.title} {...info(item)} at={at(item.due_at!)} today={now} onOpen={() => onOpen(item)} />
  )

  return (
    <div className="flex flex-col pb-4">
      <div className="flex flex-wrap items-center gap-1 py-2" role="group" aria-label="Zoom">
        {(Object.keys(ZOOMS) as Zoom[]).map((value) => <Button key={value} variant={zoom === value ? 'default' : 'outline'} aria-pressed={zoom === value} onClick={() => setZoom(value)}>{value[0]!.toUpperCase() + value.slice(1)}</Button>)}
      </div>
      <div className={ROW} aria-hidden="true">
        <span className="px-2 font-medium">Task</span>
        <span className="flex text-sm text-muted-foreground">{ticks.map((tick) => <span key={tick} className="min-w-0 flex-1 truncate">{Number(tick.slice(8))}{Number(tick.slice(8)) <= 7 ? ` ${shortDate(tick).split(' ').at(-1)}` : ''}</span>)}</span>
      </div>
      {groups.map((group) => (
        <div key={group.milestone?.id ?? 'none'}>
          <div className={ROW}>
            <span className="truncate px-2 font-semibold">{group.milestone?.name ?? 'No milestone'}</span>
            <span className="text-sm text-muted-foreground">{group.done} of {group.total}{group.milestone?.target_at ? `, due ${shortDate(group.milestone.target_at)}` : ''}</span>
          </div>
          {group.features.map((feature) => {
            const dates = feature.children.flatMap((child) => (child.due_at ? [child.due_at.slice(0, 10)] : [])).sort()
            const from = dates.length ? Math.max(0, at(dates[0]!)) : 0
            const to = dates.length ? Math.min(100, at(dates.at(-1)!)) : 0
            return (
              <div key={feature.task.id}>
                <button type="button" className={`${ROW} w-full text-left hover:bg-hover`} onClick={() => onOpen(feature.task)}>
                  <span className="truncate px-2 font-medium">{feature.task.title}</span>
                  <span className="flex flex-col">
                    {dates.length && to >= from ? <TimelineBar from={from} width={Math.max(1, to - from)} late={feature.badge === 'at-risk'} done={feature.badge === 'done'} /> : null}
                    <span className="text-sm text-muted-foreground">{feature.done} of {feature.total}{dates.length ? ', dates from tasks' : ''}</span>
                  </span>
                </button>
                {feature.children.filter((child) => child.due_at).map(row)}
              </div>
            )
          })}
          {group.tasks.filter((item) => item.due_at).map(row)}
        </div>
      ))}
      {undated.length ? (
        <div>
          <h2 className="px-2 py-2 font-semibold">No dates ({undated.length})</h2>
          {undated.map((item) => <button key={item.id} type="button" className="block min-h-row w-full border-b border-border px-2 text-left hover:bg-hover" onClick={() => onOpen(item)}>{item.title}</button>)}
        </div>
      ) : null}
    </div>
  )
}
