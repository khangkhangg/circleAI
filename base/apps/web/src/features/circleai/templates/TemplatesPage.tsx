import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { FilterChips } from '../components/labels'
import { GroupHeader } from '../components/lists'
import { SidePanel } from '../components/overlays'
import { EmptyState } from '../components/states'
import { useRailWhile } from '../shell/panelRail'
import { PANEL } from '../work/work'
import { DOC_TEMPLATES, FEATURE_TEMPLATES, NOTE_TEMPLATES, OBJECTIVE_TEMPLATES, TASK_TEMPLATES, type Template } from './builtin'
import { usePlanning } from '../planning/api'
import { planOf, type Preset } from './plan'

const BUILT_IN = [
  { id: 'objective', label: 'Objective', kind: 'Objective', rows: OBJECTIVE_TEMPLATES },
  { id: 'feature', label: 'Feature', kind: 'Feature', rows: FEATURE_TEMPLATES },
  { id: 'task', label: 'Task', kind: 'Task', rows: TASK_TEMPLATES },
  { id: 'doc', label: 'Doc', kind: 'Doc', rows: DOC_TEMPLATES },
  { id: 'note', label: 'Meeting note', kind: 'Meeting note', rows: NOTE_TEMPLATES },
]

/** Templates-1440: what each template fills in. */
export function TemplatesPage() {
  const { workspace } = useWorkspace()
  const [kind, setKind] = useState('all')
  const [closed, setClosed] = useState<string[]>([])
  const [picked, setPicked] = useState<{ kind: string; name: string }>()
  useRailWhile(Boolean(picked))
  const presets = usePlanning<{ presets: Preset[] }>(workspace.id, 'presets', workspace.role !== 'guest').data?.presets.filter((item) => item.name !== 'Blank') ?? []
  if (workspace.role === 'guest') return <EmptyState title="You cannot see templates." locked />
  const presetRows: Template[] = presets.map((item) => ({ name: item.name, fills: `${item.milestones.length} milestones, ${planOf(item, '').tasks} tasks, 4 data rules` }))
  const KINDS = [{ id: 'preset', label: 'Project presets', kind: 'Project preset', rows: presetRows }, ...BUILT_IN]
  const total = KINDS.reduce((sum, group) => sum + group.rows.length, 0)
  const group = KINDS.find((item) => item.id === picked?.kind)
  const template = group?.rows.find((row) => row.name === picked?.name)
  const preset = picked?.kind === 'preset' ? presets.find((item) => item.name === picked.name) : undefined
  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
        <h1 className="text-xl font-semibold">Templates</h1>
        <FilterChips value={kind} onChange={setKind} chips={[{ id: 'all', label: `All ${total}` }, ...KINDS.map((item) => ({ id: item.id, label: `${item.label} ${item.rows.length}` }))]} />
        <div className="@container template-list">
          <div role="row" className="sticky top-0 z-10 grid h-8 grid-cols-(--template-columns) items-center gap-3 bg-sunken px-2 text-xs font-medium text-muted-foreground">
            <span role="columnheader">Name</span><span role="columnheader">Fills in</span><span role="columnheader" className="template-extra">For</span><span role="columnheader" className="template-extra">Made by</span>
          </div>
          {KINDS.filter((item) => kind === 'all' || item.id === kind).map((item) => (
            <section key={item.id} aria-label={item.label}>
              <GroupHeader name={`${item.label} ${item.rows.length}`} open={!closed.includes(item.id)}
                onToggle={() => setClosed((ids) => ids.includes(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id])} />
              {closed.includes(item.id) ? null : item.rows.map((row) => (
                <button key={row.name} type="button" onClick={() => setPicked({ kind: item.id, name: row.name })} className={"grid min-h-row w-full grid-cols-(--template-columns) items-center gap-3 border-b border-border px-2 text-left text-sm hover:bg-hover"}>
                  <span className="truncate font-medium">{row.name}</span><span className="text-muted-foreground">{row.fills}</span><span className="template-extra">Whole workspace</span><span className="template-extra">Built in</span>
                </button>
              ))}
            </section>
          ))}
        </div>
      </div>
      {template && group ? (
        <div className={`sticky top-0 flex max-h-screen min-w-0 flex-col self-start bg-surface ${PANEL}`}>
          <SidePanel label="Template" actions={<Button variant="ghost" className="ml-auto" onClick={() => setPicked(undefined)}>Close panel</Button>}>
            <h2 className="text-2xl font-semibold">{template.name}</h2>
            <p className="text-sm text-muted-foreground">{group.kind}. {template.fills}. For the whole workspace. Built in.</p>
            {preset ? (
              <>
                <h3 className="text-lg font-semibold">Data rules</h3>
                <p className="text-sm">Who can open it: {preset.access === 'invited' ? 'Invited people only' : 'Everyone in the workspace'}. Guests: {preset.guests ? 'allowed' : 'not allowed'}.</p>
                <h3 className="text-lg font-semibold">Milestones, weeks from the start</h3>
                {preset.milestones.map((milestone) => (
                  <div key={milestone.name} className="text-sm">
                    <p className="font-medium">{milestone.name}, week {milestone.weeks}</p>
                    {[...milestone.workstreams.map((stream) => `${stream.name}, ${stream.tasks.length} tasks`), ...milestone.tasks].map((task) => <p key={task} className="pl-4">{task}</p>)}
                  </div>
                ))}
              </>
            ) : null}
            {template.headings ? <ul className="text-sm">{template.headings.map((heading) => <li key={heading}>{heading}</li>)}</ul> : null}
            {template.tasks ? (
              <>
                <h3 className="text-lg font-semibold">{group.id === 'task' ? 'Sub-tasks' : 'Tasks'}</h3>
                <ul className="text-sm">{template.tasks.map((task) => <li key={task}>{task}</li>)}</ul>
              </>
            ) : null}
          </SidePanel>
        </div>
      ) : null}
    </div>
  )
}
