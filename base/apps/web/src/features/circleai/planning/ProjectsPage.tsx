import { projectFlags } from './projectFlags'
import { useUpdateProject, useProjects } from '@/features/tasks/api/projects'
import { ResultRows } from './ResultRows'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useCurrentUser } from '@/features/auth/api'
import { ObjectiveChips } from './ObjectiveChips'
import { PeopleFilter } from './PeopleFilter'
import { matches, peopleOn } from './filters'
import { SearchPicker } from '@/components/common/SearchPicker'
import { rememberProject } from '../palette/lastProject'
import { usePanelMode } from './panelMode'
import { FinalFinding } from './FinalFinding'
import { ProjectModal } from './ProjectModal'
import { ProjectName } from './ProjectName'
import { ObjectivePicker, objectiveOptions } from './ObjectivePicker'
import { attribution, flagDetail, moveLine } from './panelText'
import { Avatar, ProgressBar, StatusBadge } from '../components/labels'
import { GroupHeader } from '../components/lists'
import { ProjectRow } from '../components/okr'
import { SidePanel } from '../components/overlays'
import { useOptimisticRemove } from '../home/optimisticRemove'
import { EmptyState, LoadFailure, PageLoading } from '../components/states'
import { ChevronDownIcon, CloseIcon, PlusIcon } from '../shell/icons'
import { useRailWhile } from '../shell/panelRail'
import { PANEL } from '../work/work'
import { usePlanning, useSave, type InsightList, type Portfolio, type ProjectFacts } from './api'
import { Comments } from './Comments'
import { Choose, PageHeader } from './common'
import { Timeline } from './PortfolioTimeline'
import { fitZoom, periodStart, type Zoom } from './timeline'
import { ViewSwitch } from '../components/labels'
import { amount, count, currentPeriod, day, periodName, periods } from './words'
import { byObjective, projectLine, sortProjects, type SortKey } from './rows'
import { locale, t, tn } from '@/features/circleai/i18n'

const BADGE = { at_risk: 'at-risk', on_track: 'on-track', done: 'done' } as const
const HIDE = 'circleai.hide-amounts'
// the year shows only when it is not this year, as on Portfolio-default-1440
const due = (value: string) => new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: new Date(value).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })
const LAYOUT = 'circleai.portfolio-layout'

/** Portfolio-default-1440: every project in 1 row, in rank order. */
export function ProjectsPage() {
  const { workspace } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const period = params.get('period') ?? currentPeriod(new Date())
  const [archived, setArchived] = useState(false)
  const found = usePlanning<Portfolio>(workspace.id, `portfolio?period=${period}${archived ? '&archived=1' : ''}`)
  const insights = usePlanning<InsightList>(workspace.id, `insights?period=${currentPeriod(new Date())}`).data
  const save = useSave(workspace.id)
  const archiveRemoval = useOptimisticRemove<ProjectFacts>()
  // a row hidden in one view must still show in the other, where the server lists it
  const viewKey = (row: ProjectFacts) => `${row.archived ? 'archived' : 'listed'}:${row.id}`
  const archiveProject = (row: ProjectFacts, archived: boolean) => void archiveRemoval.remove({
    id: viewKey(row),
    item: row,
    message: archived ? t('Archived') : t('Restored'),
    send: () => save.mutateAsync({ path: `projects/${row.id}/archive`, method: 'PATCH', body: { archived } }),
    restore: () => save.mutateAsync({ path: `projects/${row.id}/archive`, method: 'PATCH', body: { archived: !archived } }),
  })
  const [view, setView] = useState('all')
  const [objectives, setObjectives] = useState<string[]>([])
  const [people, setPeople] = useState<string[]>([])
  const me = useCurrentUser().data?.id
  const [grouped, setGrouped] = useState(false)
  const [sort, setSort] = useState<SortKey>('rank')
  const [picked, setPicked] = useState(params.get('project') ?? undefined)
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE) === '1')
  const [layout, setLayout] = useState(() => localStorage.getItem(LAYOUT) ?? 'list')
  const [zoomed, setZoom] = useState<Zoom>()
  const overlay = usePanelMode() === 'overlay'
  useRailWhile(Boolean(picked) && !overlay && layout !== 'timeline')
  const order = useRef<string[]>([])
  useEffect(() => { if (picked) rememberProject(picked) }, [picked])
  // the open panel is in the address, so a link to it works
  useEffect(() => {
    if ((params.get('project') ?? undefined) === picked) return
    setParams((old) => { const next = new URLSearchParams(old); if (picked) next.set('project', picked); else next.delete('project'); return next }, { replace: true })
  }, [picked, params, setParams])
  useEffect(() => {
    if (!picked) return
    const close = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      if (event.key === 'Escape') {
        setPicked(undefined)
        document.querySelector(`[data-project-row="${picked}"]`)?.querySelector('button')?.focus()
      }
      const step = event.key === 'j' ? 1 : event.key === 'k' ? -1 : 0
      const at = order.current.indexOf(picked)
      if (step && order.current[at + step]) setPicked(order.current[at + step])
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [picked])
  if (found.isError) {
    // UE03: the page keeps its header when the list fails
    return (
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <PageHeader page="projects" />
        <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
      </div>
    )
  }
  // Archive and Undo change the list at once; the server's list catches up after
  const data = found.data && { ...found.data, projects: [...found.data.projects.filter((row) => !archiveRemoval.hidden.has(viewKey(row))), ...[...archiveRemoval.ghosts.values()].filter((row) => Boolean(row.archived) === archived)] }
  if (!data) return <PageLoading title={t('Projects')} />

  const rows = sortProjects(data.projects.filter((row) => (view === 'all' || (view === 'risk' ? row.state === 'at_risk' : !row.serves.length)) && matches(row, { objectives, people })), sort)
  order.current = rows.map((item) => item.id)
  const open = rows.filter((row) => !row.finished)
  const done = rows.filter((row) => row.finished)
  const money = !hidden && data.projects.some((row) => row.value !== null)
  const selected = data.projects.find((row) => row.id === picked)
  const zoom = zoomed ?? fitZoom(rows.flatMap((row) => (row.due ? [row.due] : [])), periodStart(data.period))
  const move = (row: ProjectFacts, direction: 'up' | 'down') => save.mutate({ path: `projects/${row.id}/rank-move`, body: { direction } }, {
    onSuccess: () => toast(`${row.name} is now ${row.rank + (direction === 'up' ? -1 : 1)} of ${data.projects.length}.`, { action: { label: t('Undo'), onClick: () => save.mutate({ path: `projects/${row.id}/rank-move`, body: { direction: direction === 'up' ? 'down' : 'up' } }) } }),
  })

  const line = (row: ProjectFacts) => (
    <ProjectRow key={row.id} flags={projectFlags(row, ['late', 'links', 'feeds', 'proposals'])} selected={picked === row.id} onOpen={() => setPicked(row.id)} compact={Boolean(selected) && !overlay}
      rankMenu={data.can_rank && sort === 'rank' && !grouped && view === 'all' && !objectives.length && !people.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" className="w-8 min-w-0 [html[lang=vi]_&]:w-16" aria-label={t('Rank {rank}', { rank: row.rank })} onClick={(event) => event.stopPropagation()} />}>{row.rank}</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem disabled={row.rank === 1} onClick={(event) => { event.stopPropagation(); move(row, 'up') }}>{t('Move up')}</DropdownMenuItem>
            <DropdownMenuItem disabled={row.rank === data.projects.length} onClick={(event) => { event.stopPropagation(); move(row, 'down') }}>{t('Move down')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : undefined}
      project={{ rank: row.rank, name: row.name, serves: row.serves[0]?.name ?? (row.hidden_objective ? 'Not shown to you' : t('No objective')), more: Math.max(row.serves.length - 1, 0), done: row.done, total: row.total,
        badge: BADGE[row.state], due: row.due ? due(row.due) : 'No due date', lead: row.lead?.name ?? '',
        value: money ? (row.value === null ? t('Not set') : amount(row.value, 'money')) : '', roi: money && row.roi !== null ? `${row.roi}%` : '', reason: row.reason ?? undefined }} />
  )
  const header = (key: SortKey, label: string, width: string) => <button type="button" className={`text-left ${width}`} onClick={() => setSort(sort === key ? 'rank' : key)}>{t(label)}{sort === key && key !== 'rank' ? <ChevronDownIcon className="inline size-3" /> : null}</button>

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <PageHeader page="projects" insights={insights?.problems.length} action={<Button render={<Link to="/projects/new" />} nativeButton={false}><PlusIcon />{t('New project')}</Button>} />
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
          <section aria-label={t('Where the workspace stands')}>
            <h1 className="text-xl font-semibold">{projectLine(data)} {data.projects.filter((row) => row.state === 'at_risk').slice(0, 2).map((row) => (
              <span key={row.id}><button type="button" className="text-primary underline" onClick={() => setPicked(row.id)}>{row.name}</button> {t('is at risk.')} </span>
            ))}{data.projects.filter((row) => row.state === 'at_risk').length > 2 ? t('And {n1} more at risk.', { n1: data.projects.filter((row) => row.state === 'at_risk').length - 2 }) : ''}</h1>
            <div className="flex items-center justify-between gap-4"><p className="text-sm text-muted-foreground">{periodName(period)}{data.starts_in ? '' : t(', {n1} left', { n1: count(data.days_left, 'day') })}.{data.results ? t(' {on_track} of {n2} on track.', { on_track: data.on_track, n2: count(data.results, 'key result') }) : ''}</p><PeopleFilter people={peopleOn(data.projects)} picked={people} onChange={setPeople} /></div>
            {objectives.length || people.length ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                {t('Showing {n1} of {n2} projects.', { n1: data.projects.filter((row) => matches(row, { objectives, people })).length, n2: data.projects.length })}
                <Button variant="ghost" onClick={() => { setObjectives([]); setPeople([]) }}>{t('Clear filters')}</Button>
              </p>
            ) : null}
            {data.truncated ? <p className="text-sm text-muted-foreground">{t('Showing {n1} of {n2} projects', { n1: data.projects.length, n2: data.total_projects })}</p> : null}
          </section>
          <div className="flex flex-wrap items-center gap-2">
            <Choose label={t('View')} value={view} onChange={setView} options={[['all', t('All projects {length}', { length: data.projects.length })], ['risk', t('At risk {length}', { length: data.projects.filter((row) => row.state === 'at_risk').length })], ['none', t('No objective {length}', { length: data.projects.filter((row) => !row.serves.length).length })]]} />
            <label className="flex min-h-control items-center gap-2 text-sm"><Switch checked={Boolean(me) && people.includes(me!)} onCheckedChange={(on) => me && setPeople(on ? [...people, me] : people.filter((id) => id !== me))} />{t('Mine')}</label>
            {data.objectives.length ? <label className="flex min-h-control items-center gap-2 text-sm"><Switch checked={grouped} onCheckedChange={setGrouped} />{t('By objective')}</label> : null}
            <Choose label={t('Period')} value={period} onChange={(next) => setParams({ period: next })} options={periods(new Date()).map((item) => [item, periodName(item)])} />
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {layout === 'timeline' ? (
                <>
                  <ViewSwitch label="Zoom" views={[{ id: 'month', label: t('Month') }, { id: 'quarter', label: t('Quarter') }, { id: 'year', label: t('Year') }]} value={zoom} onChange={(next) => setZoom(next as Zoom)} />
                  <Button variant="ghost" onClick={() => setParams({ period: currentPeriod(new Date()) })}>{t('Today')}</Button>
                </>
              ) : null}
        <Button variant="ghost" onClick={() => setArchived(!archived)}>{archived ? t('Back to projects') : t('Archived')}</Button>
              <ViewSwitch label="Layout" views={[{ id: 'list', label: t('List') }, { id: 'timeline', label: t('Timeline') }]} value={layout} onChange={(next) => { setLayout(next); localStorage.setItem(LAYOUT, next) }} />
            </div>
          </div>
          {data.objectives.length ? <ObjectiveChips objectives={data.objectives} rows={data.projects} picked={objectives} onChange={setObjectives} /> : null}
            {!data.projects.length ? (
            archived ? <EmptyState title={t('No archived projects')} sentence={t('A project you archive waits here until you restore it.')} /> : <EmptyState title={t('No projects yet')} sentence={t('A project holds the notes, tasks and dates of one piece of work.')} action={<Button render={<Link to="/projects/new" />} nativeButton={false}>{t('New project')}</Button>} />
          ) : layout === 'timeline' ? <Timeline data={data} rows={rows} compact={Boolean(selected) && !overlay && layout !== 'timeline'} sections={grouped ? byObjective(data, rows) : undefined} zoom={zoom} onOpen={setPicked} /> : (
            <div className="@container flex flex-col">
              <div className="flex gap-4 @max-2xl:hidden bg-sunken px-2 py-1 text-xs font-medium text-muted-foreground">
                {header('rank', 'Rank', 'w-8 touch:w-11 [html[lang=vi]_&]:w-16')}<span className="w-44 @max-5xl:flex-1">{t('Project')}</span><span className="min-w-0 flex-1 @max-5xl:hidden">{selected ? '' : t('Serves')}</span>{header('progress', t('Progress'), 'w-24')}{header('state', 'State', 'w-24')}{header('due', t('Due'), 'w-24')}{selected ? null : <span className="w-16 @max-5xl:hidden">{t('Lead')}</span>}
                {money && !selected ? <><span className="w-20 text-right @max-5xl:hidden">{t('Value')}</span>{header('roi', 'ROI', 'w-10 @max-5xl:hidden')}</> : null}
              </div>
              {grouped ? (
                <>
                  {data.objectives.filter((objective) => open.some((row) => objective.project_ids.includes(row.id))).map((objective) => (
                    <section key={objective.id} aria-label={objective.name}>
                      <GroupHeader name={objective.name} open meta={<span className="text-sm text-muted-foreground">{count(open.filter((row) => objective.project_ids.includes(row.id)).length, 'project')}, {objective.on_track} {t('of')} {count(objective.results, 'key result')} {t('on track')}</span>} />
                      {open.filter((row) => objective.project_ids.includes(row.id)).map(line)}
                    </section>
                  ))}
                  {data.objectives.some((objective) => !open.some((row) => objective.project_ids.includes(row.id))) ? (
            <details className="text-sm text-muted-foreground">
              <summary className="min-h-control cursor-pointer py-2">{tn(data.objectives.filter((objective) => !open.some((row) => objective.project_ids.includes(row.id))).length, '{count} objective with no projects', '{count} objectives with no projects')}</summary>
              <ul className="pl-4">{data.objectives.filter((objective) => !open.some((row) => objective.project_ids.includes(row.id))).map((objective) => <li key={objective.id} className="min-h-8">{objective.name}</li>)}</ul>
            </details>
          ) : null}
          {([[t('No objective'), false], ['Not shown to you', true]] as const).map(([name, secret]) => {
                    const loose = open.filter((row) => !row.serves.length && row.hidden_objective === secret)
                    return loose.length ? <section key={name} aria-label={name}><GroupHeader name={name} open meta={<span className="text-sm text-muted-foreground">{count(loose.length, 'project')}</span>} />{loose.map(line)}</section> : null
                  })}
                </>
              ) : open.map(line)}
              {done.length ? <section aria-label={t('Done')}><GroupHeader name={t('Done {length}', { length: done.length })} open />{done.map(line)}</section> : null}
            </div>
          )}
          {data.sum && layout !== 'timeline' ? (
            <div className="flex flex-wrap items-center gap-4 py-2 text-sm">
              {hidden ? null : <span>{count(data.sum.projects, 'project')} {t('with value and cost: value')} {amount(data.sum.value, 'money')}{t(', cost')} {amount(data.sum.cost, 'money')}{data.sum.roi === null ? '' : t(', expected ROI {roi}%', { roi: data.sum.roi })}.</span>}
              <label className="ml-auto flex min-h-control items-center gap-2"><Switch checked={hidden} onCheckedChange={(on) => { setHidden(on); localStorage.setItem(HIDE, on ? '1' : '0') }} />{t('Hide amounts')}</label>
              <span className="text-muted-foreground">{t('Expected ROI is value minus cost, over cost. Both numbers were typed, so this is a plan.')}</span>
            </div>
          ) : null}
        </div>
      </div>
      {selected && layout === 'timeline' ? <ProjectModal row={selected} onClose={() => setPicked(undefined)} /> : null}
      {selected && layout !== 'timeline' ? (
        <>
        {overlay ? <button type="button" tabIndex={-1} aria-label={t('Close panel')} className="fixed inset-0 z-20 bg-foreground/10" onClick={() => setPicked(undefined)} /> : null}
        <div className={`flex min-h-0 min-w-0 flex-col bg-surface animate-panel-enter ${overlay ? 'fixed inset-y-0 right-0 z-30 w-panel max-w-full shadow-lg' : PANEL}`}>
          <ProjectPanel key={selected.id} onArchive={archiveProject} row={selected} data={data} period={period} hidden={hidden} admin={data.can_rank} onClose={() => setPicked(undefined)} />
        </div>
        </>
      ) : null}
    </div>
  )
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="flex min-h-control items-center gap-3 text-sm"><span className="w-28 shrink-0 text-muted-foreground">{t(label)}</span><span className="min-w-0 flex-1">{children}</span></div>

export function ProjectPanel({ row, data, period, hidden, admin, onClose, onArchive }: { onArchive?: (row: ProjectFacts, archived: boolean) => void; row: ProjectFacts; data: Portfolio; period: string; hidden: boolean; admin: boolean; onClose: () => void }) {
  const { workspace } = useWorkspace()
  const save = useSave(workspace.id)
  const me = useCurrentUser().data?.id
  const queryClient = useQueryClient()
  const renameProject = useUpdateProject(workspace.id, row.id)
  const record = useProjects(workspace.id).data?.find((project) => project.id === row.id)
  const [details, setDetails] = useState(row.can_value)
  const typed = (key: 'why' | 'value' | 'cost', label: string) => (
    <Row label={t(label)}>
      {row.can_value ? <Input aria-label={t(label)} defaultValue={row[key] ?? ''} maxLength={key === 'why' ? 120 : undefined} inputMode={key === 'why' ? 'text' : 'decimal'}
        onBlur={(event) => { if (event.target.value !== String(row[key] ?? '')) save.mutate({ path: `projects/${row.id}/value`, method: 'PATCH', body: { [key]: event.target.value } }) }} />
        : key === 'why' ? row.why : row[key] === null ? t('Not set') : amount(row[key], 'money')}
    </Row>
  )
  return (
    <SidePanel label={t('Project')} actions={<Button variant="ghost" className="ml-auto size-8 min-w-0 p-0" aria-label={t('Close panel')} onClick={onClose}><CloseIcon className="size-4" /></Button>}>
      <Button variant="ghost" className="self-start" render={<Link to={`/projects/${row.id}/home`} />} nativeButton={false}>{t('Open project')}</Button>
      {admin ? <Button variant="ghost" className="self-start" render={<Link to={`/tasks/projects/${row.id}/settings`} />} nativeButton={false}>{t('Project settings')}</Button> : null}
      <ProjectName name={row.name} disabled={!admin} onSave={(name) => renameProject.mutateAsync({ expected_version: record?.version ?? 0, key: record?.key ?? '', color: record?.color ?? '', name }).then(() => queryClient.invalidateQueries({ queryKey: ['circleai'] }))} />
      <p className="flex flex-wrap items-center gap-2 text-sm"><StatusBadge kind={BADGE[row.state]} />{row.reason}</p>
      {projectFlags(row, ['late', 'links']).length ? <p className="flex flex-wrap gap-x-3">{projectFlags(row, ['late', 'links'])}</p> : null}
      <ProgressBar done={row.done} total={row.total} />
      <Row label="Lead">{admin ? (
          <SearchPicker
            label={t('Lead')}
            placeholder={t('Search people')}
            emptyText={t('No match')}
            selected={row.lead ? [row.lead.id] : []}
            options={data.members.map((member) => ({ value: member.id, label: member.name ?? '', icon: <Avatar name={member.name ?? ''} /> }))}
            onSelect={(lead_id) => save.mutate({ path: `projects/${row.id}/value`, method: 'PATCH', body: { lead_id } })}
            trigger={<Button variant="ghost" className="-ml-2 h-8 gap-2 font-normal transition-colors duration-(--dur-fast)">{row.lead ? <Avatar name={row.lead.name ?? ''} /> : null}{row.lead?.name ?? t('No lead')}</Button>}
          />
        ) : row.lead?.name ?? t('No lead')}</Row>
      <Row label="Dates">{row.due ? t('Due {n1}', { n1: day(row.due, true) }) : t('No due date')}</Row>
      <p className="text-xs text-muted-foreground">{t('Dates follow the milestones')} <Link className="text-primary underline" to={`/projects/${row.id}/roadmap`}>{t('Open roadmap')}</Link></p>
      {row.meeting ? <Row label="Last meeting">{row.meeting.title}, {day(row.meeting.at)}</Row> : null}
      <h3 className="text-sm font-medium text-muted-foreground">{t('Serves')}</h3>
      <ObjectivePicker disabled={!row.can_value} selected={row.serves.map((item) => item.id)} options={objectiveOptions(data, row, me, period)} onChange={(ids) => save.mutate({ path: `projects/${row.id}/serves`, method: 'PATCH', body: { period, objective_ids: ids } })} />
      {row.serves.map((item) => {
        const goal = data.objectives.find((objective) => objective.id === item.id)
        return (
          <div key={item.id} className="flex flex-col gap-1 text-sm">
            <p className="font-medium">{item.name}{goal ? <span className="font-normal text-muted-foreground"> {t('{n1} of {n2} key results on track', { n1: goal.on_track, n2: goal.results })}</span> : null}</p>
            <ResultRows results={item.key_results} />
            <Link to={`/objectives?period=${period}`} className="self-start text-primary underline">{t('Open objective')}</Link>
          </div>
        )
      })}
      
      {row.proposal ? (
        <>
          <h3 className="text-sm font-medium text-muted-foreground">{t('Proposed date')}</h3>
          <p className="text-sm">{moveLine(row.proposal)}</p>
          {row.proposal.quote ? (
            <p className="grid gap-1 rounded-md bg-sunken px-3 py-2 ring-2 ring-warn ring-inset">
              <span className="text-sm">&ldquo;{row.proposal.quote}&rdquo;</span>
              <span className="text-xs text-muted-foreground">{attribution(row.proposal)}</span>
            </p>
          ) : null}
        </>
      ) : null}
      {row.flags?.length ? <h3 className="text-sm font-medium text-muted-foreground">{t('Late and blocked')}</h3> : null}
      {row.flags?.slice(0, 3).map((flag) => (
        <div key={flag.task_id} className="text-sm">
          <p className="font-medium">{flag.title}</p>
          <p className="text-muted-foreground">{[flagDetail(flag), flag.owner].filter(Boolean).join(' · ')}</p>
        </div>
      ))}
      {row.flags_total > (row.flags?.length ?? 0) ? <p className="text-sm text-muted-foreground">{t('and {more} more', { more: row.flags_total - row.flags.length })}</p> : null}
              
      <FinalFinding finding={row.finding} projectId={row.id} period={period} />
      <h3 className="text-sm font-medium text-muted-foreground">{t('Milestones')}</h3>
      {row.milestones.map((milestone) => <Row key={milestone.name} label={milestone.due ? day(milestone.due) : t('No date')}>{t('{name}, {done} of {total}, {state}', { name: milestone.name, done: milestone.done, total: milestone.total, state: milestone.state })}{milestone.proposed ? ` ${t('Proposed {n1}.', { n1: day(milestone.proposed) })}` : ''}</Row>)}
      {row.people?.length ? <h3 className="text-sm font-medium text-muted-foreground">{t('People')}</h3> : null}
      {row.people?.map((person) => <p key={person.id} className="flex items-center gap-2 text-sm"><Avatar name={person.name ?? ''} />{person.name}</p>)}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" render={<Link to={`/projects/${row.id}/roadmap`} />} nativeButton={false}>{t('Open roadmap')}</Button>
        {row.proposal ? <Button variant="outline" render={<Link to={`/inbox/${row.proposal.id}`} />} nativeButton={false}>{t('Review proposed date')}</Button> : null}
      </div>
      {row.can_value && onArchive ? <Button variant="ghost" className="self-start" onClick={() => onArchive(row, !row.archived)}>{row.archived ? t('Restore') : t('Archive')}</Button> : null}
        <Button variant="ghost" className="self-start" aria-expanded={details} onClick={() => setDetails(!details)}>{t('Details')}</Button>
      {details ? <>{row.feeds.length ? <Row label="Feeds">{count(row.feeds.length, 'key result')}: {row.feeds.join(', ')}</Row> : null}
      {data.projects.length > 1 ? <Row label="Rank">{t('{rank} of {length}', { rank: row.rank, length: data.projects.length })}</Row> : null}
      {typed('why', 'Why it matters')}
      {row.money && !hidden ? (
        <>
          {typed('value', 'Value')}
          {typed('cost', 'Cost')}
          {row.roi === null ? null : <Row label="Expected ROI">{row.roi}%</Row>}
          {row.typed_by && row.typed_at ? <p className="text-sm text-muted-foreground">{t('Value minus cost, over cost. Typed by')} {row.typed_by} {t('on')} {day(row.typed_at)}.</p> : null}
        </>
      ) : null}
      </> : null}
      <Comments key={row.id} kind="project" id={row.id} />
    </SidePanel>
  )
}
