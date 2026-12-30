import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useCurrentUser } from '@/features/auth/api'
import { useCreateTask, useDeleteTask, useTask, useUpdateTask } from '@/features/tasks/api/tasks'
import { useLocation, useNavigate } from 'react-router'
import { addDays, format } from 'date-fns'
import { useCreatePage, usePageSearch, usePageTree } from '@/features/docs/api/pages'
import { useTeamspaces } from '@/features/docs/api/teamspaces'
import { pageTitle } from '@/features/docs/pageTree'
import { useProjects, useProjectStatuses } from '@/features/tasks/api/projects'
import { useTaskReferences } from '@/features/tasks/taskReferences'
import { useMembers } from '@/features/workspaces/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useDebouncedValue } from '@/lib/useDebouncedValue'
import { CopyIcon, DocIcon, DoneIcon, InboxIcon, PlusIcon, ProgressIcon, QuoteIcon, TargetIcon, TasksIcon, UploadIcon, WarnIcon } from '../shell/icons'
import { projectLinks } from '../shell/model'
import { statusIcon } from '../shell/statusIcon'
import { useClip } from '../notes/useClip'
import { useSaid } from '../notes/api'
import { ai } from '../work/api'
import { sayNoDocSpace } from '../notes/api'
import { clock } from '../notes/upload'
import { pickTarget, rememberProject } from './lastProject'
import { PaletteView, type PaletteGroup, type PaletteItem } from './PaletteView'
import { t } from '@/features/circleai/i18n'
import { plainFailure } from '../components/failure'
import { useBindings } from '@/shortcuts/useCommand'
import { shortcutText } from '@/shortcuts/shortcutText'
import type { CommandId } from '@/shortcuts/commands'
import { takeTypeAhead } from '@/features/tasks/typeAhead'
import { readMotion, setMotion } from '@/lib/motion'
import { fuzzy } from './fuzzy'
import { readRecent, rememberRecent } from './recent'

export function Palette({ onClose, onNewTask }: { onClose: () => void; onNewTask: () => void }) {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [query, setQuery] = useState('')
  // keys typed while the palette drew are kept (C60), and Escape hands the cursor back to where it was
  useEffect(() => {
    const kept = takeTypeAhead()
    if (kept) setQuery((current) => current + kept)
    const before = document.activeElement as HTMLElement | null
    return () => {
      if (before?.isConnected && (!document.activeElement || document.activeElement === document.body)) before.focus()
    }
  }, [])
  const typed = query.trim()
  const debounced = useDebouncedValue(query, 250).trim()
  const projects = useProjects(workspace.id).data ?? []
  const members = useMembers(workspace.id).data ?? []
  const tasks = useTaskReferences(workspace.id, debounced, debounced.length > 0)
  const pages = usePageSearch(workspace.id, debounced)
  const clip = useClip()
  const saidSearch = useSaid(workspace.id, debounced)
  const said = saidSearch.data?.lines ?? []
  const tree = usePageTree(workspace.id).data ?? []
  const teamspaces = useTeamspaces(workspace.id).data ?? []
  const createPage = useCreatePage(workspace.id)
  const project = projects.find((item) => pathname.includes(`/projects/${item.id}`))
  const target = pickTarget(project, projects)
  const openProjectId = project?.id
  useEffect(() => { if (openProjectId) rememberProject(openProjectId) }, [openProjectId])
  const teamspace = teamspaces.find((item) => item.project_id === project?.id)

  // D77: memory is searched only inside the project you are on
  const member = project && workspace.role !== 'guest' ? project : undefined
  const memory = useQuery({
    queryKey: ['circleai', 'memory-search', workspace.id, member?.id, debounced],
    queryFn: () => ai<{ hits: { text: string; kind: string; title: string; link: string }[] }>(`${workspace.id}/projects/${member?.id}/search?q=${encodeURIComponent(debounced)}`),
    enabled: Boolean(member) && debounced.length >= 3, retry: false,
  }).data?.hits ?? []
  // "Ask" opens a question box only with a model, so without one the typed words would be lost
  const asks = useQuery({ queryKey: ['circleai', 'ask-state', workspace.id, member?.id], queryFn: () => ai<{ ai: string }>(`${workspace.id}/projects/${member?.id}/asks`), enabled: Boolean(member), retry: false }).data
  const run = (action: () => void) => () => { onClose(); action() }
  const go = (to: string, remember?: { id: string; title: string; meta?: string }) => run(() => {
    if (remember) rememberRecent(workspace.id, { ...remember, to })
    navigate(to)
  })
  const bindings = useBindings()
  const keyOf = (id: CommandId) => (bindings[id] ? shortcutText(bindings[id]!) : undefined)
  // word starts and letters in order count, and accents do not matter: "ke hoach" finds "Kế hoạch"
  const matching = (items: PaletteItem[]) => {
    if (!typed) return items
    return items
      .map((item) => ({ item, rank: fuzzy(item.title, typed)?.rank }))
      .filter((row): row is { item: PaletteItem; rank: number } => row.rank !== undefined)
      .sort((a, b) => a.rank - b.rank)
      .map((row) => row.item)
  }
  const projectOfPage = (teamspaceId: string | null) => {
    const projectId = teamspaces.find((item) => item.id === teamspaceId)?.project_id
    return projects.find((item) => item.id === projectId)?.name
  }

  const statuses = useProjectStatuses(workspace.id, target?.id).data ?? []
  const openId = new URLSearchParams(location.search).get('task') ?? /\/work\/([^/]+)$/.exec(pathname)?.[1]
  const open = useTask(workspace.id, openId).data
  const update = useUpdateTask(workspace.id)
  const me = useCurrentUser().data?.id
  const create = useCreateTask(workspace.id)
  const remove = useDeleteTask(workspace.id)
  // the create row: 3 letters or more, on a project page, so the task has a place
  const status = statuses.find((item) => item.category === 'unstarted') ?? statuses[0]
  // no project on the page (Inbox, My tasks): no guess, "New task" opens the dialog with its project picker
  const createNow = project && target && status && workspace.role !== 'guest' && typed.length >= 3 ? () => {
    onClose()
    create.mutateAsync({ title: typed, project_id: target.id, status_id: status.id, assignee_ids: me ? [me] : [] })
      .then((made) => toast(t('Task added to {name}. No milestone. Owner: you.', { name: target.name }), { duration: 10_000, action: { label: t('Undo'), onClick: () => remove.mutate({ taskId: made.id, version: made.version }) }, cancel: { label: t('Open'), onClick: () => navigate(`/work/${target.id}/${made.id}`) } }))
      .catch(() => toast.error(`The task was not saved. Try again.`))
  } : undefined

  const here = project ?? undefined
  const pageActions: PaletteItem[] = [
    { id: 'copy-link', icon: <CopyIcon />, title: t('Copy link'), meta: t('This page'), onSelect: run(() => {
      void navigator.clipboard.writeText(window.location.href).then(() => toast(t('Link copied')), () => toast.error(t('Could not copy the link.')))
    }) },
    { id: 'reduce-motion', icon: <WarnIcon />, title: readMotion() === 'on' ? t('Follow system motion') : t('Reduce motion'), onSelect: run(() => setMotion(readMotion() === 'on' ? 'system' : 'on')) },
  ]
  const failed = [tasks, pages, saidSearch].find((search) => search.isError)
  // N7-14: Switch to rows sit in their own group below Tasks and pages, capped at 5
  const switchRows = matching((typed ? projects : []).filter((item) => item.id !== here?.id).map((item) => ({ id: `switch-${item.id}`, icon: <ProgressIcon />, title: t('Switch to {name}', { name: item.name }), meta: t('Project'), onSelect: go(projectLinks(workspace.role, item.id)[0]?.to ?? `/projects/${item.id}`, { id: item.id, title: item.name, meta: t('Project') }) })))
  const groups: PaletteGroup[] = [
    // C92: on /objectives the page's own actions come first
    ...(/^\/objectives/.test(pathname)
      ? [{ heading: t('Objectives'), items: matching([
          { id: 'new-objective', icon: <PlusIcon />, title: t('New objective'), keys: keyOf('objective.new'), onSelect: go('/objectives?new=1') }, { id: 'new-key-result', icon: <PlusIcon />, title: t('New key result'), onSelect: go('/objectives?newkr=1') },
          { id: 'open-alignment', icon: <TargetIcon />, title: t('Open Alignment'), onSelect: go('/alignment') },
        ]) }]
      : []),
    { heading: t('Actions'), items: matching([
      { id: 'new-task', icon: <PlusIcon />, title: t('New task'), keys: keyOf('task.create'), onSelect: run(onNewTask) },
      ...(workspace.role === 'guest' ? [] : [{ id: 'upload', icon: <UploadIcon />, title: t('Upload a recording'), onSelect: go('/notes/upload') }]),
      { id: 'new-note', icon: <DocIcon />, title: t('New note'), onSelect: run(() => project && !teamspace ? sayNoDocSpace(project.id, navigate) : void createPage.mutateAsync(teamspace ? { teamspace_id: teamspace.id } : {}).then((page) => navigate(`/docs/${page.id}`))) },
    ]) },
    { heading: t('Go to'), items: matching([
      { id: 'inbox', icon: <InboxIcon />, title: t('Inbox'), onSelect: go('/inbox', { id: 'inbox', title: t('Inbox') }) },
      { id: 'my-tasks', icon: <TasksIcon />, title: t('My tasks'), keys: keyOf('nav.mine'), onSelect: go('/my-tasks', { id: 'my-tasks', title: t('My tasks') }) },
      ...(workspace.role === 'guest' ? [] : [{ id: 'projects', icon: <ProgressIcon />, title: t('Projects') }, { id: 'objectives', icon: <DoneIcon />, title: t('Objectives') }, { id: 'insights', icon: <WarnIcon />, title: t('Insights') }].map((page) => ({ ...page, onSelect: go(`/${page.id}`) }))),
      ...(project ? projectLinks(workspace.role, project.id).map((link) => ({ id: link.to, icon: <DocIcon />, title: link.label, meta: project.name, onSelect: go(link.to) })) : []),
      ...(member ? [{ id: 'memory', icon: <DocIcon />, title: t('Project memory'), meta: member.name, onSelect: go(`/projects/${member.id}/memory`) }] : []),
    ]) },
    {
      heading: t('This task'),
      items: open && workspace.role !== 'guest' ? [
        ...(me && !open.assignee_ids.includes(me) ? [{ id: 'assign-me', icon: <TasksIcon />, title: t('Assign to me'), meta: open.title, onSelect: run(() => update.mutate({ taskId: open.id, body: { expected_version: open.version, assignee_ids: [me] } })) }] : []),
        ...([[t('Set due tomorrow'), 1], [t('Set due next week'), 7]] as const).map(([title, days]) => ({ id: `due-${days}`, icon: <ProgressIcon />, title, meta: open.title, onSelect: run(() => update.mutate({ taskId: open.id, body: { expected_version: open.version, due_at: format(addDays(new Date(), days), 'yyyy-MM-dd') } })) })),
      ] : [],
    },
    { heading: t('Tasks'), items: typed ? (tasks.data ?? []).map((task) => ({
      id: task.id,
      icon: statusIcon(task.status?.category),
      title: task.title,
      meta: [members.find((member) => member.id === task.assigneeId)?.name, task.dueAt ? t('due {n1}', { n1: format(new Date(task.dueAt), 'd MMM') }) : '', task.projectName].filter(Boolean).join(', '),
      onSelect: go(task.path, { id: task.id, title: task.title, meta: task.projectName }),
    })) : [] },
    { heading: t('Docs'), items: typed ? (pages.data ?? []).map((page) => {
      const edited = tree.find((item) => item.id === page.id)?.updated_at
      return {
        id: page.id,
        icon: <DocIcon />,
        title: pageTitle(page),
        meta: [edited ? t('Doc, edited {n1}', { n1: format(new Date(edited), 'EEE d MMM') }) : t('Doc'), projectOfPage(page.teamspace_id)].filter(Boolean).join(', '),
        onSelect: go(`/docs/${page.id}`, { id: page.id, title: pageTitle(page) }),
      }
    }) : [] },
    { heading: t('Said in meetings'), items: typed ? said.slice(0, 3).map((line) => ({ id: `${line.note_id}-${line.seq}`, icon: <QuoteIcon />, title: line.text, play: { playing: clip.second(line.note_id, line.start) !== undefined, onPlay: () => clip.toggle(line.note_id, line.start, 10) }, meta: `${line.speaker}, ${clock(line.start)}, ${line.title}`, onSelect: go(`/notes/${line.note_id}`) })) : [] },
  ]
  // meetings, tasks and docs already have a group above
  // a task listed by its title above is not repeated, but one found by a comment or its description is kept
  const inText = (hit: { kind: string; link: string }, at: number) => ['Tasks', 'Features'].includes(hit.kind)
    && !(tasks.data ?? []).some((task) => hit.link.endsWith(task.id)) && memory.findIndex((other) => other.link === hit.link) === at
  const more = memory.filter((hit, at) => ['Decisions', 'Scope', 'Milestones', 'Open proposals'].includes(hit.kind) || inText(hit, at))
  // memory hits join the groups of the board: tasks and features under Tasks, the rest under Docs
  const memoryItem = (hit: (typeof more)[number], at: number): PaletteItem => ({ id: `memory-${at}`, icon: <DocIcon />, title: hit.text, meta: [hit.kind, ['Tasks', 'Features'].includes(hit.kind) ? hit.title : '', project?.name].filter(Boolean).join(', '), onSelect: go(hit.link) })
  const addTo = (heading: string, items: PaletteItem[]) => {
    const group = groups.find((item) => item.heading === heading)
    if (group) group.items.push(...items)
    else if (items.length) groups.push({ heading, items })
  }
  if (typed) {
    const own = more.map((hit, at) => ({ hit, item: memoryItem(hit, at) }))
    addTo(t('Tasks'), own.filter(({ hit }) => ['Tasks', 'Features'].includes(hit.kind)).map(({ item }) => item))
    addTo(t('Docs'), own.filter(({ hit }) => !['Tasks', 'Features'].includes(hit.kind)).map(({ item }) => item))
    // the board reads Tasks, Said in meetings, Docs
    const said = groups.findIndex((group) => group.heading === t('Said in meetings'))
    const docs = groups.findIndex((group) => group.heading === t('Docs'))
    if (said > docs && docs >= 0) groups.splice(docs, 0, ...groups.splice(said, 1))
  }
  addTo(t('Actions'), matching(pageActions))
  if (switchRows.length) groups.push({ heading: t('Switch project'), items: [...switchRows.slice(0, 5), ...(switchRows.length > 5 ? [{ id: 'switch-more', icon: <ProgressIcon />, title: t('{n} more projects', { n: switchRows.length - 5 }), onSelect: go('/projects') }] : [])] })
  const recent = typed ? [] : readRecent(workspace.id)
  if (recent.length) groups.unshift({ heading: t('Recent'), items: recent.map((item) => ({ id: `recent-${item.to}`, icon: <DocIcon />, title: item.title, meta: item.meta, onSelect: go(item.to) })) })
  if (createNow) {
    const create: PaletteItem = { id: 'create-now', icon: <PlusIcon />, title: t('New task \'{typed}\' in {name}', { typed, name: target?.name }), meta: t('Ctrl Enter'), onSelect: createNow }
    const tasksGroup = groups.find((group) => group.heading === t('Tasks'))
    if (tasksGroup) tasksGroup.items.unshift(create)
    else groups.push({ heading: t('Tasks'), items: [create] })
  }
  // no project on the page: whatever is typed, "New task" is still offered, and opens the dialog with its project picker
  if (!project && typed && workspace.role !== 'guest' && !groups.some((group) => group.items.some((item) => item.id === 'new-task'))) {
    addTo(t('Actions'), [{ id: 'new-task', icon: <PlusIcon />, title: t('New task'), keys: keyOf('task.create'), onSelect: run(onNewTask) }])
  }
  // N7-14: a query lists what it found first, then one Actions group, then Switch project
  if (typed) {
    const rank = (heading: string) => [t('Tasks'), t('Docs')].indexOf(heading) + 1 || (heading === t('Actions') ? 8 : heading === t('Switch project') ? 9 : 5)
    groups.sort((a, b) => rank(a.heading) - rank(b.heading))
  }
  // D164: the ask row is last, so Enter never calls a model by position, unless the text ends in "?"
  if (member && typed && asks?.ai === 'on') {
    const row = { heading: t('Ask'), items: [{ id: 'ask', icon: <DocIcon />, title: t('Ask: {typed}', { typed }), meta: member.name, onSelect: run(() => navigate(`/projects/${member.id}/ask`, { state: { q: typed } })) }] }
    if (typed.endsWith('?')) groups.unshift(row)
    else groups.push(row)
  }
  return (
    <div onKeyDownCapture={(event) => { if (createNow && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.stopPropagation(); createNow() } }}>
      <PaletteView query={query} onQueryChange={setQuery} groups={groups} onClose={onClose} loading={typed.length > 0 && (typed !== debounced || [tasks, pages, saidSearch].some((search) => search.isFetching))} error={failed ? { message: plainFailure(failed.error as Error), retry: () => void failed.refetch() } : undefined} />
    </div>
  )
}
