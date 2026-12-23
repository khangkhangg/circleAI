import { t } from '@/features/circleai/i18n'
import type { BurnupPoint } from './api'

const W = 280
const H = 56

const line = (values: number[], top: number) =>
  values.map((v, i) => `${(i / (values.length - 1)) * W},${H - 4 - (v / top) * (H - 8)}`).join(' ')

/** QA-PLAN 6: tasks done against scope, one point per week. */
export function Burnup({ points }: { points: BurnupPoint[] }) {
  if (points.length < 2 || !points[points.length - 1].scope) return null
  const last = points[points.length - 1]
  const top = Math.max(...points.map((p) => p.scope), 1)
  return (
    <div className="flex flex-col gap-1 rounded-md border border-border p-3">
      <span className="text-xs text-muted-foreground">{t('Burn-up, last 7 weeks')}</span>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-14 w-full" role="img" aria-label={t('{done} of {scope} tasks done', { done: last.done, scope: last.scope })}>
        <polyline points={line(points.map((p) => p.scope), top)} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground" />
        <polyline points={line(points.map((p) => p.done), top)} fill="none" stroke="currentColor" strokeWidth="2" className="text-primary" />
      </svg>
      <span className="text-xs text-muted-foreground tabular-nums">{t('{done} of {scope} tasks done', { done: last.done, scope: last.scope })}</span>
    </div>
  )
}
