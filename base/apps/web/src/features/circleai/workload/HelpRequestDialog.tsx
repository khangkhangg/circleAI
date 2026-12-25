import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCurrentUser } from '@/features/auth/api'
import { t } from '@/features/circleai/i18n'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { plainFailure } from '../components/failure'
import { ai } from '../work/api'
import { unitWord, useWeekLoad } from './hooks'

interface Mine {
  weeks: { week: string; tasks: { id: string; title: string; points: number }[] }[]
}

/** Ask a teammate or a manager to take tasks over; shows what it does to both loads. */
export function HelpRequestDialog({ taskIds = [], onClose }: { taskIds?: string[]; onClose: () => void }) {
  const workspaceId = useWorkspace().workspace.id
  const me = useCurrentUser().data?.id ?? ''
  const queryClient = useQueryClient()
  const members = (useTeamMembers(workspaceId).data ?? []).filter((member) => member.id !== me)
  const week = useWeekLoad(workspaceId).data
  const mine = useQuery({
    queryKey: ['circleai', 'workload', workspaceId, 'member', me],
    queryFn: () => ai<Mine>(`${workspaceId}/workload/member/${me}`),
    enabled: Boolean(me),
    retry: false,
  }).data
  const tasks = mine?.weeks.flatMap((entry) => entry.tasks) ?? []
  const [to, setTo] = useState('')
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set(taskIds))
  const [message, setMessage] = useState('')
  const shift = tasks.filter((task) => picked.has(task.id)).reduce((sum, task) => sum + task.points, 0)
  const unit = week ? unitWord(week.unit) : ''
  const row = (id: string) => week?.members.find((member) => member.user.id === id)
  const effect = (id: string, sign: 1 | -1) => {
    const found = row(id)
    return found ? `${found.load} → ${found.load + sign * shift} / ${found.capacity}` : `${sign > 0 ? '+' : '-'}${shift}`
  }
  const send = useMutation({
    mutationFn: () => Promise.all([...picked].map((task_id) => ai(`${workspaceId}/workload/help-requests`, 'POST', { to_user: to, task_id, message }))),
    onSuccess: () => {
      toast.success(t('Request sent.'))
      void queryClient.invalidateQueries({ queryKey: ['circleai', 'workload'] })
      onClose()
    },
    onError: (error: Error) => toast.error(plainFailure(error)),
  })
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t('Ask for help')}</DialogTitle></DialogHeader>
        <Select items={members.map((member) => ({ value: member.id, label: member.name }))} value={to} onValueChange={(id) => setTo(String(id ?? ''))}>
          <SelectTrigger aria-label={t('Ask')} className="w-full"><SelectValue placeholder={t('Pick a teammate or manager')} /></SelectTrigger>
          <SelectContent>{members.map((member) => <SelectItem key={member.id} value={member.id}>{member.name}</SelectItem>)}</SelectContent>
        </Select>
        <fieldset className="flex max-h-40 flex-col overflow-y-auto">
          <legend className="text-sm font-medium">{t('Tasks to hand over')}</legend>
          {tasks.map((task) => (
            <label key={task.id} className="flex min-h-11 items-center gap-2 text-sm">
              <Checkbox checked={picked.has(task.id)} onCheckedChange={(on) => setPicked((old) => { const next = new Set(old); if (on) next.add(task.id); else next.delete(task.id); return next })} />
              <span className="min-w-0 flex-1 truncate">{task.title}</span>
              <span className="tabular-nums text-muted-foreground">{task.points} {unit}</span>
            </label>
          ))}
        </fieldset>
        <Textarea aria-label={t('Message')} placeholder={t('Say why, in a line')} value={message} onChange={(event) => setMessage(event.target.value)} />
        {shift ? (
          <dl className="grid grid-cols-2 gap-1 text-sm tabular-nums text-muted-foreground">
            <dt>{t('Your load')}</dt><dd>{effect(me, -1)} {unit}</dd>
            {to ? <><dt>{members.find((member) => member.id === to)?.name}</dt><dd>{effect(to, 1)} {unit}</dd></> : null}
          </dl>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" className="min-h-11" onClick={onClose}>{t('Cancel')}</Button>
          <Button className="min-h-11" disabled={!to || !picked.size || send.isPending} onClick={() => send.mutate()}>{t('Send request')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
