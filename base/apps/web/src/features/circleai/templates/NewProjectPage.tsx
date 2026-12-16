import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { queryKeys } from '@/api/queryKeys'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { projectDraft } from '@/features/tasks/api/projectDraft'
import { useProjects } from '@/features/tasks/api/projects'
import { Banner, EmptyState, Skeleton } from '../components/states'
import { ai } from '../work/api'
import { useSettings, type Workspace } from '../settings/api'
import { DateField } from '../work/ItemPage'
import { shortDate } from '../work/work'
import { planOf, type Preset } from './plan'
import { suggestPreset } from './suggest'
import { failToast, plainFailure } from '../components/failure'
import { t } from '@/features/circleai/i18n'

const counted = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

function Rule({ label, value, items, note, onPick }: { label: string; value: string; items: { value: string; label: string }[]; note: string; onPick: (value: string) => void }) {
  return (
    <div className="flex min-h-row flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-1">
      <span className="w-40 font-medium">{t(label)}</span>
      <Select items={items} value={value} onValueChange={(next) => onPick(String(next))}>
        <SelectTrigger aria-label={t(label)} className="w-60"><SelectValue /></SelectTrigger>
        <SelectContent>{items.map((item) => <SelectItem key={item.value} value={item.value}>{t(item.label)}</SelectItem>)}</SelectContent>
      </Select>
      <span className="min-w-60 flex-1 text-sm text-muted-foreground">{note}</span>
    </div>
  )
}

/** Create-project-1440, -ai-off-1024 and Create-error-1440: the preset on the left, what it makes on the right. */
export function NewProjectPage() {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const projects = useProjects(workspace.id)
  const presets = useQuery({ queryKey: ['circleai', 'presets', workspace.id], queryFn: () => ai<{ presets: Preset[] }>(`${workspace.id}/presets`), retry: false })
  const [name, setName] = useState('')
  const [start, setStart] = useState(() => new Date().toLocaleDateString('en-CA'))
  const [picked, setPicked] = useState(t('Blank'))
  const kept = useSettings<Workspace>('workspace').data?.audio_days
  const [rules, setRules] = useState<{ access?: string; guests?: string; ai?: string; audio?: string }>({})
  const [addTasks, setAddTasks] = useState(true)
  const again = useRef<() => void>(() => {})
  const create = useMutation({
    mutationFn: (body: object) => ai<{ id: string }>(`${workspace.id}/projects`, 'POST', body),
    // the workspace too: the creator's rights in the new project come with it
    onError: (error) => failToast(error, () => again.current()),
    onSuccess: async (made) => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: queryKeys.projects(workspace.id) }), queryClient.invalidateQueries({ queryKey: queryKeys.workspaces })])
      navigate(`/projects/${made.id}/home`)
      if (picked !== 'Blank') offerUndo(made.id)
    },
  })
  const offerUndo = (id: string) => {
    const counts = preset ? planOf(preset, start) : undefined
    toast(`Made from the preset ${picked}: ${counted(counts?.milestones.length ?? 0, 'milestone')}, ${counted(addTasks ? counts?.tasks ?? 0 : 0, 'task')}.`, {
      duration: 600_000, closeButton: true,
      action: { label: t('Undo'), onClick: () => void ai<{ tasks: number; workstreams: number; milestones: number; kept: number }>(`${workspace.id}/projects/${id}/preset`, 'DELETE')
        .then((gone) => toast(`${counted(gone.tasks, 'task')}, ${counted(gone.workstreams, 'workstream')} and ${counted(gone.milestones, 'milestone')} removed.${gone.kept ? t(' {n1} you changed {word}.', { n1: counted(gone.kept, 'task'), word: (gone.kept === 1 ? t('stays') : t('stay')) }) : ''}`))
        .catch((error: Error) => toast.error(t('Not undone. {message}', { message: error.message })))
        .finally(() => void queryClient.invalidateQueries()) },
    })
  }
  if (workspace.role === 'guest') return <EmptyState locked title={t('Guests cannot make projects.')} />
  if (presets.isError) return <div className="flex min-h-0 flex-1 flex-col gap-4 p-6"><h1 className="text-2xl font-semibold">{t('New project')}</h1><Banner tone="error" action={<Button variant="outline" onClick={() => void presets.refetch()}>{t('Try again')}</Button>}>{t('Presets could not load.')}</Banner></div>
  const preset = presets.data?.presets.find((item) => item.name === picked)
  if (!preset) return <Skeleton />
  const suggested = suggestPreset(name)
  const plan = planOf(preset, start)
  const access = rules.access ?? preset.access
  const guests = rules.guests ?? (preset.guests ? 'allowed' : 'not')
  const model = rules.ai ?? 'workspace'
  const audio = rules.audio ?? (preset.audio ? '7' : 'workspace')
  const send = () => create.mutate({
    project: projectDraft(name.trim(), (projects.data ?? []).map((project) => project.key)),
    preset: picked, start, access, guests: guests === 'allowed', ai: model, audio: audio === '7' ? 7 : null, add_tasks: addTasks,
  })
  again.current = send
  return (
    <form className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6" onSubmit={(event) => { event.preventDefault(); send() }}>
      <header className="-mx-6 -mt-6 flex flex-wrap items-center gap-2 border-b border-border px-6 pt-7 pb-3">
        <h1 className="mr-auto text-2xl font-semibold">{t('New project')}</h1>
        <Button type="button" variant="ghost" disabled={create.isPending} onClick={() => navigate(-1)}>{t('Cancel')}</Button>
        <Button type="submit" disabled={!name.trim() || !start || !projects.data || create.isPending}>{create.isPending ? t('Creating...') : t('Create project')}</Button>
      </header>
      {create.error ? <Banner tone="error" action={<Button type="button" variant="outline" disabled={create.isPending} onClick={send}>{t('Retry')}</Button>}>{plainFailure(create.error)}</Banner> : null}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 font-medium">{t('Project name')}<Input autoFocus value={name} onChange={(event) => setName(event.target.value)} /></label>
          {suggested && suggested.preset !== picked ? <p className="flex flex-col items-start gap-2 border-l-2 border-control-edge bg-sunken p-3 text-sm">{t('The name has \'')}{suggested.word}'.<Button type="button" variant="secondary" onClick={() => { setPicked(suggested.preset); setRules({}); setAddTasks(true) }}>{t('Use {preset}', { preset: suggested.preset })}</Button></p> : null}
          <DateField label={t('Starts')} value={start} onPick={setStart} icon />
          <fieldset className="flex flex-col">
            <legend className="pb-1 font-medium">{t('Start from')}</legend>
            <RadioGroup value={picked} onValueChange={(next) => { setPicked(String(next)); setRules({}); setAddTasks(true) }} className="gap-0">
              {presets.data!.presets.map((item) => (
                <label key={item.name} className="flex min-h-11 items-center gap-3 border-b border-l-2 border-border border-l-transparent px-2 has-data-checked:border-l-primary has-data-checked:bg-selected"><RadioGroupItem value={item.name} />{item.name}</label>
              ))}
            </RadioGroup>
          </fieldset>
        </div>
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section aria-label={t('Data rules')} className="flex flex-col">
            <h2 className="pb-1 text-lg font-semibold">{t('Data rules')}</h2>
            <Rule label={t('Who can open it')} value={access} items={[{ value: 'workspace', label: t('Everyone in the workspace') }, { value: 'invited', label: t('Invited people only') }]} note={t('The workspace default is everyone.')} onPick={(value) => setRules({ ...rules, access: value })} />
            <Rule label={t('Guests')} value={guests} items={[{ value: 'allowed', label: t('Allowed') }, { value: 'not', label: t('Not allowed') }]} note={t('The workspace allows guests.')} onPick={(value) => setRules({ ...rules, guests: value })} />
            <Rule label={t('AI')} value={model} items={[{ value: 'workspace', label: t('As the workspace') }, { value: 'off', label: t('Off') }]} note={model === 'off' ? 'Recordings still become text on this server. No summary and no proposed tasks.' : t('Local models. No data leaves this server.')} onPick={(value) => setRules({ ...rules, ai: value })} />
            <Rule label={t('Audio')} value={audio} items={[{ value: 'workspace', label: kept ? t('As the workspace, {n} days', { n: kept }) : t('As the workspace') }, { value: '7', label: t('Deleted after 7 days') }]} note={audio === '7' ? 'Recordings here are deleted for good after 7 days.' : kept ? t('Recordings here are deleted for good after {n} days.', { n: kept }) : 'Recordings are kept as the workspace keeps them.'} onPick={(value) => setRules({ ...rules, audio: value })} />
          </section>
          {plan.milestones.length ? (
            <section aria-label={t('Milestones')} className="flex flex-col">
              <h2 className="pb-1 text-lg font-semibold">{t('Milestones')} <span className="text-sm font-normal text-muted-foreground">{plan.milestones.length}</span></h2>
              {plan.milestones.map((milestone) => (
                <div key={milestone.name} className="flex min-h-row flex-wrap items-center gap-4 border-b border-border px-2">
                  <span className="min-w-40 flex-1">{milestone.name}</span>
                  <span className="text-sm text-muted-foreground">{counted(addTasks ? milestone.count : 0, 'task')}</span>
                  <span className="text-sm tabular-nums">{milestone.due ? `${shortDate(milestone.due)} ${milestone.due.slice(0, 4)}` : ''}</span>
                  {milestone.workstreams.length ? <span className="w-full pb-1 text-sm text-muted-foreground">{preset.word}s: {milestone.workstreams.map((stream) => stream.name).join(', ')}</span> : null}
                </div>
              ))}
              <label className="flex min-h-control items-center gap-2 pt-2"><Checkbox checked={addTasks} onCheckedChange={(on) => setAddTasks(on === true)} />{t('Add the')} {plan.tasks} {t('starter tasks')}</label>
              <p className="text-sm text-muted-foreground">{t('Starter tasks have no owner and no date. You can change every line later.')}</p>
            </section>
          ) : <p className="text-muted-foreground">{t('No milestones or tasks are added.')}</p>}
        </div>
      </div>
    </form>
  )
}
