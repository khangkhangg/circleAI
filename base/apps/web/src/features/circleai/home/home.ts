import type { TaskRecord } from '@orbit/api/generated/types.gen'
import type { BadgeKind } from '../components/labels'
import { overdueDays, planState, statusOf, type Group } from '../work/work'
import { t, tn } from '@/features/circleai/i18n'

type Statuses = Parameters<typeof statusOf>[1]

export const tasksOf = (group: Group) => [...group.features.flatMap((feature) => feature.children), ...group.tasks]

const plural = (count: number) => tn(count, '{count} task', '{count} tasks')

/** D33: code decides "At risk", so it cannot go stale, and the reason always stands beside the word. */
export function health(groups: readonly Group[], statuses: Statuses, today: string, dateChange: boolean) {
  const current = groups.find((group) => group.milestone && group.done < group.total)
  const open = current ? tasksOf(current) : []
  const late = open.filter((task) => overdueDays(task, statuses, today)).length
  // every blocked task, late or not, as Work and Slipping count them
  const blocked = open.filter((task) => statusOf(task, statuses) === 'blocked').length
  if (!late && !blocked && !dateChange) return { current, atRisk: false }
  const counts = [late ? t('{n1} overdue', { n1: plural(late) }) : '', blocked ? (late ? t('{blocked} blocked', { blocked }) : t('{n1} blocked', { n1: plural(blocked) })) : ''].filter(Boolean).join(' and ')
  const reason = [counts ? `${counts} in ${current!.milestone!.name}` : '', dateChange ? 'a date change is proposed' : ''].filter(Boolean).join(', and ')
  return { current, atRisk: true, reason }
}

/** Late and blocked work, the oldest due date first. */
export function slipping(tasks: readonly TaskRecord[], statuses: Statuses, today: string) {
  const late = tasks.filter((task) => overdueDays(task, statuses, today))
  const blocked = tasks.filter((task) => statusOf(task, statuses) === 'blocked' && !late.includes(task))
  return { rows: [...late, ...blocked].sort((a, b) => (a.due_at ?? '9').localeCompare(b.due_at ?? '9')), late: late.length, blocked: tasks.filter((task) => statusOf(task, statuses) === 'blocked').length }
}

/** The launch is the earliest planned release date, so Home and the Release page show the same one. */
export function launch(releases: readonly { id?: string; launch_date: string | null; status: string }[], today: string) {
  const next = releases.filter((r) => r.status === 'planned' && r.launch_date).sort((a, b) => (a.launch_date ?? '').slice(0, 10).localeCompare((b.launch_date ?? '').slice(0, 10)))[0]
  const date = next?.launch_date?.slice(0, 10)
  return date ? { id: next?.id, date, days: Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000) } : undefined
}
/** D89: an overdue task puts any milestone at risk. `currentAtRisk` carries blocked tasks and date changes, which count only for the current one. */
export const milestoneBadge = (group: Group, statuses: Statuses, today: string, currentAtRisk: boolean): BadgeKind =>
  planState(group.done, group.total, tasksOf(group).some((task) => ['in-progress', 'done'].includes(statusOf(task, statuses))), false, currentAtRisk || tasksOf(group).some((task) => overdueDays(task, statuses, today) > 0))

/** One fact in one place: when Projects says at risk (late work outside the milestone), Home says it too. */
export function withProjectRisk(state: ReturnType<typeof health>, facts?: { state: string; reason: string | null }) {
  return !state.atRisk && facts?.state === 'at_risk' ? { ...state, atRisk: true, reason: facts.reason ?? '' } : state
}
