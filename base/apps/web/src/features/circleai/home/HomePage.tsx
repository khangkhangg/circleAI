import { plainFailure } from '../components/failure'
import { SectionTitle } from '../components/SectionTitle'
import { DateWords, MilestoneName } from './MilestoneEdit'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useEffect, useRef, useState } from 'react'
import { HeaderActions } from '../shell/HeaderActions'
import { Avatar } from '../components/labels'
import { StatusButton } from '../components/lists'
import { MoreIcon, ChevronDownIcon, ChevronRightIcon, LayersIcon, QuoteIcon } from '../shell/icons'
import { useWidthBelow } from '../shell/ShellFrame'
import { focusRing } from '../shell/Sidebar'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { useCreateMilestone } from '@/features/tasks/api/milestones'
import { cn } from '@/lib/utils'
import { ProgressBar, StatusBadge } from '../components/labels'
import { MilestoneRow } from '../components/lists'
import { SidePanel } from '../components/overlays'
import { Skeleton as Bar } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/features/auth/api'
import { EmptyState, LoadFailure, isMissing, MissingProject } from '../components/states'
import { PageTitle } from '../components/PageTitle'
import { useDecide, useInbox } from '../inbox/api'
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
import { undoToast } from './undoToast'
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
import { buildWork, dateFromInput, overdueDays, PANEL, shortDate, statusOf, type Group } from '../work/work'
import { AddRow } from '../work/WorkPage'
import { useHome, useHomeAction } from './api'
import { health, launch, milestoneBadge, slipping, tasksOf } from './home'
import { ScopePanel, scopeCounts, ScopeSection } from './ScopeSection'
import { locale, t, tn } from '@/features/circleai/i18n'

const longDate = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
/** Home-default-1440: where the project stands, what waits, what slips, what is in scope. */
export function HomePage() {
  const { projectId = '' } = useParams()
  const navigate = useNavigate()
  const work = useWork(projectId)
  const home = useHome(work.workspace.id, projectId)
  const action = useHomeAction(work.workspace.id, projectId)
  const guest = work.workspace.role === 'guest'
  const inbox = useInbox(work.workspace.id, false, !guest).data
  const meeting = useNotes(work.workspace.id, projectId).data?.notes.find((note) => note.type === 'meeting' && note.state === 'done')
  const { off, known } = useSwitches(work.workspace.id)
  const decided = useQuery({ queryKey: ['circleai', 'decisions', `${work.workspace.id}/projects/${projectId}/decisions`], queryFn: () => ai<{ decisions: { id: string; title: string; by: string; at: string }[] }>(`${work.workspace.id}/projects/${projectId}/decisions`), retry: false, enabled: Boolean(meeting) && known && !off.includes('decisions') }).data?.decisions ?? []
  const decide = useDecide(work.workspace.id)
  const create = useCreateMilestone(work.workspace.id, projectId)
  const removeMilestone = useRemoveMilestone(work.workspace.id, projectId, work.all)
  const [picked, setPicked] = useState<{ milestone?: string; line?: string }>({})
  const [showDone, setShowDone] = useState(false)
  const [toggled, setToggled] = useState<ReadonlySet<string>>(new Set())
  const shown = useWidthBelow(1280) ? 3 : 5
  const [adding, setAdding] = useState(false)
  const [milestoneName, setMilestoneName] = useState('')
  const [showValue, setShowValue] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [inviting, setInviting] = useState(false)
  const [showAllLate, setShowAllLate] = useState(false)
  const shareButton = useRef<HTMLButtonElement>(null)
  const moreButton = useRef<HTMLButtonElement>(null)
  const period = currentPeriod(new Date())
  const planning = usePlanning<Portfolio>(work.workspace.id, `portfolio?period=${period}`)
  const save = useSave(work.workspace.id)
  const me = useCurrentUser().data?.id
  const facts = planning.data?.projects.find((item) => item.id === projectId)
  useEffect(() => { if (projectId) rememberProject(projectId) }, [projectId])
  useRailWhile(Boolean(picked.milestone || picked.line || showValue))
  // Home-error board
  if (isMissing(work.error)) return <MissingProject />
  if (work.failed) return <div className="p-6"><LoadFailure lead={t('Project home could not load. Your changes are safe.')} error={work.error ?? new Error()} onRetry={work.failed} /></div>
  if (work.loading) return <HomeSkeleton />

  const closeShare = () => {
    setSharing(false)
    requestAnimationFrame(() => shareButton.current?.focus())
  }
  const link = 'text-primary underline touch:inline-flex touch:min-h-control touch:items-center'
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
              <DropdownMenuItem onClick={() => { void navigator.clipboard?.writeText(window.location.href); toast(t('Link copied')) }}>{t('Copy link')}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
  const today = new Date().toLocaleDateString('en-CA')
  const groups = buildWork(work.all, work.featureIds, work.milestones, work.statuses, today)
  const tasks = groups.flatMap(tasksOf)
  const done = tasks.filter((task) => statusOf(task, work.statuses) === 'done')
  const waiting = inbox?.waiting.filter((item) => item.project_id === projectId) ?? []
  const state = health(groups, work.statuses, today, waiting.some((item) => item.kind === 'date_change'))
  const late = slipping(tasks, work.statuses, today)
  const end = launch(work.milestones, today)
  const milestones = groups.filter((group) => group.milestone)
  const closed = milestones.filter((group) => group.total && group.done === group.total)
  const first = waiting.find((item) => item.can_decide)
  const since = meeting ? done.filter((task) => task.updated_at >= meeting.created_at) : []
  const decisions = meeting ? decided.filter((item) => item.at >= meeting.created_at) : []
  const lines = home.data?.scope ?? []
  const panelLine = lines.find((line) => line.id === picked.line)
  const panelGroup = milestones.find((group) => group.milestone!.id === picked.milestone)
  const open = (id: string) => navigate(`/projects/${projectId}/work?task=${id}`)

  const sinceList = meeting && (since.length || decisions.length) ? (
            <section aria-label={t('Since the last meeting')} className="flex flex-col">
              <div className="flex items-baseline gap-3 pb-2"><SectionTitle>{t('Since the last meeting')}</SectionTitle><span className="text-sm text-muted-foreground">{t('Since')} {shortDate(meeting.created_at)}</span></div>
              {/* shortcut: the base app keeps no completion time, so the last change of a done task stands for it */}
            {decisions.slice(0, 5).map((item) => (
              <Link key={item.id} to={`/projects/${projectId}/decisions`} className="flex min-h-row flex-wrap items-center gap-x-3 border-b border-border px-2 hover:bg-hover">
                <span className="text-sm text-muted-foreground">{t('Decision')}</span><span className="min-w-40 flex-1">{item.title}</span><span className="text-sm">{item.by}</span><span className="text-sm tabular-nums">{shortDay(item.at)}</span>
              </Link>
            ))}
              {since.slice(0, 5).map((task) => (
                <button key={task.id} type="button" onClick={() => open(task.id)} className="flex min-h-row items-center gap-3 border-b border-border px-2 text-left hover:bg-hover">
                  <span className="text-sm text-muted-foreground">{t('Task done')}</span><span className="min-w-0 flex-1 truncate">{task.title}</span><span className="text-sm">{work.nameOf(task)}</span><span className="text-sm text-muted-foreground">{shortDate(task.updated_at)}</span>
                </button>
              ))}
              {off.includes('decisions') ? null : <Link to={`/projects/${projectId}/decisions`} className="p-2 text-primary underline">{t('All decisions')}</Link>}
            <Link to={`/projects/${projectId}/activity`} className="p-2 text-primary underline">{t('All activity')}</Link>
            </section>
          ) : null
  if (!work.milestones.length) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-6">
        {home.data?.can_edit ? <HeaderActions>{share}</HeaderActions> : null}
        {sharing ? <ShareDialog projectId={projectId} tasks={tasks} features={groups.flatMap((group) => group.features).map((feature) => feature.task)} onClose={closeShare} /> : null}
        <PageTitle>{work.project?.name ?? t('Project home')}</PageTitle>
        <EmptyState title={t('Add the milestones of this project')} sentence={t('Type a name and a date for each stage. Features and tasks go under them, and progress shows here.')}
          action={guest || adding ? undefined : <Button onClick={() => setAdding(true)}>{t('Add milestone')}</Button>} />
        {adding ? (
          <div className="mx-auto flex flex-wrap items-start gap-2">
            <label className="flex flex-col gap-1">{t('Name')}<Input name="name" value={milestoneName} onChange={(event) => setMilestoneName(event.target.value)} autoFocus /></label>
            <div className="flex flex-col gap-1">{t('Date')}
              <DateWords value={null} pending={create.isPending} action={t('Add milestone')}
                onSave={(day) => { if (milestoneName.trim()) create.mutate({ name: milestoneName.trim(), target_at: dateFromInput(day) }, { onSuccess: () => { setAdding(false); setMilestoneName('') } }) }} />
            </div>
          </div>
        ) : null}
        {create.error ? <p role="alert" className="text-center text-destructive">{plainFailure(create.error)}</p> : null}
        {sinceList}
        {work.workspace.permissions.includes('members.manage') ? <Button variant="ghost" className="self-center" onClick={() => setInviting(true)}>{t('Invite people')}</Button> : null}
        {inviting ? <InviteDialog onClose={() => setInviting(false)} /> : null}
      </div>
    )
  }

  const row = (group: Group) => {
    const id = group.milestone!.id
    const moved = waiting.find((item) => item.kind === 'date_change' && item.task_id === id)
    const isCurrent = group === state.current
    const isOpen = isCurrent !== toggled.has(id)
    const alone = group.tasks
    return (
      <div key={id}>
        <div className="flex items-center border-b border-border hover:bg-hover">
          <button type="button" aria-expanded={isOpen} aria-label={`${isOpen ? t('Close') : t('Open')} ${group.milestone!.name}`} onClick={() => setToggled((ids) => { const next = new Set(ids); if (!next.delete(id)) next.add(id); return next })} className={cn('inline-flex size-control shrink-0 items-center justify-center rounded-md', focusRing)}>{isOpen ? <ChevronDownIcon /> : <ChevronRightIcon />}</button>
          <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setPicked({ milestone: id })}>
            <MilestoneRow className="border-0" countHref={`/projects/${projectId}/work?milestone=${group.milestone!.id}`} name={group.milestone!.name} due={shortDate(group.milestone!.target_at) || t('No date')} done={group.done} total={group.total}
              badge={milestoneBadge(group, work.statuses, today, isCurrent && state.atRisk)} selected={picked.milestone === id}>{moved?.due ? <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">{t('Proposed')} {shortDate(moved.due)}{moved.quote ? <span className="inline-flex items-center gap-1 rounded-md border border-border bg-sunken px-2 text-xs"><QuoteIcon className="size-3" />{firstName(moved.quote.speaker)}, {clock(moved.quote.at)}</span> : null}</span> : null}</MilestoneRow>
          </button>
        <ItemMenu name={group.milestone!.name} items={[
              { label: t('Open'), onSelect: () => setPicked({ milestone: id }) },
              { label: t('Rename'), onSelect: () => setPicked({ milestone: id }) },
              { label: t('Open on roadmap'), onSelect: () => navigate(`/projects/${projectId}/roadmap?milestone=${id}`) },
              { label: t('Copy link'), onSelect: copyLink(`/projects/${projectId}/roadmap?milestone=${id}`) },
              ...(home.data?.can_edit ? [{ label: t('Delete'), onSelect: () => void removeMilestone.remove(group.milestone!) }] : []),
            ]} />
          </div>
        {isOpen ? group.features.map((feature) => (
          <button key={feature.task.id} type="button" onClick={() => open(feature.task.id)} className="flex min-h-row w-full flex-wrap items-center gap-x-3 border-b border-border py-1 pr-2 pl-10 text-left hover:bg-hover">
            <LayersIcon />
            <span className="min-w-32 flex-1 truncate">{feature.task.title}</span>
            {feature.badge === 'at-risk' ? <StatusBadge kind="at-risk" /> : null}
            {feature.reason ? <span className="truncate text-sm text-muted-foreground narrow-list:hidden">{feature.reason}</span> : null}
            <span className="ml-auto"><ProgressBar done={feature.done} total={feature.total} plain /></span>
          </button>
        )) : null}
        {isOpen && alone.length && group.features.length ? <p className="flex min-h-row items-center justify-between border-b border-border pr-2 pl-10 text-muted-foreground"><span>{alone.length} {alone.length === 1 ? t('task') : t('tasks')} {t('with no feature')}</span><span className="tabular-nums">{alone.filter((task) => statusOf(task, work.statuses) === 'done').length} {t('of')} {alone.length}</span></p> : null}
      </div>
    )
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-6">
        <div className="work-list mx-auto flex max-w-240 flex-col gap-8">
          <section aria-label={t('Status')} className="flex flex-col gap-2">
            {home.data?.can_edit ? <HeaderActions>{share}</HeaderActions> : null}
            {sharing ? <ShareDialog projectId={projectId} tasks={tasks} features={groups.flatMap((group) => group.features).map((feature) => feature.task)} onClose={closeShare} /> : null}
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <div className="flex min-w-0 flex-col gap-1"><PageTitle>{work.project?.name ?? t('Project home')}</PageTitle>{tasks.length ? <p className="text-lg font-medium"><Link to={`/projects/${projectId}/work`} className="hover:underline">{done.length} {t('of')} {tasks.length} {t('tasks done')}{tasks.length ? ` (${Math.round((done.length / tasks.length) * 100)}%)` : ''}</Link></p> : null}</div>
              {end ? <p className="text-sm text-muted-foreground"><Link to={`/projects/${projectId}/roadmap`} className="underline hover:text-foreground">{t('Launch')} {longDate(end.date)}, {end.days >= 0 ? t('in {days}', { days: tn(end.days, '{count} day', '{count} days') }) : t('{days} ago', { days: tn(-end.days, '{count} day', '{count} days') })}</Link></p> : null}
            </div>
            {tasks.length ? <ProgressBar done={done.length} total={tasks.length} count={false} className="w-full" /> : null}
            {guest ? null : <p className="flex flex-wrap items-center gap-2"><StatusBadge kind={state.atRisk ? 'at-risk' : 'on-track'} />{state.reason ? <Link to={`/projects/${projectId}/work?show=${late.late ? 'overdue' : 'blocked'}`} className={link}>{state.reason}</Link> : null}</p>}
            <p className="flex flex-wrap gap-x-6">
              {lines.length ? <Link to={`/projects/${projectId}/scope`} className={link}>{t('Scope:')} {scopeCounts(lines)}</Link> : null}
              {facts?.needs_check_in ? <Link to="/objectives" className={link}>{tn(facts.needs_check_in, '{count} key result needs a check-in', '{count} key results need a check-in')}</Link> : null}
            </p>
            {facts?.serves.length ? <ServeChips serves={facts.serves} period={period} onRemove={facts.can_value ? (id) => {
              const ids = facts.serves.map((item) => item.id)
              const put = (next: string[]) => save.mutate({ path: `projects/${projectId}/serves`, method: 'PATCH', body: { period, objective_ids: next } })
              put(ids.filter((x) => x !== id))
              undoToast(t('Removed from Serves'), () => put(ids))
            } : undefined} /> : null}
        {facts?.can_value && planning.data ? <div className="flex flex-wrap items-center gap-2"><span className="text-sm text-muted-foreground">{t('Serves')}</span><ObjectivePicker selected={facts.serves.map((item) => item.id)} options={objectiveOptions(planning.data, facts, me, period)} onChange={(ids) => save.mutate({ path: `projects/${projectId}/serves`, method: 'PATCH', body: { period, objective_ids: ids } })} /></div> : null}
          </section>
      <FinalFinding finding={facts?.finding} projectId={projectId} period={period} />


          {first ? (
            <section aria-label={t('Needs a decision')} className="flex flex-col">
              <div className="flex items-baseline gap-3 border-b border-border pb-2"><SectionTitle>{t('Needs a decision')}</SectionTitle>
                {waiting.length > 1 ? <Link to="/inbox" className={cn('ml-auto', link)}>{waiting.length - 1} {t('more to decide')}</Link> : null}
              </div>
              <div className="flex flex-wrap items-center gap-3 border-b border-border px-3 py-3">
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

        <section aria-label={t('Milestones')} className="flex flex-col">
            <div className="flex items-baseline gap-3 pb-2"><SectionTitle>{t('Milestones')}</SectionTitle><span className="text-sm text-muted-foreground">{t('{length} of {length2} done', { length: closed.length, length2: milestones.length })}</span>
              <Link to={`/projects/${projectId}/work?view=timeline`} className="ml-auto text-primary underline touch:inline-flex touch:min-h-control touch:items-center">{t('Open timeline')}</Link></div>
            {closed.length ? <button type="button" className="flex min-h-row items-center gap-2 border-y border-border text-left hover:bg-hover" aria-expanded={showDone} onClick={() => setShowDone(!showDone)}><span className="inline-flex size-control shrink-0 items-center justify-center">{showDone ? <ChevronDownIcon /> : <ChevronRightIcon />}</span><span className="pl-2 font-medium">{t('Done {length}', { length: closed.length })}</span><span className="truncate text-muted-foreground">{closed.map((group) => group.milestone!.name).join(', ')}</span></button> : null}
            {showDone ? closed.map(row) : null}
            {milestones.filter((group) => !closed.includes(group)).map(row)}
          {removeMilestone.error ? <p role="alert" className="text-sm text-destructive">{t('The milestone could not be deleted.')} {plainFailure(removeMilestone.error)}</p> : null}
          {home.data?.can_edit ? <AddRow label="Add milestone" onAdd={(name) => create.mutate({ name, target_at: dateFromInput('') })} /> : null}
          </section>

  
          {!guest && late.rows.length ? (
            <section aria-label={t('Slipping')} className="flex flex-col">
              <div className="flex items-baseline gap-3 pb-2"><SectionTitle>{t('Slipping')}</SectionTitle><span className="text-sm text-muted-foreground">{t('{late} overdue, {blocked} blocked', { late: late.late, blocked: late.blocked })}</span></div>
              {late.rows.slice(0, showAllLate ? undefined : shown).map((task) => {
                const days = overdueDays(task, work.statuses, today)
                const who = work.nameOf(task)
                return (
                  <button key={task.id} type="button" onClick={() => open(task.id)} className="flex min-h-row flex-wrap items-center gap-x-3 border-b border-border px-2 text-left hover:bg-hover">
                    <StatusButton status={statusOf(task, work.statuses)} />
                    <span className="flex min-w-40 flex-1 flex-wrap items-center gap-2">{task.title}{statusOf(task, work.statuses) === 'blocked' ? <StatusBadge kind="blocked" /> : null}</span>
                    <span className="flex w-40 items-center gap-2 max-md:w-auto">{who ? <><Avatar name={who} /><span className="max-md:sr-only">{who}</span></> : null}</span>
                    <span className="flex w-56 flex-wrap items-center gap-2 tabular-nums narrow-list:w-auto">{shortDate(task.due_at)}{days ? <StatusBadge kind="overdue">{t('Overdue')} {days} {days === 1 ? t('day') : t('days')}</StatusBadge> : null}</span>
                  </button>
                )
              })}
              {late.rows.length > shown ? <Button variant="ghost" className="self-start text-primary" aria-expanded={showAllLate} onClick={() => setShowAllLate(!showAllLate)}>{showAllLate ? t('Show fewer') : tn(late.rows.length - shown, '{n1} more', '{n1} more', { n1: late.rows.length - shown })}</Button> : null}
            </section>
          ) : null}

          <ScopeSection projectId={projectId} home={home} action={action} features={groups.flatMap((group) => group.features)} onPick={(line) => setPicked({ line })} />

          {sinceList}

        {guest ? null : <ValueSection projectId={projectId} onDetails={() => { setPicked({}); setShowValue(true) }} />}

          </div>
      </div>
      {showValue && !panelLine && !panelGroup ? <ValuePanel projectId={projectId} onClose={() => setShowValue(false)} /> : null}
      {panelLine || panelGroup ? (
        <div className={cn('flex min-h-0 min-w-0 flex-col bg-surface', PANEL)}>
          {panelLine ? <ScopePanel key={panelLine.id} line={panelLine} canEdit={Boolean(home.data?.can_edit)} action={action} onClose={() => setPicked({})} /> : null}
          {panelGroup ? (
            <SidePanel key={panelGroup.milestone!.id} label={t('Milestone')} className="w-full" actions={<Button variant="ghost" className="ml-auto" onClick={() => setPicked({})}>{t('Close panel')}</Button>}>
              <MilestoneName workspaceId={work.workspace.id} projectId={projectId} milestone={panelGroup.milestone!} canEdit={Boolean(home.data?.can_edit)} />
          <Link to={`/projects/${projectId}/roadmap?milestone=${panelGroup.milestone!.id}`} className={link}>{t('Open on roadmap')}</Link>
              <p>{panelGroup.milestone!.target_at ? longDate(panelGroup.milestone!.target_at.slice(0, 10)) : t('No date')}</p>
              {home.data?.can_edit ? (
                <DateWords value={panelGroup.milestone!.target_at ?? null} pending={action.isPending} onSave={(date) => action.mutate({ path: `milestones/${panelGroup.milestone!.id}/date`, method: 'PUT', body: { date } })} />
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

/** The Home layout while it loads: title, headline, then the section blocks. */
function HomeSkeleton() {
  return (
    <div className="flex min-h-0 flex-1" aria-busy="true">
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-6">
        <div className="work-list mx-auto flex max-w-240 flex-col gap-8">
          <div className="flex flex-col gap-2"><PageTitle>{t('Project home')}</PageTitle><Bar className="h-6 w-48" /><Bar className="h-2 w-full" /></div>
          {[0, 1, 2].map((block) => (
            <div key={block} className="flex flex-col gap-2"><Bar className="h-5 w-32" /><Bar className="h-10 w-full" /><Bar className="h-10 w-full" /></div>
          ))}
        </div>
      </div>
    </div>
  )
}
