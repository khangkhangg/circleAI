import { useState } from 'react'
import { toast } from 'sonner'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { t } from '@/features/circleai/i18n'
import { plainFailure } from '../components/failure'
import { undoToast } from '../home/undoToast'
import { useSave } from './api'

export function ArchiveConfirm({ name, open, onOpenChange, onConfirm }: { name: string; open: boolean; onOpenChange: (open: boolean) => void; onConfirm: () => void }) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('Archive {name}?', { name })}</AlertDialogTitle>
          <AlertDialogDescription>{t('Archiving hides the project from Projects and Insights. Nothing is deleted, and you can restore it.')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
          <AlertDialogAction onClick={() => { onConfirm(); onOpenChange(false) }}>{t('Archive')}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** Complete closes a project. If work is open the service answers 409 and the dialog offers Complete anyway. */
export function useCompleteProject(workspaceId: string, period?: string) {
  const save = useSave(workspaceId)
  const [ask, setAsk] = useState<{ id: string; name: string; text: string } | null>(null)
  const send = (id: string, completed: boolean, anyway = false) =>
    save.mutateAsync({ path: `projects/${id}/complete`, method: 'PATCH', body: { completed, anyway, period }, quiet: completed && !anyway })
  const run = (id: string, name: string, completed: boolean, anyway = false) =>
    send(id, completed, anyway)
      .then(() => completed
        ? undoToast(t('Completed {name}', { name }), () => send(id, false))
        : toast.success(t('Reopened {name}', { name })))
      .catch((error: Error & { status?: number }) => {
        if (completed && !anyway && error.status === 409) setAsk({ id, name, text: error.message })
        else toast.error(plainFailure(error))
      })
  const dialog = (
    <AlertDialog open={!!ask} onOpenChange={(open) => { if (!open) setAsk(null) }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('Complete {name} anyway?', { name: ask?.name ?? '' })}</AlertDialogTitle>
          <AlertDialogDescription>{ask?.text}. {t('They stay open after you complete the project.')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
          <AlertDialogAction onClick={() => { if (ask) { setAsk(null); void run(ask.id, ask.name, true, true) } }}>{t('Complete anyway')}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
  return { run, dialog }
}
