import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { t, tn } from '@/features/circleai/i18n'
import { TodoIcon } from '../shell/icons'
import type { KeyResult, Move } from './api'
import { CONFIDENCE } from './confidence'
import { amount, day } from './words'

type Task = NonNullable<Move['tasks']>[number]
export type Feed = { result: KeyResult; move: Move }

/** What feeds my key results: projects linked to them and my open tasks. */
export function Feeds({ projects, tasks, today }: {
  projects: Feed[]
  tasks: { task: Task; result: KeyResult }[]
  today: string
}) {
  return (
    <>
      {projects.length ? (
        <section className="flex flex-col">
          <h2 className="text-base font-semibold">{t('Projects that feed my key results')} <span className="text-muted-foreground">{projects.length}</span></h2>
          {projects.map(({ result, move }) => (
            <Link key={`${move.project_id}-${result.id}`} to={`/projects/${move.project_id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2 text-sm hover:bg-hover touch:min-h-11">
              <span className="min-w-0 flex-1 basis-64">
                <span className="wrap-break-word font-medium">{move.name}</span><br />
                <span className="text-xs text-muted-foreground">{t('Feeds {name}', { name: result.name })}</span>
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">{t('{n1} of {n2} done', { n1: move.done, n2: move.total })}</span>
            </Link>
          ))}
        </section>
      ) : null}
      {tasks.length ? (
        <section className="flex flex-col">
          <h2 className="text-base font-semibold">{t('Tasks of mine that move a key result')}</h2>
          {tasks.map(({ task, result }) => (
            <div key={`${task.id}-${result.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2 text-sm">
              <TodoIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0 flex-1 basis-64">
                <span className="wrap-break-word font-medium">{task.title}</span><br />
                <span className="text-xs text-muted-foreground">{t('Moves {name}', { name: result.name })}</span>
              </span>
              {task.due ? (
                <span className={cn('text-xs', task.due < today ? 'text-destructive' : 'text-muted-foreground')}>
                  {task.due < today
                    ? tn(Math.round((Date.parse(today) - Date.parse(task.due)) / 86400000), 'Overdue {count} day', 'Overdue {count} days')
                    : day(task.due)}
                </span>
              ) : null}
            </div>
          ))}
        </section>
      ) : null}
    </>
  )
}

/** My last check-ins, newest first, with the number before and after. */
export function LastCheckIns({ results, shown = 5 }: { results: KeyResult[]; shown?: number }) {
  const [all, setAll] = useState(false)
  const rows = results
    .flatMap((result) => result.history.map((entry, index) => ({ result, entry, before: result.history[index + 1]?.value ?? null })))
    .sort((a, b) => b.entry.at.localeCompare(a.entry.at))
  if (rows.length === 0) return null
  return (
    <section className="flex flex-col">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{t('My last check-ins')}</h2>
        {rows.length > shown ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => setAll(!all)}>
            {all ? t('Show fewer') : t('Show all {count}', { count: rows.length })}
          </Button>
        ) : null}
      </div>
      {(all ? rows : rows.slice(0, shown)).map(({ result, entry, before }) => (
        <div key={`${result.id}-${entry.id}`} className="flex flex-col gap-0.5 border-b border-border py-2 text-sm">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-xs text-muted-foreground">{day(entry.at)}</span>
            <span className="font-medium">{result.name}</span>
            <span className="tabular-nums">
              {before === null ? amount(entry.value, result.unit) : t('{a} to {b}', { a: amount(before, result.unit), b: amount(entry.value, result.unit) })}
            </span>
            {entry.confidence ? <span className="text-xs text-muted-foreground">{CONFIDENCE[entry.confidence]}</span> : null}
          </span>
          {entry.note ? <span className="text-muted-foreground">{entry.note}</span> : null}
        </div>
      ))}
    </section>
  )
}
