import { useProjectTitle } from '@/app/shell/useDocumentTitle'
import { projectFlags } from '../planning/projectFlags'
import { plainFailure } from '../components/failure'
import { SectionTitle } from '../components/SectionTitle'
import { AddMilestone } from './AddMilestone'
import { InlineName } from './InlineName'
import { DateWords, MilestoneName } from './MilestoneEdit'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { HeaderActions } from '../shell/HeaderActions'
import { Person } from '../components/work'
import { StatusButton } from '../components/lists'
import { MoreIcon, ChevronDownIcon, ChevronRightIcon, LayersIcon, QuoteIcon } from '../shell/icons'
import { useWidthBelow } from '../shell/ShellFrame'
import { focusRing } from '../shell/Sidebar'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { useProjects, useUpdateProject } from '@/features/tasks/api/projects'
import { ProjectName } from '../planning/ProjectName'
import { useCreateMilestone, useMilestones, useUpdateMilestone } from '@/features/tasks/api/milestones'
import { cn } from '@/lib/utils'
import { ProgressBar, StatusBadge } from '../components/labels'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { QualityBlock } from './QualityBlock'
import { MilestoneRow } from '../components/lists'
import { SidePanel } from '../components/overlays'
import { Skeleton as Bar } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/features/auth/api'
import { EmptyState, LoadFailure, isMissing, MissingProject } from '../components/states'
import { PageTitle } from '../components/PageTitle'
import { useDecide, useInbox } from '../inbox/api'
import { TeamLoadBlock } from '../workload/TeamLoadBlock'
import { firstName, sentence } from '../inbox/words'
import { clock } from '../notes/upload'
import { QuoteChip } from '../components/proof'
import { useSwitches } from '../switches'
import { ai } from '../work/api'
import { shortDay } from '../inbox/words'
import { useNotes } from '../notes/api'
import { rememberProject } from '../palette/lastProject'
import { FinalFinding } from '../planning/FinalFinding'
import { usePlanning, useSave, type Portfolio } from '../planning/api'
import { ArchiveConfirm, useCompleteProject } from '../planning/ProjectConfirms'
import { useArchiveProject } from '../planning/useArchiveProject'
import { BAR_WIDTH, MILESTONE_BAR_CELL, MILESTONE_CHIP_CELL, MILESTONE_DATE_CELL } from '../components/lists'
import { DATE_CELL, ROW_BLEED, ROW_GRID, SECTION_HEAD, SECTION_NOTE, SLOT } from './layout'
import { useOptimisticRemove } from './optimisticRemove'
import { useRemoveMilestone } from './useRemoveMilestone'
import { ItemMenu, copyLink } from '../components/ItemMenu'
import { ServeChips } from './ServeChips'
import { ObjectivePicker, objectiveOptions } from '../planning/ObjectivePicker'
import { currentPeriod } from '../planning/words'
import { ShareDialog } from '../guest/ShareDialog'
import { InviteDialog } from '../setup/InviteDialog'
import { ValuePanel, ValueSection } from '../planning/ValueSection'
import { useRailWhile } from '../shell/panelRail'
import { useWork } from '../work/useWork'
import { useReleases, useReleasesAction } from '../release/api'
import { buildWork, dateFromInput, overdueDays, PANEL, shortDate, statusOf, type Group } from '../work/work'
import { useHome, useHomeAction } from './api'
import { health, launch, milestoneBadge, slipping, tasksOf, withProjectRisk } from './home'
import { ScopePanel, scopeCounts, ScopeSection } from './ScopeSection'
import { locale, t, tn } from '@/features/circleai/i18n'

const longDate = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
/** Home-default-1440: where the project stands, what waits, what slips, what is in scope. */

/** C66/C67: the two kinds of row in "Since the last meeting" share one set of columns, so titles start at one x. */
const SINCE_ROW = ROW_BLEED + ' flex min-h-row flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2 hover:bg-hover'
const SINCE_TYPE = 'w-20 shrink-0 text-sm text-muted-foreground'
const SINCE_TITLE = 'min-w-40 flex-1 line-clamp-2'
const SINCE_DATE = 'shrink-0 text-right text-sm tabular-nums text-muted-foreground'
function Toggle({ open, label, onToggle }: { open: boolean; label: string; onToggle: () => void }) {
  return <button type="button" aria-expanded={open} aria-label={label} onClick={onToggle} className={cn(SLOT, 'inline-flex items-center justify-center rounded-md', focusRing)}>{open ? <ChevronDownIcon /> : <ChevronRightIcon />}</button>
}

export function HomePage() {
  const { projectId = '' } = useParams()
  const navigate = useNavigate()
  const work = useWork(projectId, { board: false })
  const home = useHome(work.workspace.id, projectId)
  const action = useHomeAction(work.workspace.id, projectId)
  const guest = work.workspace.role === 'guest'
  const inbox = useInbox(work.workspace.id, false, !guest).data
  const meeting = useNotes(work.workspace.id, projectId).data?.notes.find((note) => note.type === 'meeting' && note.state === 'done')
  const { off, known } = useSwitches(work.workspace.id)
  const decided = useQuery({ queryKey: ['circleai', 'decisions', `${work.workspace.id}/projects/${projectId}/decisions`], queryFn: () => ai<{ decisions: { id: string; title: string; by: string; at: string }[] }>(`${work.workspace.id}/projects/${projectId}/decisions`), retry: false, }).data?.decisions ?? []
  const decide = useDecide(work.workspace.id)
  const create = useCreateMilestone(work.workspace.id, projectId)
  const serveRemoval = useOptimisticRemove<NonNullable<typeof facts>['serves'][number]>()
  const removeMilestone = useRemoveMilestone(work.workspace.id, projectId, work.all)
  const [picked, setPicked] = useState<{ milestone?: string; line?: string }>({})
  const [showDone, setShowDone] = useState(false)
  const [openFeatures, setOpenFeatures] = useState<ReadonlySet<string>>(new Set())
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set())
  const shown = useWidthBelow(1280) ? 3 : 5
  const [adding, setAdding] = useState(false)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [savedName, setSavedName] = useState<string | null>(null)
  const renameMilestone = useUpdateMilestone(work.workspace.id, projectId)
  useEffect(() => {
    if (!savedName) return
    const timer = setTimeout(() => setSavedName(null), 2000)
    return () => clearTimeout(timer)
  }, [savedName])
  const [milestoneName, setMilestoneName] = useState('')
  const [showValue, setShowValue] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [inviting, setInviting] = useState(false)
  const [showAllLate, setShowAllLate] = useState(false)
  const [editLaunch, setEditLaunch] = useState(false)
  const canMoveLaunch = Boolean(home.data?.can_edit) && !guest
  const moveLaunch = useReleasesAction(work.workspace.id, projectId)
  const shareButton = useRef<HTMLButtonElement>(null)
  const moreButton = useRef<HTMLButtonElement>(null)
  const addForm = useRef<HTMLDivElement>(null)
  // the objectives just picked, shown at once until the save and the refetch are done
  const [pickedServes, setPickedServes] = useState<string[]>()
  // Enter in the name box moves on to the date box, like Tab
  const moveToDate = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    addForm.current?.querySelectorAll('input')[1]?.focus()
  }
  const period = currentPeriod(new Date())
  const record = useProjects(work.workspace.id).data?.find((item) => item.id === projectId)
  useProjectTitle(record?.name)
  const renameProject = useUpdateProject(work.workspace.id, projectId)
  // the same read as the milestones list (one request); the scope waits for it, so it never shows "0 in, 0 out" first
  const milestonesRead = useMilestones(work.workspace.id, projectId || undefined)
  const planning = usePlanning<Portfolio>(work.workspace.id, `portfolio?period=${period}&project=${projectId}`)
  const releases = useReleases(work.workspace.id, projectId)
  const save = useSave(work.workspace.id)
  const archive = useArchiveProject(work.workspace.id)
  const complete = useCompleteProject(work.workspace.id, period)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const me = useCurrentUser().data?.id
  const facts = planning.data?.projects.find((item) => item.id === projectId)
  // Empty lines wait for both reads, so a cached or half-loaded page never claims 'none yet'
  const settled = !planning.isPending && !home.isPending && !work.loading && !milestonesRead.isPending
  useEffect(() => { if (projectId) rememberProject(projectId) }, [projectId])
  useRailWhile(Boolean(picked.milestone || picked.line || showValue))
  // Home-error board
  if (isMissing(work.error)) return <MissingProject />
  if (work.failed) return <div className="p-6"><LoadFailure lead={t('Project home could not load. Your changes are safe.')} error={work.error ?? new Error()} onRetry={work.failed} /></div>
  const loading = work.loading // sections that need the tasks show a skeleton; the others paint as their data arrives

  const closeShare = () => {
    setSharing(false)
    requestAnimationFrame(() => shareButton.current?.focus())
  }
  const link = 'hover:underline touch:inline-flex touch:min-h-control touch:items-center'
  const share = (
    <>
      <Button ref={shareButton} variant="outline" onClick={() => setSharing(true)}>{t('Share')}</Button>
      <DropdownMenu onOpenChange={(open, details) => { if (!open && details.reason === 'escape-key') requestAnimationFrame(() => moreButton.current?.focus()) }}>
        <DropdownMenuTrigger render={<Button ref={moreButton} variant="ghost" aria-label={t('More')} className="size-8 min-w-0 p-0 touch:size-11" />}><MoreIcon /></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem render={<Link to={`/projects/${projectId}/roadmap`} />}>{t('Open roadmap')}</DropdownMenuItem>
              <DropdownMenuItem render={<Link to={`/projects/${projectId}/work`} />}>{t('Open work')}</DropdownMenuItem>
          <DropdownMenuItem render={<Link to={`/projects/${projectId}/scope`} />}>{t('Scope')}</DropdownMenuItem>
              <DropdownMenuItem render={<Link to={`/tasks/projects/${projectId}/settings`} />}>{t('Project settings')}</DropdownMenuItem>
              {facts?.can_value ? <DropdownMenuItem onClick={() => void complete.run(projectId, facts.name, !facts.completed)}>{facts.completed ? t('Reopen project') : t('Complete project')}</DropdownMenuItem> : null}
              {facts?.can_value ? <DropdownMenuItem onClick={() => setConfirmArchive(true)}>{t('Archive')}</DropdownMenuItem> : null}
<DropdownMenuItem onClick={() => { void navigator.clipboard?.writeText(window.location.href); toast(t('Link copied')) }}>{t('Copy link')}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {complete.dialog}
      {facts ? <ArchiveConfirm name={facts.name} open={confirmArchive} onOpenChange={setConfirmArchive} onConfirm={() => archive(projectId, facts.name)} /> : null}
    </>
  )
  const today = new Date().toLocaleDateString('en-CA')
  // a milestone whose Undo is in flight stays in the list until the server's list has caught up
  const undone = [...removeMilestone.ghosts.values()].filter((ghost) => !work.milestones.some((row) => row.id === ghost.id))
  const allMilestones = [...work.milestones, ...undone]
  const groups = buildWork(work.all, work.featureIds, allMilestones, work.statuses, today)
  const tasks = groups.flatMap(tasksOf)
  // The same count the roadmap says: top-level tasks of each milestone group, sub-tasks not added.
  const counted = { done: groups.reduce((sum, group) => sum + group.done, 0), total: groups.reduce((sum, group) => sum + group.total, 0) }
  const done = tasks.filter((task) => statusOf(task, work.statuses) === 'done')
  const waiting = inbox?.waiting.filter((item) => item.project_id === projectId) ?? []
  const state = withProjectRisk(health(groups, work.statuses, today, waiting.some((item) => item.kind === 'date_change')), facts)
  const late = slipping(tasks, work.statuses, today)
  const end = launch(releases.data?.releases ?? [], today)
  const undated = (releases.data?.releases ?? []).find((release) => !release.launch_date && release.status === 'planned')
  const milestones = groups.filter((group) => group.milestone && (!removeMilestone.hidden.has(group.milestone.id) || removeMilestone.ghosts.has(group.milestone.id)))
  const closed = milestones.filter((group) => group.total && group.done === group.total)
  const first = waiting.find((item) => item.can_decide)
  const since = meeting ? done.filter((task) => task.updated_at >= meeting.created_at) : []
  const decisions = meeting && known && !off.includes('decisions') ? decided.filter((item) => item.at >= meeting.created_at) : []
  const lines = home.data?.scope ?? []
  const panelLine = lines.find((line) => line.id === picked.line)
  const panelGroup = milestones.find((group) => group.milestone?.id === picked.milestone)
  const open = (id: string) => navigate(`/projects/${projectId}/work?task=${id}`)

  const sinceList = meeting && (since.length || decisions.length) ? (
            <section aria-label={t('Since the last meeting')} className="flex flex-col">
              <div className={SECTION_HEAD}><SectionTitle>{t('Since the last meeting')}</SectionTitle><span className="text-sm text-muted-foreground">{t('Since')} {shortDate(meeting.created_at)}</span></div>
              {/* shortcut: the base app keeps no completion time, so the last change of a done task stands for it */}
            {decisions.slice(0, 5).map((item) => (
              <Link key={item.id} to={`/projects/${projectId}/decisions`} className={SINCE_ROW}>
                <span className={SINCE_TYPE}>{t('Decision')}</span><span className={SINCE_TITLE}>{item.title}</span><Person name={item.by} /><span className={SINCE_DATE}>{shortDay(item.at)}</span>
              </Link>
            ))}
              {since.slice(0, 5).map((task) => (
                <button key={task.id} type="button" onClick={() => open(task.id)} className={cn(SINCE_ROW, 'text-left')}>
                  <span className={SINCE_TYPE}>{t('Task done')}</span><span className={SINCE_TITLE}>{task.title}</span><Person name={work.nameOf(task)} /><span className={SINCE_DATE}>{shortDate(task.updated_at)}</span>
                </button>
              ))}
              {off.includes('decisions') ? null : <Link to={`/projects/${projectId}/decisions`} className="p-2 text-muted-foreground hover:text-foreground hover:underline touch:inline-flex touch:min-h-11 touch:items-center">{t('All decisions')}</Link>}
            <Link to={`/projects/${projectId}/activity`} className="p-2 text-muted-foreground hover:text-foreground hover:underline touch:inline-flex touch:min-h-11 touch:items-center">{t('All activity')}</Link>
            </section>
          ) : null
  const emptyMilestones = (
    <div className="flex flex-col gap-2">
      <EmptyState title={t('Add the milestones of this project')} sentence={t('Type a name and a date for each stage. Features and tasks go under them, and progress shows here.')}
          action={guest || adding ? undefined : <div className="flex items-center gap-2"><Button onClick={() => setAdding(true)}>{t('Add milestone')}</Button>{work.workspace.permissions.includes('members.manage') ? <Button variant="ghost" onClick={() => setInviting(true)}>{t('Invite people')}</Button> : null}</div>} />
        {adding ? (
          <div ref={addForm} className="mx-auto flex flex-wrap items-start gap-2">
            <label className="flex flex-col gap-1">{t('Name')}<Input name="name" value={milestoneName} onChange={(event) => setMilestoneName(event.target.value)} onKeyDown={moveToDate} autoFocus /></label>
            <div className="flex flex-col gap-1">{t('Date')}
              <DateWords value={null} pending={create.isPending} optional action={t('Add milestone')}
                onSave={(day) => { if (milestoneName.trim()) create.mutate({ name: milestoneName.trim(), target_at: dateFromInput(day) }, { onSuccess: () => { setAdding(false); setMilestoneName('') } }) }} />
            </div>
          </div>
        ) : null}
        {create.error ? <p role="alert" className="text-center text-destructive">{plainFailure(create.error)}</p> : null}
      {adding && work.workspace.permissions.includes('members.manage') ? <Button variant="ghost" className="self-center" onClick={() => setInviting(true)}>{t('Invite people')}</Button> : null}
        {inviting ? <InviteDialog onClose={() => setInviting(false)} /> : null}
    </div>
  )

  const row = (group: Group) => {
    const { milestone } = group
    if (!milestone) return null
    const id = milestone.id
    const moved = waiting.find((item) => item.kind === 'date_change' && item.task_id === id)
    const isCurrent = group === state.current
    const isOpen = isCurrent !== toggled.has(id)
    const alone = group.tasks
    const taskRow = (task: TaskRecord, indent: string) => {
      const who = work.nameOf(task)
      return (
        <div key={task.id} className={cn(ROW_BLEED, 'flex min-h-row items-center gap-2 border-b border-border hover:bg-hover')}>
          <span aria-hidden className={SLOT} />
          <button type="button" onClick={() => open(task.id)} className={cn(ROW_GRID, 'min-w-0 flex-1 py-1 text-left touch:min-h-11')}>
            <span className={cn('flex min-w-0 items-center gap-2 max-md:col-span-full', indent)}><StatusButton status={statusOf(task, work.statuses)} className="size-4 shrink-0" /><span className="min-w-0 truncate">{task.title}</span></span>
            <span className={cn(DATE_CELL, 'max-md:hidden')}>{shortDate(task.due_at)}</span>
            <span className={cn(MILESTONE_BAR_CELL, 'truncate')}>{who ? <Person name={who} /> : null}</span>
            <span className={MILESTONE_CHIP_CELL} />
          </button>
          <span aria-hidden className="size-8 shrink-0" />
        </div>
      )
    }
    return (
      <div key={id}>
        <div className={cn(ROW_BLEED, 'flex min-h-row items-center gap-2 border-b border-border hover:bg-hover')}>
          <button type="button" aria-expanded={isOpen} aria-label={`${isOpen ? t('Close') : t('Open')} ${milestone.name}`} onClick={() => setToggled((ids) => { const next = new Set(ids); if (!next.delete(id)) next.add(id); return next })} className={cn(SLOT, 'inline-flex items-center justify-center rounded-md', focusRing)}>{isOpen ? <ChevronDownIcon /> : <ChevronRightIcon />}</button>
          {(renaming === id ? (inner: ReactNode) => <div className="min-w-0 flex-1">{inner}</div> : (inner: ReactNode) => <button type="button" className="min-w-0 flex-1 text-left touch:min-h-11" onClick={() => setPicked({ milestone: id })}>{inner}</button>)(
            <MilestoneRow className="min-h-0 border-0 px-0" countHref={`/projects/${projectId}/work?milestone=${milestone.id}`} name={<InlineName milestone={milestone} canEdit={Boolean(home.data?.can_edit)} editing={renaming === id} saved={savedName === id} onEdit={(on) => setRenaming(on ? id : null)} onSave={(name) => renameMilestone.mutate({ milestoneId: id, body: { name, expected_version: milestone.version } }, { onSuccess: () => setSavedName(id) })} />} due={shortDate(milestone.target_at) || t('No date')} done={group.done} total={group.total}
              badge={milestoneBadge(group, work.statuses, today, isCurrent && state.atRisk)} selected={picked.milestone === id}>{moved?.due ? <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">{t('Proposed')} {shortDate(moved.due)}{moved.quote ? <span className="inline-flex items-center gap-1 rounded-md border border-border bg-sunken px-2 text-xs"><QuoteIcon className="size-3" />{firstName(moved.quote.speaker)}, {clock(moved.quote.at)}</span> : null}</span> : null}</MilestoneRow>
)}
        <ItemMenu name={milestone.name} items={[
              { label: t('Open'), onSelect: () => setPicked({ milestone: id }) },
              { label: t('Rename'), onSelect: () => (home.data?.can_edit ? setRenaming(id) : setPicked({ milestone: id })) },
              { label: t('Open on roadmap'), onSelect: () => navigate(`/projects/${projectId}/roadmap?milestone=${id}`) },
              { label: t('Copy link'), onSelect: copyLink(`/projects/${projectId}/roadmap?milestone=${id}`) },
              ...(home.data?.can_edit ? [{ label: t('Delete'), onSelect: () => void removeMilestone.remove(milestone), danger: true }] : []),
            ]} />
          </div>
        {isOpen ? (
          <>
            {group.features.map((feature) => {
              const featureOpen = openFeatures.has(feature.task.id)
              return (
                <div key={feature.task.id}>
                  <div className={cn(ROW_BLEED, 'flex min-h-row items-center gap-2 border-b border-border hover:bg-hover')}>
                    {feature.children.length ? (
                      <Toggle open={featureOpen} label={`${featureOpen ? t('Close') : t('Open')} ${feature.task.title}`} onToggle={() => setOpenFeatures((ids) => { const next = new Set(ids); if (!next.delete(feature.task.id)) next.add(feature.task.id); return next })} />
                    ) : <span aria-hidden className={SLOT} />}
                    <button type="button" onClick={() => open(feature.task.id)} className={cn(ROW_GRID, 'min-w-0 flex-1 py-1 text-left touch:min-h-11')}>
                      <span className="flex min-w-0 items-center gap-2 max-md:col-span-full"><LayersIcon /><span className="min-w-0 truncate">{feature.task.title}</span>{feature.reason ? <span className="truncate text-sm text-muted-foreground narrow-list:hidden" title={feature.reason}>{feature.reason}</span> : null}</span>
                      <span aria-hidden className={cn(MILESTONE_DATE_CELL, 'max-md:hidden')} />
                      <span className={MILESTONE_BAR_CELL}><ProgressBar done={feature.done} total={feature.total} plain count={false} className={BAR_WIDTH} /><span className="w-16 shrink-0 text-right whitespace-nowrap tabular-nums text-muted-foreground">{t('{done} of {total}', { done: feature.done, total: feature.total })}</span></span>
                      <span className={MILESTONE_CHIP_CELL}>{feature.badge === 'at-risk' ? <StatusBadge kind="at-risk" /> : null}</span>
                    </button>
                    <span aria-hidden className="size-8 shrink-0" />
                  </div>
                  {featureOpen ? feature.children.map((child) => taskRow(child, 'pl-6')) : null}
                </div>
              )
            })}
            {alone.map((task) => taskRow(task, ''))}
            {!group.features.length && !alone.length ? (
              <div className={cn(ROW_BLEED, 'flex min-h-row items-center gap-2 border-b border-border text-muted-foreground')}>
                <span aria-hidden className={SLOT} />
                <p className="min-w-0 flex-1">{t('No tasks yet')}</p>
                {home.data?.can_edit ? <Button variant="ghost" size="sm" className="touch:min-h-11" render={<Link to={`/projects/${projectId}/work?milestone=${id}`} />} nativeButton={false}>{t('Add task')}</Button> : null}
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    )
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-6 max-md:pb-24">
        <div className="work-list mx-auto flex max-w-240 flex-col gap-8">
          <section aria-label={t('Status')} className="flex flex-col gap-2">
            {home.data?.can_edit ? <HeaderActions>{share}</HeaderActions> : null}
            {sharing ? <ShareDialog projectId={projectId} tasks={tasks} features={groups.flatMap((group) => group.features).map((feature) => feature.task)} onClose={closeShare} /> : null}
            <div className="flex flex-col gap-1">
              <div className="flex min-w-0 flex-1 flex-col gap-1">{record && home.data?.can_edit ? <ProjectName level="h1" name={record.name} onSave={(name) => renameProject.mutateAsync({ expected_version: record.version, key: record.key, color: record.color ?? '', name })} /> : <PageTitle>{work.project?.name ?? t('Project home')}</PageTitle>}</div>
              
            </div>
<div className="flex flex-wrap items-center gap-x-6 gap-y-1"><div className="flex w-full items-baseline justify-between gap-4 max-sm:flex-col max-sm:items-start gap-y-1">
<span className="min-w-0 max-sm:w-full">{loading ? <Bar className="h-5 w-60" /> : null}{counted.total ? <p className="text-lg leading-6 font-semibold tabular-nums"><Link to={`/projects/${projectId}/work`} className="hover:underline touch:inline-flex touch:min-h-11 touch:items-center">{counted.done} {t('of')} {counted.total} {t('tasks done')}{counted.total ? ` (${Math.round((counted.done / counted.total) * 100)}%)` : ''}</Link></p> : null}</span>
{end ? (editLaunch && end.id ? <DateWords value={end.date} action={t('Change date')} onCancel={() => setEditLaunch(false)} pending={moveLaunch.isPending} onSave={(day) => moveLaunch.mutate({ method: 'PATCH', rest: `/${end.id}`, body: { launch_date: dateFromInput(day) } }, { onSuccess: () => setEditLaunch(false), onError: (error) => toast.error(plainFailure(error)) })} /> : <p className="shrink-0 text-lg leading-6 font-semibold"><Link to={`/projects/${projectId}/roadmap`} title={canMoveLaunch && end.id ? t('Change launch date') : undefined} onClick={(event) => { if (canMoveLaunch && end.id) { event.preventDefault(); setEditLaunch(true) } }} className="hover:underline touch:inline-flex touch:min-h-11 touch:items-center">{t('Launch')} {longDate(end.date)}, {end.days >= 0 ? t('in {days}', { days: tn(end.days, '{count} day', '{count} days') }) : t('{days} ago', { days: tn(-end.days, '{count} day', '{count} days') })}</Link></p>) : editLaunch && canMoveLaunch ? <DateWords value={null} action={undated ? t('Change date') : t('Create release with this date')} onCancel={() => setEditLaunch(false)} pending={moveLaunch.isPending} onSave={(day) => moveLaunch.mutate(undated ? { method: 'PATCH', rest: `/${undated.id}`, body: { launch_date: dateFromInput(day) } } : { method: 'POST', body: { name: t('Launch'), launch_date: dateFromInput(day) } }, { onSuccess: () => setEditLaunch(false), onError: (error) => toast.error(plainFailure(error)) })} /> : canMoveLaunch ? <button type="button" className="shrink-0 text-lg leading-6 font-semibold text-muted-foreground hover:underline touch:min-h-11" onClick={() => setEditLaunch(true)}>{t('No launch date')}</button> : <p className="shrink-0 text-lg leading-6 font-semibold text-muted-foreground">{t('No launch date')}</p>}
</div>{guest ? null : <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">{state.atRisk ? <StatusBadge kind="at-risk" /> : null}{state.reason ? <Link to={`/projects/${projectId}/work?show=${late.late ? 'overdue' : 'blocked'}`} className={link}>{state.reason}</Link> : null}</p>}<p className="flex flex-wrap items-center gap-x-4">
              {lines.length ? <Link to={`/projects/${projectId}/scope`} className={link}>{t('Scope:')} {scopeCounts(lines)}</Link> : null}
{facts ? projectFlags(facts, ['late', 'links']) : null}
              {facts?.needs_check_in ? <Link to="/objectives" className={link}>{tn(facts.needs_check_in, '{count} key result needs a check-in', '{count} key results need a check-in')}</Link> : settled && facts?.serves.length ? <span className="text-muted-foreground">{t('No check-ins due')}</span> : null}
            </p></div>{counted.total ? <ProgressBar done={counted.done} total={counted.total} count={false} fill plain className="w-full" /> : null}
            
            
            
            {facts?.serves.length || (facts?.can_value && planning.data) ? <ServeChips add={facts?.can_value && planning.data ? <ObjectivePicker bare selected={pickedServes ?? facts.serves.map((item) => item.id)} options={objectiveOptions(planning.data, facts, me, period)} onChange={(ids) => {
              // a click on a chosen option must not unlink it: unlinking is the chip's remove
              if (pickedServes || ids.length < facts.serves.length) return
              setPickedServes(ids)
              save.mutateAsync({ path: `projects/${projectId}/serves`, method: 'PATCH', body: { period, objective_ids: ids } }).catch(() => undefined).finally(() => setPickedServes(undefined))
            }} /> : undefined} serves={pickedServes ? pickedServes.map((id) => facts.serves.find((item) => item.id === id) ?? { id, name: planning.data?.objectives.find((row) => row.id === id)?.name ?? '', key_results: [] }) : [...facts.serves.filter((item) => !serveRemoval.hidden.has(item.id)), ...serveRemoval.ghosts.values()]} period={period} onRemove={facts.can_value ? (id) => {
            const ids = facts.serves.map((item) => item.id)
            const put = (next: string[]) => save.mutateAsync({ path: `projects/${projectId}/serves`, method: 'PATCH', body: { period, objective_ids: next } })
            // useSave already toasts a failure
            serveRemoval.remove({ id, item: facts.serves.find((one) => one.id === id), message: t('Removed from Serves'), send: () => put(ids.filter((x) => x !== id)), restore: () => put(ids), quiet: true })
          } : undefined} /> : null}
        {settled && facts && !facts.serves.length && !facts.can_value ? <p className="text-sm text-muted-foreground">{t('This project serves no objective yet')}</p> : null}
          </section>
            <TeamLoadBlock workspaceId={work.workspace.id} role={work.workspace.role} projectId={projectId} />
      <QualityBlock workspaceId={work.workspace.id} projectId={projectId} guest={guest} />
      {first ? (
            <section aria-label={t('Needs a decision')} className="flex flex-col">
              <div className={cn(SECTION_HEAD, 'border-b border-border')}><SectionTitle>{t('Needs a decision')}</SectionTitle>
                {waiting.length > 1 ? <Link to="/inbox" className={cn('ml-auto', link)}>{waiting.length - 1} {t('more to decide')}</Link> : null}
              </div>
              <div className={cn(ROW_BLEED, 'flex flex-wrap items-center gap-3 border-b border-border py-3')}>
                <div className="flex min-w-0 flex-1 basis-80 flex-col items-start gap-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium">{sentence(first)}<StatusBadge kind="proposed" /></p>
          {first.quote ? <QuoteChip who={firstName(first.quote.speaker)} at={clock(first.quote.at)} text={first.quote.text} onClick={() => navigate('/inbox')} /> : null}
                </div>
                <div className="flex items-center gap-2">
                  <Button disabled={decide.isPending} onClick={() => decide.mutate({ id: first.id, action: 'accept' })}>
                    {decide.isPending ? t('Accepting…') : first.kind === 'task' ? t('Accept task') : t('Accept change')}
                  </Button>
                  <Button variant="outline" render={<Link to={`/inbox/${first.id}`} />} nativeButton={false}>{t('Edit')}</Button>
                  <Button variant="ghost" disabled={decide.isPending} onClick={() => decide.mutate({ id: first.id, action: 'decline' })}>{t('Decline')}</Button>
                </div>
                {decide.error ? <p role="alert" className="w-full text-destructive">{plainFailure(decide.error)}</p> : null}
              </div>
            </section>
          ) : null}
        {!guest && late.rows.length ? (
            <section aria-label={t('Slipping')} className="flex flex-col">
              <div className={SECTION_HEAD}><SectionTitle>{t('Slipping')}</SectionTitle><span className="text-sm text-muted-foreground">{t('{late} overdue, {blocked} blocked', { late: late.late, blocked: late.blocked })}{facts?.link_blocked ? ` · ${t('{n1} waiting on a link, {n2} late', { n1: facts.link_blocked, n2: facts.late_links ?? 0 })}` : ''}</span></div>
              {late.rows.slice(0, showAllLate ? undefined : shown).map((task) => {
                const days = overdueDays(task, work.statuses, today)
                const who = work.nameOf(task)
                return (
                  <div key={task.id} className={cn(ROW_BLEED, 'flex min-h-row items-center gap-2 border-b border-border hover:bg-hover')}>
<button type="button" onClick={() => open(task.id)} className={cn(ROW_GRID, 'min-w-0 flex-1 text-left touch:min-h-11')}>
                  <span className="flex min-w-0 flex-wrap items-center gap-2 max-md:col-span-full"><StatusButton status={statusOf(task, work.statuses)} className={SLOT} /><span className="min-w-0">{task.title}</span>{statusOf(task, work.statuses) === 'blocked' ? <StatusBadge kind="blocked" /> : null}</span>
                  <span className={cn(DATE_CELL, days ? 'text-destructive' : undefined)}>{shortDate(task.due_at)}</span>
                  <span className="min-w-0"><Person name={who} /></span>
                  <span className={cn(MILESTONE_CHIP_CELL, 'min-w-0 truncate')}>{days ? <StatusBadge kind="overdue">{t('Overdue')} {days} {days === 1 ? t('day') : t('days')}</StatusBadge> : task.blocked ? <StatusBadge kind="blocked" /> : null}</span>
                </button>
<ItemMenu name={task.title} items={[
{ label: t('Open'), onSelect: () => open(task.id) },
{ label: t('Open on Work'), onSelect: () => open(task.id) },
{ label: t('Copy link'), onSelect: copyLink(`/projects/${projectId}/work?task=${task.id}`) },
]} />
</div>
                )
              })}
              {late.rows.length > shown ? <Button variant="ghost" className="self-start text-muted-foreground hover:text-foreground" aria-expanded={showAllLate} onClick={() => setShowAllLate(!showAllLate)}>{showAllLate ? t('Show fewer') : tn(late.rows.length - shown, '{n1} more', '{n1} more', { n1: late.rows.length - shown })}</Button> : null}
            </section>
          ) : null}
        {loading ? (
          <section aria-label={t('Milestones')} aria-busy="true" data-testid="milestones-loading" className="flex flex-col gap-2"><SectionTitle>{t('Milestones')}</SectionTitle><div className="flex min-h-row items-center"><Bar className={cn('h-2', BAR_WIDTH)} /></div><div className="flex min-h-row items-center"><Bar className={cn('h-2', BAR_WIDTH)} /></div></section>
        ) : allMilestones.length ? (
        <section aria-label={t('Milestones')} className="flex flex-col">
            <div className={SECTION_HEAD}><SectionTitle>{t('Milestones')}</SectionTitle><span className={SECTION_NOTE}>{t('{length} of {length2} done', { length: closed.length, length2: milestones.length })}</span>
              <Link to={`/projects/${projectId}/work?view=timeline`} className="ml-auto text-muted-foreground hover:text-foreground hover:underline touch:inline-flex touch:min-h-control touch:items-center">{t('Open timeline')}</Link></div>
            {closed.length ? <button type="button" className="flex min-h-row items-center gap-2 border-y border-border text-left hover:bg-hover" aria-expanded={showDone} onClick={() => setShowDone(!showDone)}><span className="inline-flex size-control shrink-0 items-center justify-center">{showDone ? <ChevronDownIcon /> : <ChevronRightIcon />}</span><span className="pl-2 font-medium">{t('Done {length}', { length: closed.length })}</span><span className="truncate text-muted-foreground">{closed.map((group) => group.milestone?.name).join(', ')}</span></button> : null}
            {showDone ? closed.map(row) : null}
            {milestones.filter((group) => !closed.includes(group)).map(row)}
          {removeMilestone.error ? <p role="alert" className="text-sm text-destructive">{t('The milestone could not be deleted.')} {plainFailure(removeMilestone.error)}</p> : null}
          {home.data?.can_edit ? <AddMilestone workspaceId={work.workspace.id} projectId={projectId} existing={work.milestones.map((item) => item.name)} /> : null}
          </section>
      ) : emptyMilestones}
        <FinalFinding finding={facts?.finding} projectId={projectId} period={period} canEdit={home.data?.can_edit} loading={!settled} />
          <ScopeSection loading={milestonesRead.isPending} projectId={projectId} home={home} action={action} features={groups.flatMap((group) => group.features)} onPick={(line) => setPicked({ line })} />

          {sinceList}

        {guest ? null : <ValueSection projectId={projectId} onDetails={() => { setPicked({}); setShowValue(true) }} />}

          </div>
      </div>
      {showValue && !panelLine && !panelGroup ? <ValuePanel projectId={projectId} onClose={() => setShowValue(false)} /> : null}
      {panelLine || panelGroup ? (
        <div className={cn('flex min-h-0 min-w-0 flex-col bg-surface', PANEL)}>
          {panelLine ? <ScopePanel key={panelLine.id} line={panelLine} canEdit={Boolean(home.data?.can_edit)} action={action} onClose={() => setPicked({})} /> : null}
          {panelGroup ? (
            <SidePanel key={panelGroup.milestone?.id} label={t('Milestone')} className="w-full" actions={<Button variant="ghost" className="ml-auto" onClick={() => setPicked({})}>{t('Close panel')}</Button>}>
              {panelGroup.milestone ? <MilestoneName workspaceId={work.workspace.id} projectId={projectId} milestone={panelGroup.milestone} canEdit={Boolean(home.data?.can_edit)} /> : null}
          <Link to={`/projects/${projectId}/roadmap?milestone=${panelGroup.milestone?.id}`} className={link}>{t('Open on roadmap')}</Link>
              <p>{panelGroup.milestone?.target_at ? longDate(panelGroup.milestone?.target_at.slice(0, 10)) : t('No date')}</p>
              {home.data?.can_edit ? (
                <DateWords value={panelGroup.milestone?.target_at ?? null} pending={action.isPending} onSave={(date) => action.mutate({ path: `milestones/${panelGroup.milestone?.id}/date`, method: 'PUT', body: { date } })} />
              ) : null}
              {action.error ? <p role="alert" className="text-destructive">{plainFailure(action.error)}</p> : null}
              {home.data?.dates.filter((change) => change.milestone_id === picked.milestone).map((change, index) => (
                <p key={index} className="text-sm">{t('Moved')}{change.old_date ? t(' from {n1}', { n1: shortDate(change.old_date) }) : ''} {t('to')} {shortDate(change.new_date)} {t('by')} {change.by_name}, {shortDate(change.at)}</p>
              ))}
              <SectionTitle>{t('Open tasks')}</SectionTitle>
              {tasksOf(panelGroup).filter((task) => statusOf(task, work.statuses) !== 'done').map((task) => (
                <button key={task.id} type="button" onClick={() => open(task.id)} className="min-h-row border-b border-border text-left hover:bg-hover">{task.title}</button>
              ))}
            </SidePanel>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
