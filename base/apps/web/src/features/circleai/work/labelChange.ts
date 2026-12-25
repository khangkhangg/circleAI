import type { TaskChange } from '@/features/tasks/api/models'

/** UG08: an activity line names labels only when they are found: undefined while labels load or when none is found (the line is hidden), else the change with found labels only. */
export function foundLabelChange(change: TaskChange | undefined, labels: readonly { id: string }[], loading: boolean): TaskChange | undefined | null {
  if (!change || change.field !== 'labels') return change
  if (loading) return null
  const found = (ids: string[]) => ids.filter((id) => labels.some((label) => label.id === id))
  const next = { ...change, added: found(change.added), removed: found(change.removed) }
  return next.added.length || next.removed.length ? next : null
}
