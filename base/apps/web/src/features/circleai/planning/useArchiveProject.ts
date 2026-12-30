import { t } from '@/features/circleai/i18n'
import { undoToast } from '../home/undoToast'
import { useSave } from './api'

/** Archive hides a project at once and keeps all of it; the 10 s Undo brings it back. */
export function useArchiveProject(workspaceId: string) {
  const save = useSave(workspaceId)
  const send = (id: string, archived: boolean) => save.mutate({ path: `projects/${id}/archive`, method: 'PATCH', body: { archived } })
  return (id: string, name: string) => {
    send(id, true)
    undoToast(t('Archived {name}', { name }), () => send(id, false))
  }
}
