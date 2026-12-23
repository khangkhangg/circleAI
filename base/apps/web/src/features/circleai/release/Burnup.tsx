import { t } from '@/features/circleai/i18n'
import { shortDate } from '../work/work'
import type { BurnupPoint } from './api'

const W = 280
const H = 56

const line = (values: number[], top: number) =>
  values.map((v, i) => `${(i / (values.length - 1)) * W},${H - 4 - (v / top) * (H - 8)}`).join(' ')

/** QA-PLAN 6: tasks done against scope, one point per week. */
export function Burnup({ points }: { points: BurnupPoint[] }) {
  if (points.length < 2 || !points[points.length - 1].scope) return null
  const last = points[points.length - 1]
  const quiet = points.filter((p) => p.scope > 0).length < 2
  const top = Math.max(...points.map((p) => p.scope), 1)
  const first = points[0]
  return (
    <div className="flex flex-col gap-1 rounded-md border border-border p-3">
      <span className="text-xs text-muted-foreground">{t('Burn-up, last 7 weeks')}</span>
      {quiet ? <span className="text-sm text-muted-foreground">{t('Not enough history yet')}</span> : (
        <>
          <svg viewBox={`0 0 ${W} ${H}`} className="h-14 w-full" role="img" aria-label={t('{done} of {scope} tasks done', { done: last.done, scope: last.scope })}>
            <line x1="0" x2={W} y1={H - 4} y2={H - 4} stroke="currentColor" strokeWidth="1" className="text-border" />
            <polyline points={line(points.map((p) => p.scope), top)} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground" />
            <polyline points={line(points.map((p) => p.done), top)} fill="none" stroke="currentColor" strokeWidth="2" className="text-primary" />
          </svg>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span data-end>{shortDate(first.day)}</span>
            <span data-end>{shortDate(last.day)}</span>
          </div>
        </>
      )}
      <span className="text-xs text-muted-foreground tabular-nums">{t('{done} of {scope} tasks done', { done: last.done, scope: last.scope })}</span>
    </div>
  )
}
