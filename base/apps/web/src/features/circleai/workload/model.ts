// shortcut: mirrors MAX_PROJECTS in service/circleai/workload.py, replace when the service returns the count
export const MAX_PROJECTS = 50
export type Unit = 'points' | 'hours'
export const FILTERS = ['overdue', 'blocked', 'features', 'open']
export const RANGES = ['sprint', 'week', 'month', 'quarter', 'year'] as const
export type Range = (typeof RANGES)[number]

export const unitLabel = (unit: Unit) => (unit === 'hours' ? 'h' : 'pts')
export const share = (load: number, capacity: number) => (capacity > 0 ? Math.round((load / capacity) * 100) : 0)
/** Where a load stands in a word; the service sends it alone for teammates a member may not count. */
export type Band = 'free' | 'near' | 'over'
export const standing =  (load: number, capacity: number) =>
  load > capacity ? 'over' : load >= capacity * 0.8 ? 'near' : 'free'

const monday = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return d.getTime()
}
const WEEK_MS = 7 * 86_400_000

/** A member's open tasks as Overdue, This week, Next week and Later; empty groups are left out. */
export function groupByDue<T extends { due: string | null }>(tasks: T[], today: string) {
  const mine = monday(today)
  const keyOf = (due: string | null) =>
    !due ? 'later' : due < today ? 'overdue' : monday(due) === mine ? 'week' : monday(due) === mine + WEEK_MS ? 'next' : 'later'
  return (['overdue', 'week', 'next', 'later'] as const)
    .map((key) => ({ key, tasks: tasks.filter((task) => keyOf(task.due) === key) }))
    .filter((group) => group.tasks.length)
}

type Loaded = { load: number; capacity: number }
export const overCount = (members: Loaded[]) => members.filter((m) => standing(m.load, m.capacity) === 'over').length
export const roomCount = (members: Loaded[]) => members.filter((m) => standing(m.load, m.capacity) === 'free').length
