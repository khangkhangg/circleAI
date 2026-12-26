import type { Portfolio, ProjectFacts } from './api'
import { count, day, periodName } from './words'
import { t } from '@/features/circleai/i18n'

export type SortKey = 'rank' | 'due' | 'progress' | 'state' | 'roi'

const order: Record<SortKey, (row: ProjectFacts) => number | string> = {
  rank: (row) => row.rank,
  due: (row) => row.due ?? '9999',
  progress: (row) => (row.total ? row.done / row.total : 0),
  state: (row) => ['at_risk', 'on_track', 'done'].indexOf(row.state),
  roi: (row) => -(row.roi ?? -Infinity),
}

export const sortProjects = (rows: ProjectFacts[], key: SortKey) => [...rows].sort((a, b) => {
  const [first, second] = [order[key](a), order[key](b)]
  return first < second ? -1 : first > second ? 1 : a.rank - b.rank
})

/** The headline holds no money (D182). */
export function projectLine(data: Pick<Portfolio, 'projects' | 'starts_in' | 'period' | 'total_projects'>) {
  const total = data.total_projects ?? data.projects.length
  if (data.starts_in) {
    const first = new Date()
    first.setDate(first.getDate() + data.starts_in)
    return t('{n1} starts on {n2}, in {n3}. {n4} {word} into it.', { n1: periodName(data.period), n2: day(first.toLocaleDateString('en-CA')), n3: count(data.starts_in, 'day'), n4: count(total, 'project'), word: (total === 1 ? t('runs') : t('run')) })
  }
  return t('{n1}. {length} on track.', { n1: count(total, 'project'), length: data.projects.filter((row) => row.state !== 'at_risk').length })
}

/** The timeline's "By objective": 1 part for each objective with a project, then the rest. */
export function byObjective(data: Pick<Portfolio, 'objectives'>, rows: ProjectFacts[]) {
  const loose = rows.filter((row) => !row.serves.length)
  return [
    ...data.objectives.map((objective) => ({ name: objective.name, rows: rows.filter((row) => objective.project_ids.includes(row.id)) })),
    { name: t('No objective'), rows: loose.filter((row) => !row.hidden_objective) },
    { name: 'Not shown to you', rows: loose.filter((row) => row.hidden_objective) },
  ].filter((part) => part.rows.length)
}
