import { plainFailure } from '@/features/circleai/components/failure'
import { HeaderActions } from '../shell/HeaderActions'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { RichText } from '../components/RichText'
import { Button } from '@/components/ui/button'
import { PanelShell } from '@/components/ui/PanelShell'
import { useIsPhone } from '@/features/chat/pages/useChatViewport'
import { Input } from '@/components/ui/input'
import { useProjects } from '@/features/tasks/api/projects'
import { useTeamMembers } from '@/features/workspaces/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { focusRow, usePanelEscape } from '../planning/panelEscape'
import { EmptyState, LoadFailure, PageLoading, isMissing, MissingProject } from '../components/states'
import { PageTitle } from '../components/PageTitle'
import { dayTime, shortDay } from '../inbox/words'
import { useNotes } from '../notes/api'
import { GroupHeader } from '../components/lists'
import { StatusBadge, type BadgeKind } from '../components/labels'
import { FlagIcon, PauseIcon, PlayIcon, PlusIcon, TasksIcon } from '../shell/icons'
import { cn } from '@/lib/utils'
import { Choose } from '../planning/common'
import { ControlRow, PageHead, PrimaryAction } from '../planning/PageFrame'
import { useClip } from '../notes/useClip'
import { useRailWhile } from '../shell/panelRail'
import { useOff, useSwitches } from '../switches'
import { ai } from '../work/api'
import { PANEL, shortDate } from '../work/work'
import { t, tn } from '@/features/circleai/i18n'
import { RichField } from '../components/RichField'
import { undoToast } from '../home/undoToast'
import { DecisionEdit, DecisionMenu } from './DecisionEdit'
import { PropertyRow } from '@/components/ui/PropertyRow'
import { ChoiceRow } from '@/components/ui/ChoiceRow'
import { useDeferredDelete } from '../planning/useDeferredDelete'

interface Followed { kind: 'change' | 'task'; id?: string; text?: string; title?: string; by?: string; at?: string; owner_ids?: string[]; due?: string | null; status?: string; done: boolean }
type Ref = { id: string; title: string } | null
export interface Decision {
  id: string; project_id: string; title: string; why: string | null; why_json?: unknown[] | null; by: string; at: string
  meeting: { id: string; title: string; met_on: string | null; created_at: string } | null
  quote_at?: number | null
  audio?: boolean
  followed: Followed[]; state: string; replaces: Ref; replaced_by: Ref; entry: { id: string; text: string } | null
}

/** Hidden until the row is hovered or focused; always shown on touch, where there is no hover. */
const QUIET = 'self-start [@media(hover:hover)]:opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 focus-visible:opacity-100'
const PAGE = 5
const STATE: [string, BadgeKind][] = [['Done', 'done'], ['In progress', 'in-progress'], ['Not started', 'not-started']]

export function headline(shown: readonly Decision[], aiOff: boolean): string {
  const meetings = new Set(shown.flatMap((item) => (item.meeting ? [item.meeting.id] : []))).size
  const bare = shown.filter((item) => !item.followed.length).length
  const start = aiOff ? 'AI is off, so people add decisions by hand.' : !meetings ? t('Newest first, {length} shown.', { length: shown.length }) : t('{length} newest, from {meetings}.', { length: shown.length, meetings: tn(meetings, '{count} meeting', '{count} meetings') })
  return bare ? t('{start} {bare} nothing following it yet.', { start, bare: tn(bare, '{count} has', '{count} have') }) : aiOff ? start : start.replace(/\.$/, '')
}

/** Decisions-project-1440 and Decisions-all-1440: newest first, each with what followed (D237). */
export function DecisionsPage() {
  const { projectId } = useParams()
  const { workspace } = useWorkspace()
  const queryClient = useQueryClient()
  const { off, known } = useSwitches(workspace.id)
  const path = projectId ? `${workspace.id}/projects/${projectId}/decisions` : `${workspace.id}/decisions`
  const found = useQuery({ queryKey: ['circleai', 'decisions', path], queryFn: () => ai<{ decisions: Decision[]; ai_off: boolean }>(path), retry: false, enabled: known && !off.includes('decisions') })
  const projects = useProjects(workspace.id).data ?? []
  const members = useTeamMembers(workspace.id).data ?? []
  // R6-3: the open decision lives in the address (?decision=), so a reload keeps it
  const [params, setParams] = useSearchParams()
  const picked = params.get('decision') ?? undefined
  const setPicked = (id?: string) => setParams((old) => { if (id) old.set('decision', id); else old.delete('decision'); return old }, { replace: true })
  const [closed, setClosed] = useState<string[]>([])
  const [adding, setAdding] = useState(false)
  const closeAdd = () => { setAdding(false); setTimeout(() => document.querySelector<HTMLElement>('[data-add-decision]')?.focus(), 0) }
  const [count, setCount] = useState(PAGE)
  const [project, setProject] = useState('all')
  const [person, setPerson] = useState('all')
  const [state, setState] = useState('all')
  const clip = useClip()
  useRailWhile(Boolean(picked))
  const phone = useIsPhone()
  const guest = workspace.role === 'guest'
  const removal = useDeferredDelete()
  const remove = (item: Decision) => {
    closePicked()
    removal.remove({ id: item.id, message: t('Decision deleted'), send: () => ai(`${workspace.id}/decisions/${item.id}`, 'DELETE').then(refresh) })
  }
  const closePicked = () => { const id = picked; setPicked(undefined); if (id) focusRow(`[data-decision-row="${id}"]`) }
  usePanelEscape(Boolean(picked) && !adding, closePicked)
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['circleai', 'decisions'] })
  if (off.includes('decisions')) return <Navigate to={projectId ? `/projects/${projectId}/home` : '/projects'} replace />
  if (isMissing(found.error)) return <MissingProject />
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('Decisions')} />
  const all = found.data.decisions.filter((item) => !removal.hidden.has(item.id))
  const rows = all.filter((item) => (project === 'all' || item.project_id === project) && (person === 'all' || item.by === person) && (state === 'all' || item.state.startsWith(state)))
  const shown = rows.slice(0, count)
  const open = all.find((item) => item.id === picked)
  const projectName = (id: string) => projects.find((item) => item.id === id)?.name ?? ''
  const names = (ids: string[] = []) => ids.map((id) => members.find((member) => member.id === id)?.name).filter(Boolean).join(', ')
  const followed = (item: Decision, inPanel = false): ReactNode => (
    <div className="flex gap-4">
      <span className={`${inPanel ? 'w-(--panel-label)' : 'w-28'} shrink-0 text-sm text-muted-foreground`}>{t('What followed')}</span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
      {item.followed.map((done, index) => (
        <p key={done.id ?? index} className="text-sm">
          {done.kind === 'task' ? <TasksIcon className="mr-2 inline align-text-bottom" /> : <FlagIcon className="mr-2 inline align-text-bottom" />}
          {done.kind === 'task' ? <Link className="text-primary hover:underline" to={`/work/${item.project_id}/${done.id}`}>{done.title}</Link> : done.text}
          <span className="text-muted-foreground">
            {done.kind === 'task'
              ? [names(done.owner_ids), done.status, done.due ? t('Due {n1}', { n1: shortDate(done.due) }) : ''].filter(Boolean).map((part) => ` · ${part}`).join('')
              : t(' · Done · Changed by {by}, {n2}', { by: done.by, n2: done.at ? shortDay(done.at) : '' })}
          </span>
        </p>
      ))}
      {item.followed.length ? null : (
              <div className="flex items-center gap-3">
                <p className="text-sm text-muted-foreground">{t('Nothing followed yet')}</p>
                <AddTask quiet={!inPanel} workspaceId={workspace.id} decisionId={item.id} onAdded={refresh} />
              </div>
            )}
      </div>
    </div>
  )
  const facts = (item: Decision, inPanel = false) => (
    <>
      <p className="text-sm text-muted-foreground">
        {item.by} · {shortDay(item.at)}, {dayTime(item.at)}
        {projectId ? '' : ` · ${projectName(item.project_id)}`}
        {item.meeting && !inPanel ? <> · <Link className="text-primary hover:underline" to={`/notes/${item.meeting.id}`}>{item.meeting.title}</Link></> : null}
      </p>
      {item.why && !inPanel ? (
        <div className="flex gap-4 text-sm">
          <span className="w-28 shrink-0 text-muted-foreground">{t('Why')}</span>
          <div className={item.meeting ? 'border-l-2 border-control-edge bg-sunken px-3 py-1' : undefined}>{item.meeting ? `“${item.why}”` : <RichText blocks={item.why_json} text={item.why} />}</div>
          {item.meeting && item.audio && item.quote_at != null ? <Button variant="outline" onClick={() => item.meeting && item.quote_at != null && clip.toggle(item.meeting.id, item.quote_at, 10)}>{clip.second(item.meeting.id, item.quote_at) !== undefined ? <PauseIcon /> : <PlayIcon />}{clip.second(item.meeting.id, item.quote_at) !== undefined ? t('Pause') : t('Play 10 seconds')}</Button> : null}
        </div>
      ) : null}
      {item.replaces ? <p className="text-sm">{t('Replaces {title}', { title: item.replaces.title })}</p> : null}
      {item.replaced_by ? <p className="text-sm">{t('Replaced by {title}', { title: item.replaced_by.title })}</p> : null}
      {item.entry ? <p className="text-sm">{t('Based on')} <Link className="text-primary hover:underline" to={`/projects/${item.project_id}/context`}>{item.entry.text}</Link></p> : null}
    </>
  )
  const add = guest ? null : <Button data-add-decision onClick={() => { setPicked(undefined); setAdding(true) }}><PlusIcon />{t('Add decision')}</Button>
  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        
        <div className={cn('flex min-h-0 flex-1 flex-col overflow-y-auto', projectId && 'gap-4 p-6')}>{projectId ? null : <><PageHead page="decisions" title={t('Decisions')} subtitle={t('Only from meetings and projects you can open. A decision from a private 1:1 shows only to its 2 people.')} primary={guest ? null : <PrimaryAction label={t('Add decision')} data-add-decision onClick={() => { setPicked(undefined); setAdding(true) }} />} />{all.length ? <ControlRow count={t('Showing {n} decisions', { n: rows.length })} active={(project !== 'all' ? 1 : 0) + (person !== 'all' ? 1 : 0) + (state !== 'all' ? 1 : 0)} filters={<>
                  <Choose label={t('Project')} value={project} onChange={setProject} options={[['all', t('Project: All {n}', { n: new Set(all.map((item) => item.project_id)).size })], ...[...new Set(all.map((item) => item.project_id))].map((id): [string, string] => [id, projectName(id)])]} />
                  <Choose label={t('Person')} value={person} onChange={setPerson} options={[['all', 'Person: Anyone'], ...[...new Set(all.map((item) => item.by))].map((name): [string, string] => [name, name])]} />
                  <Choose label={t('State')} value={state} onChange={setState} options={[['all', 'State: Any'], ['Done', t('Done')], ['In progress', t('In progress')], ['Not started', t('Not started')]]} />
                </>} /> : null}</>}<div className={projectId ? 'contents' : 'flex flex-col gap-4 px-6 py-4'}>
          {all.length ? (
            <>
              {projectId ? <div className="flex flex-wrap items-center gap-3">
                <PageTitle>{t('Decisions')}</PageTitle>
                {projectId ? <span className="ml-auto"><HeaderActions>{add}</HeaderActions></span> : null}
              </div> : null}
              {projectId ? <p className="text-sm text-muted-foreground">
                {headline(shown, found.data.ai_off)}</p> : null}
              
              <ul className="flex flex-col">
                {shown.map((item, index) => (
                  <li key={item.id} className="group/row flex flex-col gap-1 border-b border-border py-2">
                    {shortDay(item.at) !== (index ? shortDay(shown[index - 1]?.at) : '') ? <h2 className="text-base"><GroupHeader heading={false} name={shortDay(item.at)} open={!closed.includes(shortDay(item.at))} onToggle={() => setClosed((days) => (days.includes(shortDay(item.at)) ? days.filter((day) => day !== shortDay(item.at)) : [...days, shortDay(item.at)]))} /></h2> : null}
                    {closed.includes(shortDay(item.at)) ? null : <>
                    <div className="flex flex-wrap items-center gap-3">
                      <button type="button" data-decision-row={item.id} className="min-h-control text-left font-medium hover:underline" onClick={() => setPicked(item.id)}>{item.title}</button>
                      <span className="ml-auto"><StatusBadge kind={STATE.find(([word]) => item.state.startsWith(word))?.[1] ?? 'not-started'}>{item.state}</StatusBadge></span>
                    </div>
                    {facts(item)}
                    {followed(item)}
                    </>}
                  </li>
                ))}
              </ul>
              {rows.length > count ? <Button variant="ghost" className="self-start" onClick={() => setCount(count + PAGE)}>{t('Show earlier decisions')}</Button> : null}
            </>
          ) : <>{projectId ? <PageTitle>{t('Decisions')}</PageTitle> : null}<EmptyState art title={t('No decisions yet')} sentence={t('Decisions appear after a meeting is recorded and reviewed.')} action={<span className="flex flex-wrap justify-center gap-2"><Button variant="outline" render={<Link to="/notes/upload" />} nativeButton={false}>{t('Record a meeting')}</Button>{add}</span>} /></>}
        </div></div>
      </div>
      {open && !adding ? (
        <div className={`flex min-h-0 flex-col bg-surface ${PANEL}`}>
          <PanelShell label={t('Decision')} phone={phone} className="w-full" onClose={closePicked} menu={guest ? undefined : <DecisionMenu decision={open} onRemove={() => remove(open)} />} crumb={<span className="truncate text-sm text-muted-foreground">{projectName(open.project_id)} / {t('Decisions')}</span>}>
            <DecisionEdit key={open.id} workspaceId={workspace.id} decision={open} readOnly={guest} onChanged={refresh} />
            {facts(open, true)}
            <div className="flex flex-col">
              <PropertyRow label={t('State')} readOnly renderEditor={() => null}>
                <StatusBadge kind={STATE.find(([word]) => open.state.startsWith(word))?.[1] ?? 'not-started'}>{open.state}</StatusBadge>
              </PropertyRow>
              <PropertyRow label={t('Project')} readOnly renderEditor={() => null}>
                {projectName(open.project_id)}
              </PropertyRow>
              {open.meeting ? (
                <PropertyRow label={t('Source meeting')} readOnly renderEditor={() => null}>
                  <Link className="text-primary hover:underline" to={`/notes/${open.meeting.id}`}>
                    {open.meeting.title}
                  </Link>
                </PropertyRow>
              ) : null}
            </div>
            {followed(open, true)}
            {open.followed.length && !guest ? <AddTask workspaceId={workspace.id} decisionId={open.id} onAdded={refresh} /> : null}
            {open.meeting ? <Button variant="outline" className="self-start" render={<Link to={`/notes/${open.meeting.id}`} />} nativeButton={false}>{t('Open meeting')}</Button> : null}
          </PanelShell>
        </div>
      ) : null}
      {adding ? <AddDecision projectId={projectId} decisions={all} onClose={closeAdd} onAdded={() => { closeAdd(); void refresh() }} /> : null}
    </div>
  )
}

function AddTask({ workspaceId, decisionId, onAdded, quiet = false }: { workspaceId: string; decisionId: string; onAdded: () => void; quiet?: boolean }) {
  const [typing, setTyping] = useState(false)
  const save = useMutation({ mutationFn: (title: string) => ai(`${workspaceId}/decisions/${decisionId}/tasks`, 'POST', { title }), onSuccess: () => { setTyping(false); onAdded() } })
  if (!typing) return <Button variant="outline" className={quiet ? QUIET : 'self-start'} onClick={() => setTyping(true)}><PlusIcon />{t('Add task')}</Button>
  return (
    <form className="flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); save.mutate(String(new FormData(event.currentTarget).get('title'))) }}>
      <Input name="title" aria-label={t('Task title')} required autoFocus className="min-w-0 flex-1" />
      <Button type="submit" disabled={save.isPending}>{t('Add task')}</Button>
      {save.error ? <p role="alert" className="w-full text-sm text-destructive">{plainFailure(save.error)}</p> : null}
    </form>
  )
}

function AddDecision({ projectId, decisions, onClose, onAdded }: { projectId?: string; decisions: readonly Decision[]; onClose: () => void; onAdded: () => void }) {
  const { workspace } = useWorkspace()
  const projects = useProjects(workspace.id).data ?? []
  const off = useOff(workspace.id)
  const [chosen, setChosen] = useState(projectId ?? '')
  const [why, setWhy] = useState('')
  const [whyBlocks, setWhyBlocks] = useState<unknown[]>()
  const [picks, setPicks] = useState<Record<string, string>>({ note_id: '', replaces: '', entry_id: '' })
  const form = useRef<HTMLFormElement>(null)
  const phone = useIsPhone()
  const project = chosen || projects[0]?.id || ''
  const notes = useNotes(workspace.id, project || undefined).data?.notes ?? []
  const entries = useQuery({ queryKey: ['circleai', 'context', workspace.id, project], queryFn: () => ai<{ entries: { id: string; versions: { text: string }[] }[] }>(`${workspace.id}/projects/${project}/context`), enabled: Boolean(project) && !off.includes('context'), retry: false }).data?.entries ?? []
  const save = useMutation({ mutationFn: (body: object) => ai<{ id: string }>(`${workspace.id}/projects/${project}/decisions`, 'POST', body), onSuccess: (made) => { onAdded(); undoToast(t('Decision added'), () => void ai(`${workspace.id}/decisions/${made.id}`, 'DELETE').then(onAdded)) } })
  const pick = (name: string, label: string, options: { id: string; title: string }[]) =>
    options.length ? (
      <ChoiceRow
        label={label}
        value={picks[name] ?? ''}
        options={[['', t('None')], ...options.map((item): [string, string] => [item.id, item.title])]}
        onChange={(next) => setPicks((old) => ({ ...old, [name]: next }))}
      />
    ) : null
  return (
    <div className={`flex min-h-0 flex-col bg-surface ${PANEL}`}><PanelShell label={t('Add decision')} phone={phone} className="w-full" onClose={onClose}>
        <form ref={form} onKeyDown={(event) => { if (event.key === 'Escape') onClose() }} className="flex flex-col gap-3" onKeyDownCapture={(event) => { if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); form.current?.requestSubmit() } }} onSubmit={(event) => { event.preventDefault(); save.mutate({ ...Object.fromEntries(new FormData(event.currentTarget)), ...picks, why, why_json: whyBlocks }) }}>
          <label className="flex flex-col gap-1 text-sm">{t('Decision')}<Input name="title" required autoFocus onKeyDown={(event) => { if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey && !event.shiftKey) { event.preventDefault(); form.current?.requestSubmit() } }} /></label>
          <div className="flex flex-col gap-1 text-sm">{t('Why')}<RichField id="decision-why" value="" label={t('Why')} placeholder="decision" onChange={(markdown, blocks) => { setWhy(markdown); setWhyBlocks(blocks) }} onSubmit={() => form.current?.requestSubmit()} wide /></div>
          <>
{projectId ? null : (
            <ChoiceRow label={t('Project')} value={project} options={projects.map((item): [string, string] => [item.id, item.name])} onChange={setChosen} />
          )}
          {pick('note_id', t('Meeting'), notes.map((note) => ({ id: note.id, title: `${note.title}, ${shortDay(note.created_at)} ${dayTime(note.created_at)}` })))}
          {pick('replaces', 'Replaces', decisions.filter((item) => item.project_id === project && !item.replaced_by))}
          {pick('entry_id', t('Based on'), entries.map((item) => ({ id: item.id, title: item.versions[0]?.text })))}
          
</>
{save.error ? <p role="alert" className="text-sm text-destructive">{plainFailure(save.error)}</p> : null}
          <Button type="submit" disabled={save.isPending || !project}>{t('Add decision')}</Button>
        </form>
    </PanelShell></div>
  )
}
