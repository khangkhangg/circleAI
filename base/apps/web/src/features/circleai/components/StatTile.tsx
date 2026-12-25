import type { ReactNode } from 'react'
import { cn } from 'cn'

const W = 60
const H = 30

/** The line of a sparkline: 60 by 30, the first point at x 0 and the last at x 60. */
export function Sparkline({ history }: { history: number[] }) {
  const low = Math.min(...history)
  const span = Math.max(...history) - low || 1
  const points = history.map((value, index) => `${(index * W) / (history.length - 1)},${H - ((value - low) / span) * H}`).join(' ')
  return (
    <svg data-sparkline aria-hidden="true" viewBox={`-1 -1 ${W + 2} ${H + 2}`} className="h-8 w-15 shrink-0 overflow-visible">
      <polyline points={points} fill="none" className="stroke-accent" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Walbox stat tile: label with an icon, the number, one muted line, and a sparkline when there is history. */
export function StatTile({ label, value, note, tone, icon, history, className }: {
  label: string; value: ReactNode; note?: ReactNode; tone?: 'good' | 'bad'; icon?: ReactNode; history?: number[]; className?: string
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface p-4', className)}>
      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground"><span className="truncate">{label}</span>{icon}</div>
      <div className="flex items-end justify-between gap-3">
        <span className="text-xl font-semibold tabular-nums">{value}</span>
        {history && history.length > 1 ? <Sparkline history={history} /> : null}
      </div>
      {note ? <p className={cn('text-sm', tone === 'bad' ? 'text-danger' : tone === 'good' ? 'text-ok' : 'text-muted-foreground')}>{note}</p> : null}
    </div>
  )
}
