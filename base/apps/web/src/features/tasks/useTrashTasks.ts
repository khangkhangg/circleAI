import { toast } from 'sonner'
import { confirmAction } from '@/components/common/confirmAction'
import type { Task } from '@/features/tasks/api/models'
import { useDeleteTask } from '@/features/tasks/api/tasks'
import { t } from '@/features/circleai/i18n'

/** Moves tasks to trash after a confirmation. Resolves to false when the user cancels. */
export function useTrashTasks(workspaceId: string) {
  const deleteTask = useDeleteTask(workspaceId)
  return async (tasks: Task[]): Promise<boolean> => {
    const title = tasks.length === 1 ? `Move ${tasks[0].identifier} to trash?` : `Move ${tasks.length} tasks to trash?`
    if (!await confirmAction({ title, description: t('Sub-issues move to trash with their parent. You can restore them from trash later.'), confirmLabel: t('Move to trash'), danger: true })) return false
    const results = await Promise.allSettled(tasks.map((task) => deleteTask.mutateAsync({ taskId: task.id, version: task.version })))
    const failed = results.filter((result) => result.status === 'rejected').length
    if (failed > 0) toast.error(t('Could not move {n1} of {n2} tasks to trash. Try again.', { n1: failed, n2: tasks.length }))
    return true
  }
}
