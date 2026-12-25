export type Unit = 'points' | 'hours'
export const FILTERS = ['overdue', 'blocked', 'features', 'open']
export const RANGES = ['sprint', 'week', 'month', 'quarter', 'year'] as const
export type Range = (typeof RANGES)[number]

export const unitLabel = (unit: Unit) => (unit === 'hours' ? 'h' : 'pts')
export const share = (load: number, capacity: number) => (capacity > 0 ? Math.round((load / capacity) * 100) : 0)
export const standing = (load: number, capacity: number) =>
  load > capacity ? 'over' : load >= capacity * 0.8 ? 'near' : 'free'

type Loaded = { load: number; capacity: number }
export const overCount = (members: Loaded[]) => members.filter((m) => standing(m.load, m.capacity) === 'over').length
export const roomCount = (members: Loaded[]) => members.filter((m) => standing(m.load, m.capacity) === 'free').length
