import { useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogFooter, DialogClose } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { useDeleteWorkspace } from '@/features/workspaces/api'
import { useWorkspaceBilling } from '@/features/workspaces/billing'
import { useCan } from '@/features/workspaces/permissions'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { SettingsCard } from '@/components/common/SettingsCard'
import { t } from '@/features/circleai/i18n'

export function WorkspaceDangerZone() {
  const { workspace, workspaces } = useWorkspace()
  const canDelete = useCan('workspace.delete')
  const navigate = useNavigate()
  const deletion = useDeleteWorkspace(workspace.id)
  // The server cancels a subscription that has not ended when the workspace is deleted.
  const status = useWorkspaceBilling().data?.status
  const subscribed = status != null && status !== 'canceled' && status !== 'incomplete_expired'
  const [open, setOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const inputId = useId()
  // Blocks a second submit before `deletion.isPending` has rendered.
  const deleting = useRef(false)

  if (!canDelete) return null

  async function deleteConfirmed() {
    if (confirmation !== workspace.name || deleting.current) return
    deleting.current = true
    try {
      await deletion.mutateAsync(workspace.version)
      setOpen(false)
      const next = workspaces.find((item) => item.id !== workspace.id)
      if (next) navigate(`/settings?${new URLSearchParams({ workspace: next.id })}`, { replace: true })
    } catch {
      // Keep the confirmation open and show the mutation error.
    } finally {
      deleting.current = false
    }
  }

  return <>
    <SettingsCard className="shadow-[0_0_0_1px_var(--destructive)] hover:shadow-[0_0_0_1px_var(--destructive)] [&_h3]:text-destructive [&>div]:bg-transparent [&>div]:shadow-none" title={t('Danger zone')} description={t('Delete this workspace and remove access for all members.')}>
      <Button type="button" variant="destructive" onClick={() => { setConfirmation(''); deletion.reset(); setOpen(true) }}>{t('Delete workspace')}</Button>
    </SettingsCard>
    {open ? (
      <Modal title={t('Delete workspace?')} description={t('Deleting "{n1}" removes access to its projects and tasks for everyone.', { n1: workspace.name })} onClose={() => setOpen(false)} dismissible={!deletion.isPending} className="sm:max-w-120">
        <form onSubmit={(event) => { event.preventDefault(); void deleteConfirmed() }}>
          {workspaces.length === 1 ? <p className="my-3 text-[0.8125rem] text-destructive">{t('This is your last workspace. After deletion, you will have no workspace access.')}</p> : null}
          {subscribed ? <p className="my-3 text-[0.8125rem] text-destructive">{t('Deleting cancels the subscription at once, with no refund for the rest of the billing period. The workspace stays in the trash for 30 days; restoring it does not restore the subscription.')}</p> : null}
          <Field>
            <FieldLabel htmlFor={inputId}>{t('Confirm workspace name')}</FieldLabel>
            <FieldDescription>{t('Type ')}<strong>{workspace.name}</strong> {t('to confirm deletion.')}</FieldDescription>
            <Input id={inputId} autoComplete="off" required value={confirmation} readOnly={deletion.isPending} onChange={(event) => setConfirmation(event.target.value)} />
          </Field>
          {deletion.isError ? <p role="alert" className="my-3 text-[0.8125rem] text-destructive">{t('Workspace deletion failed. Try again, or refresh the page if the workspace has changed.')}</p> : null}
          <DialogFooter className="mt-4">
            <DialogClose render={<Button type="button" variant="ghost" disabled={deletion.isPending} />}>{t('Cancel')}</DialogClose>
            <Button type="submit" variant="destructive" className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50" disabled={confirmation !== workspace.name} aria-disabled={deletion.isPending || undefined}>{deletion.isPending ? t('Deleting…') : t('Delete workspace')}</Button>
          </DialogFooter>
        </form>
      </Modal>
    ) : null}
  </>
}
