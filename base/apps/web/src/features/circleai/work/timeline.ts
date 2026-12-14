export const ZOOMS = { week: 2, month: 8, quarter: 26 } as const // weeks on screen
export type Zoom = keyof typeof ZOOMS

const DAY = 86_400_000
const iso = (time: number) => new Date(time).toISOString().slice(0, 10)

/** The weeks on screen: they start on a Monday, a quarter of the way before today. */
export function scale(today: string, zoom: Zoom) {
  const weeks = ZOOMS[zoom]
  const back = Date.parse(today) - Math.floor(weeks / 4) * 7 * DAY
  const start = back - ((new Date(back).getUTCDay() + 6) % 7) * DAY
  const days = weeks * 7
  return {
    ticks: Array.from({ length: weeks }, (_, week) => iso(start + week * 7 * DAY)),
    /** The place of a date in percent of the track; outside 0 to 100 it is not on screen. */
    at: (date: string) => ((Date.parse(date.slice(0, 10)) - start) / DAY / days) * 100,
  }
}
