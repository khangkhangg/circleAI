import { useEffect, useRef, useState } from 'react'
import { cn } from 'cn'
import { t, tn } from '@/features/circleai/i18n'
import type { KeyResult } from './api'
import { amount } from './words'

const RING = 64
const STROKE = 6
const R = (RING - STROKE) / 2
const CIRC = 2 * Math.PI * R

const calm = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The integer walks from the old value to the new one in --dur-slow; reduced motion jumps. */
export function useCountUp(target: number, ms = 250) {
  const [shown, setShown] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    const start = from.current
    if (start === target || calm() || typeof requestAnimationFrame !== 'function') {
      from.current = target
      setShown(target)
      return
    }
    const t0 = performance.now()
    let frame = 0
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      const eased = 1 - (1 - k) ** 3
      from.current = start + (target - start) * eased
      setShown(Math.round(from.current))
      if (k < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, ms])
  return shown
}

/** The last values, oldest first, as a 96 by 32 line with a dot on the newest. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) return null
  const lo = Math.min(...values)
  const span = Math.max(...values) - lo || 1
  const point = (v: number, i: number) => [3 + (i * 90) / (values.length - 1), 29 - ((v - lo) * 26) / span] as const
  const pts = values.map(point)
  const last = pts[pts.length - 1]
  return (
    <svg viewBox="0 0 96 32" width="96" height="32" aria-hidden className={cn('shrink-0 text-primary', className)}>
      <polyline points={pts.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {last ? <circle cx={last[0]} cy={last[1]} r="3" fill="currentColor" /> : null}
    </svg>
  )
}

/** Percent of target in a ring with a tick where the period stands today. */
export function Ring({ percent, pace }: { percent: number; pace: number | null }) {
  const shown = useCountUp(Math.round(percent))
  const arc = (Math.min(Math.max(shown, 0), 100) / 100) * CIRC
  const angle = pace === null ? null : (Math.min(Math.max(pace, 0), 100) / 100) * 360
  return (
    <div className="relative size-16 shrink-0" role="img" aria-label={t('{percent}% of target', { percent: Math.round(percent) })}>
      <svg viewBox={`0 0 ${RING} ${RING}`} className="size-16 -rotate-90" aria-hidden>
        <circle cx={RING / 2} cy={RING / 2} r={R} fill="none" strokeWidth={STROKE} className="stroke-hover" />
        <circle
          cx={RING / 2}
          cy={RING / 2}
          r={R}
          fill="none"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${arc} ${CIRC}`}
          className="stroke-primary"
        />
        {angle === null ? null : (
          <line x1={RING / 2 + R - 5} y1={RING / 2} x2={RING / 2 + R + 3} y2={RING / 2} strokeWidth="2" className="stroke-foreground" transform={`rotate(${angle} ${RING / 2} ${RING / 2})`} />
        )}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums">{shown}%</span>
    </div>
  )
}

/** The reason line under the number: how far from where the period stands. */
export function paceLine(percent: number | null, expected: number | null): string {
  if (percent === null || expected === null) return ''
  const gap = Math.round(expected - percent)
  if (gap === 0) return t('On pace')
  return gap > 0 ? tn(gap, '{count} point behind', '{count} points behind') : tn(-gap, '{count} point ahead', '{count} points ahead')
}

/** Ring and real value, the pace sentence, and a trend of the last five check-ins. */
export function ProgressHeader({ result, expected, trend }: { result: KeyResult; expected: number | null; trend: number[] }) {
  const percent = result.percent
  const reason = paceLine(percent, expected)
  const behind = percent !== null && expected !== null && Math.round(expected - percent) > 0
  return (
    <section aria-label={t('Progress')} className="@container flex items-center gap-4 rounded-xl bg-sunken p-4">
      {percent === null ? null : <Ring percent={percent} pace={expected} />}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-2xl font-semibold tabular-nums">{result.actual === null ? t('No value yet') : amount(result.actual, result.unit)}</span>
          {result.target === null ? null : <span className="text-sm text-muted-foreground">{t('of {target} target', { target: amount(result.target, result.unit) })}</span>}
        </p>
        {reason || expected !== null ? (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            {reason ? <span className={cn('inline-flex h-5 items-center rounded-md px-1.5 text-xs font-medium', behind ? 'bg-warn-tint text-warn' : 'bg-ok-tint text-ok')}>{reason}</span> : null}
            {expected === null ? null : t('Expected {percent}% today', { percent: expected })}
          </p>
        ) : null}
      </div>
      <Sparkline values={trend} className="@max-sm:hidden" />
    </section>
  )
}
