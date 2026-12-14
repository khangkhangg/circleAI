import { useRef } from 'react'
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

/** The files of a task, with "Add a file". */
export function Files({ workspaceId, taskId, readOnly }: { workspaceId: string; taskId: string; readOnly?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const client = useQueryClient()
  const found = useTaskAttachments(workspaceId, taskId)
  const files = found.data ?? []
  const remove = useDeleteTaskAttachment(workspaceId, taskId)
  const upload = useMutation({
    mutationFn: async (file: File) => uploadTaskAttachments({ client: apiClient, path: { workspace_id: workspaceId, task_id: taskId }, body: { file: await shrinkUpload(file) }, throwOnError: true }),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.attachments(workspaceId, taskId) }),
    onError: (error) => toast.error(`Not saved. ${reason(error)}`),
  })
  return (
    <div className="flex flex-col items-start gap-2">
      {found.isError ? <p role="alert" className="flex items-center gap-2 text-sm text-destructive">The files did not load.<Button variant="outline" onClick={() => void found.refetch()}>Try again</Button></p> : null}
      <Attachments attachments={files.map(attachmentView)} onRemove={readOnly ? undefined : (id) => remove.mutate(id, { onError: (error) => toast.error(`Not removed. ${reason(error)}`) })} />
      {readOnly ? null : (
        <>
          <input ref={input} type="file" aria-label="File to add" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload.mutate(file); event.target.value = '' }} />
          <Button variant="outline" disabled={upload.isPending} onClick={() => input.current?.click()}>{upload.isPending ? 'Adding...' : 'Add a file'}</Button>
        </>
      )}
    </div>
  )
}
