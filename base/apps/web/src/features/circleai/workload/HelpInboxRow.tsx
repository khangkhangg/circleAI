import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { useTask } from '@/features/tasks/api/tasks'
import { useTeamMembers } from '@/features/workspaces/api'
import { plainFailure } from '../components/failure'
import { ai } from '../work/api'
import { useDismissNotice } from './api'
import type { HelpRequest, Notice } from './hooks'
import { CloseIcon } from '../shell/icons'

export function HelpInboxRow({ workspaceId, request }: { workspaceId: string; request: HelpRequest }) {
  const queryClient = useQueryClient()
  const task = useTask(workspaceId, request.task_id).data
  const name = useTeamMembers(workspaceId).data?.find((member) => member.id === request.from_user)?.name ?? t('Someone')
  const decide = useMutation({
    mutationFn: (verb: 'accept' | 'decline') => ai(`${workspaceId}/workload/help-requests/${request.id}/${verb}`, 'POST', {}),
    onSuccess: (_, verb) => {
      toast(verb === 'accept' ? t('Accepted. The task is yours now.') : t('Declined.'))
      void queryClient.invalidateQueries()
    },
    onError: (error: Error) => toast.error(plainFailure(error)),
  })
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3">
      <span className="flex min-w-0 flex-1 basis-60 flex-col gap-1">
        <span className="font-medium">{t('{name} asks you to take {task}', { name, task: task?.title ?? '' })}</span>
        {request.message ? <span className="text-sm text-muted-foreground">{request.message}</span> : null}
      </span>
      <span className="flex gap-2">
        <Button className="min-h-11" disabled={decide.isPending} onClick={() => decide.mutate('accept')}>{t('Accept')}</Button>
        <Button variant="ghost" className="min-h-11" disabled={decide.isPending} onClick={() => decide.mutate('decline')}>{t('Decline')}</Button>
      </span>
    </div>
  )
}

export function HelpNotices({ workspaceId, notices }: { workspaceId: string; notices: Notice[] }) {
  const dismiss = useDismissNotice(workspaceId)
  return (
    <>
      {notices.map((notice) => (
        <p key={notice.id} className="flex items-center justify-between gap-2 border-b border-border p-3 text-sm text-muted-foreground">
          <span>{notice.text}</span>
          <Button variant="ghost" size="icon" aria-label={t('Dismiss')} disabled={dismiss.isPending} onClick={() => dismiss.mutate(notice.id)}>
            <CloseIcon />
          </Button>
        </p>
      ))}
    </>
  )
}
