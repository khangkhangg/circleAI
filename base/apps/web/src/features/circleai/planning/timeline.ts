export type Zoom = 'month' | 'quarter' | 'year'
/** How many days the track shows at each step of 16, 5 and 2 px a day on the 784 px track. */
export const ZOOM_DAYS: Record<Zoom, number> = { month: 49, quarter: 157, year: 392 }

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
