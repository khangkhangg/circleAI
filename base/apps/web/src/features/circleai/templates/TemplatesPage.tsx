import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { FilterChips } from '../components/labels'
import { GroupHeader } from '../components/lists'
import { SidePanel } from '../components/overlays'
import { EmptyState } from '../components/states'
import { PlusIcon } from '../shell/icons'
import { useRailWhile } from '../shell/panelRail'
import { PANEL } from '../work/work'
import { DOC_TEMPLATES, FEATURE_TEMPLATES, NOTE_TEMPLATES, OBJECTIVE_TEMPLATES, TASK_TEMPLATES, type Template } from './builtin'
import { usePlanning } from '../planning/api'
import { planOf, type Preset } from './plan'
import { fillsOf, useSavedTemplates, type Kind } from './saved'
import { draftOf, TemplateForm, type Draft } from './TemplateForm'
import { useSave } from '../planning/api'
import { day } from '../planning/words'
import { t, lazy } from '@/features/circleai/i18n'

type Row = Template & { own?: ReturnType<typeof useSavedTemplates>[number] }

const FOR = { me: 'Only me', project: 'This project', workspace: 'Whole workspace' }
// the rules of service/circleai/templates.py, so change both together
const RIGHTS = lazy(() => ([
  [t('Make a template only you see'), t('Any member')],
  [t('Make a task, feature or doc template for a project'), t('Anyone who can open that project')],
  [t('Make or edit a meeting note outline for others'), "The owner and admins. The project's lead for a project"],
  [t('Edit or delete a project template'), 'Its maker, the owner and admins. Meeting note outlines: the owner, admins and the lead'],
  [t('Edit or delete a workspace template'), t('The owner and admins')],
  [t('Share a template with the whole workspace'), t('The owner, admins and the project\'s lead')],
]))
const BUILT_IN = lazy(() => ([
  { id: 'objective', label: 'Objective', kind: 'Objective', rows: OBJECTIVE_TEMPLATES },
  { id: 'feature', label: t('Feature'), kind: t('Feature'), rows: FEATURE_TEMPLATES },
  { id: 'task', label: t('Task'), kind: t('Task'), rows: TASK_TEMPLATES },
  { id: 'doc', label: 'Doc', kind: 'Doc', rows: DOC_TEMPLATES },
  { id: 'note', label: 'Meeting note', kind: 'Meeting note', rows: NOTE_TEMPLATES },
]))

const streams = (preset: Preset) => {
  const count = new Set(preset.milestones.flatMap((milestone) => milestone.workstreams.map((stream) => stream.name))).size
  return count ? t('{count} workstreams', { count }) : ''
}

/** Templates-1440: what each template fills in. */
export function TemplatesPage() {
  const { workspace } = useWorkspace()
  const [kind, setKind] = useState('all')
  const [closed, setClosed] = useState<string[]>([])
  const [picked, setPicked] = useState<{ kind: string; name: string }>()
  const [draft, setDraft] = useState<Draft>()
  const [removing, setRemoving] = useState<{ id: string; name: string }>()
  const saved = useSavedTemplates()
  const save = useSave(workspace.id)
  useRailWhile(Boolean(picked))
  const presets = usePlanning<{ presets: Preset[] }>(workspace.id, 'presets', workspace.role !== 'guest').data?.presets.filter((item) => item.name !== 'Blank') ?? []
  if (workspace.role === 'guest') return <EmptyState title={t('You cannot see templates.')} locked />
  const presetRows: Template[] = presets.map((item) => ({ name: item.name, fills: [t('{length} milestones', { length: item.milestones.length }), streams(item), t('{tasks} tasks', { tasks: planOf(item, '').tasks }), '4 data rules'].filter(Boolean).join(', ') }))
  const KINDS: { id: string; label: string; kind: string; rows: Row[] }[] = [{ id: 'preset', label: t('Project presets'), kind: 'Project preset', rows: presetRows }, ...BUILT_IN.map((item) => ({ ...item, rows: [...item.rows, ...saved.filter((own) => own.kind === item.id).map((own) => ({ name: own.name, fills: fillsOf(own), headings: own.headings, tasks: own.tasks, own }))] }))]
  const total = KINDS.reduce((sum, group) => sum + group.rows.length, 0)
  const group = KINDS.find((item) => item.id === picked?.kind)
  const template = group?.rows.find((row) => (row.own?.id ?? row.name) === picked?.name)
  const preset = picked?.kind === 'preset' ? presets.find((item) => item.name === picked.name) : undefined
  return (
    <main className="flex min-h-0 min-w-0 flex-1">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
        <div className="flex items-center gap-2"><h2 className="mr-auto text-xl font-semibold">{t('Templates')}</h2><Button onClick={() => setDraft({ kind: 'task', name: '', scope: 'me', project_id: null, headings: [], tasks: [] })}><PlusIcon />{t('New template')}</Button></div>
        <FilterChips value={kind} onChange={setKind} chips={[{ id: 'all', label: t('All {total}', { total }) }, ...KINDS.map((item) => ({ id: item.id, label: `${item.label} ${item.rows.length}` }))]} />
        <div className="@container template-list">
          <div role="row" className="sticky top-0 z-10 grid h-8 grid-cols-(--template-columns) items-center gap-3 bg-sunken px-2 text-xs font-medium text-muted-foreground">
            <span role="columnheader">{t('Name')}</span><span role="columnheader">{t('Fills in')}</span><span role="columnheader" className="template-extra">{t('For')}</span><span role="columnheader" className="template-extra">{t('Made by')}</span>
          </div>
          {KINDS.filter((item) => kind === 'all' || item.id === kind).map((item) => (
            <section key={item.id} aria-label={t(item.label)}>
              <GroupHeader name={`${item.label} ${item.rows.length}`} open={!closed.includes(item.id)}
                onToggle={() => setClosed((ids) => ids.includes(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id])} />
              {closed.includes(item.id) ? null : item.rows.map((row) => (
                <button key={row.own?.id ?? row.name} type="button" onClick={() => setPicked({ kind: item.id, name: row.own?.id ?? row.name })} className={"grid min-h-row w-full grid-cols-(--template-columns) items-center gap-3 border-b border-border px-2 text-left text-sm hover:bg-hover"}>
                  <span className="truncate font-medium">{row.name}</span><span className="text-muted-foreground">{row.fills}</span><span className="template-extra">{t(FOR[row.own?.scope ?? 'workspace'])}</span><span className="template-extra">{row.own?.maker_name ?? t('Built in')}</span>
                </button>
              ))}
            </section>
          ))}
        </div>
          <h3 className="pt-4 text-xl font-semibold">{t('Who may do what')}</h3>
          <table aria-label={t('Who may do what')} className="w-full text-left text-sm">
            <thead className="bg-sunken text-xs text-muted-foreground"><tr><th className="px-3 py-2 font-medium">{t('Act')}</th><th className="px-3 font-medium">{t('Who')}</th></tr></thead>
            <tbody>{RIGHTS.map(([act, who]) => <tr key={act} className="border-b border-border"><td className="px-3 py-2 font-medium">{act}</td><td className="px-3 text-muted-foreground">{who}</td></tr>)}</tbody>
          </table>
      </div>
      {template && group ? (
        <div className={`sticky top-0 flex max-h-screen min-w-0 flex-col self-start bg-surface ${PANEL}`}>
          <SidePanel label={t('Template')} actions={<Button variant="ghost" className="ml-auto" onClick={() => setPicked(undefined)}>{t('Close panel')}</Button>}>
            <h2 className="text-2xl font-semibold">{template.name}</h2>
            <p className="text-sm text-muted-foreground">{group.kind}. {template.fills}{t('. For')} {FOR[template.own?.scope ?? 'workspace'].toLowerCase()}. {template.own ? t('Made by {maker_name}. Changed by {changed_by}, {n3}.', { maker_name: template.own.maker_name, changed_by: template.own.changed_by, n3: day(template.own.changed_at) }) : t('Built in.')}</p>
            {preset ? (
              <>
                <h3 className="text-lg font-semibold">{t('Data rules')}</h3>
                <p className="text-sm">{t('Who can open it:')} {preset.access === 'invited' ? t('Invited people only') : t('Everyone in the workspace')}{t('. Guests:')} {preset.guests ? t('allowed') : t('not allowed')}{t('. Audio:')} {preset.audio ? t('deleted after {audio} days', { audio: preset.audio }) : t('as the workspace')}.</p>
                <h3 className="text-lg font-semibold">{t('Milestones, weeks from the start')}</h3>
                {preset.milestones.map((milestone) => (
                  <div key={milestone.name} className="text-sm">
                    <p className="font-medium">{t('{name}, week {weeks}', { name: milestone.name, weeks: milestone.weeks })}</p>
                    {[...milestone.workstreams.map((stream) => t('{name}, {length} tasks', { name: stream.name, length: stream.tasks.length })), ...milestone.tasks].map((task) => <p key={task} className="pl-4">{task}</p>)}
                  </div>
                ))}
              </>
            ) : null}
            {template.outline && !template.headings ? <p className="text-sm text-muted-foreground">{t('No {outline} headings are written yet, so it adds only the tasks.', { outline: template.outline })}</p> : null}
            {template.headings ? <ul className="text-sm">{template.headings.map((heading) => <li key={heading}>{heading}</li>)}</ul> : null}
            {template.tasks ? (
              <>
                <h3 className="text-lg font-semibold">{group.id === 'task' ? t('Sub-tasks') : t('Tasks')}</h3>
                <ul className="text-sm">{template.tasks.map((task) => <li key={task}>{task}</li>)}</ul>
              </>
            ) : null}
            <div className="flex flex-wrap gap-2 pt-2">
              {template.own?.can_edit ? <Button variant="outline" onClick={() => template.own && setDraft(draftOf(template.own))}>{t('Edit')}</Button> : null}
              {group.id === 'preset' || group.id === 'objective' ? null : <Button variant="secondary" onClick={() => setDraft({ kind: group.id as Kind, name: t('{name} copy', { name: template.name }), scope: 'me', project_id: null, headings: template.headings ?? [], tasks: template.tasks ?? [] })}>{t('Duplicate')}</Button>}
              {template.own?.can_edit ? <Button variant="ghost" onClick={() => template.own && setRemoving(template.own)}>{t('Delete template')}</Button> : null}
            </div>
          </SidePanel>
        </div>
      ) : null}
      <Dialog open={Boolean(removing)} onOpenChange={() => setRemoving(undefined)}>
        <DialogContent>
          <DialogTitle>{t('Delete {name}', { name: removing?.name })}</DialogTitle>
          <p className="text-sm">{t('Items made from it stay.')}</p>
          <div className="flex justify-end gap-2">
            <Button autoFocus onClick={() => setRemoving(undefined)}>{t('Keep')}</Button>
            <Button variant="destructive" onClick={() => removing && save.mutate({ path: `templates/${removing.id}`, method: 'DELETE' }, { onSuccess: () => { setRemoving(undefined); setPicked(undefined) } })}>{t('Delete')}</Button>
          </div>
        </DialogContent>
      </Dialog>
      {draft ? <TemplateForm draft={draft} onClose={() => setDraft(undefined)} /> : null}
    </main>
  )
}
