/** Where the result should be today, as a percent of the way from start to target (null when it cannot be told). */
export function expectedPercent(r: { start: number; target: number | null; expected: number | null }): number | null {
  if (r.expected === null || r.target === null || r.target === r.start) return null
  return Math.round(((r.expected - r.start) / (r.target - r.start)) * 100)
}
