import { displayKitName } from '@/features/circleai/components/kitNames'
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
import { ESTIMATE_OPTIONS, estimateShortLabel } from '@/features/tasks/planningLib'
import { showsTaskProperty } from '@orbit/api/taskProperties'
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
import { WorkComment } from './WorkComment'
import { SmileCircle } from 'reicon-react'
import { Tip } from '@/components/common/Tip'
import { Kbd } from '@/components/ui/kbd'
import { useBindings } from '@/shortcuts/useCommand'
import { shortcutText } from '@/shortcuts/shortcutText'
import type { CommandId } from '@/shortcuts/commands'
import { foundLabelChange } from './labelChange'
import { TASK_TITLE_MAX } from '@/features/tasks/api/tasks'
import { PANEL_HEADING } from '../components/SectionTitle'
import { DescriptionField } from './DescriptionField'
import { EmptyState, LoadFailure, PageLoading } from '../components/states'
import { SidePanel } from '../components/overlays'
import { ColorDot } from '@/components/common/ColorDot'
import { PanelShell } from '@/components/ui/PanelShell'
import { useIsPhone } from '@/features/chat/pages/useChatViewport'
import { BlockedIcon, CalendarIcon, CheckIcon, ChevronRightIcon, ClipIcon, LayersIcon, ExternalIcon, MoreIcon, PlusIcon, TrashIcon } from '../shell/icons'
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
import { saidAbout } from '../inbox/words'
import { statusIcon } from '../shell/statusIcon'
import { useWidthBelow } from '../shell/ShellFrame'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { buildWork, childrenToDetach, dateFromInput, dateInInput, overdueDays, shortDate, statusOf, withOwner } from './work'
import { t, tn } from '@/features/circleai/i18n'
import { Caret, PROP_HINT, PROP_VALUE, PropRow } from './PropValue'
import { HelpRequestDialog } from '../workload/HelpRequestDialog'
import { useWorkload } from '../workload/api'
import { assignOptions, loadOf } from './AssignPicker'
import { useUndoRemove } from './removeUndo'


export function Field({ label, value, options, onPick, disabled, hint }: {
  label: string; value: string; options: readonly (readonly [string, string, ReactNode?])[]; onPick: (value: string) => void; disabled?: boolean; hint?: string
}) {
  const shown = options.find(([id]) => id === value)
  return (
    <PropRow label={label} hint={hint}>
      <SearchPicker
        trigger={<Button variant="ghost" aria-label={label} disabled={disabled} className={PROP_VALUE}>{shown?.[2]}<span className="truncate">{shown?.[1]}</span><Caret /></Button>}
        label={label}
        placeholder={t('Search')}
        emptyText={t('No matches.')}
        options={options.map(([id, name, mark]) => ({ value: id, label: name, icon: mark }))}
        selected={[value]}
        onSelect={(id) => id !== value && onPick(id)}
      />
    </PropRow>
  )
}

/** A date in words, with the calendar behind it. */
export function DateField({ label, value, onPick, disabled, bare, icon, inline, dense, hint, note, keyHint }: { keyHint?: string; note?: ReactNode; hint?: string; label: string; value: string | null | undefined; onPick: (day: string) => void; disabled?: boolean; bare?: boolean; icon?: boolean; inline?: boolean; dense?: boolean }) {
  const [open, setOpen] = useState(false)
  const [words, setWords] = useState('')
  const picked = value ? new Date(`${dateInInput(value)}T12:00:00`) : undefined
  const pick = (day: string) => { setOpen(false); setWords(''); onPick(day) }
  return (
    <div className={cn('group/prop flex min-w-0 gap-1', inline ? cn(dense ? 'min-h-row' : 'min-h-9', 'items-center gap-2 max-sm:min-h-11 pointer-coarse:min-h-11') : 'flex-col')}>
      <span className={cn(inline ? 'w-(--panel-label) shrink-0 truncate text-sm text-muted-foreground' : 'font-medium', bare && 'sr-only')}>{t(label)}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" aria-label={t(label)} title={hint} disabled={disabled} className={cn('w-full justify-start font-normal', bare && 'border-transparent bg-sunken text-base', inline && !bare && cn(PROP_VALUE, 'min-w-0 flex-1'))}>{bare ? <CalendarIcon /> : null}{shortDate(value) || t('No date')}{note ? <span className="truncate text-xs text-muted-foreground">{note}</span> : null}{icon ? <CalendarIcon className="ml-auto" /> : null}{inline && !bare ? <Caret /> : null}</Button>} />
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
            {([[t('Today'), 0], [t('Tomorrow'), 1], [t('Next week'), 7]] as const).map(([name, days]) => (
              <Button key={name} variant="ghost" onClick={() => pick(new Date(Date.now() + days * 864e5).toLocaleDateString('en-CA'))}>{name}</Button>
            ))}
            {value ? <Button variant="ghost" onClick={() => pick('')}>{t('No date')}</Button> : null}
          </div>
          <Calendar mode="single" selected={picked} defaultMonth={picked} onSelect={(day) => day && pick(day.toLocaleDateString('en-CA'))} />
        </PopoverContent>
      </Popover>{keyHint ? <Kbd aria-hidden className={PROP_HINT}>{keyHint}</Kbd> : null}
    </div>
  )
}

const Section = ({ title, meta, action, children }: { title: string; meta?: ReactNode; action?: ReactNode; children: ReactNode }) => (
  <section className="flex min-w-0 flex-col gap-2">
    <h2 className={cn('flex items-baseline gap-3', PANEL_HEADING)}>{title}{meta ? <span className="text-sm font-normal text-muted-foreground">{meta}</span> : null}{action ? <span className="ml-auto text-base font-normal">{action}</span> : null}</h2>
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
    ...(comments.data ?? []).map((comment) => ({ at: comment.created_at, line: <WorkComment key={comment.id} comment={comment} author={comment.author_service_account_name ?? nameOf(comment.author_id)} at={when(comment.created_at)} workspaceId={workspaceId} taskId={task.id} members={members} onReply={() => reply(comment.author_service_account_name ?? nameOf(comment.author_id))} /> })),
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
        <div className="relative flex w-full flex-col gap-1"><label htmlFor="comment-box" className="font-medium">{t('Add a comment')}</label>{emoji ? <div role="group" aria-label={t('Add emoji')} className="absolute right-0 bottom-full z-10 mb-1 flex gap-1 rounded-md border border-border bg-surface p-1 shadow-float">{['\u{1F44D}', '\u{1F389}', '\u2705', '\u{1F440}', '\u2764\uFE0F'].map((mark) => <Button key={mark} type="button" variant="ghost" onClick={() => put((text) => text + mark)}>{mark}</Button>)}</div> : null}
          {mention && (mention.length > 0 || at?.[1] === '') ? <ul role="listbox" aria-label={t('Mention')} className="rounded-md border border-border bg-surface p-1 shadow-float">{mention.map((member) => <li key={member.id}><button type="button" role="option" className="flex w-full items-center gap-2 rounded-sm px-2 py-1 text-left text-sm hover:bg-hover" onClick={() => put((text) => text.replace(/@[^@\n]*$/, `@${member.name} `))}><Avatar name={member.name} />{member.name}</button></li>)}</ul> : null}<div className="flex w-full items-start gap-2">{myName ? <Avatar name={myName} /> : null}<Textarea ref={input} rows={1} id="comment-box" onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }} placeholder={t('Write a comment')} className="field-sizing-content min-h-9 w-full min-w-0 flex-1" name="comment" onChange={(event) => setDraft(event.target.value)} /></div><div className="flex shrink-0 justify-end gap-1"><Tip label={t('Add emoji')}>
                <Button type="button" variant="ghost" size="icon" className="size-9 touch:size-control" aria-label={t('Add emoji')} aria-expanded={emoji} onClick={() => setEmoji(!emoji)}>
                  <SmileCircle className="size-5" aria-hidden />
                </Button>
              </Tip>{((button: ReactNode) => (attach ? attach(button) : button))(<Button type="submit" variant={draft.trim() ? 'default' : 'outline'} disabled={send.isPending || !draft.trim()}>{send.isPending ? t('Sending...') : t('Comment')}</Button>)}</div></div>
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

const CRUMB_SKELETON = <span aria-hidden className="h-4 w-40 shrink-0 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />

/** TaskPage-default and Feature-default: 1 page for a task and for a feature. */
export function ItemPage({ panel }: { panel?: { taskId: string; onClose: () => void; onMove?: (id: string) => void } }) {
  const params = useParams()
  const [saved, setSaved] = useState(false)
  const [helping, setHelping] = useState(false)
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
  const bindings = useBindings()
  // UG06: a menu row shows its key, and its label never wraps
  const hinted = (label: string, id: CommandId) => <span className="flex w-full items-center gap-6 whitespace-nowrap">{label}{bindings[id] ? <Kbd aria-hidden className="ml-auto">{shortcutText(bindings[id])}</Kbd> : null}</span>
  const labelsQuery = useLabels(work.workspace.id)
  const allLabels = projectLabels(labelsQuery.data ?? [], projectId)
  // UG08: until the labels load, show a skeleton, never "No labels"
  const noLabels = labelsQuery.isPending && !labelsQuery.isError ? <span aria-hidden className="inline-block h-4 w-16 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" /> : t('No labels')
  const projectFields = useProjectTaskFields(work.workspace.id, projectId).data
  const severityField = projectFields?.find((field) => field.name.toLowerCase() === 'severity')
  // S, A, P, L and Shift+D open the matching picker of the task on screen
  const showEstimate = showsTaskProperty(work.workspace, 'estimate')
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
  useCommand('task.setEstimate', showEstimate ? openPicker(t('Points')) : null)
  useCommand('task.setLabels', openPicker(t('Labels')))
  useCommand('task.setMilestone', openPicker(t('Milestone')))
  useCommand('task.setStart', openPicker(t('Start')))
  useCommand('task.setFeature', openPicker(t('Feature')))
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
  const projectsQuery = useProjects(work.workspace.id)
  const projects = projectsQuery.data
  const proof = useTaskProof(work.workspace.id, taskId, `${work.all.find((item) => item.id === taskId)?.version}:${work.all.filter((item) => item.parent_task_id === taskId).length}`).data?.proposal
  const decide = useDecide(work.workspace.id)
  const me = useCurrentUser().data?.id ?? ''
  // the same week and scope as the board picker, so both pickers say the same words
  const load = useWorkload(work.workspace.id, { period: 'week', from: '', project_id: '', team: '' }, work.workspace.role !== 'guest')
  const ownFeature = work.all.find((item) => item.id === task?.parent_task_id && work.featureIds.has(item.id))
  const featureId = task && work.featureIds.has(task.id) ? task.id : ownFeature?.id ?? ''
  const featureTasks = work.all.filter((item) => item.parent_task_id === featureId).map((item) => item.id)
  const facts = useFeatureFacts(work.workspace.id, featureId, featureTasks, work.workspace.role !==  'guest')
  const [template, setTemplate] = useState<Draft>()
  const [proposing, setProposing] = useState(false)
  const [adding, setAdding] = useState(false)
  useEffect(() => {
    if (!saved) return
    const id = setTimeout(() => setSaved(false), 1500)
    return () => clearTimeout(id)
  }, [saved])
  // a right column needs 1280 px, below that the fields sit in the page
  const narrow = useWidthBelow(1280)
  const phone = useIsPhone()
  if (work.loading) return panel ? <SidePanel label={t('Task')} phone={phone} onClose={panel.onClose}>
        <div aria-busy="true" className="flex flex-col gap-3 p-2">
          <div className="h-8 w-3/4 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="flex h-9 items-center gap-2 px-2">
              <div className="h-4 w-(--panel-label) animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
              <div className="h-4 flex-1 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </SidePanel> : <PageLoading title={t('Task')} />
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
  const set = (body: Parameters<typeof work.patch>[1]) => void work.patch(task, body).then(() => setSaved(true)).catch(quiet)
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
    if (!task) return
    // C43: delete at once with an Undo; ask only for a feature or a task with sub-tasks
    const kids = isFeature ? 0 : work.all.filter((item) => item.parent_task_id === task?.id).length
    if (isFeature || kids > 0) {
      const description = isFeature ? t('"{title}" is deleted. Its tasks stay.', { title: task?.title }) : t('"{title}" and its {n} sub-tasks are deleted.', { title: task?.title, n: kids })
      if (!(await confirmAction({ title: isFeature ? 'Delete feature?' : 'Delete task?', description, confirmLabel: 'Delete', danger: true }))) return
    }
    // D105: a feature's tasks stay
    for (const child of isFeature ? childrenToDetach(work.all, task.id) : []) await work.patch(child, { parent_task_id: null, milestone_id: task.milestone_id })
    if (isFeature) await work.mark.mutateAsync({ taskId: task.id, on: false })
    const fresh = work.all.find((item) => item.id === task?.id) ?? task
    await remove.mutateAsync({ taskId: fresh.id, version: fresh.version })
    undoRemove([fresh.id], task.title)
    if (panel) panel.onClose()
    else navigate(workPage)
  }

  const description = task.description.trim()
  // an edit here ends Undo at once, before the server is asked again
  const undoable = Boolean(proof?.can_undo) && (proof?.version === undefined || proof.version === task.version)
  const person = (id: string) => work.members.find((member) => member.id === id)?.name ?? 'Someone'
  const addedBy = proof ? 'AI' : task.creator_service_account_name ?? person(task.creator_id ?? '')
  const changes = { users: work.members, statuses: work.statuses, labels: allLabels } as unknown as Parameters<typeof activityChangeText>[1]
  const events = taskFromRecord(task, work.project, [], [], activity ?? [], projects, new Map([...work.all.map((row) => [row.id, row.number] as const), ...(relations ?? []).map((row) => [row.task.id, row.task.number] as const)])).activity.flatMap((entry) => {
    const change = foundLabelChange(entry.change, allLabels, labelsQuery.isPending)
    if (change === null) return []
    return [{ id: entry.id, at: entry.createdAt, text: `${entry.actorName ?? person(entry.actorId)} ${change ? activityChangeText(change, changes, { milestones: work.milestones, cycles: [] }) : entry.text}` }]
  })
  const lastDue = feature?.children.flatMap((item) => (item.due_at && statusOf(item, work.statuses) !== 'done' ? [item.due_at] : [])).sort().at(-1)
  const fact = (label: string, value: string) => <PropRow label={label}><span className="block truncate px-2 text-sm">{value}</span></PropRow>
  const column = 'work-list flex min-w-0 max-w-3xl flex-col gap-6'
  const inStrip = narrow && !panel
  // the rail shows quiet label-and-value rows; only the narrow strip stacks label over a boxed control
  const picker = (field: string, name: string, options: { value: string; label: string; icon?: ReactNode }[], current: string, onPick: (value: string) => void, key: string) => {
    const recent = recents(work.workspace.id, field)
    const items = [...recent.flatMap((id) => options.filter((option) => option.value === id).map((option) => ({ ...option, group: t('Recent') }))), ...options.filter((option) => !recent.includes(option.value))]
    const shown = options.find((option) => option.value === current)
    return (
      <PropRow label={name} hint={shortcutText(key)}>
        <SearchPicker
          trigger={<Button variant="ghost" aria-label={name} title={t('Shortcut: {key}', { key })} disabled={guest} className={PROP_VALUE}>{shown?.icon}<span className="truncate">{shown?.label}</span><Caret /></Button>}
          label={name}
          placeholder={t('Search')}
          emptyText={t('No matches.')}
          options={items}
          selected={[current]}
          onSelect={(id) => { remember(work.workspace.id, field, id); if (id !== current) onPick(id) }}
        />
      </PropRow>
    )
  }
  const statusField = picker('status', t('Status'), sortStatuses(work.statuses).map((status) => ({ value: status.id, label: status.name, icon: status.name === 'Blocked' ? <BlockedIcon /> : statusIcon(status.category, status.name) })), task.status_id, (id) => set({ status_id: id }), 'S')
  const ownerId = task.assignee_ids[0] ?? ''
  // the owner is the first assignee; picking one leaves the other assignees alone
  const pickOwner = (id: string) => {
    if (id !== ownerId) set({ assignee_ids: withOwner(task.assignee_ids, id) })
  }
  const ownerName = work.members.find((member) => member.id === ownerId)?.name
  const recentOwners = recents(work.workspace.id, 'owner')
  const loadHints = new Map(assignOptions({ members: work.members.filter((member) => work.assignable.some((one) => one.id === member.id) || task.assignee_ids?.includes(member.id)), loads: new Map((load.data?.members ?? []).map((m) => [m.user.id, loadOf(m)])), points: task.estimate ?? 1, unit: load.data?.unit ?? 'points', numbers: false, me, current: ownerId }).map((option) => [option.value, option.hint]))
  const personOption = (member: { id: string; name: string }, group?: string) => ({ value: member.id, label: member.name, icon: <Avatar name={member.name} />, hint: loadHints.get(member.id) ?? (load.isPending ? <span aria-hidden className="inline-block h-4 w-12 animate-pulse rounded-sm bg-muted motion-reduce:animate-none" /> : undefined), group })
  const ownerOptions = [
    ...recentOwners.flatMap((id) => work.members.filter((member) => member.id === id).map((member) => personOption(member, t('Recent')))),
    ...work.members.filter((member) => !recentOwners.includes(member.id)).map((member) => personOption(member)),
    { value: '', label: t('No owner') },
  ]
  const ownerField = (
    <PropRow label={t('Owner')} hint={shortcutText('A')}>
      <SearchPicker
        trigger={<Button variant="ghost" aria-label={t('Owner')} title={t('Shortcut: {key}', { key: 'A' })} disabled={guest} className={PROP_VALUE}>{ownerName ? <Avatar name={ownerName} /> : null}<span className="truncate">{ownerName ?? t('No owner')}</span><Caret /></Button>}
        label={t('Owner')}
        placeholder={t('Find a person')}
        emptyText={t('No one matches.')}
        options={ownerOptions}
        selected={[ownerId]}
        onSelect={(id) => { remember(work.workspace.id, 'owner', id); pickOwner(id) }}
      />
    </PropRow>
  )
  // the board's "by Friday" under the Due box: the weekday it falls on, shown muted on the value line
  const dueDay = task.due_at ? new Date(`${task.due_at.slice(0, 10)}T00:00:00`) : null
  const dueHint = dueDay ? t('by {weekday}', { weekday: dueDay.toLocaleDateString(document.documentElement.lang || 'en', { weekday: 'long' }) }) : ''
  const dueField = <DateField hint={t('Shortcut: {key}', { key: 'Shift+D' })} keyHint={shortcutText('Shift+D')} label={t('Due')} inline disabled={guest} value={task.due_at} note={dueHint} onPick={(day) => set({ due_at: dateFromInput(day) })} />
  const priorityNames: Record<TaskPriority, string> = { none: t('None'), low: t('Low'), medium: t('Medium'), high: t('High'), urgent: t('Urgent') }
  const priorityField = picker('priority', t('Priority'), PRIORITY_ORDER.map((level) => ({ value: level, label: priorityNames[level], icon: <PriorityIcon priority={level} /> })), task.priority ?? 'none', (level) => set({ priority: level as TaskPriority }), 'P')
  const estimateField = showEstimate ? picker('estimate', t('Points'), [{ value: 'none', label: t('No points'), icon: <span className="w-4 text-center">-</span> }, ...ESTIMATE_OPTIONS.filter((n) => n > 0).map((n) => ({ value: String(n), label: estimateShortLabel(n) }))], task.estimate == null ? 'none' : String(task.estimate), (value) => set({ estimate: value === 'none' ? null : Number(value) }), 'Shift+E') : null
  const labelIds = task.label_ids ?? []
  // with the Severity field the Sev labels stay out of sight: the field is the one source
  const shownLabels = severityField ? withoutSevLabels(allLabels) : allLabels
  const labelRows = shownLabels.filter((label) => labelIds.includes(label.id))
  const hiddenIds = labelIds.filter((id) => !shownLabels.some((label) => label.id === id))
  const shownIds = labelIds.filter((id) => !hiddenIds.includes(id))
  const labelsField = (
    <PropRow label={t('Labels')} hint={shortcutText('L')}>
      <LabelPicker
        disabled={guest}
        workspaceId={work.workspace.id}
        projectId={projectId}
        labelIds={shownIds}
        labels={shownLabels}
        onChange={(ids) => set({ label_ids: [...ids, ...hiddenIds] })}
        trigger={<Button variant="ghost" aria-label={t('Labels')} title={t('Shortcut: {key}', { key: 'L' })} disabled={guest} className={PROP_VALUE}><span className="flex min-w-0 flex-wrap items-center gap-x-2">{(labelRows.length && labelRows.map((label) => <span key={label.id} className="inline-flex min-w-0 items-center gap-1"><ColorDot color={label.color} /><span className="truncate">{displayKitName(label.name)}</span></span>)) || (labelIds.length ? noLabels : t('No labels'))}</span><Caret /></Button>}
      />
    </PropRow>
  )
  const kitFields = (
    <KitFields
            onSeverity={(name) => set({ label_ids: labelsWithSeverity(allLabels, labelIds, name) })}
      workspaceId={work.workspace.id}
      projectId={projectId}
      taskId={task.id}
      labelNames={allLabels.filter((label) => labelIds.includes(label.id)).map((label) => label.name)}
      disabled={guest}
    />
  )
  const startField = <DateField label={t('Start')} hint={shortcutText('Shift+S')} keyHint={shortcutText('Shift+S')} inline disabled={guest} value={task.due_start_at} onPick={(day) => set({ due_start_at: dateFromInput(day) })} />
  const featureField = isFeature || (parent && !inFeature) ? null : <Field label={t('Feature')} hint={shortcutText('Shift+F')} disabled={guest} value={inFeature?.id ?? ''} options={[['', t('No feature')], ...work.all.filter((item) => work.featureIds.has(item.id)).map((item): [string, string, ReactNode] => [item.id, item.title, <LayersIcon key={item.id} />])]} onPick={(id) => set({ parent_task_id: id || null })} />
  const milestoneField = inFeature ? fact(t('Milestone'), milestone?.name ?? t('No milestone')) : <Field label={t('Milestone')} hint={shortcutText('Shift+M')} disabled={guest} value={task.milestone_id ?? ''} options={milestones} onPick={(id) => set({ milestone_id: id || null })} />
  const featureRows = feature ? (
    <>
      <PropRow label={t('Progress')}>
        <span className="flex min-h-9 items-center gap-3 px-2">
          <ProgressBar done={feature.done} total={feature.total} count={false} fill className="flex-1" />
          <span className="whitespace-nowrap text-sm tabular-nums">{t('{done} of {total} tasks done', { done: feature.done, total: feature.total })}</span>
        </span>
      </PropRow>
      {fact(t('Last due'), shortDate(lastDue) || t('No date'))}
    </>
  ) : null
  const properties = (
    <aside className={cn('flex w-full min-w-0 flex-col', !panel && !inStrip && !feature && 'w-72 shrink-0 border-l border-border pl-6')}>
      {statusField}{ownerField}{dueField}{startField}{priorityField}{estimateField}{labelsField}{featureField}{milestoneField}{featureRows}{kitFields}
      <div className="mt-2 flex min-h-6 items-center gap-2 px-2 text-xs text-muted-foreground">
        <span className="truncate">{t('Added by')} {addedBy} · {shortDate(task.created_at)}</span>
        {saved ? <span role="status" className="animate-tick ml-auto inline-flex items-center gap-1 rounded-md bg-ok-tint px-1.5 text-xs text-ok"><CheckIcon />{t('Saved')}</span> : null}
      </div>
    </aside>
  )

  const menu = (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('More actions')}><MoreIcon /></Button>} />
        <DropdownMenuContent align="end" className="min-w-64 whitespace-nowrap">
          <DropdownMenuItem onClick={() => navigate(`/tasks/${task.id}?all=1`)}>{t('All fields and attachments')}</DropdownMenuItem>
        {guest ? null : <DropdownMenuItem onClick={() => setHelping(true)}>{t('Ask for help')}</DropdownMenuItem>}
        {guest ? null : <DropdownMenuItem onClick={() => openPicker(t('Start'))}>{hinted(t('Set start date'), 'task.setStart')}</DropdownMenuItem>}
          {featureField && !guest ? <DropdownMenuItem onClick={() => openPicker(t('Feature'))}>{hinted(t('Change feature'), 'task.setFeature')}</DropdownMenuItem> : null}
          <DropdownMenuItem onClick={() => run('help.open')}>{hinted(t('Keyboard shortcuts'), 'help.open')}</DropdownMenuItem>
          {guest || !ownFeature ? null : requirementLines(ownFeature.description).map((line) => <DropdownMenuItem key={line.at} onClick={() => void facts.link(task.id, line.text).catch(() => {})}>{t('Link to requirement: {text}', { text: line.text })}</DropdownMenuItem>)}
        {guest || parent ? null : <DropdownMenuItem onClick={() => work.mark.mutate({ taskId: task.id, on: !isFeature }, { onError: (error) => toast.error(plainFailure(error)) })}>{isFeature ? t('Make it a task') : t('Make it a feature')}</DropdownMenuItem>}
          {guest ? null : <DropdownMenuItem onClick={() => setTemplate(draftFromTask(task, isFeature, children))}>{t('Save as template')}</DropdownMenuItem>}
          {guest || !(['owner', 'admin'].includes(work.workspace.role) || task?.creator_id === me) ? null : <DropdownMenuItem variant="destructive" onClick={() => void deleteIt().catch((error: Error) => toast.error(plainFailure(error)))}>{<TrashIcon />}{hinted(isFeature ? t('Delete feature, keep its tasks') : t('Move to trash'), 'task.trash')}</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>{helping ? <HelpRequestDialog taskIds={[task.id]} onClose={() => setHelping(false)} /> : null}{template ? <TemplateForm draft={template} onClose={() => setTemplate(undefined)} /> : null}
    </>
  )
  const title = (
    <h1 className="flex min-w-0 max-w-full items-start gap-2 font-semibold">
      <TitleArea data-keep-font-size aria-label={t('Title')} key={task.title} defaultValue={task.title} readOnly={guest} rows={1} className="min-w-0 flex-1 resize-none overflow-hidden field-sizing-content rounded-md bg-transparent outline-none hover:bg-hover focus-visible:shadow-focus" onKeyDown={(event) => {
            if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur() }
            // Esc puts the old title back and leaves the field; the blur then sees no change and saves nothing
            if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); event.currentTarget.value = task.title; event.currentTarget.blur() }
          }} onBlur={(event) => { const title = event.target.value.trim(); if (title && title !== task.title) {
            set({ title })
          } }} />
      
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
      <div key={item.id} role="row" onClick={() => navigate(`/work/${projectId}/${item.id}`)} className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2 border-b border-border px-2 py-1 hover:bg-hover">
        {guest ? <StatusButton status={statusOf(item, work.statuses)} /> : <StatusMenu task={item} statuses={work.statuses} onPick={(id) => void work.patch(item, { status_id: id })} />}
          <button type="button" className={cn('min-w-0 flex-1 line-clamp-2 wrap-anywhere rounded-sm py-1 text-left focus-visible:shadow-focus', 'strike-fade', statusOf(item, work.statuses) === 'done' && 'is-done text-muted-foreground')}>{item.title}</button>
            {late ? <StatusBadge kind="overdue">{t('Overdue')} {late} {late === 1 ? t('day') : t('days')}</StatusBadge> : null}
            {work.aiIds.has(item.id) ? <AiBadge /> : null}
            {item.sub_issue_count ? <span className="text-sm text-muted-foreground max-sm:hidden">{t('{sub_issue_closed_count} of {sub_issue_count}', { sub_issue_closed_count: item.sub_issue_closed_count, sub_issue_count: item.sub_issue_count })}</span> : null}
            {who ? <span className="inline-flex shrink-0" title={who}><Avatar name={who} /><span className="sr-only">{who}</span></span> : null}
            <span className="shrink-0 whitespace-nowrap text-sm tabular-nums text-muted-foreground">{shortDate(item.due_at)}</span>
            {linked.some((link) => link.task_id === item.id) ? <span className="max-sm:hidden ml-auto shrink-0 rounded-md bg-hover px-2 text-xs text-muted-foreground">{t('From the PRD')}</span> : null}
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
          {properties}
      </div>
      <div className={cn('grid min-w-0 max-w-full flex-1 grid-cols-1 items-start gap-6', !panel && 'xl:grid-cols-2')}>
        <div className={cn('flex min-w-0 flex-col gap-6', !panel && 'xl:col-start-1 xl:row-start-1')}>
          <Section title={t('Breakdown')} meta={feature.total > 0 && feature.done === feature.total ? t('All {n1} done', { n1: feature.total }) : t('{n1} open', { n1: feature.total - feature.done })} action={guest || proposing || !prd.open ? undefined : <Button variant="outline" onClick={() => setProposing(true)}>{t('Propose tasks')}</Button>}>
            <div role="table" className="min-w-0">{feature.children.filter((item) => statusOf(item, work.statuses) !== 'done').map(featureRow)}</div>
            {!children.length ? <p className="text-sm text-muted-foreground">{t('No tasks yet. Add one below, or press C.')}</p> : null}
          {feature.done ? <details className="group"><summary className="flex min-h-row cursor-pointer list-none items-center gap-3 border-b border-border px-2 text-muted-foreground"><ChevronRightIcon className="group-open:rotate-90" />{feature.done} {t('done')}</summary><div role="table" className="min-w-0">{feature.children.filter((item) => statusOf(item, work.statuses) === 'done').map(featureRow)}</div></details> : null}
            {guest ? null : <div><AddRow key={String(adding)} start={adding} onClose={() => setAdding(false)} label="New task" onAdd={(title, template) => void work.add(title, { parent_task_id: task.id }, false, template)} /></div>}
          </Section>
          <Meetings facts={facts.data} />
          {panel ? null : comments}
        </div>
        <div className={cn('min-w-0', panel && 'flex flex-col gap-6', !panel && 'max-xl:row-start-1 xl:border-l xl:border-border xl:pl-6')}>
          {descriptionSection}
          {panel ? comments : null}
        </div>
      </div>
    </div>
  ) : null

  const main = featurePage ?? (
    <div className={cn(column, 'flex-1')}>
      {title}
      {(panel && !feature) || inStrip ? properties : null}
      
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
      {descriptionSection}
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
      
      {comments}
    </div>
  )

  const project = projects?.find((item) => item.id === task.project_id)
  const identifier = taskIdentifier(task.id, project, task.number)
  const copy = <Button variant="ghost" size="icon" title={t('Copy link')} className="shrink-0" onClick={() => void navigator.clipboard.writeText(taskIdUrl(identifier, window.location.origin)).then(() => toast.success(t('Link copied.')), () => toast.error(t('Could not copy to the clipboard.')))}><ClipIcon /><span className="sr-only">{t('Copy link')}</span></Button>
  if (panel) {
    const ids = panel ? [...document.querySelectorAll<HTMLElement>('[role="row"][data-task-id]')].map((row) => row.dataset.taskId) : []
  const place = ids.indexOf(taskId)
  const actions = (
      <>
        <Button variant="ghost" size="icon" title={t('Open full page')} className="shrink-0 max-sm:hidden" onClick={() => navigate(`/work/${projectId}/${task.id}`)}><ExternalIcon /><span className="sr-only">{t('Open full page')}</span></Button>
        {panel && place >= 0 ? <span className="shrink-0 whitespace-nowrap text-sm tabular-nums text-muted-foreground max-sm:hidden">{t('{n1} of {n2}', { n1: place + 1, n2: ids.length })}</span> : null}
        {menu}
      </>
    )
  const chain: Link[] = []
    for (let at = parent, step = 0; at && step < 8; step += 1) {
      chain.unshift({ id: at.id, key: taskIdentifier(at.id, project, at.number), title: at.title })
      at = work.all.find((item) => item.id === at?.parent_task_id)
    }
    const crumb = panel ? <div className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground"><PanelCrumb project={project?.name} chain={chain} identifier={identifier} onOpen={(id) => (panel.onMove ? panel.onMove(id) : navigate(`/work/${projectId}/${id}`))} /></div> : undefined
    return <PanelShell label={isFeature ? t('Feature') : t('Task')} phone={phone} className="w-full min-w-0 flex-1" actions={<>{copy}{actions}</>} crumb={projectsQuery.isPending ? CRUMB_SKELETON : crumb} onClose={panel.onClose}>{main}{panel || feature ? null : properties}</PanelShell>
  }

  return (
    <PanelShell
      label={isFeature ? t('Feature') : t('Task')}
      className="w-full min-w-0 max-w-full flex-1"
      crumb={<Breadcrumb items={[{ label: work.project?.name ?? 'Project', to: workPage }, ...(parent ? [{ label: parent.title, to: `/work/${projectId}/${parent.id}` }] : isFeature && milestone ? [{ label: milestone.name, to: workPage }] : []), { label: task.title }]} />}
      actions={<>{copy}{feature && !guest ? <Button title={t('Add a task to this feature')} onClick={() => setAdding(true)}><PlusIcon />{t('New task')}</Button> : null}{menu}</>}
      onClose={() => navigate(workPage)}
    >
      <div className="flex min-w-0 max-w-full items-start gap-6 p-2">{main}{feature || inStrip ? null : properties}</div>
    </PanelShell>
  )
}

/** The title field: stops at the limit and counts the last 30 characters. */
function TitleArea(props: React.ComponentProps<'textarea'>) {
  const [n, setN] = useState(String(props.defaultValue ?? '').length)
  return (
    <>
      <textarea {...props} maxLength={TASK_TITLE_MAX} onInput={(event) => setN(event.currentTarget.value.length)} />
      {n >= TASK_TITLE_MAX - 30 ? <span className="block text-xs font-normal text-muted-foreground">{n}/{TASK_TITLE_MAX}</span> : null}
    </>
  )
}
