import type { TaskMilestone, TaskRecord } from '@orbit/api/generated/types.gen'
import type { BadgeKind } from '../components/labels'
import type { TaskStatus } from '../components/lists'

type Statuses = readonly { id: string; name: string; category: string }[]
const category = (task: TaskRecord, statuses: Statuses) => statuses.find((status) => status.id === task.status_id)?.category
const dropped = (task: TaskRecord, statuses: Statuses) => ['cancelled', 'duplicate'].includes(category(task, statuses) ?? '')

export function statusOf(task: TaskRecord, statuses: Statuses): TaskStatus {
  const now = category(task, statuses)
  if (now === 'completed') return 'done'
  if (task.blocked || statuses.find((status) => status.id === task.status_id)?.name === 'Blocked') return 'blocked'
  return now === 'started' ? 'in-progress' : 'todo'
}

export function overdueDays(task: TaskRecord, statuses: Statuses, today: string) {
  if (!task.due_at || category(task, statuses) === 'completed' || dropped(task, statuses)) return 0
  return Math.max(0, Math.round((Date.parse(today) - Date.parse(task.due_at.slice(0, 10))) / 86_400_000))
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

export interface Feature { task: TaskRecord; children: TaskRecord[]; done: number; total: number; badge: BadgeKind; reason?: string }
export interface Group { milestone: TaskMilestone | null; features: Feature[]; tasks: TaskRecord[]; done: number; total: number; blocked: number }

function featureOf(task: TaskRecord, all: readonly TaskRecord[], statuses: Statuses, today: string): Feature {
  const children = all.filter((child) => child.parent_task_id === task.id && !dropped(child, statuses))
  const done = children.filter((child) => statusOf(child, statuses) === 'done').length
  const late = children.filter((child) => overdueDays(child, statuses, today)).length
  const blocked = children.filter((child) => statusOf(child, statuses) === 'blocked').length
  const badge: BadgeKind = late || blocked ? 'at-risk' : children.length && done === children.length ? 'done' : children.some((child) => statusOf(child, statuses) !== 'todo') ? 'started' : 'not-started'
  const reason = late ? `${plural(late, 'task')} overdue` : blocked ? `${plural(blocked, 'task')} blocked` : undefined
  return { task, children, done, total: children.length, badge, reason }
}

/** Milestone groups. Counts hold tasks only: no features and no sub-tasks (D102). */
export function buildWork(tasks: readonly TaskRecord[], featureIds: ReadonlySet<string>, milestones: readonly TaskMilestone[], statuses: Statuses, today: string): Group[] {
  const roots = tasks.filter((task) => !task.parent_task_id && !dropped(task, statuses))
  const groups = [...milestones, null].map((milestone) => {
    const inGroup = roots.filter((task) => (milestones.some((m) => m.id === task.milestone_id) ? task.milestone_id : null) === (milestone?.id ?? null))
    const features = inGroup.filter((task) => featureIds.has(task.id)).map((task) => featureOf(task, tasks, statuses, today))
    const alone = inGroup.filter((task) => !featureIds.has(task.id))
    const counted = [...features.flatMap((feature) => feature.children), ...alone]
    return { milestone, features, tasks: alone, total: counted.length, done: counted.filter((task) => statusOf(task, statuses) === 'done').length, blocked: counted.filter((task) => statusOf(task, statuses) === 'blocked').length }
  })
  return groups.filter((group) => group.milestone || group.features.length || group.tasks.length)
}

/** D105: deleting a feature keeps its tasks. */
export const childrenToDetach = (tasks: readonly TaskRecord[], featureId: string) => tasks.filter((task) => task.parent_task_id === featureId)

export const shortDate = (date: string | null | undefined) => (date ? new Date(`${date.slice(0, 10)}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '')
