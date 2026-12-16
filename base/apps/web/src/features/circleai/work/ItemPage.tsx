import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { TaskPriority } from '@/features/tasks/api/models'
import { useLabels } from '@/features/tasks/api/labels'
import { PriorityIcon } from '@/features/tasks/components/PriorityIcon'
import { LabelPicker } from '@/features/tasks/components/TaskLabels'
import { PRIORITY_ORDER } from '@/features/tasks/taskMeta'
import { ago } from '../ago'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { useProjects } from '@/features/tasks/api/projects'
import { confirmAction } from '@/components/common/confirmAction'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateTaskComment, useDeleteTask, useTaskActivity, useTaskComments, useTaskRelations } from '@/features/tasks/api/tasks'
import { taskFromRecord } from '@/features/tasks/api/models'
import { activityChangeText } from '@/features/tasks/tasksLib'
import { AiBadge, Avatar, Breadcrumb, ProgressBar, StatusBadge } from '../components/labels'
import { plainFailure } from '../components/failure'
import { CommentLine, StatusButton } from '../components/lists'
import { AddSubtask, SubtaskRow } from '../components/work'
import { EmptyState, Skeleton } from '../components/states'
import { SidePanel } from '../components/overlays'
import { BlockedIcon, CalendarIcon, ChevronRightIcon, CloseIcon, LayersIcon, ExternalIcon, MoreIcon, PlusIcon } from '../shell/icons'
import { StatusMenu, useWork } from './useWork'
import { AddRow } from './WorkPage'
import { draftFromTask } from '../templates/fromTask'
import { TemplateForm, type Draft } from '../templates/TemplateForm'
import { LinkedSection } from './LinkedSection'
import { Files } from './Files'
import { Meetings, Requirements, requirementStats, useFeatureFacts } from './Requirements'
import { requirementLines } from './doclines'
import { useCurrentUser } from '@/features/auth/api'
import { useDecide, useTaskProof } from '../inbox/api'
import { Proof } from '../inbox/Proof'
import { saidAbout, shortDay } from '../inbox/words'
import { statusIcon } from '../shell/statusIcon'
import { useWidthBelow } from '../shell/ShellFrame'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { buildWork, childrenToDetach, dateFromInput, dateInInput, overdueDays, shortDate, statusOf } from './work'
import { t } from '@/features/circleai/i18n'

const sentenceCase = (name: string) => name.charAt(0) + name.slice(1).toLowerCase()

function Field({ label, value, options, onPick, disabled, bare, inline }: { label: string; value: string; options: [string, ReactNode][]; onPick: (value: string) => void; disabled?: boolean; bare?: boolean; inline?: boolean }) {
  const items = options.map(([id, name]) => ({ value: id, label: name }))
  return (
    <div className={cn('flex min-w-0 gap-1', inline ? 'items-center gap-2' : 'flex-col')}>
      <span className={cn(inline ? 'text-muted-foreground' : 'font-medium', bare && 'sr-only')}>{t(label)}</span>
      <Select items={items} value={value} disabled={disabled} onValueChange={(next) => onPick(String(next ?? ''))}>
        <SelectTrigger aria-label={t(label)} className={cn('w-full', bare && 'border-transparent bg-sunken text-base')}><SelectValue /></SelectTrigger>
        <SelectContent>{items.map((item) => <SelectItem key={item.value} value={item.value}>{t(item.label)}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  )
}

/** A date in words, with the calendar behind it. */
export function DateField({ label, value, onPick, disabled, bare, icon }: { label: string; value: string | null | undefined; onPick: (day: string) => void; disabled?: boolean; bare?: boolean; icon?: boolean }) {
  const [open, setOpen] = useState(false)
  const picked = value ? new Date(`${dateInInput(value)}T12:00:00`) : undefined
  const pick = (day: string) => { setOpen(false); onPick(day) }
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className={cn('font-medium', bare && 'sr-only')}>{t(label)}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" aria-label={t(label)} disabled={disabled} className={cn('w-full justify-start font-normal', bare && 'border-transparent bg-sunken text-base')}>{bare ? <CalendarIcon /> : null}{shortDate(value) || t('No date')}{icon ? <CalendarIcon className="ml-auto" /> : null}</Button>} />
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar mode="single" selected={picked} defaultMonth={picked} onSelect={(day) => day && pick(day.toLocaleDateString('en-CA'))} />
          {value ? <Button variant="ghost" className="m-2" onClick={() => pick('')}>{t('Clear date')}</Button> : null}
        </PopoverContent>
      </Popover>
    </div>
  )
}

const Section = ({ title, meta, action, children }: { title: string; meta?: string; action?: ReactNode; children: ReactNode }) => (
  <section className="flex flex-col gap-2">
    <h2 className="flex items-baseline gap-3 text-sm font-medium text-muted-foreground">{title} {meta ? <span className="text-sm font-normal text-muted-foreground">{meta}</span> : null}{action ? <span className="ml-auto text-base font-normal">{action}</span> : null}</h2>
    {children}
  </section>
)

export function Comments({ task, workspaceId, nameOf, events, attach }: { task: TaskRecord; workspaceId: string; nameOf: (userId: string) => string; events?: { id: string; at: string; text: string }[]; attach?: (send: ReactNode) => ReactNode }) {
  const input = useRef<HTMLTextAreaElement>(null)
  const reply = (author: string) => { const box = input.current!; box.value = `@${author} `; setDraft(box.value); box.focus() }
  const comments = useTaskComments(workspaceId, task.id)
  const guests = useTaskProof(workspaceId, task.id).data?.guest ?? []
  const send = useCreateTaskComment(workspaceId, task.id, false)
  const [draft, setDraft] = useState('')
  const when = ago
  const lines = [
    ...(comments.data ?? []).map((comment) => ({ at: comment.created_at, line: <CommentLine key={comment.id} author={comment.author_service_account_name ?? nameOf(comment.author_id)} at={when(comment.created_at)} onReply={() => reply(comment.author_service_account_name ?? nameOf(comment.author_id))}>{comment.body}</CommentLine> })),
    ...guests.map((comment, at) => ({ at: comment.at, line: <CommentLine key={`guest-${at}`} author={comment.guest ? t('{name} (guest)', { name: comment.author }) : comment.author} at={when(comment.at)}>{comment.body}</CommentLine> })),
    ...(events ?? []).map((event) => ({ at: event.at, line: <p key={event.id} className="text-sm text-muted-foreground">{event.text} · {when(event.at)}</p> })),
  ].sort((a, b) => a.at.localeCompare(b.at))
  return (
    <Section title={events ? t('Comments and activity') : t('Comments')}>
      {lines.map((entry) => entry.line)}
      <form className="flex flex-col items-start gap-2" onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const text = String(new FormData(form).get('comment') ?? '').trim()
        if (text) send.mutate({ bodyJson: [{ type: 'paragraph', content: [{ type: 'text', text, styles: {} }] }] }, { onSuccess: () => { form.reset(); setDraft('') } })
      }}>
        <div className="flex w-full flex-col gap-1"><label htmlFor="comment-box" className="font-medium">{t('Add a comment')}</label><div className="flex w-full items-start gap-2"><Textarea ref={input} rows={3} id="comment-box" placeholder={t('Write a comment')} className="field-sizing-content min-h-20 w-full min-w-0 flex-1" name="comment" onChange={(event) => setDraft(event.target.value)} /><div className="shrink-0">{((button: ReactNode) => (attach ? attach(button) : button))(<Button type="submit" variant={draft.trim() ? 'default' : 'outline'} disabled={send.isPending || !draft.trim()}>{send.isPending ? t('Sending...') : t('Comment')}</Button>)}</div></div></div>
        {send.error !== null ? <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-destructive"><span>{t('Not saved.')} {plainFailure(send.error)}</span><Button type="button" variant="outline" onClick={(event) => event.currentTarget.form?.requestSubmit()}>{t('Retry')}</Button></div> : null}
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
  const closePanel = panel?.onClose
  useEffect(() => {
    if (!closePanel) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !(event.target as HTMLElement | null)?.closest('input, textarea, [role="dialog"], [role="menu"]')) closePanel()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [closePanel])
  const work = useWork(projectId)
  const allLabels = useLabels(work.workspace.id).data ?? []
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
  const [proposing, setProposing] = useState(false)
  const [adding, setAdding] = useState(false)
  // a right column needs 1280 px, below that the fields sit in the page
  const narrow = useWidthBelow(1280)
  if (work.loading) return <Skeleton />
  if (!task) return <EmptyState locked title={t('You cannot see this task.')} />

  const guest = work.workspace.role === 'guest'
  const today = new Date().toLocaleDateString('en-CA')
  const isFeature = work.featureIds.has(task.id)
  const parent = work.all.find((item) => item.id === task.parent_task_id)
  const inFeature = parent && work.featureIds.has(parent.id) ? parent : undefined
  const milestone = work.milestones.find((item) => item.id === (inFeature ?? task).milestone_id)
  const milestones: [string, string][] = [['', t('No milestone')], ...work.milestones.map((item): [string, string] => [item.id, item.name])]
  const set = (body: Parameters<typeof work.patch>[1]) => void work.patch(task, body).catch((error: Error) => toast.error(error.message))
  const children = work.all.filter((item) => item.parent_task_id === task.id)
  const statusBy = (category: string) => work.statuses.find((status) => status.category === category)?.id
  const feature = isFeature ? buildWork(work.all, work.featureIds, work.milestones, work.statuses, today).flatMap((group) => group.features).find((item) => item.task.id === task.id) : undefined
  const workPage = `/projects/${projectId}/work`

  async function deleteIt() {
    const lost = isFeature ? 'Its tasks stay.' : 'Its sub-tasks and comments go with it.'
    if (!(await confirmAction({ title: isFeature ? 'Delete feature?' : 'Delete task?', description: t('"{title}" is deleted. {lost}', { title: task!.title, lost }), confirmLabel: 'Delete', danger: true }))) return
    // D105: a feature's tasks stay
    for (const child of isFeature ? childrenToDetach(work.all, task!.id) : []) await work.patch(child, { parent_task_id: null, milestone_id: task!.milestone_id })
    if (isFeature) await work.mark.mutateAsync({ taskId: task!.id, on: false })
    const fresh = work.all.find((item) => item.id === task!.id) ?? task!
    await remove.mutateAsync({ taskId: fresh.id, version: fresh.version })
    if (panel) panel.onClose()
    else navigate(workPage)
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
  const fact = (label: string, value: string) => <div className="flex flex-col gap-1"><span className="font-medium">{t(label)}</span><span>{value}</span></div>
  const column = 'work-list flex min-w-0 max-w-3xl flex-col gap-6'
  const icon = (name: string, mark: ReactNode) => <span className="flex min-w-0 items-center gap-2"><span aria-hidden="true" className="flex">{mark}</span><span className="truncate">{name}</span></span>
  const owned: [string, ReactNode][] = [['', t('No owner')], ...work.members.map((member): [string, ReactNode] => [member.id, icon(member.name, <Avatar name={member.name} />)])]
  const inStrip = narrow && !panel
  const statusField = <Field label={t('Status')} bare={inStrip} disabled={guest} value={task.status_id} options={work.statuses.map((status) => [status.id, icon(sentenceCase(status.name), status.name === 'Blocked' ? <BlockedIcon /> : statusIcon(status.category))])} onPick={(id) => set({ status_id: id })} />
  const ownerField = <Field label={t('Owner')} bare={inStrip} disabled={guest} value={task.assignee_ids[0] ?? ''} options={owned} onPick={(id) => set({ assignee_ids: id ? [id] : [] })} />
  const dueField = <DateField label={t('Due')} bare={inStrip} disabled={guest} value={task.due_at} onPick={(day) => set({ due_at: dateFromInput(day) })} />
  const priorityNames: Record<TaskPriority, string> = { none: t('No priority'), low: t('Low'), medium: t('Medium'), high: t('High'), urgent: t('Urgent') }
  const priorityField = <Field label={t('Priority')} bare={inStrip} disabled={guest} value={task.priority ?? 'none'} options={PRIORITY_ORDER.map((level): [string, ReactNode] => [level, <span key={level} className="flex items-center gap-2"><PriorityIcon priority={level} />{priorityNames[level]}</span>])} onPick={(level) => set({ priority: level as TaskPriority })} />
  const labelIds = task.label_ids ?? []
  const labelsField = (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="font-medium">{t('Labels')}</span>
      <LabelPicker workspaceId={work.workspace.id} projectId={projectId} labelIds={labelIds} labels={allLabels} onChange={(ids) => set({ label_ids: ids })} trigger={<Button variant="outline" disabled={guest} className="w-full justify-start truncate">{labelIds.length ? allLabels.filter((label) => labelIds.includes(label.id)).map((label) => label.name).join(', ') : t('No labels')}</Button>} />
    </div>
  )
  const startField = <DateField label={t('Start')} disabled={guest} value={task.due_start_at} onPick={(day) => set({ due_start_at: dateFromInput(day) })} />
  const featureField = parent && !inFeature ? null : <Field label={t('Feature')} disabled={guest} value={inFeature?.id ?? ''} options={[['', t('No feature')], ...work.all.filter((item) => work.featureIds.has(item.id)).map((item): [string, ReactNode] => [item.id, icon(item.title, <LayersIcon />)])]} onPick={(id) => set({ parent_task_id: id || null })} />
  const milestoneField = inFeature ? fact(t('Milestone'), milestone?.name ?? t('No milestone')) : <Field label={t('Milestone')} disabled={guest} value={task.milestone_id ?? ''} options={milestones} onPick={(id) => set({ milestone_id: id || null })} />
  const addedFact = fact('Added by', `${addedBy}, ${shortDay(task.created_at)}`)
  const properties = (
    <aside className={cn('w-full shrink-0 gap-4', panel ? 'grid grid-cols-2' : 'flex w-72 flex-col border-l border-border pl-6')}>
      {statusField}{ownerField}{dueField}{startField}{priorityField}{labelsField}{featureField}{milestoneField}{addedFact}
    </aside>
  )

  const menu = (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('More')}><MoreIcon /></Button>} />
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => navigate(`/tasks/${task.id}?all=1`)}>{t('All fields and attachments')}</DropdownMenuItem>
          {guest || !ownFeature ? null : requirementLines(ownFeature.description).map((line) => <DropdownMenuItem key={line.at} onClick={() => void facts.link(task.id, line.text).catch(() => {})}>{t('Link to requirement: {text}', { text: line.text })}</DropdownMenuItem>)}
        {guest || parent ? null : <DropdownMenuItem onClick={() => work.mark.mutate({ taskId: task.id, on: !isFeature }, { onError: (error) => toast.error(error.message) })}>{isFeature ? t('Make it a task') : t('Make it a feature')}</DropdownMenuItem>}
          {guest ? null : <DropdownMenuItem onClick={() => setTemplate(draftFromTask(task, isFeature, children))}>{t('Save as template')}</DropdownMenuItem>}
          {guest ? null : <DropdownMenuItem onClick={() => void deleteIt().catch((error: Error) => toast.error(error.message))}>{isFeature ? t('Delete feature, keep its tasks') : t('Delete task')}</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>{template ? <TemplateForm draft={template} onClose={() => setTemplate(undefined)} /> : null}
    </>
  )
  const title = (
    <h1 className="text-2xl font-semibold">
      <textarea aria-label={t('Title')} key={task.title} defaultValue={task.title} readOnly={guest} rows={1} className="w-full resize-none overflow-hidden field-sizing-content rounded-md bg-transparent outline-none focus-visible:shadow-focus" onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur() } }} onBlur={(event) => { const title = event.target.value.trim(); if (title && title !== task.title) set({ title }) }} />
    </h1>
  )
  if (proof?.created_at) events.unshift({ id: 'ai-added', at: proof.created_at, text: `${proof.kind === 'task' ? 'AI added this task' : 'AI moved this date'}${proof.note ? t(' from {title}', { title: proof.note.title }) : ''}` })
  const comments = <Comments task={task} workspaceId={work.workspace.id} nameOf={person} events={events} attach={feature ? undefined : (send) => <Files workspaceId={work.workspace.id} taskId={task.id} readOnly={guest}>{send}</Files>} />
  const linked = facts.data?.links ?? []
  const featureRow = (item: TaskRecord) => {
    const late = overdueDays(item, work.statuses, today)
    const who = work.nameOf(item)
    return (
      <div key={item.id} role="row" onClick={() => navigate(`/work/${projectId}/${item.id}`)} className="flex min-w-0 cursor-pointer gap-3 border-b border-border px-2 py-2 hover:bg-hover">
        {guest ? <StatusButton status={statusOf(item, work.statuses)} /> : <StatusMenu task={item} statuses={work.statuses} onPick={(id) => void work.patch(item, { status_id: id })} />}
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2 pl-2">
          <button type="button" className={cn('max-w-full wrap-break-word rounded-sm py-1 text-left focus-visible:shadow-focus', statusOf(item, work.statuses) === 'done' && 'text-muted-foreground')}>{item.title}</button>
          <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-1">
            {late ? <StatusBadge kind="overdue">{t('Overdue')} {late} {late === 1 ? t('day') : t('days')}</StatusBadge> : null}
            {work.aiIds.has(item.id) ? <AiBadge /> : null}
            {item.sub_issue_count ? <span className="text-sm text-muted-foreground">{t('{sub_issue_closed_count} of {sub_issue_count}', { sub_issue_closed_count: item.sub_issue_closed_count, sub_issue_count: item.sub_issue_count })}</span> : null}
            {who ? <span className="inline-flex items-center gap-2"><Avatar name={who} />{who}</span> : null}
            <span className="tabular-nums">{shortDate(item.due_at)}</span>
            {linked.some((link) => link.task_id === item.id) ? <span className="ml-auto shrink-0 rounded-md bg-hover px-2 text-xs text-muted-foreground">{t('From the PRD')}</span> : null}
          </div>
        </div>
      </div>
    )
  }

  const prd = requirementStats(description, facts.data)
  const featurePage = feature ? (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-3">
        {title}
        <p className="flex items-center gap-2"><StatusBadge kind={feature.badge} />{feature.reason ? <span className="text-muted-foreground">{feature.riskTask ? `${feature.reason}: ${feature.riskTask}` : feature.reason}</span> : null}</p>
        <div className="flex items-center gap-3">
          <ProgressBar done={feature.done} total={feature.total} count={false} fill className="flex-1" />
          <span className="whitespace-nowrap tabular-nums">{t('{done} of {total} tasks done', { done: feature.done, total: feature.total })}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="w-64"><Field inline label={t('Owner')} disabled={guest} value={task.assignee_ids[0] ?? ''} options={owned} onPick={(id) => set({ assignee_ids: id ? [id] : [] })} /></div>
          <div className="w-72"><Field inline label={t('Milestone')} disabled={guest} value={task.milestone_id ?? ''} options={milestones} onPick={(id) => set({ milestone_id: id || null })} /></div>
          {milestone?.target_at ? <span className="text-muted-foreground">{t('due')} {shortDate(milestone.target_at)}</span> : null}
          <span className="text-muted-foreground">{t('Last open task due')} <span className="text-foreground">{shortDate(lastDue) || t('No date')}</span></span>
        </div>
      </div>
      <div className={cn('grid grid-cols-1 items-start gap-6', !panel && 'xl:grid-cols-2')}>
        <div className={cn('flex min-w-0 flex-col gap-6', !panel && 'xl:col-start-1 xl:row-start-1')}>
          <Section title={t('Breakdown')} meta={t('{n1} open', { n1: feature.total - feature.done })} action={guest || proposing || !prd.open ? undefined : <Button variant="outline" onClick={() => setProposing(true)}>{t('Propose tasks')}</Button>}>
            <div role="table" className="min-w-0">{feature.children.filter((item) => statusOf(item, work.statuses) !== 'done').map(featureRow)}</div>
            {feature.done ? <details className="group"><summary className="flex min-h-row cursor-pointer list-none items-center gap-3 border-b border-border px-2 text-muted-foreground"><ChevronRightIcon className="group-open:rotate-90" />{feature.done} {t('done')}</summary><div role="table" className="min-w-0">{feature.children.filter((item) => statusOf(item, work.statuses) === 'done').map(featureRow)}</div></details> : null}
            {guest ? null : <div><AddRow key={String(adding)} start={adding} onClose={() => setAdding(false)} label="New task" onAdd={(title, template) => void work.add(title, { parent_task_id: task.id }, false, template)} /></div>}
          </Section>
          <Meetings facts={facts.data} />
          {comments}
        </div>
        <div className={cn('min-w-0', !panel && 'max-xl:row-start-1 xl:border-l xl:border-border xl:pl-6')}>
          <Section title={t('Product requirements (PRD)')} meta={prd.note}>{description && !editing ? <Requirements proposing={proposing} onEdit={guest ? undefined : () => setEditing(true)} feature={{ ...task, description }} tasks={work.all.filter((item) => item.parent_task_id === task.id)} work={work} readOnly={guest} /> : guest ? <p className="text-lg">{t('No PRD yet.')}</p> : <Textarea key={task.id} aria-label={t('Product requirements')} defaultValue={description} autoFocus={editing} placeholder={t('No PRD yet. To propose tasks from it, list them under a "## Requirements" heading.')} onBlur={(event) => { const text = event.target.value.trim(); setEditing(false); if (text !== description || text !== task.description.trim()) savePrd(text) }} />}</Section>
        </div>
      </div>
    </div>
  ) : null

  const main = featurePage ?? (
    <div className={cn(column, 'flex-1')}>
      {title}
      {panel && !feature ? properties : null}
      {inStrip ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{statusField}{ownerField}{dueField}</div> : null}
      {proof ? (
        <section aria-label={t('Why this task exists')} className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-2">
            {proof.decided_by ? <StatusBadge kind="accepted">{t('Accepted by')} {work.members.find((member) => member.id === proof.decided_by)?.name ?? t('someone')}</StatusBadge> : <AiBadge>{t('Applied by AI')}</AiBadge>}
            {saidAbout(proof, me)}
          </p>
          <Proof item={proof} note={undoable ? (proof.kind === 'task' ? t('Undo removes this task.') : 'Undo puts the old date back.') : proof.undo_ended ?? undefined}
            onUndo={undoable ? () => decide.mutate({ id: proof.id, action: 'undo' }, { onSuccess: () => { if (proof.kind === 'task') navigate(workPage) }, onError: (error) => toast.error(error.message) }) : undefined} />
        </section>
      ) : null}
      <Section title={t('Sub-tasks')} meta={children.length ? `${children.filter((item) => statusOf(item, work.statuses) === 'done').length} of ${children.length}` : undefined}>
        <div>
          {children.map((item) => <SubtaskRow key={item.id} title={item.title} done={statusOf(item, work.statuses) === 'done'} owner={item.assignee_ids[0] === task.assignee_ids[0] ? undefined : work.nameOf(item)}
            onToggle={guest ? undefined : (done) => { const id = statusBy(done ? 'completed' : 'unstarted'); if (id) void work.patch(item, { status_id: id }) }}
            actions={guest ? undefined : [[t('Open'), () => navigate(`/work/${projectId}/${item.id}`)], ['Make it a task', () => void work.patch(item, { parent_task_id: null, milestone_id: milestone?.id ?? null })]]} />)}
          {guest ? null : <AddSubtask onAdd={(title) => void work.add(title, { parent_task_id: task.id })} />}
        </div>
      </Section>
      {facts.data?.links.filter((link) => link.task_id === task.id).map((link) => <p key={link.line} className="text-sm">{t('In the {title} PRD: {line}', { title: ownFeature?.title, line: link.line })}</p>)}
      <LinkedSection task={task} work={work} readOnly={guest} />
      <Section title={t('Description')}><p className="whitespace-pre-wrap text-lg">{description || t('No description.')}</p></Section>
      {inStrip ? <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">{startField}{priorityField}{labelsField}{featureField}{milestoneField}{addedFact}</div> : null}
      {comments}
    </div>
  )

  if (panel) {
    const actions = (
      <>
        <Button variant="ghost" className="ml-auto" onClick={() => navigate(`/work/${projectId}/${task.id}`)}><ExternalIcon />{t('Open full page')}</Button>
        {menu}
        <Button variant="ghost" size="icon" aria-label={t('Close panel')} onClick={panel.onClose}><CloseIcon /></Button>
      </>
    )
    return <SidePanel label={isFeature ? t('Feature') : t('Task')} className="w-full min-w-0 flex-1" actions={actions}>{main}{panel || feature ? null : properties}</SidePanel>
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <header className="flex h-header shrink-0 items-center gap-3 border-b border-border px-6">
        <Button variant="ghost" size="icon" aria-label={t('Back to Work')} onClick={() => navigate(workPage)}>&larr;</Button>
        <Breadcrumb items={[{ label: work.project?.name ?? 'Project', to: workPage }, ...(parent ? [{ label: parent.title, to: `/work/${projectId}/${parent.id}` }] : isFeature && milestone ? [{ label: milestone.name, to: workPage }] : []), { label: task.title }]} />
        <span className="ml-auto flex items-center gap-2">{feature && !guest ? <Button title={t('Add a task to this feature')} onClick={() => setAdding(true)}><PlusIcon />{t('New task')}</Button> : null}{menu}</span>
      </header>
      <div className="flex items-start gap-6 p-6">
        {main}
        {feature || inStrip ? null : properties}
      </div>
    </div>
  )
}
