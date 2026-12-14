import { useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { useProjects } from '@/features/tasks/api/projects'
import { confirmAction } from '@/components/common/confirmAction'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateTaskComment, useDeleteTask, useTaskActivity, useTaskComments, useTaskRelations } from '@/features/tasks/api/tasks'
import { taskFromRecord } from '@/features/tasks/api/models'
import { activityChangeText } from '@/features/tasks/tasksLib'
import { AiBadge, Breadcrumb, ProgressBar, StatusBadge } from '../components/labels'
import { CommentLine, TaskRow } from '../components/lists'
import { AddSubtask, SubtaskRow } from '../components/work'
import { EmptyState, Skeleton } from '../components/states'
import { SidePanel } from '../components/overlays'
import { CloseIcon, ExternalIcon, MoreIcon } from '../shell/icons'
import { StatusMenu, useWork } from './useWork'
import { AddRow } from './WorkPage'
import { draftFromTask } from '../templates/fromTask'
import { TemplateForm, type Draft } from '../templates/TemplateForm'
import { LinkedSection } from './LinkedSection'
import { Files } from './Files'
import { Meetings, Requirements, useFeatureFacts } from './Requirements'
import { requirementLines } from './doclines'
import { useCurrentUser } from '@/features/auth/api'
import { useDecide, useTaskProof } from '../inbox/api'
import { Proof } from '../inbox/Proof'
import { saidAbout, shortDay } from '../inbox/words'
import { buildWork, childrenToDetach, dateFromInput, dateInInput, overdueDays, reason, shortDate, statusOf } from './work'

function Field({ label, value, options, onPick, disabled }: { label: string; value: string; options: [string, string][]; onPick: (value: string) => void; disabled?: boolean }) {
  const items = options.map(([id, name]) => ({ value: id, label: name }))
  return (
    <div className="flex flex-col gap-1">
      <span className="font-medium">{label}</span>
      <Select items={items} value={value} disabled={disabled} onValueChange={(next) => onPick(String(next ?? ''))}>
        <SelectTrigger aria-label={label} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>{items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  )
}

const Section = ({ title, meta, children }: { title: string; meta?: string; children: ReactNode }) => (
  <section className="flex flex-col gap-2">
    <h2 className="text-xl font-semibold">{title} {meta ? <span className="text-sm font-normal text-muted-foreground">{meta}</span> : null}</h2>
    {children}
  </section>
)

export function Comments({ task, workspaceId, nameOf, events }: { task: TaskRecord; workspaceId: string; nameOf: (userId: string) => string; events?: { id: string; at: string; text: string }[] }) {
  const comments = useTaskComments(workspaceId, task.id)
  const guests = useTaskProof(workspaceId, task.id).data?.guest ?? []
  const send = useCreateTaskComment(workspaceId, task.id, false)
  const [draft, setDraft] = useState('')
  const when = (at: string) => new Date(at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
  const lines = [
    ...(comments.data ?? []).map((comment) => ({ at: comment.created_at, line: <CommentLine key={comment.id} author={comment.author_service_account_name ?? nameOf(comment.author_id)} at={when(comment.created_at)}>{comment.body}</CommentLine> })),
    ...guests.map((comment, at) => ({ at: comment.at, line: <CommentLine key={`guest-${at}`} author={comment.author} at={when(comment.at)}>{comment.body}</CommentLine> })),
    ...(events ?? []).map((event) => ({ at: event.at, line: <p key={event.id} className="text-sm text-muted-foreground">{event.text} · {when(event.at)}</p> })),
  ].sort((a, b) => a.at.localeCompare(b.at))
  return (
    <Section title={events ? 'Comments and activity' : 'Comments'}>
      {lines.map((entry) => entry.line)}
      <form className="flex flex-col items-start gap-2" onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const text = String(new FormData(form).get('comment') ?? '').trim()
        if (text) send.mutate({ bodyJson: [{ type: 'paragraph', content: [{ type: 'text', text, styles: {} }] }] }, { onSuccess: () => { form.reset(); setDraft('') } })
      }}>
        <label className="flex w-full flex-col gap-1 font-medium">Add a comment<Textarea name="comment" onChange={(event) => setDraft(event.target.value)} /></label>
        <Button type="submit" variant="outline" disabled={send.isPending || !draft.trim()}>{send.isPending ? 'Sending...' : 'Comment'}</Button>
        {send.error !== null ? <p role="alert" className="text-sm text-destructive">Not saved. {reason(send.error)}</p> : null}
      </form>
    </Section>
  )
}

/** TaskPage-default and Feature-default: 1 page for a task and for a feature. */
export function ItemPage({ panel }: { panel?: { taskId: string; onClose: () => void } }) {
  const params = useParams()
  const projectId = params.projectId ?? ''
  const taskId = panel?.taskId ?? params.taskId ?? ''
  const navigate = useNavigate()
  const work = useWork(projectId)
  const remove = useDeleteTask(work.workspace.id)
  const task = work.all.find((item) => item.id === taskId)
  const [editing, setEditing] = useState(false)
  // the typed PRD, held until the server has it
  const [draft, setDraft] = useState<{ id: string; text: string }>()
  const activity = useTaskActivity(work.workspace.id, taskId).data
  // the feed names linked tasks by number, which it can only look up in lists given to it
  const relations = useTaskRelations(work.workspace.id, taskId).data
  const projects = useProjects(work.workspace.id).data
  const proof = useTaskProof(work.workspace.id, taskId, `${work.all.find((item) => item.id === taskId)?.version}:${work.all.filter((item) => item.parent_task_id === taskId).length}`).data?.proposal
  const decide = useDecide(work.workspace.id)
  const me = useCurrentUser().data?.id ?? ''
  const ownFeature = work.all.find((item) => item.id === task?.parent_task_id && work.featureIds.has(item.id))
  const featureId = task && work.featureIds.has(task.id) ? task.id : ownFeature?.id ?? ''
  const featureTasks = work.all.filter((item) => item.parent_task_id === featureId).map((item) => item.id)
  const facts = useFeatureFacts(work.workspace.id, featureId, featureTasks, work.workspace.role !==  'guest')
  const [template, setTemplate] = useState<Draft>()
  if (work.loading) return <Skeleton />
  if (!task) return <EmptyState locked title="You cannot see this task." />

  const guest = work.workspace.role === 'guest'
  const today = new Date().toLocaleDateString('en-CA')
  const isFeature = work.featureIds.has(task.id)
  const parent = work.all.find((item) => item.id === task.parent_task_id)
  const inFeature = parent && work.featureIds.has(parent.id) ? parent : undefined
  const milestone = work.milestones.find((item) => item.id === (inFeature ?? task).milestone_id)
  const owners: [string, string][] = [['', 'No owner'], ...work.members.map((member): [string, string] => [member.id, member.name])]
  const milestones: [string, string][] = [['', 'No milestone'], ...work.milestones.map((item): [string, string] => [item.id, item.name])]
  const set = (body: Parameters<typeof work.patch>[1]) => void work.patch(task, body).catch((error: Error) => toast.error(error.message))
  const children = work.all.filter((item) => item.parent_task_id === task.id)
  const statusBy = (category: string) => work.statuses.find((status) => status.category === category)?.id
  const feature = isFeature ? buildWork(work.all, work.featureIds, work.milestones, work.statuses, today).flatMap((group) => group.features).find((item) => item.task.id === task.id) : undefined
  const workPage = `/projects/${projectId}/work`

  async function deleteIt() {
    const lost = isFeature ? 'Its tasks stay.' : 'Its sub-tasks and comments go with it.'
    if (!(await confirmAction({ title: isFeature ? 'Delete feature?' : 'Delete task?', description: `"${task!.title}" is deleted. ${lost}`, confirmLabel: 'Delete', danger: true }))) return
    // D105: a feature's tasks stay
    for (const child of isFeature ? childrenToDetach(work.all, task!.id) : []) await work.patch(child, { parent_task_id: null, milestone_id: task!.milestone_id })
    if (isFeature) await work.mark.mutateAsync({ taskId: task!.id, on: false })
    const fresh = work.all.find((item) => item.id === task!.id) ?? task!
    await remove.mutateAsync({ taskId: fresh.id, version: fresh.version })
    if (panel) panel.onClose()
    else navigate(workPage)
  }

  const openRow = (item: TaskRecord) => {
    const late = overdueDays(item, work.statuses, today)
    return <TaskRow key={item.id} onOpen={() => navigate(`/work/${projectId}/${item.id}`)}
      leading={guest ? undefined : <StatusMenu task={item} statuses={work.statuses} onPick={(id) => void work.patch(item, { status_id: id })} />}
      task={{ title: item.title, status: statusOf(item, work.statuses), owner: work.nameOf(item), due: shortDate(item.due_at), overdue: late ? `Overdue ${late} ${late === 1 ? 'day' : 'days'}` : undefined }} />
  }

  const description = (draft?.id === task.id ? draft.text : task.description).trim()
  const savePrd = (text: string) => {
    const next = { id: task.id, text }
    setDraft(next)
    work.patch(task, { description: text }).then(() => setDraft((now) => (now === next ? undefined : now)), (error: Error) => { setEditing(true); toast.error(error.message) })
  }
  // an edit here ends Undo at once, before the server is asked again
  const undoable = Boolean(proof?.can_undo) && (proof?.version === undefined || proof.version === task.version)
  const person = (id: string) => work.members.find((member) => member.id === id)?.name ?? 'Someone'
  const addedBy = proof ? 'AI' : task.creator_service_account_name ?? person(task.creator_id ?? '')
  const changes = { users: work.members, statuses: work.statuses, labels: [] } as unknown as Parameters<typeof activityChangeText>[1]
  const events = taskFromRecord(task, work.project, [], [], activity ?? [], projects, new Map([...work.all.map((row) => [row.id, row.number] as const), ...(relations ?? []).map((row) => [row.task.id, row.task.number] as const)])).activity.map((entry) => ({ id: entry.id, at: entry.createdAt, text: `${entry.actorName ?? person(entry.actorId)} ${entry.change ? activityChangeText(entry.change, changes, { milestones: work.milestones, cycles: [] }) : entry.text}` }))
  const lastDue = feature?.children.flatMap((item) => (item.due_at && statusOf(item, work.statuses) !== 'done' ? [item.due_at] : [])).sort().at(-1)
  const fact = (label: string, value: string) => <div className="flex flex-col gap-1"><span className="font-medium">{label}</span><span>{value}</span></div>
  const column = 'work-list flex min-w-0 max-w-3xl flex-col gap-6'
  const properties = (
    <aside className={cn('flex w-full shrink-0 flex-col gap-4', !panel && (feature ? 'xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:w-72 xl:border-l xl:border-border xl:pl-6' : 'lg:w-72 lg:border-l lg:border-border lg:pl-6'))}>
      {isFeature ? null : <Field label="Status" disabled={guest} value={task.status_id} options={work.statuses.map((status) => [status.id, status.name])} onPick={(id) => set({ status_id: id })} />}
      <Field label="Owner" disabled={guest} value={task.assignee_ids[0] ?? ''} options={owners} onPick={(id) => set({ assignee_ids: id ? [id] : [] })} />
      {isFeature ? null : (
        <>
          <label className="flex flex-col gap-1 font-medium">Due<Input type="date" disabled={guest} value={dateInInput(task.due_at)} onChange={(event) => set({ due_at: dateFromInput(event.target.value) })} /></label>
          <label className="flex flex-col gap-1 font-medium">Start<Input type="date" disabled={guest} value={dateInInput(task.due_start_at)} onChange={(event) => set({ due_start_at: dateFromInput(event.target.value) })} /></label>
        </>
      )}
      {isFeature || (parent && !inFeature) ? null : (
        <Field label="Feature" disabled={guest} value={inFeature?.id ?? ''} options={[['', 'No feature'], ...work.all.filter((item) => work.featureIds.has(item.id)).map((item): [string, string] => [item.id, item.title])]} onPick={(id) => set({ parent_task_id: id || null })} />
      )}
      {inFeature ? <div className="flex flex-col gap-1"><span className="font-medium">Milestone</span><span>{milestone?.name ?? 'No milestone'}</span></div>
        : <Field label="Milestone" disabled={guest} value={task.milestone_id ?? ''} options={milestones} onPick={(id) => set({ milestone_id: id || null })} />}
      {isFeature ? fact('Last open task due', shortDate(lastDue) || 'No date') : fact('Added by', `${addedBy}, ${shortDay(task.created_at)}`)}
    </aside>
  )

  const menu = (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="More"><MoreIcon /></Button>} />
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => navigate(`/tasks/${task.id}?all=1`)}>All fields and attachments</DropdownMenuItem>
          {guest || !ownFeature ? null : requirementLines(ownFeature.description).map((line) => <DropdownMenuItem key={line.at} onClick={() => void facts.link(task.id, line.text).catch(() => {})}>Link to requirement: {line.text}</DropdownMenuItem>)}
        {guest || parent ? null : <DropdownMenuItem onClick={() => work.mark.mutate({ taskId: task.id, on: !isFeature }, { onError: (error) => toast.error(error.message) })}>{isFeature ? 'Make it a task' : 'Make it a feature'}</DropdownMenuItem>}
          {guest ? null : <DropdownMenuItem onClick={() => setTemplate(draftFromTask(task, isFeature, children))}>Save as template</DropdownMenuItem>}
          {guest ? null : <DropdownMenuItem onClick={() => void deleteIt().catch((error: Error) => toast.error(error.message))}>{isFeature ? 'Delete feature, keep its tasks' : 'Delete task'}</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>{template ? <TemplateForm draft={template} onClose={() => setTemplate(undefined)} /> : null}
    </>
  )
  // a feature's properties sit between its progress and its Breakdown until the page is wide enough for a side column
  const main = (
    <div className={feature ? 'contents' : cn(column, 'flex-1')}>
      <div className={feature ? cn(column, 'xl:col-start-1') : 'contents'}>
          <h1 className="text-2xl font-semibold">
            <textarea aria-label="Title" key={task.title} defaultValue={task.title} readOnly={guest} rows={1} className="w-full resize-none overflow-hidden field-sizing-content rounded-md bg-transparent outline-none focus-visible:shadow-focus" onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur() } }} onBlur={(event) => { const title = event.target.value.trim(); if (title && title !== task.title) set({ title }) }} />
          </h1>
          {feature ? (
            <>
              <p className="flex items-center gap-2"><StatusBadge kind={feature.badge} />{feature.reason ? <span className="text-muted-foreground">{feature.riskTask ? `${feature.reason}: ${feature.riskTask}` : feature.reason}</span> : null}</p>
              <ProgressBar done={feature.done} total={feature.total} className="w-full max-w-xl" />
        </>
      ) : null}
      </div>
      {feature ? properties : null}
      <div className={feature ? cn(column, 'xl:col-start-1') : 'contents'}>
      {feature ? (
        <>
              <Section title="Breakdown" meta={`${feature.total - feature.done} open`}>
                <div role="table">{feature.children.filter((item) => statusOf(item, work.statuses) !== 'done').map(openRow)}</div>
                {feature.done ? <details><summary className="min-h-row cursor-pointer py-2">{feature.done} done</summary><div role="table">{feature.children.filter((item) => statusOf(item, work.statuses) === 'done').map(openRow)}</div></details> : null}
                {guest ? null : <div><AddRow label="New task" onAdd={(title, template) => void work.add(title, { parent_task_id: task.id }, false, template)} /></div>}
              </Section>
              <Section title="Product requirements (PRD)">{description && !editing ? <Requirements onEdit={guest ? undefined : () => setEditing(true)} feature={{ ...task, description }} tasks={work.all.filter((item) => item.parent_task_id === task.id)} work={work} readOnly={guest} /> : guest ? <p className="text-lg">No PRD yet.</p> : <Textarea key={task.id} aria-label="Product requirements" defaultValue={description} autoFocus={editing} placeholder={'No PRD yet. To propose tasks from it, list them under a "## Requirements" heading.'} onBlur={(event) => { const text = event.target.value.trim(); setEditing(false); if (text !== description || text !== task.description.trim()) savePrd(text) }} />}</Section>
          <Meetings facts={facts.data} />
            </>
          ) : (
            <>
              {proof ? (
                <section aria-label="Why this task exists" className="flex flex-col gap-2">
                  <p className="flex flex-wrap items-center gap-2">
                    {proof.decided_by ? <StatusBadge kind="accepted">Accepted by {work.members.find((member) => member.id === proof.decided_by)?.name ?? 'someone'}</StatusBadge> : <AiBadge>Applied by AI</AiBadge>}
                    {saidAbout(proof, me)}
                  </p>
                  <Proof item={proof} note={undoable ? (proof.kind === 'task' ? 'Undo removes this task.' : 'Undo puts the old date back.') : proof.undo_ended ?? undefined}
                    onUndo={undoable ? () => decide.mutate({ id: proof.id, action: 'undo' }, { onSuccess: () => { if (proof.kind === 'task') navigate(workPage) }, onError: (error) => toast.error(error.message) }) : undefined} />
                  {proof.created_at ? <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><AiBadge />{proof.kind === 'task' ? 'AI added this task' : 'AI moved this date'}{proof.note ? ` from ${proof.note.title}` : ''}, {shortDay(proof.created_at)}</p> : null}
                </section>
              ) : null}
              <Section title="Sub-tasks" meta={children.length ? `${children.filter((item) => statusOf(item, work.statuses) === 'done').length} of ${children.length}` : undefined}>
                <div>
                  {children.map((item) => <SubtaskRow key={item.id} title={item.title} done={statusOf(item, work.statuses) === 'done'} owner={work.nameOf(item)}
                    onToggle={guest ? undefined : (done) => { const id = statusBy(done ? 'completed' : 'unstarted'); if (id) void work.patch(item, { status_id: id }) }}
                    actions={guest ? undefined : [['Open', () => navigate(`/work/${projectId}/${item.id}`)], ['Make it a task', () => void work.patch(item, { parent_task_id: null, milestone_id: milestone?.id ?? null })]]} />)}
                  {guest ? null : <AddSubtask onAdd={(title) => void work.add(title, { parent_task_id: task.id })} />}
                </div>
              </Section>
              {facts.data?.links.filter((link) => link.task_id === task.id).map((link) => <p key={link.line} className="text-sm">In the {ownFeature?.title} PRD: {link.line}</p>)}
          <LinkedSection task={task} work={work} readOnly={guest} />
          <Section title="Description"><p className="whitespace-pre-wrap text-lg">{description || 'No description.'}</p></Section>
            </>
          )}
          {isFeature ? null : <Files workspaceId={work.workspace.id} taskId={task.id} readOnly={guest} />}
      <Comments task={task} workspaceId={work.workspace.id} nameOf={person} events={events} />
      </div>
    </div>
  )

  if (panel) {
    const actions = (
      <>
        <Button variant="ghost" className="ml-auto" onClick={() => navigate(`/work/${projectId}/${task.id}`)}><ExternalIcon />Open full page</Button>
        {menu}
        <Button variant="ghost" size="icon" aria-label="Close panel" onClick={panel.onClose}><CloseIcon /></Button>
      </>
    )
    return <SidePanel label={isFeature ? 'Feature' : 'Task'} className="w-full min-w-0 flex-1" actions={actions}>{main}{feature ? null : properties}</SidePanel>
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <header className="flex h-header shrink-0 items-center gap-3 border-b border-border px-6">
        <Button variant="ghost" size="icon" aria-label="Back to Work" onClick={() => navigate(workPage)}>&larr;</Button>
        <Breadcrumb items={[{ label: work.project?.name ?? 'Project', to: workPage }, ...(parent ? [{ label: parent.title, to: `/work/${projectId}/${parent.id}` }] : isFeature && milestone ? [{ label: milestone.name, to: workPage }] : []), { label: task.title }]} />
        <span className="ml-auto">{menu}</span>
      </header>
      <div className={cn('flex flex-col gap-6 p-6', feature ? 'xl:grid xl:grid-cols-(--page-columns) xl:items-start' : 'lg:flex-row')}>
        {main}
        {feature ? null : properties}
      </div>
    </div>
  )
}
