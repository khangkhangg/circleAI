import { useRef, type ReactNode } from 'react'
import { ClipIcon } from '../shell/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { uploadTaskAttachments } from '@orbit/api/generated/sdk.gen'
import { apiClient } from '@/api/client'
import { queryKeys } from '@/api/queryKeys'
import { Attachments } from '@/components/common/Attachments'
import { Button } from '@/components/ui/button'
import { useDeleteTaskAttachment, useTaskAttachments } from '@/features/tasks/api/tasks'
import { attachmentView } from '@/features/tasks/api/models'
import { shrinkUpload } from '@/lib/shrinkUpload'
import { reason } from './work'
import { t } from '@/features/circleai/i18n'

/** The files of a task, with "Add a file". */
export function Files({ workspaceId, taskId, readOnly, children }: { workspaceId: string; taskId: string; readOnly?: boolean; /** shown beside the attach button */ children?: ReactNode }) {
  const input = useRef<HTMLInputElement>(null)
  const client = useQueryClient()
  const found = useTaskAttachments(workspaceId, taskId)
  const files = found.data ?? []
  const remove = useDeleteTaskAttachment(workspaceId, taskId)
  const upload = useMutation({
    mutationFn: async (file: File) => uploadTaskAttachments({ client: apiClient, path: { workspace_id: workspaceId, task_id: taskId }, body: { file: await shrinkUpload(file) }, throwOnError: true }),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.attachments(workspaceId, taskId) }),
    onError: (error) => toast.error(t('Not saved. {n1}', { n1: reason(error) })),
  })
  return (
    <div className="flex w-full flex-col gap-2">
      {found.isError ? <p role="alert" className="flex items-center gap-2 text-sm text-destructive">{t('The files did not load.')}<Button variant="outline" onClick={() => void found.refetch()}>{t('Try again')}</Button></p> : null}
      <Attachments attachments={files.map(attachmentView)} onRemove={readOnly ? undefined : (id) => remove.mutate(id, { onError: (error) => toast.error(t('Not removed. {n1}', { n1: reason(error) })) })} />
      <div className="flex items-center justify-end gap-2">
        {readOnly ? null : (
          <>
            <input ref={input} type="file" aria-label={t('File to add')} className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload.mutate(file); event.target.value = '' }} />
            <Button type="button" variant="ghost" size="icon" aria-label={t('Add a file')} title={t('Add a file')} disabled={upload.isPending} onClick={() => input.current?.click()}><ClipIcon /></Button>
          </>
        )}
        {children}
      </div>
    </div>
  )
}
