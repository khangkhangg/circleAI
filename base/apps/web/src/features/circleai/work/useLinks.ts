import { useQueries } from '@tanstack/react-query'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { relationGroupOf } from '@/features/tasks/relationsLib'
import { taskDetailQueries } from '@/features/tasks/api/tasks'
import { useOff } from '../switches'
import { openLinks, type Link } from './links'
import type { statusOf } from './work'

/** The open links of one project. Orbit flags `blocked` on a task with an open blocker, so only those are read. */
export function useLinks(workspaceId: string, tasks: readonly TaskRecord[], statuses: Parameters<typeof statusOf>[1]): Link[] {
  const off = useOff(workspaceId).includes('task_links')
  const waiting = off ? [] : tasks.filter((task) => task.blocked)
  // shortcut: one call per waiting task, ask for a project's links at once when the base app can
  const found = useQueries({ queries: waiting.map((task) => ({ ...taskDetailQueries(workspaceId, task.id).relations, staleTime: 30_000 })) })
  const blockedBy = Object.fromEntries(waiting.map((task, index) => [task.id,
    (found[index]?.data ?? []).filter((relation) => relationGroupOf(relation) === 'blocked_by').map((relation) => relation.task.id)]))
  return openLinks(blockedBy, tasks, statuses)
}
