import { locale } from '@/features/circleai/i18n'

export type Zoom = 'month' | 'quarter' | 'year'
/** How many days the track shows at each step of 16, 5 and 2 px a day on the 784 px track. */
export const ZOOM_DAYS: Record<Zoom, number> = { month: 49, quarter: 182, year: 392 }

const DAY = 86_400_000
const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY

export const periodStart = (period: string) => {
  if (/^\d{4}-\d\d$/.test(period)) return `${period}-01`
	const [year, quarter] = period.split('-Q')
  return `${year}-${String(quarter ? Number(quarter) * 3 - 2 : 1).padStart(2, '0')}-01`
}

/** A day's place on a track of `length` days, in percent, kept inside it. */
export const place = (date: string, start: string, length: number) => Math.min(Math.max((days(start, date) / length) * 100, 0), 100)

/** The days on screen. Month zoom opens around today, and a longer zoom grows until the last date and its count fit. */
export function frame(period: string, zoom: Zoom, today: string, dates: string[]) {
  if (zoom === 'month') {
    const running = days(period, today) >= 0 && days(period, today) < ZOOM_DAYS.quarter
    return { start: running ? new Date(Date.parse(today) - 16 * DAY).toISOString().slice(0, 10) : period, days: ZOOM_DAYS.month }
  }
  // 0.8 leaves room for the count after the last bar
  return { start: period, days: Math.max(ZOOM_DAYS[zoom], ...dates.map((date) => Math.ceil(days(period, date) / 0.8))) }
}

/** The widest step where every date fits. */
export const fitZoom = (dates: string[], start: string): Zoom =>
  (['month', 'quarter'] as const).find((zoom) => dates.every((date) => days(start, date) <= ZOOM_DAYS[zoom])) ?? 'year'

export function months(start: string, length: number) {
  const found: { name: string; at: number }[] = []
  const date = new Date(`${start}T00:00:00Z`)
  while (days(start, date.toISOString()) < length) {
    found.push({ name: date.toLocaleDateString(locale(), { month: 'short', timeZone: 'UTC' }), at: place(date.toISOString(), start, length) })
    date.setUTCMonth(date.getUTCMonth() + 1, 1)
  }
  return found
}

/** The 2 header lines and the grid: quarters over months at quarter zoom, months over weeks else. */
export function axis(start: string, length: number, zoom: Zoom) {
  const shown = months(start, length)
  const weeks: { name: string; at: number }[] = []
  const date = new Date(`${start}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + ((8 - date.getUTCDay()) % 7))
  for (; days(start, date.toISOString()) < length; date.setUTCDate(date.getUTCDate() + 7)) weeks.push({ name: String(date.getUTCDate()), at: place(date.toISOString(), start, length) })
  const grid = weeks.map((week) => week.at)
  // labels stay 7 percent from the right edge, and a name less than 12 percent before the next is left out
  if (zoom === 'month') return { top: shown.filter((item, index) => item.at < 93 && !(shown[index + 1] && shown[index + 1]!.at - item.at < 12)), bottom: weeks.filter((item) => item.at < 93), grid }
  const top = shown.flatMap((month, index) => {
    const at = new Date(`${start}T00:00:00Z`)
    at.setUTCMonth(at.getUTCMonth() + index, 1)
    return at.getUTCMonth() % 3 && index ? [] : [{ name: `Q${Math.floor(at.getUTCMonth() / 3) + 1} ${at.getUTCFullYear()}`, at: month.at }]
  })
  return { top, bottom: shown, grid }
}

/** A month name that the Today pill (48 px wide, mid at `today` percent of a `track` px strip) would cover or cut. */
export const behindPill = (at: number, today: number, track: number) => {
  const dx = ((at - today) / 100) * track
  return dx > -56 && dx < 24
}

/** Labels whose words fit before the next label starts; the others are left out. */
export const thin = <T extends { name: string; at: number }>(items: T[], track: number) => {
  let free = -Infinity
  return items.filter((item) => {
    const x = (item.at * track) / 100
    const width = item.name.length * 7 + 8
    // a label past 85% is drawn ending at its mark, so it covers the space before it
    const start = item.at > 85 ? x - width : x
    if (start < free) return false
    free = start + width + 8 + 7 // 8 px of air after the label, plus the diamond's half width
    return true
  })
}

/** Date labels for a row: centred on their diamond, kept inside the chart, one that would touch the one before on its side is dropped. */
export const placeLabels = (labels: { at: number; text: string; below?: boolean }[], track: number) => {
  const free = { above: -Infinity, below: -Infinity }
  return [...labels].sort((a, b) => a.at - b.at).flatMap((label) => {
    const width = label.text.length * 6.5 + 8
    const left = Math.max(0, Math.min((label.at * track) / 100 - width / 2, track - width))
    const side = label.below ? 'below' : 'above'
    if (left < free[side]) return []
    free[side] = left + width + 4
    return [{ ...label, left, width }]
  })
}
