import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { overdueDays, statusOf } from './work'
import { t, lazy } from '@/features/circleai/i18n'

type Statuses = Parameters<typeof statusOf>[1]
export type View = 'all' | 'mine' | 'overdue' | 'blocked'
export const VIEWS: Record<View, string> = lazy(() => ({ all: 'All work', mine: t('Mine'), overdue: t('Overdue'), blocked: t('Blocked') }))

/** The preset views of the view menu. "Mine" counts open tasks only. */
export function inView(task: TaskRecord, view: View, me: string, statuses: Statuses, today: string): boolean {
  if (view === 'mine') return task.assignee_ids.includes(me) && statusOf(task, statuses) !== 'done'
  if (view === 'overdue') return overdueDays(task, statuses, today) > 0
  return view !== 'blocked' || statusOf(task, statuses) === 'blocked'
}

export const DUE: [string, string][] = lazy(() => ([['overdue', t('Overdue')], ['week', 'In the next 7 days'], ['none', t('No date')]]))
export const SOURCE: [string, string][] = lazy(() => ([['meeting', 'From a meeting'], ['typed', t('Typed')]]))
export const PRIORITY: [string, string][] = lazy(() => ([['urgent', 'Urgent'], ['high', t('High')], ['medium', 'Medium'], ['low', 'Low'], ['none', 'No priority']]))
export type Filter = Partial<Record<'status' | 'owner' | 'due' | 'milestone' | 'feature' | 'source' | 'priority' | 'type', string>>

/** Every condition must match. The milestone filter is applied per group by the list. */
export function matchesFilter(task: TaskRecord, filter: Filter, aiIds: ReadonlySet<string>, statuses: Statuses, today: string, type?: string | null): boolean {
  const { status, owner, due, feature, source, priority, type: wanted } = filter
  if (status && task.status_id !== status) return false
  if (owner && !task.assignee_ids.includes(owner)) return false
  if (feature && (task.parent_task_id ?? 'none') !== feature) return false
  if (source && aiIds.has(task.id) !== (source === 'meeting')) return false
  if (priority && task.priority !== priority) return false
  if (wanted && type !== wanted) return false
  if (due === 'overdue') return overdueDays(task, statuses, today) > 0
  if (due === 'none') return !task.due_at
  const days = task.due_at ? (Date.parse(task.due_at.slice(0, 10)) - Date.parse(today)) / 86_400_000 : -1
  return due !== 'week' || (days >= 0 && days <= 7)
}
