import { t, tn } from '@/features/circleai/i18n'
import { LayersIcon, TargetIcon, TasksIcon } from '../shell/icons'
import type { KeyResult, MyYear } from './api'
import { averagePercent } from './myKeyResults'
import { ProgressRing } from './ProgressRing'

const GOOD = ['on_track', 'done', 'achieved']

/** The right column: my progress, where I help, and my year. */
export function MyOkrsAside({ results, quarters, last, teams, owned, tasks, done }: {
  results: KeyResult[]
  quarters: MyYear['quarters']
  last: number | null
  teams: number
  owned: number
  tasks: number
  done: number
}) {
  const percent = averagePercent(results)
  const on = results.filter((result) => GOOD.includes(result.state)).length
  const risk = results.filter((result) => result.state === 'at_risk').length
  const off = results.filter((result) => result.state === 'missed').length
  return (
    <aside className="flex w-80 max-w-full flex-col gap-2">
      <h2 className="text-base font-semibold">{t('My progress')}</h2>
      <div className="flex flex-col gap-2 rounded-lg border border-border p-4 text-sm">
        <div className="flex items-center gap-3">
          <ProgressRing percent={percent} />
          <span className="text-2xl font-semibold tabular-nums">{percent === null ? '-' : `${percent}%`}</span>
          <span className="text-muted-foreground">{tn(results.length, 'Average of {count} key result', 'Average of {count} key results')}</span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
          <span>{t('On track')} <b className="text-foreground">{on}</b></span>
          <span>{t('At risk')} <b className="text-foreground">{risk}</b></span>
          <span>{t('Off track')} <b className="text-foreground">{off}</b></span>
        </div>
        {last === null ? null : <p className="text-muted-foreground">{t('Last quarter you ended at {n}%.', { n: last })}</p>}
      </div>
      <h2 className="text-base font-semibold">{t('Where I help')}</h2>
      <div className="flex flex-col gap-2 rounded-lg border border-border p-4 text-sm">
        <span className="flex items-center gap-3">
          <LayersIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          {tn(teams, 'Contributing to {count} team objective', 'Contributing to {count} team objectives')}
        </span>
        <span className="flex items-center gap-3">
          <TargetIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          {tn(owned, 'Owner of {count} objective', 'Owner of {count} objectives')}
        </span>
        <span className="flex items-center gap-3">
          <TasksIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          {t('{n1} tasks linked, {n2} done', { n1: tasks, n2: done })}
        </span>
      </div>
      <h2 className="text-base font-semibold">{t('My year')}</h2>
      <p className="text-sm text-muted-foreground">{t('Score of my objectives by quarter')}</p>
      <div className="flex h-40 items-end justify-around gap-3 rounded-lg border border-border p-4 text-sm">
        {quarters.map((quarter) => (
          <span key={quarter.period} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="tabular-nums text-xs">{quarter.score === null ? '-' : `${quarter.score}%`}</span>
            <span className="w-full max-w-10 rounded-t-sm bg-foreground" style={{ height: `${Math.round((quarter.score ?? 0) * 0.7)}%` }} />
            <span className="text-xs text-muted-foreground">{quarter.period.slice(5)}</span>
          </span>
        ))}
      </div>
    </aside>
  )
}
