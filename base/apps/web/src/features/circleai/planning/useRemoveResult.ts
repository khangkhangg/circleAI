import { t } from '@/features/circleai/i18n'
import { useOptimisticRemove } from '../home/optimisticRemove'
import { useSave, type FindingResult } from './api'

/** Delete a key result: the row hides at once, a 10 s Undo shows, and Undo calls restore, which brings it back with all its check-ins (the service only hides a deleted key result). */
export function useRemoveResult(workspaceId: string) {
  const save = useSave(workspaceId)
  const { remove, hidden, ghosts } = useOptimisticRemove<FindingResult>()
  return {
    hidden,
    ghosts,
    remove: (result: FindingResult) => remove({
      id: result.id,
    item: result,
      message: t('Deleted key result "{n1}"', { n1: result.name }),
      send: () => save.mutateAsync({ path: `key-results/${result.id}`, method: 'DELETE' }),
      restore: () => save.mutateAsync({ path: `key-results/${result.id}/restore` }),
      quiet: true, // useSave already toasts a failure
    }),
  }
}
