import { useState } from 'react'
import { useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useProjects } from '@/features/tasks/api/projects'
import { useMembers } from '@/features/workspaces/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useSave } from '../planning/api'
import { Choose } from '../planning/common'
import { nameIn, type Kind, type Saved, type Scope } from './saved'
import { t, lazy } from '@/features/circleai/i18n'

/** A new template, a copy, an edit, or "Save as template" from a task (`pick`: rows are ticked, not typed). */
export interface Draft { id?: string; kind: Kind; name: string; scope: Scope; project_id: string | null; headings: string[]; tasks: string[]; pick?: boolean; source_task_id?: string }

const KINDS: [string, string][] = lazy(() => ([['task', t('Task')], ['feature', t('Feature')], ['doc', 'Doc'], ['note', 'Meeting note']]))
const lines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean)

export const draftOf = (item: Saved): Draft => ({ id: item.id, kind: item.kind, name: item.name, scope: item.scope, project_id: item.project_id, headings: item.headings, tasks: item.tasks })

export function TemplateForm({ draft, onClose }: { draft: Draft; onClose: () => void }) {
  const { workspace } = useWorkspace()
  const { projectId } = useParams()
  const save = useSave(workspace.id)
  const projects = useProjects(workspace.id).data ?? []
  const members = (useMembers(workspace.id).data ?? []).map((member) => member.name)
  const [kind, setKind] = useState<string>(draft.kind)
  const [name, setName] = useState(draft.name)
  const [scope, setScope] = useState<string>(draft.scope)
  const [project, setProject] = useState(draft.project_id ?? projectId ?? '')
  const [headings, setHeadings] = useState(draft.headings.join('\n'))
  const [tasks, setTasks] = useState(draft.tasks.join('\n'))
  const [off, setOff] = useState<string[]>([])
  const kept = (key: string, text: string) => lines(text).filter((_, index) => !off.includes(`${key}${index}`))
  const flagged = scope === 'me' ? [] : [...lines(headings), ...lines(tasks)].flatMap((line) => { const found = nameIn(line, members); return found ? [t('{line}: names {found}', { line, found })] : [] })
  const submit = () => {
    const body = { kind, name, scope, project_id: scope === 'project' ? project : draft.project_id ?? (project || null), headings: kept('h', headings), tasks: kept('t', tasks), source_task_id: draft.source_task_id }
    save.mutate(draft.id ? { path: `templates/${draft.id}`, method: 'PATCH', body } : { path: 'templates', body }, { onSuccess: onClose })
  }
  const rows = (key: string, label: string, text: string, set: (value: string) => void) => draft.pick ? (
    lines(text).length ? <fieldset className="flex flex-col"><legend className="text-sm font-medium">{t(label)}</legend>{lines(text).map((line, index) => (
      <label key={index} className="flex min-h-row items-center gap-2 text-sm"><Checkbox checked={!off.includes(`${key}${index}`)} onCheckedChange={(on) => setOff((ids) => on === true ? ids.filter((id) => id !== `${key}${index}`) : [...ids, `${key}${index}`])} />{line}</label>
    ))}</fieldset> : null
  ) : <label className="flex flex-col gap-1 text-sm font-medium">{t(label)}{t(', 1 per line')}<Textarea value={text} onChange={(event) => set(event.target.value)} /></label>
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-screen overflow-y-auto">
        <DialogTitle>{draft.pick ? t('Save as a {kind} template', { kind }) : draft.id ? t('Edit template') : t('New template')}</DialogTitle>
        <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); submit() }}>
          <label className="flex flex-col gap-1 text-sm font-medium">{t('Template name')}<Input autoFocus required value={name} onChange={(event) => setName(event.target.value)} /></label>
          {draft.id || draft.pick ? null : <div className="flex items-center gap-3 text-sm">{t('Kind')}<Choose label={t('Kind')} value={kind} onChange={setKind} options={KINDS} /></div>}
          {rows('h', 'Headings', headings, setHeadings)}
          {rows('t', t('Sub-tasks'), tasks, setTasks)}
          {draft.pick ? <p className="text-sm text-muted-foreground">{t('Not saved: owner, dates, text under the headings, comments, quotes and who said them.')}</p> : null}
          <div className="flex flex-wrap items-center gap-3 text-sm">{t('For')}
            <Choose label={t('For')} value={scope} onChange={setScope} options={draft.pick ? [['me', 'Only me'], ['project', 'This project']] : [['me', 'Only me'], ['project', 'This project'], ['workspace', 'Whole workspace']]} />
            {scope === 'project' && !draft.pick ? <Choose label={t('Project')} value={project} onChange={setProject} options={[['', 'Pick the project'], ...projects.map((item): [string, string] => [item.id, item.name])]} /> : null}
          </div>
          {flagged.map((line) => <p key={line} className="text-sm text-muted-foreground">{line}</p>)}
          {scope === 'me' ? null : <p className="text-sm">{scope === 'workspace' ? t('Everyone at {name} can use it.', { name: workspace.name }) : `People in ${projects.find((item) => item.id === project)?.name ?? 'the project'} can use it.`}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>{t('Cancel')}</Button>
            <Button type="submit" disabled={save.isPending}>{t('Save template')}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
