import type { TaskMilestone, TaskRecord } from '@orbit/api/generated/types.gen'
import { dueDateInputValue, dueDatePatchValue } from '@/features/tasks/api/dueDate'
import type { BadgeKind } from '../components/labels'
import type { TaskStatus } from '../components/lists'
import { locale, t, tn } from '@/features/circleai/i18n'

type Statuses = readonly { id: string; name: string; category: string }[]
const category = (task: TaskRecord, statuses: Statuses) => statuses.find((status) => status.id === task.status_id)?.category
const dropped = (task: TaskRecord, statuses: Statuses) => ['cancelled', 'duplicate'].includes(category(task, statuses) ?? '')

export function statusOf(task: TaskRecord, statuses: Statuses): TaskStatus {
  const now = category(task, statuses)
  if (now === 'completed') return 'done'
  if (statuses.find((status) => status.id === task.status_id)?.name === 'Blocked') return 'blocked'
  return now === 'started' ? 'in-progress' : 'todo'
}

export function overdueDays(task: TaskRecord, statuses: Statuses, today: string) {
  if (!task.due_at || category(task, statuses) === 'completed' || dropped(task, statuses)) return 0
  return Math.max(0, Math.round((Date.parse(today) - Date.parse(task.due_at.slice(0, 10))) / 86_400_000))
}

const plural = (count: number, word: string) => tn(count, `{count} ${word}`, `{count} ${word}s`)

export interface Feature { task: TaskRecord; children: TaskRecord[]; done: number; total: number; badge: BadgeKind; reason?: string; riskTask?: string }
export interface Group { milestone: TaskMilestone | null; features: Feature[]; tasks: TaskRecord[]; done: number; total: number; blocked: number }

function featureOf(task: TaskRecord, all: readonly TaskRecord[], statuses: Statuses, today: string): Feature {
  const children = all.filter((child) => child.parent_task_id === task.id && !dropped(child, statuses))
  const done = children.filter((child) => statusOf(child, statuses) === 'done').length
  const late = children.filter((child) => overdueDays(child, statuses, today)).length
  const blocked = children.filter((child) => statusOf(child, statuses) === 'blocked').length
  const badge: BadgeKind = late || blocked ? 'at-risk' : children.length && done === children.length ? 'done' : children.some((child) => statusOf(child, statuses) !== 'todo') ? 'started' : 'not-started'
  const reason = late ? t('{n1} overdue', { n1: plural(late, 'task') }) : blocked ? t('{n1} blocked', { n1: plural(blocked, 'task') }) : undefined
  const risky = children.filter((child) => (late ? overdueDays(child, statuses, today) > 0 : statusOf(child, statuses) === 'blocked'))
  return { task, children, done, total: children.length, badge, reason, riskTask: (late || blocked) && risky.length === 1 ? risky[0]!.title : undefined }
}

/** Milestone groups. Counts hold tasks only: no features and no sub-tasks (D102). */
export function buildWork(tasks: readonly TaskRecord[], featureIds: ReadonlySet<string>, milestones: readonly TaskMilestone[], statuses: Statuses, today: string): Group[] {
  const roots = tasks.filter((task) => !task.parent_task_id && !dropped(task, statuses))
  // a child counts in its own milestone, else in its feature's; the sim and real imports set it on the child only
  const known = (id: string | null | undefined) => (milestones.some((m) => m.id === id) ? id! : null)
  const made = roots.filter((task) => featureIds.has(task.id)).map((root) => ({ root, feature: featureOf(root, tasks, statuses, today) }))
  const homeOf = (x: (typeof made)[number]) => known(x.root.milestone_id) ?? known(x.feature.children.find((child) => known(child.milestone_id))?.milestone_id)
  const groups = [...milestones, null].map((milestone) => {
    const key = milestone?.id ?? null
    const mine = (x: (typeof made)[number], child: TaskRecord) => (known(child.milestone_id) ?? known(x.root.milestone_id)) === key
    // a feature shows in every group that holds some of its children, with only those children
    const features = made.filter((x) => x.feature.children.some((child) => mine(x, child)) || (known(x.root.milestone_id) === key && !x.feature.children.length) || (!x.feature.children.length && homeOf(x) === key))
      .map((x) => featureOf(x.root, tasks.filter((t) => t.parent_task_id !== x.root.id || mine(x, t)), statuses, today))
    const alone = roots.filter((task) => !featureIds.has(task.id) && known(task.milestone_id) === key)
    const counted = [...made.flatMap((x) => x.feature.children.filter((child) => mine(x, child))), ...alone]
    return { milestone, features, tasks: alone, total: counted.length, done: counted.filter((task) => statusOf(task, statuses) === 'done').length, blocked: counted.filter((task) => statusOf(task, statuses) === 'blocked').length }
  })
  return groups.filter((group) => group.milestone || group.features.length || group.tasks.length)
}

/** D105: deleting a feature keeps its tasks. */
export const childrenToDetach = (tasks: readonly TaskRecord[], featureId: string) => tasks.filter((task) => task.parent_task_id === featureId)

export const shortDate = (date: string | null | undefined) => (date ? new Date(`${date.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' }) : '')

/** A date field holds the day only. Noon keeps that day in nearby time zones. */
export const dateInInput = (value: string | null | undefined) => dueDateInputValue(value ?? null).slice(0, 10)
export const dateFromInput = (day: string) => dueDatePatchValue(day && `${day}T12:00`)

/** A feature is a task with a mark, so a failed mark takes the task away again. */
export async function createItem<T extends { id: string }>(api: { create: () => Promise<T>; mark: (id: string) => Promise<unknown>; remove: (record: T) => Promise<unknown> }, feature: boolean) {
  const record = await api.create()
  if (!feature) return record
  try {
    await api.mark(record.id)
  } catch (error) {
    await api.remove(record)
    throw error
  }
  return record
}

export type Completed = 'all' | 'week' | 'month' | 'none'

/** The list keeps done tasks for a week unless "Completed tasks" says otherwise. */
export function shownRow(task: TaskRecord, completed: Completed, statuses: Statuses, today: string): boolean {
  if (completed === 'all' || statusOf(task, statuses) !== 'done') return true
  if (completed === 'none') return false
  // shortcut: Orbit has no completion time, so the last change stands in for it
  return Date.parse(today) - Date.parse(task.updated_at.slice(0, 10)) <= (completed === 'week' ? 7 : 30) * 86_400_000
}

/** The side panel beside a list. It covers a narrow window. */
export const PANEL = 'w-panel shrink-0 border-l border-border max-panel:fixed max-panel:inset-0 max-panel:z-30 max-panel:w-full'

/** The server's words for a failure, with the request ID those words may ask for. */
export function reason(error: Error & { problem?: { request_id?: string } }) {
  const request = error.problem?.request_id
  return `${error.message || t('The server gave no reason.')}${request ? t(' Request ID: {request}.', { request }) : ''}`
}

/** Every sub-task is tried after the task is saved. The message names the ones that failed, so no one adds the task twice. */
export async function createSubtasks(task: string, titles: string[], create: (title: string) => Promise<unknown>) {
  const failed: string[] = []
  let why = ''
  for (const title of titles) {
    await create(title).catch((error: Error) => {
      failed.push(`“${title}”`)
      why = reason(error)
    })
  }
  if (!failed.length) return undefined
  const one = failed.length === 1
  return t('“{task}” was added, but not the sub-task{word} {n3}. {why} Check the list, then add {word2} on the task page.', { task, word: (one ? '' : t('s')), n3: failed.join(', '), why, word2: (one ? t('it') : t('them')) })
}

// shortcut: Orbit has no field for why a task waits, so it is a "Blocked:" line in the description, until the base app has one
export const waitingFor = (description?: string | null) => description?.match(/^Blocked: (.*?)\.?\s*$/m)?.[1]
