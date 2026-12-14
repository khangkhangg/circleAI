import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCreateMilestone } from '@/features/tasks/api/milestones'
import { cn } from '@/lib/utils'
import { ProgressBar, StatusBadge } from '../components/labels'
import { MilestoneRow } from '../components/lists'
import { SidePanel } from '../components/overlays'
import { Banner, EmptyState, Skeleton } from '../components/states'
import { useDecide, useInbox } from '../inbox/api'
import { sentence } from '../inbox/words'
import { useSwitches } from '../switches'
import { ai } from '../work/api'
import { shortDay } from '../inbox/words'
import { useNotes } from '../notes/api'
import { ShareDialog } from '../guest/ShareDialog'
import { InviteDialog } from '../setup/InviteDialog'
import { ValuePanel, ValueSection } from '../planning/ValueSection'
import { useRailWhile } from '../shell/panelRail'
import { useWork } from '../work/useWork'
import { buildWork, dateFromInput, overdueDays, PANEL, shortDate, statusOf, type Group } from '../work/work'
import { useHome, useHomeAction } from './api'
import { health, launch, milestoneBadge, slipping, tasksOf } from './home'
import { ScopePanel, scopeCounts, ScopeSection } from './ScopeSection'

const longDate = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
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
  const [picked, setPicked] = useState<{ milestone?: string; line?: string }>({})
  const [showDone, setShowDone] = useState(false)
  const [adding, setAdding] = useState(false)
  const [showValue, setShowValue] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [inviting, setInviting] = useState(false)
  useRailWhile(Boolean(picked.milestone || picked.line || showValue))
  // Home-error board
  if (work.failed) return <div className="p-6"><Banner tone="error" action={<Button variant="outline" onClick={work.failed}>Try again</Button>}>Project home could not load. Your changes are safe.</Banner></div>
  if (work.loading) return <Skeleton />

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
            <section aria-label="Since the last meeting" className="flex flex-col">
              <div className="flex items-baseline gap-3 pb-2"><h2 className="text-lg font-semibold">Since the last meeting</h2><span className="text-sm text-muted-foreground">Since {shortDate(meeting.created_at)}</span></div>
              {/* shortcut: the base app keeps no completion time, so the last change of a done task stands for it */}
            {decisions.slice(0, 5).map((item) => (
              <Link key={item.id} to={`/projects/${projectId}/decisions`} className="flex min-h-row flex-wrap items-center gap-x-3 border-b border-border px-2 hover:bg-hover">
                <span className="text-sm text-muted-foreground">Decision</span><span className="min-w-40 flex-1">{item.title}</span><span className="text-sm">{item.by}</span><span className="text-sm tabular-nums">{shortDay(item.at)}</span>
              </Link>
            ))}
              {since.slice(0, 5).map((task) => (
                <button key={task.id} type="button" onClick={() => open(task.id)} className="flex min-h-row items-center gap-3 border-b border-border px-2 text-left hover:bg-hover">
                  <span className="text-sm text-muted-foreground">Task done</span><span className="min-w-0 flex-1 truncate">{task.title}</span><span className="text-sm">{work.nameOf(task)}</span><span className="text-sm text-muted-foreground">{shortDate(task.updated_at)}</span>
                </button>
              ))}
              {off.includes('decisions') ? null : <Link to={`/projects/${projectId}/decisions`} className="p-2 text-primary underline">All decisions</Link>}
            <Link to={`/projects/${projectId}/activity`} className="p-2 text-primary underline">All activity</Link>
            </section>
          ) : null
  if (!work.milestones.length) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-6">
        <EmptyState title="Add the milestones of this project" sentence="Type a name and a date for each stage. Features and tasks go under them, and progress shows here."
          action={guest || adding ? undefined : <Button onClick={() => setAdding(true)}>Add milestone</Button>} />
        {adding ? (
          <form className="mx-auto flex flex-wrap items-end gap-2" onSubmit={(event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            create.mutate({ name: String(form.get('name')).trim(), target_at: dateFromInput(String(form.get('date'))) }, { onSuccess: () => setAdding(false) })
          }}>
            <label className="flex flex-col gap-1">Name<Input name="name" required autoFocus /></label>
            <label className="flex flex-col gap-1">Date<Input name="date" type="date" /></label>
            <Button type="submit" disabled={create.isPending}>Add milestone</Button>
          </form>
        ) : null}
        {create.error ? <p role="alert" className="text-center text-destructive">{create.error.message}</p> : null}
        {sinceList}
        {work.workspace.permissions.includes('members.manage') ? <Button variant="ghost" className="self-center" onClick={() => setInviting(true)}>Invite people</Button> : null}
        {inviting ? <InviteDialog onClose={() => setInviting(false)} /> : null}
      </div>
    )
  }

  const row = (group: Group) => {
    const isCurrent = group === state.current
    return (
      <div key={group.milestone!.id}>
        <button type="button" className="block w-full text-left" onClick={() => setPicked({ milestone: group.milestone!.id })}>
          <MilestoneRow name={group.milestone!.name} due={shortDate(group.milestone!.target_at)} done={group.done} total={group.total}
            badge={milestoneBadge(group, work.statuses, today, isCurrent && state.atRisk)} selected={picked.milestone === group.milestone!.id} />
        </button>
        {isCurrent ? group.features.map((feature) => (
          <button key={feature.task.id} type="button" onClick={() => open(feature.task.id)} className="flex min-h-row w-full items-center gap-3 border-b border-border pr-2 pl-8 text-left hover:bg-hover">
            <span className="min-w-0 flex-1 truncate">{feature.task.title}</span>
            {feature.badge === 'at-risk' ? <StatusBadge kind="at-risk" /> : null}{feature.reason ? <span className="text-sm text-muted-foreground">{feature.reason}</span> : null}
            <span className="text-sm tabular-nums">{feature.done} of {feature.total}</span>
          </button>
        )) : null}
      </div>
    )
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-6">
        <div className="work-list flex max-w-240 flex-col gap-8">
          <section aria-label="Status" className="flex flex-col gap-1">
            {home.data?.can_edit ? <Button variant="outline" className="self-end" onClick={() => setSharing(true)}>Share</Button> : null}
            {sharing ? <ShareDialog projectId={projectId} tasks={tasks} features={groups.flatMap((group) => group.features).map((feature) => feature.task)} onClose={() => setSharing(false)} /> : null}
            <p className="text-xl font-semibold">{done.length} of {tasks.length} tasks done{tasks.length ? ` (${Math.round((done.length / tasks.length) * 100)}%)` : ''}</p>
            {tasks.length ? <ProgressBar done={done.length} total={tasks.length} count={false} className="w-full" /> : null}
            {end ? <p className="text-xl font-semibold">Launch {longDate(end.date)}, {end.days >= 0 ? `in ${end.days} ${end.days === 1 ? 'day' : 'days'}` : `${-end.days} days ago`}</p> : null}
            {guest ? null : <p className="flex flex-wrap items-center gap-2"><StatusBadge kind={state.atRisk ? 'at-risk' : 'on-track'} />{state.reason}</p>}
            {lines.length ? <p><Link to={`/projects/${projectId}/scope`} className="text-primary underline touch:inline-flex touch:min-h-control touch:items-center">Scope: {scopeCounts(lines)}</Link></p> : null}
          </section>

          {first ? (
            <section aria-label="Needs a decision" className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold">Needs a decision</h2>
              <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
                <p className="font-medium">{sentence(first)}</p>
                {first.quote ? <p className="text-sm text-muted-foreground">{first.quote.speaker}: “{first.quote.text}”</p> : null}
                <div className="flex flex-wrap items-center gap-2">
                  <Button disabled={decide.isPending} onClick={() => decide.mutate({ id: first.id, action: 'accept' })}>{decide.isPending ? 'Accepting...' : first.kind === 'task' ? 'Accept task' : 'Accept change'}</Button>
                  <Button variant="outline" render={<Link to={`/inbox/${first.id}`} />} nativeButton={false}>Edit</Button>
                  <Button variant="ghost" disabled={decide.isPending} onClick={() => decide.mutate({ id: first.id, action: 'decline' })}>Decline</Button>
                  {waiting.length > 1 ? <Link to="/inbox" className="ml-auto text-primary underline touch:inline-flex touch:min-h-control touch:items-center">{waiting.length - 1} more in Inbox</Link> : null}
                </div>
                {decide.error ? <p role="alert" className="text-destructive">{decide.error.message}</p> : null}
              </div>
            </section>
          ) : null}

        <section aria-label="Milestones" className="flex flex-col">
            <div className="flex items-baseline gap-3 pb-2"><h2 className="text-lg font-semibold">Milestones</h2><span className="text-sm text-muted-foreground">{closed.length} of {milestones.length} done</span>
              <Link to={`/projects/${projectId}/work?view=timeline`} className="ml-auto text-primary underline touch:inline-flex touch:min-h-control touch:items-center">Open timeline</Link></div>
            {closed.length ? <Button variant="ghost" className="self-start" aria-expanded={showDone} onClick={() => setShowDone(!showDone)}>Done {closed.length}</Button> : null}
            {showDone ? closed.map(row) : null}
            {milestones.filter((group) => !closed.includes(group)).map(row)}
          </section>

  
          {!guest && late.rows.length ? (
            <section aria-label="Slipping" className="flex flex-col">
              <div className="flex items-baseline gap-3 pb-2"><h2 className="text-lg font-semibold">Slipping</h2><span className="text-sm text-muted-foreground">{late.late} overdue, {late.blocked} blocked in all milestones</span></div>
              {late.rows.slice(0, 5).map((task) => {
                const days = overdueDays(task, work.statuses, today)
                return (
                  <button key={task.id} type="button" onClick={() => open(task.id)} className="flex min-h-row flex-wrap items-center gap-x-3 border-b border-border px-2 text-left hover:bg-hover">
                    <span className="min-w-40 flex-1">{task.title}</span><span className="text-sm">{work.nameOf(task)}</span><span className="text-sm tabular-nums">{shortDate(task.due_at)}</span>
                    {days ? <StatusBadge kind="overdue">Overdue {days} {days === 1 ? 'day' : 'days'}</StatusBadge> : null}
                    {statusOf(task, work.statuses) === 'blocked' ? <StatusBadge kind="blocked" /> : null}
                  </button>
                )
              })}
              {late.rows.length > 5 ? <Link to={`/projects/${projectId}/work`} className="p-2 text-primary underline touch:inline-flex touch:min-h-control touch:items-center">All {late.rows.length} in Work</Link> : null}
            </section>
          ) : null}

          <ScopeSection home={home} action={action} features={groups.flatMap((group) => group.features)} onPick={(line) => setPicked({ line })} />

          {sinceList}

        {guest ? null : <ValueSection projectId={projectId} onDetails={() => { setPicked({}); setShowValue(true) }} />}

          </div>
      </div>
      {showValue && !panelLine && !panelGroup ? <ValuePanel projectId={projectId} onClose={() => setShowValue(false)} /> : null}
      {panelLine || panelGroup ? (
        <div className={cn('flex min-h-0 min-w-0 flex-col bg-surface', PANEL)}>
          {panelLine ? <ScopePanel key={panelLine.id} line={panelLine} canEdit={Boolean(home.data?.can_edit)} action={action} onClose={() => setPicked({})} /> : null}
          {panelGroup ? (
            <SidePanel key={panelGroup.milestone!.id} label="Milestone" className="w-full" actions={<Button variant="ghost" className="ml-auto" onClick={() => setPicked({})}>Close panel</Button>}>
              <h2 className="text-2xl font-semibold">{panelGroup.milestone!.name}</h2>
              <p>{panelGroup.milestone!.target_at ? longDate(panelGroup.milestone!.target_at.slice(0, 10)) : 'No date'}</p>
              {home.data?.can_edit ? (
                <form className="flex items-end gap-2" onSubmit={(event) => {
                  event.preventDefault()
                  action.mutate({ path: `milestones/${panelGroup.milestone!.id}/date`, method: 'PUT', body: { date: new FormData(event.currentTarget).get('date') } })
                }}>
                  <label className="flex flex-col gap-1">New date<Input name="date" type="date" required /></label>
                  <Button type="submit" variant="outline" disabled={action.isPending}>Change date</Button>
                </form>
              ) : null}
              {action.error ? <p role="alert" className="text-destructive">{action.error.message}</p> : null}
              {home.data?.dates.filter((change) => change.milestone_id === picked.milestone).map((change, index) => (
                <p key={index} className="text-sm">Moved{change.old_date ? ` from ${shortDate(change.old_date)}` : ''} to {shortDate(change.new_date)} by {change.by_name}, {shortDate(change.at)}</p>
              ))}
              <h3 className="text-lg font-semibold">Open tasks</h3>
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
