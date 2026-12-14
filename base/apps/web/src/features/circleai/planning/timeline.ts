export type Zoom = 'month' | 'quarter' | 'year'
/** How many days the track shows at each step of 16, 5 and 2 px a day on the 784 px track. */
export const ZOOM_DAYS: Record<Zoom, number> = { month: 49, quarter: 182, year: 392 }

const DAY = 86_400_000
const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY

export const periodStart = (period: string) => {
  const [year, quarter] = period.split('-Q')
  return `${year}-${String(quarter ? Number(quarter) * 3 - 2 : 1).padStart(2, '0')}-01`
}

/** A day's place on the track in percent, kept inside it. */
export const place = (date: string, start: string, zoom: Zoom) => Math.min(Math.max((days(start, date) / ZOOM_DAYS[zoom]) * 100, 0), 100)

/** The widest step where every date fits. */
export const fitZoom = (dates: string[], start: string): Zoom =>
  (['month', 'quarter'] as const).find((zoom) => dates.every((date) => days(start, date) <= ZOOM_DAYS[zoom])) ?? 'year'

export function months(start: string, zoom: Zoom) {
  const found: { name: string; at: number }[] = []
  const date = new Date(`${start}T00:00:00Z`)
  while (days(start, date.toISOString()) < ZOOM_DAYS[zoom]) {
    found.push({ name: date.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }), at: place(date.toISOString(), start, zoom) })
    date.setUTCMonth(date.getUTCMonth() + 1, 1)
  }
  return found
}

/** The 2 header lines and the grid: quarters over months at quarter zoom, months over weeks else. */
export function axis(start: string, zoom: Zoom) {
  const shown = months(start, zoom)
  const weeks: { name: string; at: number }[] = []
  const date = new Date(`${start}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + ((8 - date.getUTCDay()) % 7))
  for (; days(start, date.toISOString()) < ZOOM_DAYS[zoom]; date.setUTCDate(date.getUTCDate() + 7)) weeks.push({ name: String(date.getUTCDate()), at: place(date.toISOString(), start, zoom) })
  const grid = weeks.map((week) => week.at)
  if (zoom === 'month') return { top: shown, bottom: weeks, grid }
  const top = shown.flatMap((month, index) => {
    const at = new Date(`${start}T00:00:00Z`)
    at.setUTCMonth(at.getUTCMonth() + index, 1)
    return at.getUTCMonth() % 3 && index ? [] : [{ name: `Q${Math.floor(at.getUTCMonth() / 3) + 1} ${at.getUTCFullYear()}`, at: month.at }]
  })
  return { top, bottom: shown, grid }
}
