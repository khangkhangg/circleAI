import { displayKitName } from '@/features/circleai/components/kitNames'
import { useState, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/api/queryKeys'
import type { TaskFieldValue, TaskRecord, TaskUpdateBody } from '@orbit/api/generated/types.gen'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { TaskStatusDef } from '@/features/tasks/api/models'
import { sortStatuses } from '@/features/tasks/taskMeta'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useTeamMembers } from '@/features/workspaces/api'
import { useProjectAudience, useProjectMembers, useProjects, useProjectStatuses } from '@/features/tasks/api/projects'
import { useMilestones } from '@/features/tasks/api/milestones'
import { isTaskVersionConflict } from '@/features/tasks/api/conflicts'
import { taskDetailQueries, useCreateTask, useDeleteTask, useTasks, useUpdateTask } from '@/features/tasks/api/tasks'
import { BlockedIcon } from '../shell/icons'
import { statusIcon } from '../shell/statusIcon'
import { focusRing } from '../shell/Sidebar'
import { useFeatures, useMarkFeature } from './api'
import { useQualityRefresh } from '../release/api'
import { refreshLoad } from '../workload/api'
import { templateFields, type Template } from '../templates/builtin'
import { apiClient } from '@/api/client'
import { useProjectTaskFields } from '@/features/tasks/api/fields'
import { typeFromField } from '@/features/tasks/taskType'
import { chipSeverity, withoutSevLabels } from '@/features/tasks/severity'
import { useLabels } from '@/features/tasks/api/labels'
import { setTaskFieldValue } from '@orbit/api/generated/sdk.gen'
import { createItem, createSubtasks, reason, statusOf } from './work'
import { openBlockerTitles } from './links'
import { t } from '@/features/circleai/i18n'
import { failToast, plainFailure } from '../components/failure'
import { saveMerging } from './mergeSave'

/** Everything the work list and the task pages read for 1 project. */
/** How long an add waits for the statuses before it asks for a Retry. */
const STATUS_WAIT_MS = 10_000

/** `board: false` skips the label and field lists that only the task views read (Home). */
export function useWork(projectId: string, { board = true }: { board?: boolean } = {}) {
  const { workspace } = useWorkspace()
  const queryClient = useQueryClient()
  const tasks = useTasks(workspace.id, { project_id: projectId }, { exhaustive: true, enabled: Boolean(projectId) })
  const projects = useProjects(workspace.id)
  const statuses = useProjectStatuses(workspace.id, projectId || undefined)
  const milestones = useMilestones(workspace.id, projectId || undefined)
  const members = useTeamMembers(workspace.id)
  // Who the server accepts as an assignee: people who can see the project (it answers 422 to anyone else).
  const current = projects.data?.find((item) => item.id === projectId)
  const audience = useProjectAudience(workspace.id, current, members.data ?? [])
  const listed = useProjectMembers(workspace.id, projectId, current?.private === true).data
  // While the project's people load or fail to load, keep the whole workspace so a picker is never narrower than the truth.
  const assignable = current?.private && !listed ? members.data ?? [] : audience
  const features = useFeatures(workspace.id, projectId)
  const create = useCreateTask(workspace.id)
  const labels = useLabels(workspace.id, board)
  const projectFields = useProjectTaskFields(workspace.id, board ? projectId : undefined)
  // a template names labels and field values; a project without them just skips those
  const labelIds = Object.fromEntries((labels.data ?? []).filter((label) => label.project_id === projectId).map((label) => [label.name, label.id]))
  // the row shows the saved value at once, without waiting for the list to load again
  const showValues = (taskId: string, values: TaskFieldValue[] | undefined) => values && queryClient.setQueriesData<{ pages?: { items: TaskRecord[] }[] }>({ queryKey: [...queryKeys.tasks.all(workspace.id), 'list'] }, (old) => old?.pages ? { ...old, pages: old.pages.map((page) => ({ ...page, items: page.items.map((task) => task.id === taskId ? { ...task, field_values: values } : task) })) } : old)
  const setValues = (taskId: string, values: Record<string, string>) => Promise.all(Object.entries(values).flatMap(([fieldName, optionName]) => {
    const field = (projectFields.data ?? []).find((item) => item.name.toLowerCase() === fieldName.toLowerCase())
    const option = field?.options.find((item) => item.name === optionName)
    return field && option ? [setTaskFieldValue({ client: apiClient, path: { workspace_id: workspace.id, task_id: taskId, field_id: field.id }, body: { value: option.id }, throwOnError: true }).then(({ data }) => showValues(taskId, data?.items)).catch(() => toast.error(t('{field} was not saved on the new task.', { field: field.name })))] : []
  }))
  const refreshQuality = useQualityRefresh(workspace.id, projectId)
  const update = useUpdateTask(workspace.id)
  const mark = useMarkFeature(workspace.id)
  const remove = useDeleteTask(workspace.id)
  const [addError, setAddError] = useState<string>()
  const [lost, setLost] = useState<Parameters<typeof addNow>[]>([])
  const [waiting, setWaiting] = useState<string>()
  // every add that is typed but not yet saved, so a burst of quick adds stays visible
  const [queued, setQueued] = useState<string[]>([])
  const statusList: TaskStatusDef[] = statuses.data ?? []
  const all: TaskRecord[] = tasks.data?.pages.flatMap((page) => page.items) ?? []
  const nameOf = (task: TaskRecord) => members.data?.find((member) => member.id === task.assignee_ids[0])?.name

  // saves of one task go one after another, so a quick second edit carries the version the first one made
  const saving = useRef(new Map<string, Promise<number>>())
  // Done is allowed with an open blocker; say so and name it (the relations load only for this task).
  const warnOpenBlocker = (task: TaskRecord, body: Omit<TaskUpdateBody, 'expected_version'>) => {
    if (!task.blocked || statusList.find((item) => item.id === body.status_id)?.category !== 'completed') return
    const id = `open-blocker-${task.id}`
    void queryClient
      .fetchQuery({ ...taskDetailQueries(workspace.id, task.id).relations, staleTime: 30_000 })
      .then((relations) => openBlockerTitles(relations, statusList).join(', '))
      .catch(() => '')
      .then((names) => toast.warning(names ? t('Done, but "{names}" blocks it and is not done.', { names }) : t('Done, but a task that blocks it is not done.'), { id }))
  }
  const patch = (task: TaskRecord, body: Omit<TaskUpdateBody, 'expected_version'>, silent = false) => {
    warnOpenBlocker(task, body)
    const before = saving.current.get(task.id)?.catch(() => 0) ?? Promise.resolve(0)
    const save = before.then((version) => saveMerging(
      (next) => update.mutateAsync({ taskId: task.id, body: { ...body, expected_version: next } }),
      Math.max(task.version, version),
      // another person changed the task: take its newest version and save only these fields
      async () => (await tasks.refetch()).data?.pages.flatMap((page) => page.items).find((item) => item.id === task.id)?.version,
    ))
    saving.current.set(task.id, save.then((record) => record.version))
    saving.current.get(task.id)?.catch(() => {})
    const result = save.catch((error) => {
      if (!silent && !isTaskVersionConflict(error)) {
        const person = (error as { status?: number }).status === 422 && body.assignee_ids?.length ? nameOf({ assignee_ids: body.assignee_ids } as TaskRecord) : ''
        if (person) toast.error(t("{name} can't see this project. Add them to the project first.", { name: person }))
        else failToast(error, () => void patch(task, body).catch(() => {}))
      }
      throw error
    })
    void result.then(refreshQuality, () => {})
    // the strip refetches on the optimistic edit, which can reach the service before the PATCH does
    void result.then(() => refreshLoad(queryClient, workspace.id), () => {})
    result.catch(() => {}) // fire-and-forget callers cannot leave an unhandled rejection; awaiting callers still get it
    return result
  }

  async function addNow(title: string, extra: { parent_task_id?: string; milestone_id?: string | null; status_id?: string }, feature = false, template?: Template, type = 'Task') {
    // the server needs a status: the first not-started one, else the first there is
    const pick = (list: readonly TaskStatusDef[]) => list.find((item) => item.category === 'unstarted') ?? list[0]
    let status = pick(statusList)
    if (!status) {
      // the statuses are still loading (or came back empty): hold the add, show it as adding, and send it once they are here
      setWaiting(title)
      const fresh = await Promise.race([statuses.refetch().then((result) => result.data ?? []), new Promise<undefined>((resolve) => window.setTimeout(resolve, STATUS_WAIT_MS))])
      setWaiting(undefined)
      status = pick(fresh ?? [])
    }
    if (!status) {
      const message = t('"{title}" was not added. The statuses did not load.', { title })
      setAddError(message)
      toast.error(message, { action: { label: t('Retry'), onClick: () => void add(title, extra, feature, template, type) } })
      return
    }
    setAddError(undefined)
    try {
      const made = await createItem({
        create: () => create.mutateAsync({ title, project_id: projectId, status_id: status.id, ...(template ? templateFields(template, new Date().toLocaleDateString('en-CA'), labelIds, (projectFields.data ?? []).map((field) => field.name)) : {}), ...extra }),
        mark: (taskId) => mark.mutateAsync({ taskId, on: true }),
        remove: (record) => remove.mutateAsync({ taskId: record.id, version: record.version }),
      }, feature)
      if (template?.values || type) {
        await setValues(made.id, { ...template?.values, ...(type ? { Type: type } : {}) })
        void tasks.refetch() // the list copy was made before the Severity value was saved
      }
      const missed = await createSubtasks(title, template?.tasks ?? [], (child) => create.mutateAsync({ title: child, project_id: projectId, status_id: status.id, parent_task_id: made.id }))
      if (missed) {
        setAddError(missed)
        toast.error(missed)
        void tasks.refetch()
      }
      refreshQuality()
      return made
    } catch (error) {
      const why = reason(error as Error)
      const message = t('"{title}" was not added. {why} Check the list before you try again.', { title, why })
      setAddError(message)
      toast.error(message)
      // a failed answer can still have written the task, so load the list again
      void tasks.refetch()
    }
  }

  // C310: quick adds run one after another, so the server stores them in the order typed
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  function add(...args: Parameters<typeof addNow>) {
    setQueued((old) => [...old, args[0]])
    const run = queue.current.then(() => addNow(...args)).then((made) => {
      // C317: a line that did not save stays listed until it is retried, so the next add cannot hide it
      if (!made) setLost((old) => [...old, args])
      return made
    }).finally(() => setQueued((old) => { const at = old.indexOf(args[0]); return at < 0 ? old : old.filter((_, index) => index !== at) }))
    queue.current = run.catch(() => {})
    return run
  }
  const retry = (item: Parameters<typeof addNow>) => {
    setLost((old) => old.filter((line) => line !== item))
    void add(...item)
  }

  return {
    remove: (record: TaskRecord) =>
      remove.mutateAsync({ taskId: record.id, version: record.version }).then((done) => (refreshQuality(), done)),
    workspace,
    all,
    statuses: statusList,
    milestones: milestones.data ?? [],
    members: members.data ?? [], assignable,
    project: projects.data?.find((item) => item.id === projectId),
    featureCounts: features.data?.counts ?? {},
    featureIds: new Set(features.data?.features ?? []),
    aiIds: new Set(features.data?.ai ?? []),
    private: features.data?.private ?? {},
    aiOff: features.data?.ai_off ?? false,
    loading: tasks.isPending || statuses.isPending || milestones.isPending,
    // a refetch that fails keeps the page: it fails only when a list never loaded
    failed: [tasks, statuses, milestones].some((query) => query.isError && query.data === undefined) ? () => void Promise.all([tasks.refetch(), statuses.refetch(), milestones.refetch()]) : undefined,
    error: (tasks.error ?? statuses.error ?? milestones.error) as Error | null,
    featureError: features.error ? plainFailure(features.error) : undefined,
    retryFeatures: () => void features.refetch(),
    nameOf,
    // the board card chip: the Severity field first, the Sev label when the field is empty
    typeOptions: (projectFields.data ?? []).find((field) => field.name.toLowerCase() === 'type')?.options ?? [],
    typeOf: (task: TaskRecord) => typeFromField(projectFields.data, task.field_values),
  labelsOf: (task: TaskRecord) =>
    withoutSevLabels((task.label_ids ?? []).flatMap((id) => (labels.data ?? []).find((label) => label.id === id) ?? [])),
  severityOf: (task: TaskRecord) => chipSeverity(projectFields.data, task.field_values, labels.data ?? [], task.label_ids ?? []),
    patch,
    add,
    addError,
    lost,
    retry,
    queued,
    adding: waiting ?? (create.isPending || mark.isPending ? create.variables?.title : undefined),
    mark,
  }
}

/** C43: the status button opens the project's statuses. */
/** Rows whose project statuses are not in the page's list (the list reads only the first projects) load them when the menu opens. */
function StatusItems({ task, statuses, onPick }: { task: TaskRecord; statuses: TaskStatusDef[]; onPick: (statusId: string, status: TaskStatusDef) => void }) {
  const { workspace } = useWorkspace()
  const known = statuses.filter((status) => status.projectId === task.project_id)
  const loaded = useProjectStatuses(workspace.id, known.length ? undefined : task.project_id)
  const list = known.length ? known : loaded.data ?? []
  if (list.length) return sortStatuses(list).map((status) => <DropdownMenuItem key={status.id} onClick={() => onPick(status.id, status)}>{displayKitName(status.name)}</DropdownMenuItem>)
  if (loaded.isPending) return <DropdownMenuItem disabled>{t('Loading')}</DropdownMenuItem>
  return (
    <>
      <DropdownMenuItem disabled>{t('Could not load the statuses.')}</DropdownMenuItem>
      <DropdownMenuItem onSelect={(event) => { event.preventDefault(); void loaded.refetch() }}>{t('Retry')}</DropdownMenuItem>
      {[t('To do'), t('In progress'), t('Done')].map((name) => <DropdownMenuItem key={name} disabled>{name}</DropdownMenuItem>)}
    </>
  )
}

export function StatusMenu({ task, statuses, onPick }: { task: TaskRecord; statuses: TaskStatusDef[]; onPick: (statusId: string, status: TaskStatusDef) => void }) {
  const current = statuses.find((status) => status.id === task.status_id)
  const blocked = statusOf(task, statuses) === 'blocked'
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`Status: ${blocked ? t('Blocked') : current?.name ?? 'none'}`} onClick={(event) => event.stopPropagation()} className={`inline-flex size-control shrink-0 items-center justify-center rounded-md hover:bg-hover ${focusRing}`}>
        {blocked ? <BlockedIcon /> : statusIcon(current?.category as Parameters<typeof statusIcon>[0], current?.name)}
      </DropdownMenuTrigger>
      <DropdownMenuContent onClick={(event) => event.stopPropagation()}>
        <StatusItems task={task} statuses={statuses} onPick={onPick} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
