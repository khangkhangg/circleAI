import { t } from '@/features/circleai/i18n'

/** Share of a period ('2026-Q4' or '2026') that has passed on `now`, 0 to 1; null when the period is not one of those. */
export function periodElapsed(period: string, now: Date) {
  const match = /^(\d{4})(?:-Q([1-4]))?$/.exec(period)
  if (!match) return null
  const year = Number(match[1])
  const first = match[2] ? (Number(match[2]) - 1) * 3 : 0
  const start = Date.UTC(year, first, 1)
  const end = Date.UTC(year, first + (match[2] ? 3 : 12), 1)
  return Math.min(1, Math.max(0, (now.getTime() - start) / (end - start)))
}

const R = 7
const C = 2 * Math.PI * R

/** A 16px ring of how far through the period we are, quiet beside the period picker. */
export function PeriodRing({ period, now = new Date() }: { period: string; now?: Date }) {
  const share = periodElapsed(period, now)
  if (share === null) return null
  const percent = Math.round(share * 100)
  return (
    <svg
      role="img"
      aria-label={t('{n1}% of the period has passed', { n1: percent })}
      viewBox="0 0 18 18"
      className="size-4 shrink-0 -rotate-90"
    >
      <title>{t('{n1}% of the period has passed', { n1: percent })}</title>
      <circle cx="9" cy="9" r={R} fill="none" strokeWidth="2" className="stroke-border" />
      <circle cx="9" cy="9" r={R} fill="none" strokeWidth="2" strokeLinecap="round" strokeDasharray={`${share * C} ${C}`} className="stroke-accent" />
    </svg>
  )
}
