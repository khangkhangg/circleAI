import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'
import { useSave, type CheckIn, type KeyResult, type Objectives } from './api'
import { parseNumber, plain } from './parseNumber'
import { amount } from './words'

/**
 * One check-in for a page that reads `path` (the same string it gives to usePlanning).
 * The new number and state show at once, a refused save puts the old ones back,
 * and the toast has Undo. `text` replaces the toast sentence.
 */
export function useCheckIn(path: string, text?: (result: KeyResult, value: string) => string) {
  const { workspace } = useWorkspace()
  const queryClient = useQueryClient()
  const save = useSave(workspace.id)
  const planningKey = ['circleai', 'planning', workspace.id, path]

  const send = (result: KeyResult, value: string, note?: string, confidence?: string, noteJson?: string) =>
    save.mutateAsync(
      {
        path: `key-results/${result.id}/check-ins`,
        body: { value: plain(value), note, note_json: noteJson, confidence: confidence || undefined },
      },
      {
        onSuccess: (made) => {
          const target = result.target === null ? '' : ` of ${amount(result.target, result.unit)}`
          toast(text?.(result, value) ?? `${result.name} is now ${value}${target}.`, {
            action: { label: t('Undo'), onClick: () => save.mutate({ path: `check-ins/${made.id}`, method: 'DELETE' }) },
          })
        },
      },
    )

  return (result: KeyResult, value: string, note?: string, confidence?: string, noteJson?: string) => {
    const number = parseNumber(value)
    const old = queryClient.getQueryData<Objectives>(planningKey)
    if (number !== null) {
      const entry: CheckIn = {
        id: -(result.history.length + 1), value: number, note: note || null, note_json: null,
        by_name: result.owner.name ?? '', by_id: result.owner.id, at: new Date().toISOString(),
        confidence: (confidence || null) as CheckIn['confidence'],
      }
      queryClient.setQueryData<Objectives>(planningKey, (o) => o && {
        ...o,
        objectives: o.objectives.map((row) => ({
          ...row,
          key_results: row.key_results.map((item) => item.id === result.id ? {
            ...item, actual: number, confidence: (confidence || item.confidence) as CheckIn['confidence'],
            percent: item.target === null || item.target === item.start ? item.percent
              : Math.round(((number - item.start) / (item.target - item.start)) * 100),
            quiet_days: null, history: [entry, ...item.history],
          } : item),
        })),
      })
    }
    return send(result, value, note, confidence, noteJson).catch((error) => {
      queryClient.setQueryData(planningKey, old)
      throw error
    })
  }
}
