import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { apiClient } from '@/api/client'
import { getTrashedTask, restoreTask } from '@orbit/api/generated/sdk.gen'
import { queryKeys } from '@/api/queryKeys'
import { t, tn } from '@/features/circleai/i18n'
import { undoToast } from '../home/undoToast'

let last: (() => void) | undefined

/** C303: Ctrl+Z does what the Undo button of the last delete toast does. */
export function undoLastRemove() {
  last?.()
}

/** C43: a delete is at once, with 8 seconds to Undo. Undo restores from the trash, which brings the sub-tasks back too. */
export function useUndoRemove(workspaceId: string) {
  const queryClient = useQueryClient()
  return (ids: string[], title: string) => {
    const run = async () => {
      last = undefined
      try {
        for (const taskId of ids) {
          const { data } = await getTrashedTask({ client: apiClient, path: { workspace_id: workspaceId, task_id: taskId }, throwOnError: true })
          await restoreTask({ client: apiClient, path: { workspace_id: workspaceId, task_id: taskId }, body: { expected_version: data.version }, throwOnError: true })
        }
      } catch {
        toast.error(t('Could not undo the delete. It is in the trash.'))
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all(workspaceId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.taskTrash(workspaceId) })
    }
    const id = undoToast(ids.length === 1 ? t('Moved to trash: "{title}"', { title }) : tn(ids.length, 'Moved {count} task to trash', 'Moved {count} tasks to trash'), () => void run())
    last = () => { toast.dismiss(id); void run() }
  }
}
