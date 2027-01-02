import { displayKitName } from '@/features/circleai/components/kitNames'
import { useEffect, useRef, useState } from 'react'
import { confirmAction } from '@/components/common/confirmAction'
import { useLabels } from '@/features/tasks/api/labels'
import { useProjectTaskFields } from '@/features/tasks/api/fields'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { taskIdentifier, type TaskPriority } from '@/features/tasks/api/models'
import { PRIORITY_ORDER, projectLabels } from '@/features/tasks/taskMeta'
import { usePanelMode } from '../planning/panelMode'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import { useCommand } from '@/shortcuts/useCommand'
import { toast } from 'sonner'
import { writeClipboard } from '@/lib/clipboard'
import { isTaskVersionConflict } from '@/features/tasks/api/conflicts'
import { Link, useParams, useSearchParams } from 'react-router'
import { cn } from 'cn'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Avatar, ViewSwitch } from '../components/labels'
import { ConditionChip, DisplayPanel, FeatureRow } from '../components/work'
import { GroupHeader, TableHeader, TaskRow, type RowAction } from '../components/lists'
import { TypeIcon } from '../components/TypeIcon'
import { PageTitle } from '../components/PageTitle'
import { LoadingText } from '@/components/ui/spinner'
import { Banner, EmptyState, ListSkeleton, LoadFailure } from '../components/states'
import { CheckIcon, ChevronDownIcon, CloseIcon, FilterIcon, MoreIcon, PlusIcon, SettingsIcon, TrashIcon } from '../shell/icons'
import { useRailWhile } from '../shell/panelRail'
import type { Template } from '../templates/builtin'
import { useTemplateChoices } from '../templates/saved'
import { ItemPage } from './ItemPage'
import { BoardView } from './BoardView'
import { AssignPicker, loadOf, LoadScopeContext, OwnerButton } from './AssignPicker'
import { BulkBar } from './BulkBar'
import { dropCaption, LaneHeader, laneOf, NO_OWNER } from './Lanes'
import { GroupMenu, groupTasks, nextGroup, ownerGroups, type GroupOptions } from './groupBy'
import { SearchPicker } from '@/components/common/SearchPicker'
import { LoadStrip, loadText, whoHint } from './LoadStrip'
import { matchesWho, parseWho, whoChipText } from './who'
import { useWorkload, type LoadEntry } from '../workload/api'
import { share } from '../workload/model'
import { TimelineView, ZoomBar } from './TimelineView'
import { useZoom } from './timeline'
import { linkChips } from './links'
import { useLinks, useProposed } from './useLinks'
import { descendantCounts, nestRows, useFolded, type NestedRow } from './nest'
import { currentPeriod, periodName } from '../planning/words'
import { useQueryClient } from '@tanstack/react-query'
import { usePlanning, useSave, type Move, type Objectives } from '../planning/api'
import { levelName } from '../planning/levels'
import { MovesBand, MovesChip, type MoveResult } from './MovesChip'
import { StatusMenu, useWork } from './useWork'
import { undoLastRemove, useUndoRemove } from './removeUndo'
import { countLine } from './counts'
import { DateWords } from '../home/MilestoneEdit'
import { useSavedViews, viewQuery } from './savedViews'
import { undoToast } from '../home/undoToast'
import { DUE, inView, matchesFilter, PRIORITY, SOURCE, VIEWS, type View } from './views'
import { estimateShortLabel } from '@/features/tasks/planningLib'
import { TASK_TITLE_MAX, useBulkTasks } from '@/features/tasks/api/tasks'
import { useCurrentUser } from '@/features/auth/api'
import { SelectionBar } from '../components/work'
import { buildWork, dateFromInput, dayMonth, overdueDays, PANEL, reason, shortDate, shownRow, statusOf, taskPoints, waitingFor, type Completed } from './work'
import { t, tn, lazy } from '@/features/circleai/i18n'
import type { CommandId } from '@/shortcuts/commands'

const WORK_GRID = 'grid-cols-(--work-columns)'
const COMPLETED: [Completed, string][] = lazy(() => ([['all', 'All'], ['week', t('Past week')], ['month', 'Past month'], ['none', t('None')]]))
const FIELDS = lazy(() => ({ status: 'Status', owner: t('Owner'), due: t('Due'), milestone: t('Milestone'), feature: t('Feature'), source: t('Source'), priority: t('Priority'), type: t('Type') } as const))
type Field = keyof typeof FIELDS

const count = (n: number, word: string) => tn(n, `{count} ${word}`, `{count} ${word}s`)

export function AddRow({ label, onAdd, start = false, onClose, inColumn = false }: { label: string; inColumn?: boolean; onAdd: (title: string, template?: Template, type?: string) => void; start?: boolean; onClose?: () => void }) {
  const [open, setOpen] = useState(start)
  const [template, setTemplate] = useState('')
  const [severity, setSeverity] = useState('')
  const [type, setType] = useState('Task')
  const [typed, setTyped] = useState(0)
  const projectId = useParams().projectId ?? ''
  const choices = useTemplateChoices(label === 'New feature' ? 'feature' : 'task', projectId)
  const { workspace } = useWorkspace()
  const fields = useProjectTaskFields(workspace.id, projectId)
  const picked = choices.find((choice) => choice.name === template)
  // a Bug template carries a Severity value; a project without the field skips it
  const typeField = (fields.data ?? []).find((field) => field.name.toLowerCase() === 'type')
  const severityField = picked?.values?.Severity ? (fields.data ?? []).find((field) => field.name.toLowerCase() === 'severity') : undefined
  const severityValue = severityField ? severity || picked?.values?.Severity : undefined
  if (!open) return <Button variant="ghost" className="ml-12 min-h-row text-muted-foreground" onClick={() => setOpen(true)}><PlusIcon />{t(label)}</Button>
  return (
    <form className={cn('@container flex w-full flex-wrap items-center gap-2', inColumn ? 'rounded-lg border border-border bg-surface p-2' : 'min-h-row border-b border-border pl-12')} onSubmit={(event) => { event.preventDefault(); const field = event.currentTarget.elements.namedItem('title') as HTMLInputElement; if (field.value.trim()) onAdd(field.value.trim(), picked && severity && severityField ? { ...picked, values: { ...picked.values, Severity: severity } } : picked, typeField ? type : undefined); setTemplate(''); setSeverity(''); field.value = ''; setTyped(0); field.focus() }}>
      <Input name="title" maxLength={TASK_TITLE_MAX} onInput={(event) => setTyped(event.currentTarget.value.length)} className="w-full max-sm:min-h-11" aria-label={t(label)} placeholder={t(label)} autoFocus onKeyDown={(event) => event.key === 'Escape' && (setOpen(false), onClose?.())} />
        {typed >= TASK_TITLE_MAX - 30 ? <span className="text-xs text-muted-foreground">{typed}/{TASK_TITLE_MAX}</span> : null}
      {label === 'Add line' ? null : (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button type="button" variant="outline" size="sm" className="min-w-32 shrink-0 font-normal max-sm:min-h-11" aria-label={t('Template: {n1}', { n1: template || t('none') })} />}>
            {template || t('Template')}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-auto min-w-45">
            <DropdownMenuItem onClick={() => setTemplate('')}>{t('None')}</DropdownMenuItem>
            {choices.map((choice) => (
              <DropdownMenuItem key={choice.name} aria-label={choice.name} data-selected={choice.name === template || undefined} className="data-selected:bg-accent" onClick={() => { setTemplate(choice.name); setSeverity('') }}>
                <span className="flex flex-col"><span>{choice.name}</span><span className="text-xs text-muted-foreground">{choice.fills}</span></span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {typeField ? (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button type="button" variant="outline" size="sm" className="font-normal max-sm:min-h-11" aria-label={t('Type: {n1}', { n1: type })} />}>
            <TypeIcon type={type} />
            {type}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-auto min-w-40">
            {(typeField.options ?? []).map((option) => (
              <DropdownMenuItem key={option.id} data-selected={option.name === type || undefined} className="data-selected:bg-accent" onClick={() => setType(option.name)}>
                <TypeIcon type={option.name} />
                {option.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {severityField && severityValue ? (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button type="button" variant="outline" size="sm" className="font-normal max-sm:min-h-11" aria-label={t('Severity: {n1}', { n1: severityValue })} />}>
            {severityValue}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-auto min-w-45">
            {severityField.options.map((option) => (
              <DropdownMenuItem key={option.id} className="data-selected:bg-accent data-selected:font-medium" data-selected={option.name === severityValue || undefined} onClick={() => setSeverity(option.name)}>
                {option.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      <Button type="submit" size="sm" className="max-sm:min-h-11">{t('Add')}</Button>
        <span className="ml-auto hidden text-xs text-muted-foreground @xs:inline">{t('Enter to create more')}</span>
    </form>
  )
}

/** Work-list-1440: milestones, their features and the tasks that stand alone. */
const VERB_KEYS: Record<string, CommandId> = lazy(() => ({ [t('Status')]: 'task.setStatus', [t('Owner')]: 'task.setAssignee', [t('Priority')]: 'task.setPriority', [t('Labels')]: 'task.setLabels', [t('Due')]: 'task.setDueDate' } as Record<string, CommandId>))

/** C305: rows a group shows before its n more button. */
const ROW_CAP = 25

export function WorkPage() {
  const { projectId = '' } = useParams()
  const work = useWork(projectId)
  const undoRemove = useUndoRemove(work.workspace.id)
  const [folded, fold] = useFolded(projectId)
  const [toggled, toggle] = useFolded(projectId, 'toggled')
  const [adding, setAdding] = useState<string>()
  const [params, setParams] = useSearchParams()
  // tasks carry no key result link, so the chip only says where the person came from
  const resultId = params.get('result')
  const planningKey = ['circleai', 'planning', work.workspace.id, `objectives?period=${currentPeriod(new Date())}`]
  const objectives = usePlanning<Objectives>(work.workspace.id, planningKey[3] as string, work.workspace.role !== 'guest').data
  const results: MoveResult[] = objectives?.objectives?.flatMap((item) => item.key_results.map((result) => ({ ...result, group: `${periodName(objectives?.period ?? '')}, ${levelName(item, objectives?.teams)}`, objective: item.name }))) ?? []
  const resultName = results.find((item) => item.id === resultId)?.name
  const saveLink = useSave(work.workspace.id)
  const queryClient = useQueryClient()
  const movedBy = (kind: Move['kind'], id: string) => results.find((result) => result.moves?.some((move) => move.kind === kind && move.ref_id === id && move.project_id === projectId))
  // the chip changes at once; the page's own refetch after the save catches up
  const link = (kind: Move['kind'], id: string, name: string, to: string | null) => {
    queryClient.setQueryData<Objectives>(planningKey, (old) => old && { ...old, objectives: old.objectives.map((item) => ({ ...item, key_results: item.key_results.map((result) => {
      const rest = (result.moves ?? []).filter((move) => !(move.kind === kind && move.ref_id === id))
      return { ...result, moves: result.id === to ? [...rest, { kind, ref_id: id, project_id: projectId, name, done: 0, total: 0 }] : rest }
    }) })) })
    saveLink.mutate({ path: 'moves', body: { kind, ref_id: id, project_id: projectId, key_result_id: to } })
  }
  const chip = (kind: Move['kind'], id: string, name: string, empty?: string) => work.workspace.role === 'guest' ? undefined : (
    <MovesChip label={name} empty={empty} current={movedBy(kind, id)} results={results} onPick={(to) => link(kind, id, name, to)} />
  )
  // C52: the filters and the completed window live in the URL, so a reload or a shared link shows the same list
  const filter: Partial<Record<Field, string>> = Object.fromEntries(Object.keys(FIELDS).flatMap((key) => (params.get(key) ? [[key, params.get(key)!]] : [])))
  const setFilter = (next: Partial<Record<Field, string>> | ((old: Partial<Record<Field, string>>) => Partial<Record<Field, string>>)) => setParams((old) => {
    const value = typeof next === 'function' ? next(filter) : next
    for (const key of Object.keys(FIELDS)) { if (value[key as Field]) old.set(key, value[key as Field]!); else old.delete(key) }
    return old
  }, { replace: true })
  const [display, setDisplay] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const saved = useSavedViews(projectId)
  const [saving, setSaving] = useState<{ id?: string; name: string }>()
  // shortcut: read once per mount, a resize across 1024 px keeps the old anchor until the next render of this page
  const desktop = typeof window.matchMedia !== 'function' || window.matchMedia('(min-width: 1024px)').matches
  const completed = (COMPLETED.some(([id]) => id === params.get('done')) ? params.get('done') : 'week') as Completed
  const setCompleted = (value: Completed) => setParams((old) => { if (value === 'week') old.delete('done'); else old.set('done', value); return old }, { replace: true })
  const [emptyGroups, setEmptyGroups] = useState(true)
  const links = useLinks(work.workspace.id, work.all, work.statuses)
  const [hidden, setHidden] = useState<string[]>([])
  const today = new Date().toLocaleDateString('en-CA')
  const [zoom, setZoom] = useZoom()
  const [showLinks, setShowLinks] = useState(false)
  const [jump, setJump] = useState(0)
  const proposed = useProposed(work.workspace.id, params.get('view') === 'timeline' ? projectId : '')
  // C does what the header's "New task" does: the quick row in this project, with its templates
  useCommand('task.create', () => setParams((old) => { old.set('new', 'task'); return old }), { enabled: work.workspace.role !== 'guest' })
  const milestoneId = params.get('milestone')
  const milestoneName = work.milestones.find((m) => m.id === milestoneId)?.name
  const groups = buildWork(work.all, work.featureIds, work.milestones, work.statuses, today, work.featureCounts).filter((group) => !milestoneId || group.milestone?.id === milestoneId)
  const current = groups.find((group) => group.milestone && group.done < group.total) ?? groups[0]
  const open = (id: string, byDefault: boolean) => byDefault !== toggled.has(id)
  const picked = params.get('task')
  const allLabels = useLabels(work.workspace.id).data ?? []
  const addLabel = (labelId: string) => {
    const chosen = work.all.filter((item) => ticked.has(item.id))
    for (const task of chosen) void work.patch(task, { label_ids: [...new Set([...(task.label_ids ?? []), labelId])] })
    undoToast(tn(chosen.length, 'Updated {count} task', 'Updated {count} tasks'), () => chosen.forEach((task) => void work.patch(task, { label_ids: task.label_ids ?? [] })))
    setTicked(new Set())
  }
  const deleteTasks = async (chosen: TaskRecord[]) => {
    const chosenIds = new Set(chosen.map((task) => task.id))
    // C43: at once with an Undo; ask only above 5 tasks or when some have sub-tasks
    const kids = work.all.filter((item) => chosenIds.has(item.parent_task_id ?? '') && !chosenIds.has(item.id)).length
    if (chosen.length > 5 || kids > 0) {
      const description = kids > 0 ? t('{n1} tasks and their {n2} sub-tasks are deleted.', { n1: chosen.length, n2: kids }) : t('They move to the trash.')
      if (!(await confirmAction({ title: t('Delete {n1} tasks?', { n1: chosen.length }), description, confirmLabel: t('Delete'), danger: true }))) return
    }
    await Promise.all(chosen.map((task) => work.remove(task).then(() => { if (task.id === picked) closePeek(picked) })))
    undoRemove(chosen.map((task) => task.id), chosen[0]?.title)
  }
  const deleteTicked = async () => {
    await deleteTasks(work.all.filter((item) => ticked.has(item.id)))
    setTicked(new Set())
  }
  const priorityNames: Record<TaskPriority, string> = { none: t('No priority'), low: t('Low'), medium: t('Medium'), high: t('High'), urgent: t('Urgent') }
  const overlay = usePanelMode() === 'overlay'
  useRailWhile(Boolean(picked))
  // the keyboard cursor: J/K and the arrows move it over the rows on screen, X ticks it, Enter or O opens it
  const [cursor, setCursor] = useState<string>()
  const moveCursor = (step: 1 | -1) => {
    const rows = [...document.querySelectorAll<HTMLElement>('[role="table"] [role="row"][data-task-id]')]
    if (rows.length === 0) return
    const at = rows.findIndex((row) => row.dataset.taskId === cursor)
    const next = rows[at === -1 ? (step === 1 ? 0 : rows.length - 1) : Math.min(rows.length - 1, Math.max(0, at + step))]!
    setCursor(next.dataset.taskId)
    next.scrollIntoView?.({ block: 'nearest' })
  }
  const onCursor = !picked
  useCommand('list.down', onCursor ? () => moveCursor(1) : null)
  useCommand('list.downArrow', onCursor ? () => moveCursor(1) : null)
  useCommand('list.up', onCursor ? () => moveCursor(-1) : null)
  useCommand('list.upArrow', onCursor ? () => moveCursor(-1) : null)
  useCommand('list.select', onCursor && cursor ? () => { setSelecting(true); tick(cursor) } : null)
  const openCursor = onCursor && cursor ? () => { const task = work.all.find((item) => item.id === cursor); if (task) openTask(task) } : null
  useCommand('list.undo', undoLastRemove)
  useCommand('list.open', openCursor)
  useCommand('list.openEnter', openCursor)
  // closing replaces the entry the open pushed, so Back leaves the list; the row that opened it gets focus again
  const closePeek = (id: string) => {
    setParams((old) => { old.delete('task'); return old }, { replace: true })
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[role="row"][data-task-id="${id}"]`)?.focus())
  }
  const openTask = (task: TaskRecord) => setParams((old) => { old.set('task', task.id); return old })
  const choices: Record<Field, [string, string][]> = {
    status: work.statuses.map((status) => [status.id, displayKitName(status.name)]),
    owner: work.members.map((member) => [member.id, member.name]),
    milestone: work.milestones.map((milestone) => [milestone.id, milestone.name]),
    due: DUE,
    feature: [['none', t('No feature')], ...work.all.filter((task) => work.featureIds.has(task.id)).map((task): [string, string] => [task.id, task.title])],
    source: SOURCE,
    priority: PRIORITY,
    type: work.typeOptions.map((option): [string, string] => [option.name, option.name]),
  }
  const me = useCurrentUser().data?.id ?? ''
  // The Who filter is in the URL (?who=id,id) so a link shares the view; kept holds cards just re-assigned.
  const who = parseWho(params.get('who'), me)
  const [kept, setKept] = useState<ReadonlySet<string>>(new Set())
  const setWho = (ids: string[]) => {
    setKept(new Set())
    setParams((old) => { if (ids.length) old.set('who', ids.join(',')); else old.delete('who'); return old }, { replace: true })
  }
  const toggleWho = (id: string) => setWho(who.has(id) ? [...who].filter((one) => one !== id) : [...who, id])
  const mine = who.size === 1 && who.has(me)
  const toggleMine = () => setWho(mine ? [] : ['me'])
  const preset = (params.get('show') ?? 'all') as View
  const [selecting, setSelecting] = useState(false)
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set())
  useCommand('list.clearSelection', selecting || ticked.size ? () => { setSelecting(false); setTicked(new Set()) } : null)
  const bulk = useBulkTasks(work.workspace.id)
  const filtered = Object.keys(filter).length > 0 || preset !== 'all' || who.size > 0
  const matches = (task: TaskRecord) => kept.has(task.id) || (matchesWho(task, who) && matchesFilter(task, filter, work.aiIds, work.statuses, today, work.typeOf(task)) && inView(task, preset, me, work.statuses, today))
  const hiddenCount = work.all.filter((task) => matches(task) && !shownRow(task, completed, work.statuses, today)).length
  const hiddenLine = countLine(work.all.filter((task) => matches(task) && shownRow(task, completed, work.statuses, today)).length, hiddenCount)
  const listed = (task: TaskRecord) => shownRow(task, completed, work.statuses, today) && matches(task)
  // A group whose last task was just completed stays 2 s so the rows below do not jump under the pointer.
  const groupFinished = (group: (typeof groups)[number]) =>
    group.total > 0 && group.done === group.total && !group.tasks.filter(listed).length && !group.features.some((feature) => feature.children.some(listed))
  const finishedKey = groups.filter(groupFinished).map((group) => group.milestone?.id ?? 'none').join()
  const [hold, setHold] = useState<ReadonlySet<string>>(new Set())
  const prevFinished = useRef<string[] | null>(null)
  useEffect(() => {
    if (work.loading) return
    const now = finishedKey ? finishedKey.split(',') : []
    const fresh = prevFinished.current ? now.filter((id) => !prevFinished.current?.includes(id)) : []
    prevFinished.current = now
    if (!fresh.length) return
    setHold((old) => new Set([...old, ...fresh]))
    window.setTimeout(() => setHold((old) => new Set([...old].filter((id) => !fresh.includes(id)))), 2000)
  }, [finishedKey, work.loading])
  const shows = (name: string) => !hidden.includes(name)
  const guest = work.workspace.role === 'guest'

  const tick = (id: string) => setTicked((ids) => { const next = new Set(ids); if (!next.delete(id)) next.add(id); return next })
  const row = ({ task, depth, foldable, parent }: NestedRow, indent: boolean) => {
    const late = overdueDays(task, work.statuses, today)
    const status = statusOf(task, work.statuses)
    return (
      <TaskRow key={task.id} rowId={task.id} cursor={cursor === task.id} depth={depth} fold={foldable ? { open: !folded.has(task.id), onToggle: () => fold(task.id) } : undefined} actions={guest ? undefined : [[t('Open'), () => openTask(task), 'list.open'], [t('Mark done'), () => { const done = work.statuses.find((status) => status.category === 'completed'); if (done) void work.patch(task, { status_id: done.id }) }],
          ...verbs((body) => void work.patch(task, body), (id) => void work.patch(task, { label_ids: [...new Set([...(task.label_ids ?? []), id])] })).map(([label, items]): RowAction => [label, items, VERB_KEYS[label]]),
          [t('Copy link'), () => void writeClipboard(`${window.location.origin}/projects/${projectId}/work?task=${task.id}`).then(() => toast.success(t('Link copied')))],
          [t('Delete'), () => void deleteTasks([task]), undefined, true]]} selected={picked === task.id} grid={WORK_GRID} indent={indent} onOpen={() => (selecting ? tick(task.id) : openTask(task))}
        ticked={selecting ? ticked.has(task.id) : undefined} onTick={() => tick(task.id)}
        leading={guest ? undefined : <StatusMenu task={task} statuses={work.statuses} onPick={(id) => void work.patch(task, { status_id: id })} />}
        task={{ ...linkChips(links, task.id), title: task.title, type: work.typeOf(task) ?? undefined, severity: work.severityOf(task), labels: work.labelsOf(task), note: work.private[task.id], ai: work.aiIds.has(task.id), status, owner: shows(t('Owner')) ? work.nameOf(task) : undefined, due: shows(t('Due')) && task.due_at ? dayMonth(task.due_at) : '', overdue: late ? t('Overdue {late}d', { late }) : undefined, badge: status === 'blocked' ? 'blocked' : undefined, subtasks: shows(t('Sub-tasks')) ? subtaskText(task) : undefined, parent: parent ? `${taskIdentifier(parent.id, work.project, parent.number)} ${parent.title}` : undefined }} />
    )
  }

  const view = params.get('view') ?? 'list'
  // C46: the owner picker of a card, Mine, and who has room this week (leads see numbers, other members words)
  const [assigning, setAssigning] = useState<string>()
  const [wide, setWide] = useState(false)
  useCommand('board.mine', toggleMine, { enabled: view === 'board' })
  const manager = work.workspace.role === 'owner' || work.workspace.role === 'admin'
  // an edit changes the key, so the strip refetches past the service's 30 s cache and keeps the old numbers meanwhile
  const rev = String(Array.from(work.all.map((task) => `${task.id}${task.assignee_ids}${task.estimate}${task.due_at}${task.status_id}`).join()).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) | 0, 0))
  // numbers cover this project, as on Home; a manager can widen them to every project
  const loadScope = !projectId || (manager && wide) ? 'all' : 'project'
  const load = useWorkload(work.workspace.id, { period: 'week', from: '', project_id: loadScope === 'all' ? '' : projectId, team: '', rev, touched: projectId }, !guest)
  const loads = new Map((load.data?.members ?? []).map((member) => [member.user.id, loadOf(member)]))
  const whoName = (id: string) => (id === NO_OWNER ? t('Unassigned') : work.members.find((member) => member.id === id)?.name ?? '')
  const openCount = (id: string) => work.all.filter((task) => !work.featureIds.has(task.id) && statusOf(task, work.statuses) !== 'done' && (id === NO_OWNER ? !task.assignee_ids?.length : task.assignee_ids?.includes(id))).length
  const whoOptions = [
    ...work.members.filter((member) => member.id === me).map((member) => ({ id: member.id, name: t('Me') })),
    { id: NO_OWNER, name: t('Unassigned') },
    ...work.members.filter((member) => member.id !== me).map((member) => ({ id: member.id, name: member.name })),
  ].map(({ id, name }) => {
    const entry = (load.data?.members ?? []).find((one) => one.user.id === id)
    const text = entry ? ` · ${loadText(entry, manager, me).text}` : ''
    return { value: id, label: name, keywords: [whoName(id)], icon: id === NO_OWNER ? undefined : <Avatar name={whoName(id)} tint />, hint: whoHint(t('{n} open', { n: openCount(id) }), text, loadScope, entry?.uncounted) }
  })
  // numbers only: captions and the toast need them, a band-only teammate has none
  const numeric = new Map((load.data?.members ?? []).flatMap((member): [string, { load: number; capacity: number; uncounted?: number }][] => (member.load !== undefined && member.capacity !== undefined ? [[member.user.id, { load: member.load, capacity: member.capacity, uncounted: member.uncounted }]] : [])))
  const unit = load.data?.unit ?? 'points'
  // shortcut: a band-only teammate sorts by a fixed share, replace when the service sends points
  const fullness = (m: LoadEntry) => (m.load !== undefined && m.capacity !== undefined ? share(m.load, m.capacity) : { over: 110, near: 60, free: 0 }[m.band ?? 'free'])
  const stripMembers = (load.data?.members ?? []).filter((member) => work.members.some((one) => one.id === member.user.id)).sort((a, b) => fullness(b) - fullness(a))
  // Undo for 5 seconds, no accept step; over capacity only warns (the picker row says by how much)
  const assign = (task: TaskRecord, id: string | null, status?: string) => {
    const old = task.assignee_ids ?? []
    if ((id ? [id] : []).join() === old.join()) return
    setKept((old) => new Set(old).add(task.id))
    const known = id ? numeric.get(id) : undefined
    const after = known ? known.load + (task.estimate ?? 1) : 0
    const over = known?.capacity !== undefined && (manager || id === me) && after > known.capacity
    const name = work.members.find((member) => member.id === id)?.name ?? ''
    void work.patch(task, { assignee_ids: id ? [id] : [], ...(status ? { status_id: status } : {}) })
    undoToast(id ? t('Assigned to {name}.', { name }) : t('Owner removed.'), () => void work.patch(task, { assignee_ids: old, ...(status ? { status_id: task.status_id } : {}) }), 5000, who.size ? { label: id ? t("Show {name}'s tasks", { name }) : t('Show unowned tasks'), run: () => setWho([id ?? NO_OWNER]) } : undefined, over ? t('{name} is over capacity.', { name }) : undefined)
  }
  // C56: the same group key means Owner on every view; List also has Milestone and None, Timeline only None
  const groupOptions: GroupOptions = view === 'board' ? [['status', t('Status')], ['owner', t('Owner')]]
    : view === 'timeline' ? [['none', t('None')], ['owner', t('Owner')]]
      : [['milestone', t('Milestone')], ['owner', t('Owner')], ['status', t('Status')], ['none', t('None')]]
  const groupId = groupOptions.find(([id]) => id === params.get('group'))?.[0] ?? groupOptions[0]![0]
  const setGroup = (id: string) => setParams((old) => { if (id === groupOptions[0]![0]) old.delete('group'); else old.set('group', id); return old })
  useCommand('board.group', () => setGroup(nextGroup(groupOptions, groupId)))
  const byOwner = groupId === 'owner'
  // C56: a dot on Display when a setting is not the default, and one button to put them all back
  const displayChanged = completed !== 'week' || groupId !== groupOptions[0]![0] || !emptyGroups || showLinks || hidden.length > 0
  const resetDisplay = () => {
    setParams((old) => { old.delete('group'); old.delete('done'); return old }, { replace: true })
    setEmptyGroups(true)
    setHidden([])
    setShowLinks(false)
  }
  const every = groups.flatMap((group) => [...group.features.flatMap((feature) => feature.children), ...group.tasks])
  const leaves = every.filter(listed)
  // Group by Owner: one block per person, the workload on the header line
  const flatGroups = view !== 'list' || groupId === 'milestone' ? undefined
    : groupId === 'none' ? [{ id: 'all', name: '', tasks: leaves }]
      : groupTasks(groupId as 'owner' | 'status', leaves, work.members, work.statuses)
  const openFor = (id: string) => work.all.filter((task) => !work.featureIds.has(task.id) && task.assignee_ids[0] === id && statusOf(task, work.statuses) !== 'done').length
  const features = groups.flatMap((group) => group.features.map((feature): [string, string] => [feature.task.id, feature.task.title]))
  const counted = (view: View) => every.filter((task) => shownRow(task, completed, work.statuses, today) && inView(task, view, me, work.statuses, today)).length
  const change = (body: { status_id?: string; assignee_ids?: string[]; due_at?: string | null; parent_task_id?: string | null; milestone_id?: string | null; priority?: TaskPriority }) => {
    const chosen = work.all.filter((task) => ticked.has(task.id))
    // C54: a bulk change says what it did and keeps the old values for Undo
    const before = chosen.map((task) => [task, Object.fromEntries(Object.keys(body).map((key) => [key, (task as unknown as Record<string, unknown>)[key]]))] as const)
    bulk.mutate(chosen.map((task) => ({ id: task.id, expected_version: task.version, ...body })), {
      onSuccess: (page) => {
        setTicked(new Set())
        // Undo sends the old values on top of the versions the bulk write returned (the old ones would be a silent 409)
        undoToast(tn(chosen.length, 'Updated {count} task', 'Updated {count} tasks'), () => before.forEach(([task, old]) => {
          const fresh = page.items.find((item) => item.id === task.id) ?? task
          work.patch(fresh, old as Parameters<typeof work.patch>[1]).catch((error) => {
            if (isTaskVersionConflict(error)) toast.error(t('Not saved. {n1}', { n1: reason(error) }))
          })
        }))
      },
      onError: (error) => toast.error(t('Not saved. {n1}', { n1: reason(error) })),
    })
  }
  const inDays = (days: number) => dateFromInput(new Date(Date.parse(today) + days * 86_400_000).toISOString().slice(0, 10))
  // the same five verbs for a selection (select bar) and for one row (its menu)
  const verbs = (change: (body: { status_id?: string; assignee_ids?: string[]; due_at?: string | null; parent_task_id?: string | null; milestone_id?: string | null; priority?: TaskPriority }) => void, addLabel: (id: string) => void): [string, [string, () => void][]][] => [
    ['Status', work.statuses.map((status): [string, () => void] => [displayKitName(status.name), () => change({ status_id: status.id })])],
          [t('Owner'), [[t('No owner'), () => change({ assignee_ids: [] })], ...work.assignable.map((member): [string, () => void] => [member.name, () => change({ assignee_ids: [member.id] })])]],
          [t('Labels'), projectLabels(allLabels, projectId).map((label): [string, () => void] => [displayKitName(label.name), () => addLabel(label.id)])], [t('Priority'), PRIORITY_ORDER.map((level): [string, () => void] => [priorityNames[level], () => change({ priority: level })])], [t('Due'), [[t('Today'), () => change({ due_at: inDays(0) })], ['Tomorrow', () => change({ due_at: inDays(1) })], ['In 1 week', () => change({ due_at: inDays(7) })], [t('No date'), () => change({ due_at: null })]]]
  ]
  // every level below counts, so a parent reads the same whether or not its children are on screen
  const counts = descendantCounts(work.all, (item) => statusOf(item, work.statuses) === 'done')
  const subtaskText = (task: TaskRecord) => {
    const below = counts.get(task.id) ?? { done: task.sub_issue_closed_count, total: task.sub_issue_count }
    return below.total ? t('{done} of {total} sub-tasks', below) : undefined
  }
  const conditions = (task: TaskRecord) => {
    const late = overdueDays(task, work.statuses, today)
    return { status: statusOf(task, work.statuses), overdue: late ? t('Overdue {late}', { late: tn(late, '{count} day', '{count} days') }) : undefined }
  }

  // the header's "New task" button (AppShell) opens this row at the top of the current milestone
  const fromHeader = !guest && params.get('new') === 'task'
  const inGroup = view === 'list' && work.all.length > 0 && current !== undefined
  const headerRow = <AddRow start label="New task" onClose={() => setParams((old) => { old.delete('new'); return old })} onAdd={(title, template, type) => void work.add(title, { milestone_id: current?.milestone?.id }, false, template, type)} />

  const missing = (work.error as { status?: number } | null)?.status === 404
  const body = () => {
    if (missing) return <EmptyState locked title={t('This project does not exist or you cannot see it')} action={<Button variant="outline" render={<Link to="/projects" />} nativeButton={false}>{t('Projects')}</Button>} />
    if (work.failed) return <LoadFailure error={work.error ?? new Error()} onRetry={work.failed} lead={t('Your changes are safe.')} />
    if (work.loading) return <ListSkeleton bar="py-2" />
    if (!work.all.length && fromHeader) return null // the header row is the add row
    if (!work.all.length && adding !== 'empty') {
      return <EmptyState art hint={guest ? undefined : t('Press C to create a task.')} title={t('No work yet')} sentence={work.aiOff ? t('Add a task or a feature.') : t('Add a task or a feature, or record a meeting and CircleAI adds the tasks people take on.')} />
    }
    if (view === 'board') {
      // C56: Owner in Display turns the board into one lane per person, the unowned tasks on top
      const keptOwners = new Set(work.all.filter((task) => kept.has(task.id)).flatMap((task) => (task.assignee_ids?.length ? task.assignee_ids : [NO_OWNER])))
    const people = byOwner ? work.members.filter((member) => (!who.size || who.has(member.id) || keptOwners.has(member.id))) : []
      const ids = new Set(people.map((member) => member.id))
      const laneFor = (task: TaskRecord) => {
        const id = task.assignee_ids?.find((one) => who.has(one)) ?? laneOf(task)
        return ids.has(id) ? id : NO_OWNER
      }
      const lanes = byOwner ? [...(who.size && !who.has(NO_OWNER) && !keptOwners.has(NO_OWNER) ? [] : [{ id: NO_OWNER, name: undefined as string | undefined }]), ...people].map(({ id, name }) => ({
        id,
        header: (folded: boolean, toggle: () => void) => <LaneHeader name={name} tasks={leaves.filter((task) => laneFor(task) === id)} load={numeric.get(id)} unit={unit} numbers={manager || id === me} folded={folded} onToggle={toggle} />,
      })) : undefined
      return (
        <BoardView lanes={lanes} laneOf={lanes ? laneFor : undefined} dropNote={(task, id) => dropCaption({ task, toId: id, members: work.members, loads: numeric, unit, numbers: manager, me })} onToggle={guest ? undefined : tick} ticked={selecting ? ticked : undefined} onTick={selecting ? tick : undefined} statuses={work.statuses} tasks={leaves} ownerSlot={guest || !shows(t('Owner')) ? undefined : (task) => <AssignPicker task={task} members={work.members.filter((member) => work.assignable.some((one) => one.id === member.id) || task.assignee_ids?.includes(member.id))} loads={loads} unit={unit} numbers={manager} me={me} onAssign={(id) => assign(task, id)} open={assigning === task.id} onOpenChange={(open) => setAssigning(open ? task.id : undefined)} trigger={<OwnerButton name={work.nameOf(task)} />} />} onAssign={guest ? undefined : (task) => setAssigning(task.id)} older={every.filter((task) => matches(task) && !shownRow(task, completed, work.statuses, today)).length} onOlder={() => setCompleted('all')} emptyColumns={emptyGroups} onOpen={openTask}
          card={(task) => {
            const feature = work.all.find((item) => item.id === task.parent_task_id)?.title ?? work.milestones.find((item) => item.id === task.milestone_id)?.name
            return { ...linkChips(links, task.id), title: task.title, type: work.typeOf(task) ?? undefined, severity: work.severityOf(task), labels: work.labelsOf(task), ai: work.aiIds.has(task.id), ...conditions(task), waiting: conditions(task).status === 'blocked' ? waitingFor(task.description) : undefined, owner: shows(t('Owner')) ? work.nameOf(task) : undefined, feature, due: shows(t('Due')) ? shortDate(task.due_at) : undefined, points: task.estimate == null ? undefined : estimateShortLabel(task.estimate), subtasks: shows(t('Sub-tasks')) ? subtaskText(task) : undefined,  }
          }}
          onMove={guest ? undefined : (task, id, laneId) => {
          if (laneId !== undefined && laneId !== (lanes ? laneFor(task) : undefined)) assign(task, laneId === NO_OWNER ? null : laneId, id !== task.status_id ? id : undefined)
          else void work.patch(task, { status_id: id })
        }}
          onAdd={guest ? undefined : (id) => setAdding(t('status {id}', { id }))}
          adding={(id) => adding === t('status {id}', { id }) ? <AddRow start inColumn label="New task" onClose={() => setAdding(undefined)} onAdd={(title, template, type) => void work.add(title, { status_id: id }, false, template, type)} /> : null} />
      )
    }
    if (view === 'timeline') return <TimelineView groups={byOwner ? ownerGroups(leaves, work.members, work.statuses) : groups} only={who.size ? new Set(every.filter(matches).map((task) => task.id)) : undefined} today={today} zoom={zoom} jump={jump} proposed={proposed} onOpen={openTask} links={showLinks ? links : []} ticked={selecting ? ticked : undefined} onTick={tick}
      info={(task) => ({ status: statusOf(task, work.statuses), late: overdueDays(task, work.statuses, today), owner: work.nameOf(task), ai: work.aiIds.has(task.id) })} />
    if (!work.all.length) return <AddRow start label="New task" onAdd={(title, template, type) => void work.add(title, {}, false, template, type)} />
    return (
      <div role="table" aria-label={t('Work')} onKeyDown={(event) => {
            // Right opens and Left closes the focused row, as in Linear
            const rowEl = event.target as HTMLElement
            if (rowEl.getAttribute('role') !== 'row' || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return
            const chevron = rowEl.querySelector<HTMLButtonElement>('button[data-fold]')
            if (chevron && chevron.getAttribute('aria-expanded') === String(event.key === 'ArrowLeft')) { event.preventDefault(); chevron.click() }
          }}>
        <TableHeader narrowHidden={[2, 4]} className={cn(WORK_GRID, 'max-md:hidden')} columns={['', t('Name'), <span key="owner">{t('Owner')}</span>, t('Due'), t('Progress')]} />
        {flatGroups ? flatGroups.map((group) => {
            const left = group.tasks.filter((task) => statusOf(task, work.statuses) !== 'done')
            const id = `${groupId}:${group.id}`
            return (
              <div key={id} role="rowgroup">
                {groupId === 'none' ? null : <GroupHeader grid="grid-cols-(--group-columns)" name={group.name} icon={byOwner && group.id !== NO_OWNER ? <Avatar name={group.name} /> : undefined} meta={t('{open} open, {overdue} overdue, {points}', {
                      points: estimateShortLabel(taskPoints(left, work.statuses)), open: left.length, overdue: left.filter((task) => overdueDays(task, work.statuses, today)).length })} open={filtered || open(id, true)} onToggle={() => toggle(id)} done={group.tasks.length - left.length} total={group.tasks.length} />}
                {filtered || open(id, true) ? group.tasks.map((task) => row({ task, depth: 0, foldable: false }, false)) : null}
              </div>
            )
          }) : groups.map((group) => {
          const features = group.features.filter((feature) => !filtered || feature.children.some(listed))
          const alone = group.tasks.filter(listed)
          const empty = !features.length && !alone.length
          if (filtered && (empty || (filter.milestone && group.milestone?.id !== filter.milestone))) return null
          // a finished milestone is folded away until the Completed setting asks for done work
          const id = group.milestone?.id ?? 'none'
          if (((empty && !emptyGroups) || groupFinished(group)) && !hold.has(id)) return null
          const groupOpen = filtered || open(id, group === current)
          const parts = [group.features.length ? count(group.features.length, 'feature') : '', group.tasks.length ? count(group.tasks.length, 'task') : '', group.blocked ? t('{blocked} blocked', { blocked: group.blocked }) : ''].filter(Boolean).join(', ')
          return (
            <div key={id} role="rowgroup">
              <GroupHeader grid="grid-cols-(--group-columns)" name={group.milestone?.name ?? t('No milestone')} meta={parts} after={group.milestone ? chip('milestone', group.milestone.id, group.milestone.name) : undefined} open={groupOpen} onToggle={() => toggle(id)}
                due={shortDate(group.milestone?.target_at)} done={group.done} total={group.total} onAdd={guest ? undefined : () => { setAdding(id); if (!groupOpen) toggle(id) }} />
              {fromHeader && group === current ? headerRow : null}
              {groupOpen ? (
                <>
                  {features.map((feature) => {
                    const isOpen = filtered || open(feature.task.id, feature.badge === 'at-risk')
                    return (
                      <div key={feature.task.id}>
                        <FeatureRow dueCell moves={chip('feature', feature.task.id, feature.task.title)} grid={WORK_GRID} open={isOpen} onToggle={() => toggle(feature.task.id)} onOpen={() => openTask(feature.task)}
                          onAdd={guest ? undefined : () => { setAdding(feature.task.id); if (!isOpen) toggle(feature.task.id) }}
                          feature={{ name: feature.task.title, owner: shows(t('Owner')) ? work.nameOf(feature.task) : undefined, done: feature.done, total: feature.total, badge: feature.badge === 'not-started' || feature.badge === 'started' ? undefined : feature.badge, reason: feature.reason }} />
                        {isOpen ? nestRows(feature.children.filter(listed), work.all, folded, feature.task.id).map((item) => row(item, true)) : null}
                        {adding === feature.task.id ? <AddRow start label="New task" onClose={() => setAdding(undefined)} onAdd={(title, template, type) => void work.add(title, { parent_task_id: feature.task.id }, false, template, type)} /> : null}
                      </div>
                    )
                  })}
                  {nestRows(alone, work.all, folded).slice(0, expanded.has(id) ? undefined : ROW_CAP).map((item) => row(item, false))}
                {!expanded.has(id) && nestRows(alone, work.all, folded).length > ROW_CAP ? <Button variant="ghost" onClick={() => setExpanded((old) => new Set(old).add(id))}>{t('Show {n1} more', { n1: nestRows(alone, work.all, folded).length - ROW_CAP })}</Button> : null}
                  {empty && !filtered && adding !== id ? (
                <div className="flex h-row items-center gap-3 border-b border-border px-3 text-sm text-muted-foreground">
                  <span>{t('No tasks yet')}</span>
                  {guest ? null : <Button variant="ghost" onClick={() => setAdding(id)}><PlusIcon />{t('Add task')}</Button>}
                </div>
              ) : null}
              {adding === id ? <AddRow start label="New task" onClose={() => setAdding(undefined)} onAdd={(title, template, type) => void work.add(title, { milestone_id: group.milestone?.id }, false, template, type)} /> : null}
                  {guest ? null : <div><AddRow label="New feature" onAdd={(title, template, type) => void work.add(title, { milestone_id: group.milestone?.id }, true, template, type)} /></div>}
                </>
              ) : null}
            </div>
          )
        })}
      </div>
    )
  }

  const nothing = filtered && !groups.some((group) => (!filter.milestone || group.milestone?.id === filter.milestone)
    && (group.tasks.some(listed) || group.features.some((feature) => feature.children.some(listed))))

  return (
    <LoadScopeContext.Provider value={loadScope}>
    <div className="flex min-h-0 min-w-0 flex-1">
    <div className={cn('work-list flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-6 pb-8', picked && overlay && 'pr-panel')}>
      <div className="pt-6"><PageTitle>{t('Work')}</PageTitle></div>
        {milestoneId ? <div className="flex items-center gap-1 py-2 text-sm text-muted-foreground"><span>{t('Milestone: {name}', { name: milestoneName ?? '...' })}</span><Button variant="ghost" size="icon" aria-label={t('Clear milestone')} onClick={() => setParams((old) => { old.delete('milestone'); return old })}><CloseIcon /></Button></div> : null}
          {hiddenLine ? <p className="flex items-center gap-1 text-sm text-muted-foreground"><span>{hiddenLine}</span><Button variant="ghost" size="sm" onClick={() => setCompleted('all')}>{t('Show all')}</Button></p> : null}
        {resultId ? <div className="flex items-center gap-1 py-2 text-sm text-muted-foreground"><span>{t('For key result: {name}', { name: resultName ?? '…' })}</span><Button variant="ghost" size="icon" aria-label={t('Clear key result')} onClick={() => setParams((old) => { old.delete('result'); return old })}><CloseIcon /></Button></div> : null}
      {work.workspace.role === 'guest' || !results.some((result) => result.moves?.some((move) => move.project_id === projectId)) ? null : <MovesBand
        results={results.filter((result) => result.moves?.some((move) => move.project_id === projectId))}
        gone={objectives?.gone ?? 0}
        linkProject={chip('project', projectId, work.project?.name ?? '', t('Link project'))}
      />}
      {missing ? null : <div className={cn('flex items-center gap-2 py-2', 'flex-wrap')}>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline">{t(VIEWS[preset])}<ChevronDownIcon /></Button>} />
            <DropdownMenuContent>
              {(Object.keys(VIEWS) as View[]).map((id) => <DropdownMenuItem key={id} onClick={() => setParams((old) => { if (id === 'all') old.delete('show'); else old.set('show', id); return old })}>{t(VIEWS[id])}{id === 'all' ? '' : ` ${counted(id)}`}</DropdownMenuItem>)}
            {saved.views.map((view, index) => (
              <DropdownMenuSub key={view.id}>
                <DropdownMenuSubTrigger>{view.name}</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={() => setParams(new URLSearchParams(view.query))}>{t('Open')}</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSaving({ id: view.id, name: view.name })}>{t('Rename')}</DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => { saved.remove(view.id); undoToast(t('View deleted'), () => saved.restore(view, index)) }}><TrashIcon />{t('Delete')}</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ))}
          </DropdownMenuContent>
          </DropdownMenu>
        <span className="relative inline-flex"><Popover open={!!saving} onOpenChange={(open) => setSaving(open ? { name: '' } : undefined)}>
          <PopoverTrigger render={desktop ? <Button variant="ghost">{t('Save view')}</Button> : <span aria-hidden className="pointer-events-none absolute inset-0" />} />
          <PopoverContent align="start" className="w-64">
            <form className="flex gap-2" onSubmit={(event) => {
              event.preventDefault()
              const name = saving?.name.trim()
              if (!name) return
              if (saving?.id) saved.rename(saving.id, name); else { saved.save(name, viewQuery(params)); toast.success(t('View saved')) }
              setSaving(undefined)
            }}>
              <Input autoFocus aria-label={t('View name')} placeholder={t('View name')} value={saving?.name ?? ''} onChange={(event) => setSaving((old) => ({ ...old, name: event.target.value }))} />
              <Button type="submit" variant="outline">{t('Save')}</Button>
            </form>
          </PopoverContent>
        </Popover>
        <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="icon" className="lg:hidden" aria-label={t('More')}><MoreIcon /></Button>} />
        <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setSaving({ name: '' })}>{t('Save view')}</DropdownMenuItem>
        {view !== 'timeline' ? <DropdownMenuItem onClick={toggleMine}>{t('Mine')}</DropdownMenuItem> : null}
        {guest ? null : <DropdownMenuItem onClick={() => { setSelecting(!selecting); setTicked(new Set()) }}>{t('Select')}</DropdownMenuItem>}
        </DropdownMenuContent>
        </DropdownMenu></span>
          {view !== 'timeline' ? <Button variant="outline" aria-pressed={mine} className={cn('max-lg:hidden', mine && 'border-foreground')} onClick={toggleMine}>{t('Mine')}<span aria-hidden className="rounded border border-border px-1 text-xs text-muted-foreground touch:hidden">M</span></Button> : null}
          {view === 'board' && guest ? null : <span className="flex max-sm:hidden"><GroupMenu value={groupId} options={groupOptions} onPick={setGroup} /></span>}
<ViewSwitch views={[{ id: 'list', label: t('List') }, { id: 'board', label: t('Board') }, { id: 'timeline', label: t('Timeline') }]} value={view}
          onChange={(next) => setParams((old) => { if (next === 'list') old.delete('view'); else old.set('view', next); return old })} />
          {guest ? null : <span className="flex max-sm:hidden"><SearchPicker multiple label={t('Who')} placeholder={t('Search')} emptyText={t('No matches')} options={whoOptions} selected={[...who]} onSelect={toggleWho} trigger={<Button variant="outline">{t('Who')}{who.size ? <span className="tabular-nums text-muted-foreground">{who.size}</span> : null}<ChevronDownIcon /></Button>} /></span>}
        {who.size && !mine && [...who].every((id) => whoName(id)) ? <ConditionChip field={t('Who')} value={whoChipText([...who].map(whoName))} onRemove={() => setWho([])} valueClass="max-w-32 truncate" /> : null}
        <Button variant="outline" className="ml-auto sm:hidden" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>{t('Filters')}</Button>
          <div className={cn('items-center gap-2 sm:ml-auto sm:flex', filtersOpen ? 'ml-auto flex flex-wrap' : 'hidden')}><DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline"><FilterIcon />{t('Filter')}</Button>} />
          <DropdownMenuContent>
            {(Object.keys(FIELDS) as Field[]).filter((field) => field !== 'source' || work.aiIds.size > 0).map((field) => (
              <DropdownMenuSub key={field}>
                <DropdownMenuSubTrigger>{t(FIELDS[field])}</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>{choices[field].map(([id, name]) => <DropdownMenuItem key={id} onClick={() => setFilter((old) => ({ ...old, [field]: id }))}>{field === 'owner' ? <Avatar name={name} /> : null}{name}{field === 'owner' ? <span className="ml-auto pl-3 tabular-nums text-muted-foreground">{openFor(id)}</span> : null}</DropdownMenuItem>)}</DropdownMenuSubContent>
              </DropdownMenuSub>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover open={display} onOpenChange={setDisplay}>
            <PopoverTrigger render={<Button variant="outline"><SettingsIcon />{t('Display')}{displayChanged ? <span role="img" aria-label={t('Changed from the default')} className="size-1.5 rounded-full bg-primary" /> : null}</Button>} />
            <PopoverContent align="start" className="w-auto p-0">
              <DisplayPanel rows={[{ label: t('Completed tasks'), value: COMPLETED.find(([id]) => id === completed)![1], options: COMPLETED, onPick: (id) => setCompleted(id as Completed) }]}
              // shortcut: a press moves to the next value, use a menu when a second setting has values
              onRow={() => setCompleted(COMPLETED[(COMPLETED.findIndex(([id]) => id === completed) + 1) % COMPLETED.length]![0])}
              emptyGroups={emptyGroups} onEmptyGroups={setEmptyGroups}
              properties={[t('Owner'), t('Due'), t('Sub-tasks')].map((name): [string, boolean] => [name, shows(name)])}
              onProperty={(name) => setHidden((old) => (old.includes(name) ? old.filter((item) => item !== name) : [...old, name]))} />
              {view === 'timeline' ? <label className="flex min-h-control items-center justify-between border-t border-border px-3 text-sm">{t('Show links')}<Switch checked={showLinks} onCheckedChange={setShowLinks} /></label> : null}
    {displayChanged ? <div className="border-t border-border p-1"><Button variant="ghost" size="sm" onClick={resetDisplay}>{t('Reset to defaults')}</Button></div> : null}
          </PopoverContent>
          </Popover>
        <Button variant="outline" aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setTicked(new Set()) }} className={cn('max-lg:hidden', guest && 'hidden')}><CheckIcon />{t('Select')}</Button></div>
          {view === 'timeline' ? <ZoomBar zoom={zoom} onZoom={setZoom} onToday={() => setJump(jump + 1)} names={{ week: 'Week', month: 'Month', quarter: 'Quarter' }} /> : null}
      </div>}
      {filtered ? (
        <div className="flex flex-wrap gap-2 pb-2">
          {(Object.keys(filter) as Field[]).map((field) => <ConditionChip key={field} field={FIELDS[field]} value={choices[field].find(([id]) => id === filter[field])?.[1] ?? ''} onRemove={() => setFilter(({ [field]: _, ...rest }) => rest)} />)}
        </div>
      ) : null}
      {work.queued.length ? <ul className="flex flex-col gap-1">{work.queued.map((title, index) => <li key={`${index}-${title}`}><LoadingText className="text-sm">{t('Adding "{adding}"...', { adding: title })}</LoadingText></li>)}</ul> : work.adding ? <LoadingText className="text-sm">{t('Adding "{adding}"...', { adding: work.adding })}</LoadingText> : null}
      {missing ? null : work.addError ? <Banner tone="error">{work.addError}</Banner> : null}
      {missing ? null : work.lost.map((item) => <Banner key={item[0] + String(work.lost.indexOf(item))} tone="error" action={<Button variant="outline" aria-label={t('Retry "{title}"', { title: item[0] })} onClick={() => work.retry(item)}>{t('Retry')}</Button>}>{t('"{title}" was not added.', { title: item[0] })}</Banner>)}
      {missing || work.failed ? null : work.featureError ? <Banner tone="warning" action={<Button variant="outline" onClick={work.retryFeatures}>{t('Retry')}</Button>}>{t('Could not load features. {featureError}', { featureError: work.featureError })}</Banner> : null}
      {fromHeader && !inGroup ? headerRow : null}
      {!guest ? <LoadStrip scope={loadScope} onScope={manager && projectId ? (one) => setWide(one === 'all') : undefined} loading={load.isPending} members={stripMembers} unit={unit} numbers={manager} me={me} active={who} onPick={toggleWho} /> : null}
{body()}
        {view === 'board' && !selecting && !guest && ticked.size ? <div className="sticky bottom-4 z-20 flex justify-center"><BulkBar tasks={work.all.filter((item) => ticked.has(item.id))} statuses={work.statuses} members={work.assignable} loads={loads} unit={unit} numbers={manager} me={me} onAssign={(id) => change({ assignee_ids: id ? [id] : [] })} onStatus={(id) => change({ status_id: id })} onClear={() => setTicked(new Set())} /></div> : selecting && ticked.size ? <div className="sticky bottom-4 z-20 flex justify-center"><SelectionBar count={ticked.size} onClear={() => setTicked(new Set())} extras={{ [t('Due')]: <div className="p-2" onKeyDown={(event) => event.stopPropagation()}><DateWords value={null} action={t('Set due date')} today={new Date(today)} onSave={(day) => change({ due_at: day })} /></div> }} actions={[
          ...verbs(change, addLabel),
          [t('Milestone'), [[t('No milestone'), () => change({ milestone_id: null })], ...work.milestones.map((milestone): [string, () => void] => [milestone.name, () => change({ milestone_id: milestone.id })])]],
    [t('Feature'), [[t('No feature'), () => change({ parent_task_id: null })], ...features.map(([id, title]): [string, () => void] => [title, () => change({ parent_task_id: id })])]],
          [t('Delete'), () => void deleteTicked()],
        ]} /></div> : null}
      {nothing ? <EmptyState title={t('No work matches these filters.')} action={<Button variant="outline" onClick={() => { setKept(new Set()); setParams((old) => { for (const key of [...Object.keys(FIELDS), 'who']) old.delete(key); return old }, { replace: true }) }}>{t('Clear filters')}</Button>} /> : null}
    </div>
    {picked ? <><button type="button" tabIndex={-1} aria-hidden className={cn('fixed inset-0 z-20 bg-foreground/10', !overlay && 'scrim-overlay-only')} onClick={() => closePeek(picked)} /><div className={cn('flex min-h-0 min-w-0 flex-col bg-surface outline-none animate-panel-enter', overlay ? 'fixed inset-y-0 right-0 z-30 w-panel max-w-full border-lborder-border max-panel:inset-0 max-panel:w-full' : PANEL, 'max-2xl:fixed max-2xl:inset-y-0 max-2xl:right-0 max-2xl:z-30')}><ItemPage key={picked} panel={{ taskId: picked, onMove: (id: string) => setParams((old) => { old.set('task', id); return old }), onClose: () => closePeek(picked) }} /></div></> : null}
    </div>
    </LoadScopeContext.Provider>
  )
}
