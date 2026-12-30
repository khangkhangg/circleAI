import { cn } from 'cn'

const R = 8
const C = 2 * Math.PI * R

/** A ring that fills with the score. The number sits next to it, so the ring is decoration. */
export function ProgressRing({ percent, tone = 'text-primary' }: { percent: number | null; tone?: string }) {
  const fill = Math.min(Math.max(percent ?? 0, 0), 100) / 100
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={cn('size-5 shrink-0 -rotate-90', tone)}>
      <circle cx="10" cy="10" r={R} fill="none" stroke="currentColor" strokeWidth="2" opacity="0.2" />
      <circle cx="10" cy="10" r={R} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray={`${C * fill} ${C}`} />
    </svg>
  )
}
