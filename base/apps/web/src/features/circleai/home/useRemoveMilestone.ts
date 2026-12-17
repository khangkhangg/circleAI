import { useRef, useState } from 'react'
import { t } from '@/features/circleai/i18n'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/api/queryKeys'
import { useCreateMilestone, useDeleteMilestone } from '@/features/tasks/api/milestones'
import { MAX_BULK_TASK_UPDATES, useBulkTasks } from '@/features/tasks/api/tasks'
import type { Milestone } from '@/features/tasks/api/models'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { useOptimisticRemove } from './optimisticRemove'

/** Delete a milestone. Its tasks fall to "No milestone". Undo makes the milestone again and puts the same tasks back (D102). */
export function useRemoveMilestone(workspaceId: string, projectId: string, current: TaskRecord[]) {
  const del = useDeleteMilestone(workspaceId, projectId)
  const create = useCreateMilestone(workspaceId, projectId)
  const bulk = useBulkTasks(workspaceId)
  const queryClient = useQueryClient()
  const [error, setError] = useState<Error | null>(null)
  const latest = useRef(current)
  latest.current = current

  const optimistic = useOptimisticRemove<Milestone>()
  const remove = (milestone: Milestone) => {
    setError(null)
    const ids = latest.current.filter((task) => task.milestone_id === milestone.id).map((task) => task.id)
    optimistic.remove({
      id: milestone.id,
      item: milestone,
      reid: (row, id) => ({ ...row, id }),
      reinstate: (newId) => queryClient.setQueryData<Milestone[]>(queryKeys.milestones(workspaceId, projectId), (old) => {
        if (!old) return old
        const back = { ...milestone, id: newId ?? milestone.id }
        return [...old.filter((row) => row.id !== milestone.id && row.id !== back.id), back].sort((a, b) => a.position - b.position)
      }),
      message: t('Deleted milestone "{n1}"', { n1: milestone.name }),
      send: () => del.mutateAsync(milestone).catch((failure) => { setError(failure as Error); throw failure }),
      restore: async (renewed) => {
        try {
          const made = await create.mutateAsync({ name: milestone.name, description: milestone.description, target_at: milestone.target_at })
          renewed(made)
          // the versions are read again now, because the delete changed the tasks
          const version = new Map(latest.current.map((task) => [task.id, task.version]))
          const items = ids.filter((id) => version.has(id)).map((id) => ({ id, expected_version: version.get(id)!, milestone_id: made.id }))
          for (let at = 0; at < items.length; at += MAX_BULK_TASK_UPDATES) await bulk.mutateAsync(items.slice(at, at + MAX_BULK_TASK_UPDATES))
        return made
        } catch (failure) {
          setError(failure as Error)
          throw failure
        }
      },
    })
  }
  return { remove, error, hidden: optimistic.hidden, ghosts: optimistic.ghosts }
}
