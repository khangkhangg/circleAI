import { buildNumber, displayKitName } from '@/features/circleai/components/kitNames'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { recents, remember } from './recent'
import { Input } from '@/components/ui/input'
import { parseDay, yearNote } from './dateWords'
import { SearchPicker } from '@/components/common/SearchPicker'
import { useCommand, useRunCommand } from '@/shortcuts/useCommand'
import type { TaskPriority } from '@/features/tasks/api/models'
import { useLabels } from '@/features/tasks/api/labels'
import { PriorityIcon } from '@/features/tasks/components/PriorityIcon'
import { LabelPicker } from '@/features/tasks/components/TaskLabels'
import { PRIORITY_ORDER, projectLabels, sortStatuses } from '@/features/tasks/taskMeta'
import { ago } from '../ago'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { useProjects } from '@/features/tasks/api/projects'
import { isTaskVersionConflict } from '@/features/tasks/api/conflicts'
import { taskIdentifier } from '@/features/tasks/api/models'
import { taskIdUrl } from '@/features/chat/components/messages/taskIds'
import { confirmAction } from '@/components/common/confirmAction'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { labelsFollowingField, labelsWithSeverity, severityFromField, withoutSevLabels } from '@/features/tasks/severity'
import { useProjectTaskFields } from '@/features/tasks/api/fields'
import { useCreateTaskComment, useDeleteTask, useTaskActivity, useTaskComments, useTaskRelations } from '@/features/tasks/api/tasks'
import { taskFromRecord } from '@/features/tasks/api/models'
import { activityChangeText } from '@/features/tasks/tasksLib'
import { AiBadge, Avatar, Breadcrumb, ProgressBar, StatusBadge } from '../components/labels'
import { plainFailure } from '../components/failure'
import { CommentLine, StatusButton } from '../components/lists'
import { CommentText, trimMentionSpaces } from './CommentText'
import { linkMentions } from '@/features/docs/editor/content'
import { AddSubtask, SubtaskRow } from '../components/work'
import { PanelCrumb, type Link } from './PanelCrumb'
import { DescriptionField } from './DescriptionField'
import { EmptyState, LoadFailure, PageLoading, Skeleton } from '../components/states'
import { SidePanel } from '../components/overlays'
import { BlockedIcon, CalendarIcon, ChevronRightIcon, ClipIcon, CloseIcon, LayersIcon, ExternalIcon, MoreIcon, PlusIcon } from '../shell/icons'
import { StatusMenu, useWork } from './useWork'
import { AddRow } from './WorkPage'
import { draftFromTask } from '../templates/fromTask'
import { TemplateForm, type Draft } from '../templates/TemplateForm'
import { BlockedMark, LinkedSection } from './LinkedSection'
import { Files } from './Files'
import { KitFields } from './KitFields'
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
import { t, tn } from '@/features/circleai/i18n'
import { useUndoRemove } from './removeUndo'


export function Field({ label, value, options, onPick, disabled, bare, inline }: { label: string; value: string; options: [string, ReactNode][]; onPick: (value: string) => void; disabled?: boolean; bare?: boolean; inline?: boolean }) {
  const items = options.map(([id, name]) => ({ value: id, label: name }))
  return (
    <div className={cn('flex min-w-0 gap-1', inline ? 'items-center gap-2' : 'flex-col')}>
      <span className={cn(inline ? 'w-24 shrink-0 text-sm text-muted-foreground' : 'font-medium', bare && 'sr-only')}>{t(label)}</span>
      <Select items={items} value={value} disabled={disabled} onValueChange={(next) => onPick(String(next ?? ''))}>
        <SelectTrigger aria-label={t(label)} className={cn('w-full', bare && 'border-transparent bg-sunken text-base', inline && !bare && 'h-8 border-transparent bg-transparent hover:bg-hover')}><SelectValue /></SelectTrigger>
        <SelectContent>{items.map((item) => <SelectItem key={item.value} value={item.value}>{t(item.label)}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  )
}

/** A date in words, with the calendar behind it. */
export function DateField({ label, value, onPick, disabled, bare, icon, inline , hint}: { hint?: string; label: string; value: string | null | undefined; onPick: (day: string) => void; disabled?: boolean; bare?: boolean; icon?: boolean; inline?: boolean }) {
  const [open, setOpen] = useState(false)
  const [words, setWords] = useState('')
  const picked = value ? new Date(`${dateInInput(value)}T12:00:00`) : undefined
  const pick = (day: string) => { setOpen(false); setWords(''); onPick(day) }
  return (
    <div className={cn('flex min-w-0 gap-1', inline ? 'items-center gap-2' : 'flex-col')}>
      <span className={cn(inline ? 'w-24 shrink-0 text-sm text-muted-foreground' : 'font-medium', bare && 'sr-only')}>{t(label)}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" aria-label={t(label)} title={hint} disabled={disabled} className={cn('w-full justify-start font-normal', bare && 'border-transparent bg-sunken text-base', inline && !bare && 'h-8 border-transparent bg-transparent hover:bg-hover')}>{bare ? <CalendarIcon /> : null}{shortDate(value) || t('No date')}{icon ? <CalendarIcon className="ml-auto" /> : null}</Button>} />
        <PopoverContent align="start" className="w-auto p-0">
          <Input
            value={words}
            onChange={(event) => setWords(event.target.value)}
            aria-label={t('Type a date')}
            placeholder={t('Type a date')}
            className="m-2 w-auto"
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              const day = parseDay(event.currentTarget.value)
              if (day) pick(day)
            }}
          />
          {words.trim() ? <p role="status" className="px-2 text-xs text-muted-foreground">{parseDay(words) ? t('Sets {day}', { day: `${shortDate(parseDay(words))}${yearNote(parseDay(words)!)}` }) : t('Not a date yet')}</p> : null}
          <div className="flex flex-wrap gap-1 border-b border-border p-2">
            {([[t('Today'), 0], [t('Tomorrow'), 1], [t('In 1 week'), 7]] as const).map(([name, days]) => (
              <Button key={name} variant="ghost" onClick={() => pick(new Date(Date.now() + days * 864e5).toLocaleDateString('en-CA'))}>{name}</Button>
            ))}
          </div>
          <Calendar mode="single" selected={picked} defaultMonth={picked} onSelect={(day) => day && pick(day.toLocaleDateString('en-CA'))} />
          {value ? <Button variant="ghost" className="m-2" onClick={() => pick('')}>{t('Clear date')}</Button> : null}
        </PopoverContent>
      </Popover>
    </div>
  )
}

const Section = ({ title, meta, action, children }: { title: string; meta?: ReactNode; action?: ReactNode; children: ReactNode }) => (
  <section className="flex min-w-0 flex-col gap-2">
    <h2 className="flex items-baseline gap-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}{meta ? <span className="text-sm font-normal text-muted-foreground">{meta}</span> : null}{action ? <span className="ml-auto text-base font-normal">{action}</span> : null}</h2>
    {children}
  </section>
)

export function Comments({ task, workspaceId, nameOf, events, attach, members = [], activity }: { task: TaskRecord; members?: { id: string; name: string }[]; activity?: { count: number; on: boolean; onToggle: () => void }; workspaceId: string; nameOf: (userId: string) => string; events?: { id: string; at: string; text: string }[]; attach?: (send: ReactNode) => ReactNode }) {
  const input = useRef<HTMLTextAreaElement>(null)
  const reply = (author: string) => { const box = input.current!; box.value = `@${author} `; setDraft(box.value); box.focus() }
  const comments = useTaskComments(workspaceId, task.id)
  const guests = useTaskProof(workspaceId, task.id).data?.guest ?? []
  const send = useCreateTaskComment(workspaceId, task.id, false)
  const myId = useCurrentUser().data?.id
  const myName = myId ? nameOf(myId) : undefined
  const [emoji, setEmoji] = useState(false)
  const [draft, setDraft] = useState('')
  const at = /(?:^|\s)@([^@\n]*)$/.exec(draft)
  const mention = at ? members.filter((member) => member.name.toLowerCase().includes(at[1].toLowerCase())).slice(0, 5) : []
  const put = (change: (text: string) => string) => {
    const box = input.current!
    box.value = change(box.value)
    setDraft(box.value)
    box.focus()
  }
  const when = ago
  const lines = [
    ...(comments.data ?? []).map((comment) => ({ at: comment.created_at, line: <CommentLine key={comment.id} author={comment.author_service_account_name ?? nameOf(comment.author_id)} at={when(comment.created_at)} onReply={() => reply(comment.author_service_account_name ?? nameOf(comment.author_id))}>{<CommentText text={comment.body} members={members} />}</CommentLine> })),
    ...guests.map((comment, at) => ({ at: comment.at, line: <CommentLine key={`guest-${at}`} author={comment.guest ? t('{name} (guest)', { name: comment.author }) : comment.author} at={when(comment.at)}>{<CommentText text={comment.body} members={members} />}</CommentLine> })),
    ...(events ?? []).map((event) => ({ at: event.at, line: <p key={event.id} className="text-sm text-muted-foreground">{event.text} · {when(event.at)}</p> })),
  ].sort((a, b) => a.at.localeCompare(b.at))
  return (
    <Section title={events ? t('Comments and activity') : t('Comments')} action={activity ? <Button variant="ghost" size="sm" aria-pressed={activity.on} onClick={activity.onToggle}>{activity.on ? t('Hide activity ({count})', { count: activity.count }) : t('Show activity ({count})', { count: activity.count })}</Button> : undefined}>
      {lines.map((entry) => entry.line)}
      <form className="flex flex-col items-start gap-2" onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const text = String(new FormData(form).get('comment') ?? '').trim()
        if (text) send.mutate({ bodyJson: linkMentions([{ type: 'paragraph', content: [{ type: 'text', text: trimMentionSpaces(text, members), styles: {} }] }], members) as unknown[] }, { onSuccess: () => { form.reset(); setDraft('') } })
      }}>
        <div className="flex w-full flex-col gap-1"><label htmlFor="comment-box" className="font-medium">{t('Add a comment')}</label>{emoji ? <div className="flex gap-1">{['\u{1F44D}', '\u{1F389}', '\u2705', '\u{1F440}', '\u2764\uFE0F'].map((mark) => <Button key={mark} type="button" variant="ghost" onClick={() => put((text) => text + mark)}>{mark}</Button>)}</div> : null}
          {mention && (mention.length > 0 || at?.[1] === '') ? <ul role="listbox" aria-label={t('Mention')} className="rounded-md border border-border bg-surface p-1 shadow-float">{mention.map((member) => <li key={member.id}><button type="button" role="option" className="flex w-full items-center gap-2 rounded-sm px-2 py-1 text-left text-sm hover:bg-hover" onClick={() => put((text) => text.replace(/@[^@\n]*$/, `@${member.name} `))}><Avatar name={member.name} />{member.name}</button></li>)}</ul> : null}<div className="flex w-full items-start gap-2">{myName ? <Avatar name={myName} /> : null}<Textarea ref={input} rows={1} id="comment-box" onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }} placeholder={t('Write a comment')} className="field-sizing-content min-h-9 w-full min-w-0 flex-1" name="comment" onChange={(event) => setDraft(event.target.value)} /></div><div className="flex shrink-0 justify-end gap-1"><Button type="button" variant="ghost" aria-label={t('Emoji')} aria-expanded={emoji} onClick={() => setEmoji(!emoji)}>:)</Button>{((button: ReactNode) => (attach ? attach(button) : button))(<Button type="submit" variant={draft.trim() ? 'default' : 'outline'} disabled={send.isPending || !draft.trim()}>{send.isPending ? t('Sending...') : t('Comment')}</Button>)}</div></div>
        {send.error !== null ? <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-destructive"><span>{t('Not saved.')} {plainFailure(send.error)}</span><Button type="button" variant="outline" onClick={(event) => event.currentTarget.form?.requestSubmit()}>{t('Retry')}</Button></div> : null}
      </form>
    </Section>
  )
}

function Progress({ done, total }: { done: number; total: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg viewBox="0 0 16 16" className="size-4 -rotate-90" aria-hidden>
        <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-20" />
        <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" pathLength="1" strokeDasharray={`${done / total} 1`} />
      </svg>
      {t('{n1} of {n2}', { n1: done, n2: total })}
    </span>
  )
}

/** TaskPage-default and Feature-default: 1 page for a task and for a feature. */
export function ItemPage({ panel }: { panel?: { taskId: string; onClose: () => void; onMove?: (id: string) => void } }) {
  const params = useParams()
  const [saved, setSaved] = useState(false)
  const projectId = params.projectId ?? ''
  const taskId = panel?.taskId ?? params.taskId ?? ''
  const navigate = useNavigate()
  const run = useRunCommand()
  const closePanel = panel?.onClose
  useEffect(() => {
    if (!closePanel) return
    const rows = () => [...document.querySelectorAll<HTMLElement>('[role="row"][data-task-id]')].map((row) => row.dataset.taskId ?? '')
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement | null)?.closest('input, textarea, select, [role="dialog"], [role="menu"], [contenteditable="true"]')
      if (!typing && !event.metaKey && !event.ctrlKey && !event.altKey && (event.key === 'j' || event.key === 'k')) {
        const ids = rows()
        const next = ids[ids.indexOf(taskId) + (event.key === 'j' ? 1 : -1)]
        if (next) panel?.onMove?.(next)
        return
      }
      if (event.key === 'Escape' && !event.defaultPrevented && !typing) {
        closePanel()
        requestAnimationFrame(() => document.querySelector<HTMLElement>(`[role="row"][data-task-id="${taskId}"]`)?.focus())
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [closePanel, taskId, panel])
  const work = useWork(projectId)
  // only this project's labels: the server rejects (422 label_ids) a label of another project
  const allLabels = projectLabels(useLabels(work.workspace.id).data ?? [], projectId)
  const projectFields = useProjectTaskFields(work.workspace.id, projectId).data
  const severityField = projectFields?.find((field) => field.name.toLowerCase() === 'severity')
  // S, A, P, L and Shift+D open the matching picker of the task on screen
  const openPicker = (name: string) => (work.workspace.role === 'guest' ? null : () => {
          const trigger = document.querySelector<HTMLElement>(`[aria-label="${name}"]`)
          trigger?.focus()
          // select triggers open on the press, not on the click
          for (const type of ['pointerdown', 'mousedown', 'mouseup', 'click']) trigger?.dispatchEvent(new MouseEvent(type, { bubbles: true, button: 0 }))
      // only if the picker is still closed a frame later: press once more, never toggle it shut
      requestAnimationFrame(() => { if (trigger?.isConnected && trigger.getAttribute('aria-expanded') === 'false') trigger.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 })) })
        })
  useCommand('task.setStatus', openPicker(t('Status')))
  useCommand('task.setAssignee', openPicker(t('Owner')))
  useCommand('task.setPriority', openPicker(t('Priority')))
  useCommand('task.setLabels', openPicker(t('Labels')))
  useCommand('task.setDueDate', openPicker(t('Due')))
  const remove = useDeleteTask(work.workspace.id)
  const undoRemove = useUndoRemove(work.workspace.id)
  const task = work.all.find((item) => item.id === taskId)
  // a task whose Sev label and Severity field disagree (old data): the field wins, so the label follows it once
  const sevSynced = useRef('')
  const sevIds = task && severityField ? labelsFollowingField(allLabels, task.label_ids ?? [], severityFromField(projectFields, task.field_values)) : null
  useEffect(() => {
    if (!task || !sevIds || work.workspace.role === 'guest' || sevSynced.current === task.id) return
    sevSynced.current = task.id
    void work.patch(task, { label_ids: sevIds }, true).catch(() => {}) // silent: a sync nobody asked for must not toast
  }, [task, sevIds, work])
  const [descSaved, setDescSaved] = useState(false)
  const [showActivity, setShowActivity] = useState(() => localStorage.getItem('circleai.work.activity') === '1')
  // the typed PRD, held until the server has it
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
  if (work.loading) return panel ? <SidePanel label={t('Task')} onClose={panel.onClose}><Skeleton /></SidePanel> : <PageLoading title={t('Task')} />
  if (work.failed) return <LoadFailure error={work.error ?? new Error()} onRetry={work.failed} />
  if (!task) return <EmptyState locked title={t('You cannot see this task.')} />

  const guest = work.workspace.role === 'guest'
  const today = new Date().toLocaleDateString('en-CA')
  const isFeature = work.featureIds.has(task.id)
  const parent = work.all.find((item) => item.id === task.parent_task_id)
  const inFeature = parent && work.featureIds.has(parent.id) ? parent : undefined
  const milestone = work.milestones.find((item) => item.id === (inFeature ?? task).milestone_id)
  const milestones: [string, string][] = [['', t('No milestone')], ...work.milestones.map((item): [string, string] => [item.id, item.name])]
  // `work.patch` already shows the shared failure toast with Retry; only a version conflict needs its own words
  const quiet = (error: Error) => { if (isTaskVersionConflict(error)) toast.error(plainFailure(error)) }
  const set = (body: Parameters<typeof work.patch>[1]) => void work.patch(task, body).catch(quiet)
  const children = work.all.filter((item) => item.parent_task_id === task.id)
  const openKids = children.filter((item) => statusOf(item, work.statuses) !== 'done')
  async function finishAll() {
    const done = work.statuses.find((status) => status.category === 'completed')
    if (!done || !(await confirmAction({ title: tn(openKids.length, 'Mark {count} sub-task done?', 'Mark {count} sub-tasks done?'), description: t('They move to Done.'), confirmLabel: t('Mark done') }))) return
    for (const child of openKids) await work.patch(child, { status_id: done.id }).catch(quiet)
  }
  const statusBy = (category: string) => work.statuses.find((status) => status.category === category)?.id
  const feature = isFeature ? buildWork(work.all, work.featureIds, work.milestones, work.statuses, today).flatMap((group) => group.features).find((item) => item.task.id === task.id) : undefined
  const workPage = `/projects/${projectId}/work`

  async function deleteIt() {
    // C43: delete at once with an Undo; ask only for a feature or a task with sub-tasks
    const kids = isFeature ? 0 : work.all.filter((item) => item.parent_task_id === task!.id).length
    if (isFeature || kids > 0) {
      const description = isFeature ? t('"{title}" is deleted. Its tasks stay.', { title: task!.title }) : t('"{title}" and its {n} sub-tasks are deleted.', { title: task!.title, n: kids })
      if (!(await confirmAction({ title: isFeature ? 'Delete feature?' : 'Delete task?', description, confirmLabel: 'Delete', danger: true }))) return
    }
    // D105: a feature's tasks stay
    for (const child of isFeature ? childrenToDetach(work.all, task!.id) : []) await work.patch(child, { parent_task_id: null, milestone_id: task!.milestone_id })
    if (isFeature) await work.mark.mutateAsync({ taskId: task!.id, on: false })
    const fresh = work.all.find((item) => item.id === task!.id) ?? task!
    await remove.mutateAsync({ taskId: fresh.id, version: fresh.version })
    undoRemove([fresh.id], task!.title)
    if (panel) panel.onClose()
    else navigate(workPage)
  }

  const description = task.description.trim()
  // an edit here ends Undo at once, before the server is asked again
  const undoable = Boolean(proof?.can_undo) && (proof?.version === undefined || proof.version === task.version)
  const person = (id: string) => work.members.find((member) => member.id === id)?.name ?? 'Someone'
  const addedBy = proof ? 'AI' : task.creator_service_account_name ?? person(task.creator_id ?? '')
  const changes = { users: work.members, statuses: work.statuses, labels: allLabels } as unknown as Parameters<typeof activityChangeText>[1]
  const events = taskFromRecord(task, work.project, [], [], activity ?? [], projects, new Map([...work.all.map((row) => [row.id, row.number] as const), ...(relations ?? []).map((row) => [row.task.id, row.task.number] as const)])).activity.map((entry) => ({ id: entry.id, at: entry.createdAt, text: `${entry.actorName ?? person(entry.actorId)} ${entry.change ? activityChangeText(entry.change, changes, { milestones: work.milestones, cycles: [] }) : entry.text}` }))
  const lastDue = feature?.children.flatMap((item) => (item.due_at && statusOf(item, work.statuses) !== 'done' ? [item.due_at] : [])).sort().at(-1)
  const fact = (label: string, value: string) => <div className="flex items-center gap-2"><span className="w-24 shrink-0 truncate text-sm text-muted-foreground">{t(label)}</span><span className="min-w-0 truncate">{value}</span></div>
  const column = 'work-list flex min-w-0 max-w-3xl flex-col gap-6'
  const icon = (name: string, mark: ReactNode) => <span className="flex min-w-0 items-center gap-2"><span aria-hidden="true" className="flex">{mark}</span><span className="truncate">{name}</span></span>
  const owned: [string, ReactNode][] = [['', t('No owner')], ...work.members.map((member): [string, ReactNode] => [member.id, icon(member.name, <Avatar name={member.name} />)])]
  const inStrip = narrow && !panel
  // in the panel and the strip the label sits above its field (board: Tasks-table-panel-1440)
  // a project with quality tracking gets the board's boxed controls, label above box, on the full page too
  const stacked = inStrip || Boolean(severityField)
  const picker = (field: string, name: string, options: { value: string; label: string; icon: ReactNode }[], current: string, onPick: (value: string) => void, key: string) => {
    const recent = recents(work.workspace.id, field)
    const items = [...recent.flatMap((id) => options.filter((option) => option.value === id).map((option) => ({ ...option, group: t('Recent') }))), ...options.filter((option) => !recent.includes(option.value))]
    const shown = options.find((option) => option.value === current)
    return (
      <div className={cn('flex min-w-0 gap-1', stacked ? 'flex-col' : 'items-center gap-2')}>
        <span className={stacked ? 'font-medium' : 'w-24 shrink-0 truncate text-sm text-muted-foreground'}>{name}</span>
        <SearchPicker
          trigger={<Button variant="outline" aria-label={name} title={t('Shortcut: {key}', { key })} disabled={guest} className={cn('w-full justify-start gap-2 font-normal', !stacked && 'h-8 border-transparent bg-transparent hover:bg-hover')}>{shown?.icon}<span className="truncate">{shown?.label}</span></Button>}
          label={name}
          placeholder={t('Search')}
          emptyText={t('No matches.')}
          options={items}
          selected={[current]}
          onSelect={(id) => {
            remember(work.workspace.id, field, id)
            onPick(id)
          }}
        />
      </div>
    )
  }
  const statusField = picker('status', t('Status'), sortStatuses(work.statuses).map((status) => ({ value: status.id, label: displayKitName(status.name), icon: status.name === 'Blocked' ? <BlockedIcon /> : statusIcon(status.category, status.name) })), task.status_id, (id) => set({ status_id: id }), 'S')
  const ownerId = task.assignee_ids[0] ?? ''
  const ownerName = work.members.find((member) => member.id === ownerId)?.name
  const recentOwners = recents(work.workspace.id, 'owner')
  const personOption = (member: { id: string; name: string }, group?: string) => ({ value: member.id, label: member.name, icon: <Avatar name={member.name} />, group })
  const ownerOptions = [
    ...recentOwners.flatMap((id) => work.members.filter((member) => member.id === id).map((member) => personOption(member, t('Recent')))),
    { value: '', label: t('No owner') },
    ...work.members.filter((member) => !recentOwners.includes(member.id)).map((member) => personOption(member)),
  ]
  const ownerField = (
    <div className={cn('flex min-w-0 gap-1', stacked ? 'flex-col' : 'items-center gap-2')}>
      <span className={stacked ? 'font-medium' : 'w-24 shrink-0 text-sm text-muted-foreground'}>{t('Owner')}</span>
      <SearchPicker
        trigger={<Button variant="outline" aria-label={t('Owner')} title={t('Shortcut: {key}', { key: 'A' })} disabled={guest} className={cn('w-full justify-start gap-2 font-normal', !stacked && 'h-8 border-transparent bg-transparent hover:bg-hover')}>{ownerName ? <Avatar name={ownerName} /> : null}<span className="truncate">{ownerName ?? t('No owner')}</span></Button>}
        label={t('Owner')}
        placeholder={t('Find a person')}
        emptyText={t('No one matches.')}
        options={ownerOptions}
        selected={[ownerId]}
        onSelect={(id) => {
          remember(work.workspace.id, 'owner', id)
          set({ assignee_ids: id ? [id] : [] })
        }}
      />
    </div>
  )
  // the board's "by Friday: Fri 4 Dec" under the Due box: the weekday it falls on, then the day
  const dueDay = task.due_at ? new Date(`${task.due_at.slice(0, 10)}T00:00:00`) : null
  const dueHint = dueDay ? t('by {weekday}: {day}', { weekday: dueDay.toLocaleDateString(document.documentElement.lang || 'en', { weekday: 'long' }), day: shortDay(task.due_at!) }) : null
  const dueField = <div className="flex min-w-0 flex-col gap-1"><DateField hint={t('Shortcut: Shift+D')} label={t('Due')} inline={!stacked} disabled={guest} value={task.due_at} onPick={(day) => set({ due_at: dateFromInput(day) })} />{dueHint ? <p className={cn('text-sm text-muted-foreground', !stacked && 'pl-24')}>{dueHint}</p> : null}</div>
  const priorityNames: Record<TaskPriority, string> = { none: t('No priority'), low: t('Low'), medium: t('Medium'), high: t('High'), urgent: t('Urgent') }
  const priorityField = picker('priority', t('Priority'), PRIORITY_ORDER.map((level) => ({ value: level, label: priorityNames[level], icon: <PriorityIcon priority={level} /> })), task.priority ?? 'none', (level) => set({ priority: level as TaskPriority }), 'P')
  const labelIds = task.label_ids ?? []
  // with the Severity field the Sev labels stay out of sight: the field is the one severity
  const shownLabels = severityField ? withoutSevLabels(allLabels) : allLabels
  const hiddenIds = labelIds.filter((id) => !shownLabels.some((label) => label.id === id))
  const shownIds = labelIds.filter((id) => !hiddenIds.includes(id))
  const labelsField = (
    <div className={cn('flex min-w-0 gap-1', !stacked ? 'items-center gap-2' : 'flex-col')}>
      <span className={!stacked ? 'w-24 shrink-0 text-sm text-muted-foreground' : 'font-medium'}>{t('Labels')}</span>
      <LabelPicker workspaceId={work.workspace.id} projectId={projectId} labelIds={shownIds} labels={shownLabels} onChange={(ids) => set({ label_ids: [...ids, ...hiddenIds] })} trigger={<Button variant="outline" aria-label={t('Labels')} title={t('Shortcut: {key}', { key: 'L' })} disabled={guest} className={cn('w-full justify-start truncate', !stacked && 'h-8 border-transparent bg-transparent hover:bg-hover')}>{shownIds.length ? shownLabels.filter((label) => shownIds.includes(label.id)).map((label) => displayKitName(label.name)).join(', ') : t('No labels')}</Button>} />
    </div>
  )
  // the chip row under the title, as on the board's task page: severity, status, build found in, labels
  const sevChip = severityField ? severityFromField(projectFields, task.field_values) : null
  const buildField = projectFields?.find((field) => field.name.toLowerCase() === 'found in build')
  const buildChip = buildField ? String((task.field_values ?? []).find((value) => value.field_id === buildField.id)?.value ?? '').trim() : ''
  const chipRow = (
    <div aria-label={t('Task summary')} className="flex flex-wrap items-center gap-1.5">
      {sevChip ? <AiBadge>{sevChip}</AiBadge> : null}
      <StatusBadge kind={statusOf(task, work.statuses)}>{work.statuses.find((status) => status.id === task.status_id)?.name}</StatusBadge>
      {buildChip ? <AiBadge>{t('Found in build {build}', { build: buildNumber(buildChip) })}</AiBadge> : null}
      {shownLabels.filter((label) => shownIds.includes(label.id)).map((label) => <AiBadge key={label.id}>{displayKitName(label.name)}</AiBadge>)}
    </div>
  )
  const kitFields = (
    <KitFields
            onSeverity={(name) => set({ label_ids: labelsWithSeverity(allLabels, labelIds, name) })}
      workspaceId={work.workspace.id}
      projectId={projectId}
      taskId={task.id}
      labelNames={allLabels.filter((label) => labelIds.includes(label.id)).map((label) => label.name)}
      disabled={guest}
      stacked={stacked}
    />
  )
  const startField = <DateField label={t('Start')} inline={!stacked} disabled={guest} value={task.due_start_at} onPick={(day) => set({ due_start_at: dateFromInput(day) })} />
  const featureField = parent && !inFeature ? null : <Field label={t('Feature')} inline={!stacked} disabled={guest} value={inFeature?.id ?? ''} options={[['', t('No feature')], ...work.all.filter((item) => work.featureIds.has(item.id)).map((item): [string, ReactNode] => [item.id, icon(item.title, <LayersIcon />)])]} onPick={(id) => set({ parent_task_id: id || null })} />
  const milestoneField = inFeature ? fact(t('Milestone'), milestone?.name ?? t('No milestone')) : <Field label={t('Milestone')} inline={!stacked} disabled={guest} value={task.milestone_id ?? ''} options={milestones} onPick={(id) => set({ milestone_id: id || null })} />
  const addedFact = fact('Added by', `${addedBy}, ${shortDay(task.created_at)}`)
  const properties = (
    <aside className={cn('w-full shrink-0', panel ? 'flex min-w-0 flex-col gap-y-1' : 'flex flex-col gap-1 w-72 border-l border-border pl-6')}>
      {statusField}{ownerField}{dueField}{startField}{panel ? <div className="col-span-2">{featureField}</div> : null}{priorityField}{labelsField}{panel ? null : featureField}{milestoneField}{kitFields}{addedFact}
    </aside>
  )

  const menu = (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('More')}><MoreIcon /></Button>} />
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => navigate(`/tasks/${task.id}?all=1`)}>{t('All fields and attachments')}</DropdownMenuItem>
        <DropdownMenuItem onClick={() => run('help.open')}>{t('Keyboard shortcuts')}</DropdownMenuItem>
          {guest || !ownFeature ? null : requirementLines(ownFeature.description).map((line) => <DropdownMenuItem key={line.at} onClick={() => void facts.link(task.id, line.text).catch(() => {})}>{t('Link to requirement: {text}', { text: line.text })}</DropdownMenuItem>)}
        {guest || parent ? null : <DropdownMenuItem onClick={() => work.mark.mutate({ taskId: task.id, on: !isFeature }, { onError: (error) => toast.error(plainFailure(error)) })}>{isFeature ? t('Make it a task') : t('Make it a feature')}</DropdownMenuItem>}
          {guest ? null : <DropdownMenuItem onClick={() => setTemplate(draftFromTask(task, isFeature, children))}>{t('Save as template')}</DropdownMenuItem>}
          {guest ? null : <DropdownMenuItem onClick={() => void deleteIt().catch((error: Error) => toast.error(plainFailure(error)))}>{isFeature ? t('Delete feature, keep its tasks') : t('Delete task')}</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>{template ? <TemplateForm draft={template} onClose={() => setTemplate(undefined)} /> : null}
    </>
  )
  const title = (
    <h1 className="min-w-0 max-w-full text-2xl font-semibold">
      <textarea aria-label={t('Title')} key={task.title} defaultValue={task.title} readOnly={guest} rows={1} className="w-full resize-none overflow-hidden field-sizing-content rounded-md bg-transparent outline-none hover:bg-hover focus-visible:shadow-focus" onKeyDown={(event) => {
            if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur() }
            // Esc puts the old title back and leaves the field; the blur then sees no change and saves nothing
            if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); event.currentTarget.value = task.title; event.currentTarget.blur() }
          }} onBlur={(event) => { const title = event.target.value.trim(); if (title && title !== task.title) {
            set({ title })
            setSaved(true)
            setTimeout(() => setSaved(false), 1500)
          } }} />
      {saved ? <span role="status" className="text-sm font-normal text-muted-foreground">{t('Saved')}</span> : null}
    <BlockedMark task={task} work={work} />
      </h1>
  )
  if (proof?.created_at) events.unshift({ id: 'ai-added', at: proof.created_at, text: `${proof.kind === 'task' ? 'AI added this task' : 'AI moved this date'}${proof.note ? t(' from {title}', { title: proof.note.title }) : ''}` })
  const comments = <Comments task={task} members={work.members} workspaceId={work.workspace.id} nameOf={person} events={showActivity ? events : undefined} activity={events.length ? { count: events.length, on: showActivity, onToggle: () => setShowActivity((on) => { localStorage.setItem('circleai.work.activity', on ? '0' : '1'); return !on }) } : undefined} attach={feature ? undefined : (send) => <Files workspaceId={work.workspace.id} taskId={task.id} readOnly={guest}>{send}</Files>} />
  const linked = facts.data?.links ?? []
  const featureRow = (item: TaskRecord) => {
    const late = overdueDays(item, work.statuses, today)
    const who = work.nameOf(item)
    return (
      <div key={item.id} role="row" onClick={() => navigate(`/work/${projectId}/${item.id}`)} className="flex min-w-0 cursor-pointer flex-wrap gap-x-3 border-b border-border px-2 py-2 hover:bg-hover">
        {guest ? <StatusButton status={statusOf(item, work.statuses)} /> : <StatusMenu task={item} statuses={work.statuses} onPick={(id) => void work.patch(item, { status_id: id })} />}
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2 pl-2">
          <button type="button" className={cn('max-w-full wrap-anywhere rounded-sm py-1 text-left focus-visible:shadow-focus', 'strike-fade', statusOf(item, work.statuses) === 'done' && 'is-done text-muted-foreground')}>{item.title}</button>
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
  const editorTask = taskFromRecord(task, work.project, [], [], [], projects)
  const descriptionSection = (
    <Section title={t('Description')} meta={descSaved ? <span role="status">{t('Saved')}</span> : feature ? prd.note : undefined}>
      <DescriptionField workspaceId={work.workspace.id} task={editorTask} readOnly={guest} onSaved={setDescSaved} />
      {feature && proposing ? <Requirements proposing={proposing} onEdit={() => {}} feature={{ ...task, description }} tasks={work.all.filter((item) => item.parent_task_id === task.id)} work={work} readOnly={guest} /> : null}
    </Section>
  )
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
      <div className={cn('grid min-w-0 max-w-full flex-1 grid-cols-1 items-start gap-6', !panel && 'xl:grid-cols-2')}>
        <div className={cn('flex min-w-0 flex-col gap-6', !panel && 'xl:col-start-1 xl:row-start-1')}>
          <Section title={t('Breakdown')} meta={t('{n1} open', { n1: feature.total - feature.done })} action={guest || proposing || !prd.open ? undefined : <Button variant="outline" onClick={() => setProposing(true)}>{t('Propose tasks')}</Button>}>
            <div role="table" className="min-w-0">{feature.children.filter((item) => statusOf(item, work.statuses) !== 'done').map(featureRow)}</div>
            {!children.length ? <p className="text-sm text-muted-foreground">{t('No tasks yet. Add one below, or press C.')}</p> : null}
          {feature.done ? <details className="group"><summary className="flex min-h-row cursor-pointer list-none items-center gap-3 border-b border-border px-2 text-muted-foreground"><ChevronRightIcon className="group-open:rotate-90" />{feature.done} {t('done')}</summary><div role="table" className="min-w-0">{feature.children.filter((item) => statusOf(item, work.statuses) === 'done').map(featureRow)}</div></details> : null}
            {guest ? null : <div><AddRow key={String(adding)} start={adding} onClose={() => setAdding(false)} label="New task" onAdd={(title, template) => void work.add(title, { parent_task_id: task.id }, false, template)} /></div>}
          </Section>
          <Meetings facts={facts.data} />
          {comments}
        </div>
        <div className={cn('min-w-0', !panel && 'max-xl:row-start-1 xl:border-l xl:border-border xl:pl-6')}>
          {descriptionSection}
        </div>
      </div>
    </div>
  ) : null

  const main = featurePage ?? (
    <div className={cn(column, 'flex-1')}>
      {title}
      {chipRow}
      {panel && !feature ? properties : null}
      {inStrip ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{statusField}{ownerField}{dueField}</div> : null}
      {proof ? (
        <section aria-label={t('Why this task exists')} className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-2">
            {proof.decided_by ? <StatusBadge kind="accepted">{t('Accepted by')} {work.members.find((member) => member.id === proof.decided_by)?.name ?? t('someone')}</StatusBadge> : <AiBadge>{t('Applied by AI')}</AiBadge>}
            {saidAbout(proof, me)}
          </p>
          <Proof item={proof} note={undoable ? (proof.kind === 'task' ? t('Undo removes this task.') : 'Undo puts the old date back.') : proof.undo_ended ?? undefined}
            onUndo={undoable ? () => decide.mutate({ id: proof.id, action: 'undo' }, { onSuccess: () => { if (proof.kind === 'task') navigate(workPage) }, onError: (error) => toast.error(plainFailure(error)) }) : undefined} />
        </section>
      ) : null}
      <Section title={t('Sub-tasks')} meta={children.length ? <Progress done={children.filter((item) => statusOf(item, work.statuses) === 'done').length} total={children.length} /> : undefined}>
        {!guest && openKids.length && statusOf(task, work.statuses) === 'done' ? <p className="flex flex-wrap items-center gap-2 text-sm"><StatusBadge kind="at-risk">{tn(openKids.length, '{count} sub-task still open', '{count} sub-tasks still open')}</StatusBadge><Button variant="outline" size="sm" onClick={() => void finishAll()}>{t('Mark all done')}</Button></p> : null}
          <div>
          {children.map((item) => <SubtaskRow key={item.id} title={item.title} done={statusOf(item, work.statuses) === 'done'} owner={work.nameOf(item)}
            due={item.due_at ? shortDate(item.due_at) : undefined} onToggle={guest ? undefined : (done) => { const id = statusBy(done ? 'completed' : 'unstarted'); if (id) void work.patch(item, { status_id: id }) }}
            actions={guest ? undefined : [[t('Open'), () => navigate(`/work/${projectId}/${item.id}`)], ['Make it a task', () => void work.patch(item, { parent_task_id: null, milestone_id: milestone?.id ?? null })]]} />)}
          {guest ? null : <AddSubtask onAdd={(title) => void work.add(title, { parent_task_id: task.id })} />}
        </div>
      </Section>
      {facts.data?.links.filter((link) => link.task_id === task.id).map((link) => <p key={link.line} className="text-sm">{t('In the {title} PRD: {line}', { title: ownFeature?.title, line: link.line })}</p>)}
      <LinkedSection task={task} work={work} readOnly={guest} />
      {descriptionSection}
      {inStrip ? <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">{startField}{priorityField}{labelsField}{featureField}{milestoneField}{kitFields}{addedFact}</div> : null}
      {comments}
    </div>
  )

  if (panel) {
    const ids = panel ? [...document.querySelectorAll<HTMLElement>('[role="row"][data-task-id]')].map((row) => row.dataset.taskId) : []
  const place = ids.indexOf(taskId)
  const actions = (
      <>
        <Button variant="ghost" size="icon" title={t('Open full page')} className="shrink-0" onClick={() => navigate(`/work/${projectId}/${task.id}`)}><ExternalIcon /><span className="sr-only">{t('Open full page')}</span></Button>
        {panel && place >= 0 ? <span className="shrink-0 whitespace-nowrap text-sm tabular-nums text-muted-foreground">{t('{n1} of {n2}', { n1: place + 1, n2: ids.length })}</span> : null}
        {menu}
        <Button variant="ghost" size="icon" aria-label={t('Close panel')} className="shrink-0 max-panel:size-11" onClick={panel.onClose}><CloseIcon /></Button>
      </>
    )
    const project = projects?.find((item) => item.id === task.project_id)
  const identifier = taskIdentifier(task.id, project, task.number)
  const chain: Link[] = []
    for (let at = parent, step = 0; at && step < 8; step += 1) {
      chain.unshift({ id: at.id, key: taskIdentifier(at.id, project, at.number), title: at.title })
      at = work.all.find((item) => item.id === at!.parent_task_id)
    }
    const crumb = panel ? <div className="flex min-w-0 shrink-0 items-center gap-1 text-sm text-muted-foreground"><PanelCrumb project={project?.name} chain={chain} identifier={identifier} onOpen={(id) => (panel.onMove ? panel.onMove(id) : navigate(`/work/${projectId}/${id}`))} /></div> : undefined
    const copy = <Button variant="ghost" size="icon" title={t('Copy link')} className="shrink-0" onClick={() => void navigator.clipboard.writeText(taskIdUrl(identifier, window.location.origin)).then(() => toast.success(t('Link copied.')), () => toast.error(t('Could not copy to the clipboard.')))}><ClipIcon /><span className="sr-only">{t('Copy link')}</span></Button>
    return <SidePanel label={isFeature ? t('Feature') : t('Task')} className="w-full min-w-0 flex-1" actions={<>{copy}{actions}</>}>{crumb}{main}{panel || feature ? null : properties}</SidePanel>
  }

  return (
    <div className="flex min-h-0 min-w-0 max-w-full flex-1 flex-col overflow-y-auto">
      <header className="flex h-header shrink-0 items-center gap-3 border-b border-border px-6">
        <Button variant="ghost" size="icon" aria-label={t('Back to Work')} onClick={() => navigate(workPage)}>&larr;</Button>
        <Breadcrumb items={[{ label: work.project?.name ?? 'Project', to: workPage }, ...(parent ? [{ label: parent.title, to: `/work/${projectId}/${parent.id}` }] : isFeature && milestone ? [{ label: milestone.name, to: workPage }] : []), { label: task.title }]} />
        <span className="ml-auto flex items-center gap-2">{feature && !guest ? <Button title={t('Add a task to this feature')} onClick={() => setAdding(true)}><PlusIcon />{t('New task')}</Button> : null}{menu}</span>
      </header>
      <div className="flex min-w-0 max-w-full items-start gap-6 p-6">
        {main}
        {feature || inStrip ? null : properties}
      </div>
    </div>
  )
}
