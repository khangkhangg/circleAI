import { t } from '@/features/circleai/i18n'
import { useOptimisticRemove } from '../home/optimisticRemove'
import { useSave, type FindingResult } from './api'

/** Delete a key result with a 10 s Undo. Undo makes it again with its name, unit, target, date and last value (earlier check-ins are not kept). */
export function useRemoveResult(workspaceId: string) {
  const save = useSave(workspaceId)
  const optimistic = useOptimisticRemove()
  // useSave already shows a failure, so the hook stays quiet
  const remove = (result: FindingResult) => optimistic.remove({
    id: result.id,
    message: t('Deleted key result "{n1}"', { n1: result.name }),
    quiet: true,
    send: () => save.mutateAsync({ path: `key-results/${result.id}`, method: 'DELETE' }),
    restore: async () => {
      const made = await save.mutateAsync({ path: `objectives/${result.objective_id}/key-results`, body: { name: result.name, unit: result.unit, target: result.target, due: result.due } })
      if (result.actual !== null && made.id) await save.mutateAsync({ path: `key-results/${made.id}/check-ins`, body: { value: result.actual } }).catch(() => {})
    },
  })
  return { remove, hidden: optimistic.hidden }
}
