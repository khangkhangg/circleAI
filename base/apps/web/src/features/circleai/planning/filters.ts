import type { ProjectFacts } from './api'

export const NO_OBJECTIVE = 'none'

const serves = (row: ProjectFacts, id: string) =>
  id === NO_OBJECTIVE ? !row.serves.length && !row.hidden_objective : row.serves.some((item) => item.id === id)

/** How many of the rows serve each objective id, "No objective" included. */
export const objectiveCounts = (rows: ProjectFacts[], ids: string[]) =>
  Object.fromEntries(ids.map((id) => [id, rows.filter((row) => serves(row, id)).length]))

/** All the late and blocked tasks of a row, though the service names at most 3. */
export const flagCounts = (row: ProjectFacts) => {
  const named = row.flags ?? []
  const late = row.flags_late ?? named.filter((flag) => flag.kind === 'late').length
  return { late, blocked: (row.flags_total ?? named.length) - late }
}
