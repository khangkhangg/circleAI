import type { ProjectFacts } from './api'

export const NO_OBJECTIVE = 'none'

const serves = (row: ProjectFacts, id: string) =>
  id === NO_OBJECTIVE ? !row.serves.length && !row.hidden_objective : row.serves.some((item) => item.id === id)

/** Union inside each filter, both filters have to match. Nothing picked means no filter. */
export const matches = (row: ProjectFacts, { objectives, people }: { objectives: string[]; people: string[] }) =>
  (!objectives.length || objectives.some((id) => serves(row, id)))
  && (!people.length || (row.people ?? []).some((item) => people.includes(item.id)))

const chipWidth = (name: string) => name.length * 7 + 34 + 8 // text, padding and border, gap
const PICKER = 140 // the "All objectives" chip and the "+N more" chip, kept free on the row

/** The chips that fit one row: the picked ones always, then the others in order while there is room. */
export function visibleChips<T extends { id: string; name: string }>(items: T[], picked: string[], width: number): T[] {
  const sum = (list: T[]) => list.reduce((total, item) => total + chipWidth(item.name), 0)
  if (sum(items) + PICKER <= width) return items
  const shown = new Set(picked)
  let room = width - 2 * PICKER - sum(items.filter((item) => shown.has(item.id)))
  for (const item of items) {
    if (shown.has(item.id)) continue
    room -= chipWidth(item.name)
    if (room < 0) break
    shown.add(item.id)
  }
  return items.filter((item) => shown.has(item.id))
}

/** Everyone on the portfolio, the one on the most projects first. */
export function peopleOn(rows: ProjectFacts[]) {
  const found = new Map<string, { id: string; name: string | null; count: number }>()
  for (const item of rows.flatMap((row) => row.people ?? [])) found.set(item.id, { ...item, count: (found.get(item.id)?.count ?? 0) + 1 })
  return [...found.values()].sort((a, b) => b.count - a.count)
}

/** How many of the rows serve each objective id, "No objective" included. */
export const objectiveCounts = (rows: ProjectFacts[], ids: string[]) =>
  Object.fromEntries(ids.map((id) => [id, rows.filter((row) => serves(row, id)).length]))

/** All the late and blocked tasks of a row, though the service names at most 3. */
export const flagCounts = (row: ProjectFacts) => {
  const named = row.flags ?? []
  const late = row.flags_late ?? named.filter((flag) => flag.kind === 'late').length
  return { late, blocked: (row.flags_total ?? named.length) - late }
}
