import { useState } from 'react'
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { useCurrentUser } from '@/features/auth/api'
import { t } from '@/features/circleai/i18n'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { plainFailure } from '../components/failure'
import { ai } from '../work/api'
import { useProjects } from '@/features/tasks/api/projects'
import { taskRecordQuery } from '@/features/tasks/api/tasks'
import { useTaskQuery } from '@/features/views/api/taskQuery'
import { PRESET_FILTERS, pageViewState } from '@/features/views/viewState'
import { unitWord, useWeekLoad } from './hooks'

/** Ask a teammate or a manager to take tasks over; shows what it does to both loads. */
export function HelpRequestDialog({ taskIds = [], onClose }: { taskIds?: string[]; onClose: () => void }) {
  const workspaceId = useWorkspace().workspace.id
  const me = useCurrentUser().data?.id ?? ''
  const queryClient = useQueryClient()
  const members = (useTeamMembers(workspaceId).data ?? []).filter((member) => member.id !== me)
  const week = useWeekLoad(workspaceId).data
  // the same tasks My tasks lists: assigned to me, not done, any project I can see
  const open = useTaskQuery(workspaceId, PRESET_FILTERS.mine, pageViewState('preset:mine').display)
  const projects = useProjects(workspaceId).data
  const [search, setSearch] = useState('')
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set(taskIds))
  // preselected tasks may not be mine, open or in the first page: fetch them by id so they are always listed
  const preselected = useQueries({ queries: taskIds.map((id) => taskRecordQuery(workspaceId, id)) })
  const extra = preselected.flatMap((query) => (query.data && !open.tasks.some((task) => task.id === query.data?.id) ? [query.data] : []))
  const tasks = [...open.tasks, ...extra]
    .filter((task) => picked.has(task.id) || task.title.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (b.due_at ?? '').localeCompare(a.due_at ?? ''))
    .filter((task, index) => index < 50 || picked.has(task.id))
  const [to, setTo] = useState('')
  const [message, setMessage] = useState('')
  const shift = tasks.filter((task) => picked.has(task.id)).reduce((sum, task) => sum + (task.estimate ?? 0), 0)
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
      <DialogContent className="flex flex-col gap-3 overflow-hidden">
        <DialogHeader><DialogTitle>{t('Ask for help')}</DialogTitle></DialogHeader>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden">
        <Select items={members.map((member) => ({ value: member.id, label: member.name }))} value={to} onValueChange={(id) => setTo(String(id ?? ''))}>
          <SelectTrigger aria-label={t('Ask')} className="w-full"><SelectValue placeholder={t('Pick a teammate or manager')} /></SelectTrigger>
          <SelectContent>{members.map((member) => <SelectItem key={member.id} value={member.id}>{member.name}</SelectItem>)}</SelectContent>
        </Select>
        <fieldset className="flex min-w-0 flex-col">
          <legend className="text-sm font-medium">{t('Tasks to hand over')}</legend>
          <Input aria-label={t('Search my tasks')} placeholder={t('Search my tasks')} value={search} onChange={(event) => setSearch(event.target.value)} className="mb-1 h-8 w-full min-w-0" />
          {open.isLoading || preselected.some((query) => query.isLoading) ? null : tasks.length ? null : <p className="py-2 text-sm text-muted-foreground">{t('You have no open tasks.')}</p>}
          {tasks.map((task) => (
            <label key={task.id} className="flex min-h-11 items-center gap-2 text-sm">
              <Checkbox checked={picked.has(task.id)} onCheckedChange={(on) => setPicked((old) => { const next = new Set(old); if (on) next.add(task.id); else next.delete(task.id); return next })} />
              <span className="min-w-0 flex-1 truncate">{task.title}</span>
              <span className="shrink-0 truncate text-xs text-muted-foreground">{projects?.find((project) => project.id === task.project_id)?.name}</span>
              {task.due_at ? <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{task.due_at.slice(0, 10)}</span> : null}
              {task.estimate ? <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{task.estimate} {unit}</span> : null}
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
        </div>
        <div className="flex shrink-0 justify-end gap-2">
          <Button variant="ghost" className="min-h-11" onClick={onClose}>{t('Cancel')}</Button>
          <Button className="min-h-11" disabled={!to || !picked.size || send.isPending} onClick={() => send.mutate()}>{t('Send request')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
