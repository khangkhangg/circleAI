import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useProjects } from '@/features/tasks/api/projects'
import { useDecide, type Edit, type Item } from './api'
import { t } from '@/features/circleai/i18n'
import { plainFailure } from '../components/failure'

/** Accept, edit or decline 1 proposal (D65, D202). The buttons name the thing. */
export function Decision({ item, onAccepted, primaryId }: { item: Item; onAccepted?: (edit: Edit) => void; primaryId?: string }) {
  const { workspace } = useWorkspace()
  const members = useTeamMembers(workspace.id).data ?? []
  const decide = useDecide(workspace.id)
  const [mode, setMode] = useState<'edit' | 'decline' | null>(null)
  const [edit, setEdit] = useState<Edit>({})
  const [reason, setReason] = useState('')
  const projects = (useProjects(workspace.id).data ?? []).map((project) => ({ value: project.id, label: project.name }))
  const homeless = item.kind === 'task' && !item.project_id
  const failed = (error: Error) => toast.error(plainFailure(error))
  const owners = [{ value: '', label: t('No owner') }, ...members.map((member) => ({ value: member.id, label: member.name }))]
  // a promise still settles when the panel moves on, which drops the callbacks of `mutate`
  const accept = () => void decide.mutateAsync({ id: item.id, action: 'accept', body: edit }).then(() => onAccepted?.(edit), failed)
  const busy = decide.isPending ? decide.variables?.action : undefined
  return (
    <div className="flex flex-col gap-3">
      {mode === 'edit' ? (
        <div className="flex flex-col gap-2">
          {item.kind === 'task' ? (
            <>
              <label className="flex flex-col gap-1 font-medium">{t('Title')}<Input defaultValue={item.title} onChange={(event) => setEdit({ ...edit, title: event.target.value })} /></label>
              <div className="flex flex-col gap-1">
                <span className="font-medium">{t('Owner')}</span>
                <Select items={owners} value={edit.person_id ?? item.owner.person_id ?? ''} onValueChange={(id) => setEdit({ ...edit, person_id: String(id ?? ''), owner_name: members.find((member) => member.id === id)?.name ?? '' })}>
                  <SelectTrigger aria-label={t('Owner')} className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>{owners.map((owner) => <SelectItem key={owner.value} value={owner.value}>{t(owner.label)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </>
          ) : null}
          <label className="flex flex-col gap-1 font-medium">{t('Due date')}<Input type="date" defaultValue={item.due ?? ''} onChange={(event) => setEdit({ ...edit, due: event.target.value })} /></label>
        </div>
      ) : null}
      {homeless ? (
        <div className="flex flex-col gap-1">
          <span className="font-medium">{t('Project')}</span>
          <Select items={projects} value={edit.project_id ?? ''} onValueChange={(id) => setEdit({ ...edit, project_id: String(id ?? '') })}>
            <SelectTrigger aria-label={t('Project')} className="w-full"><SelectValue placeholder={t('Pick a project')} /></SelectTrigger>
            <SelectContent>{projects.map((project) => <SelectItem key={project.value} value={project.value}>{t(project.label)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      ) : null}
      {mode === 'decline' ? <label className="flex flex-col gap-1 font-medium">{t('Reason (optional)')}<Input autoFocus value={reason} onChange={(event) => setReason(event.target.value)} /></label> : null}
      <div className="flex flex-wrap gap-2">
        <Button id={primaryId} disabled={decide.isPending || (homeless && !edit.project_id)} onClick={accept}>{busy === 'accept' ? t('Accepting...') : item.kind === 'task' ? t('Accept task') : t('Accept change')}</Button>
        <Button variant="outline" aria-expanded={mode === 'edit'} onClick={() => { setMode(mode === 'edit' ? null : 'edit'); setEdit({ project_id: edit.project_id }) }}>{t('Edit')}</Button>
        <Button variant="ghost" disabled={decide.isPending} onClick={() => (mode === 'decline' ? decide.mutate({ id: item.id, action: 'decline', body: { reason } }, { onError: failed }) : setMode('decline'))}>{busy === 'decline' ? t('Declining...') : t('Decline')}</Button>
      </div>
    </div>
  )
}
