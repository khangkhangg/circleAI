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
import { DocIcon, DoneIcon, InboxIcon, PlusIcon, ProgressIcon, TasksIcon, WarnIcon } from '../shell/icons'
import { projectLinks } from '../shell/model'
import { statusIcon } from '../shell/statusIcon'
import { useSaid } from '../notes/api'
import { ai } from '../work/api'
import { sayNoDocSpace } from '../notes/api'
import { clock } from '../notes/upload'
import { pickTarget, rememberProject } from './lastProject'
import { PaletteView, type PaletteGroup, type PaletteItem } from './PaletteView'
import { t } from '@/features/circleai/i18n'

export function Palette({ onClose, onNewTask }: { onClose: () => void; onNewTask: () => void }) {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [query, setQuery] = useState('')
  const typed = query.trim()
  const debounced = useDebouncedValue(query, 250).trim()
  const projects = useProjects(workspace.id).data ?? []
  const members = useMembers(workspace.id).data ?? []
  const tasks = useTaskReferences(workspace.id, debounced, debounced.length > 0)
  const pages = usePageSearch(workspace.id, debounced)
  const said = useSaid(workspace.id, debounced).data?.lines ?? []
  const tree = usePageTree(workspace.id).data ?? []
  const teamspaces = useTeamspaces(workspace.id).data ?? []
  const createPage = useCreatePage(workspace.id)
  const project = projects.find((item) => pathname.includes(`/projects/${item.id}`))
  const target = pickTarget(project, projects)
  useEffect(() => { if (project) rememberProject(project.id) }, [project?.id])
  const teamspace = teamspaces.find((item) => item.project_id === project?.id)

  // D77: memory is searched only inside the project you are on
  const member = project && workspace.role !== 'guest' ? project : undefined
  const memory = useQuery({
    queryKey: ['circleai', 'memory-search', workspace.id, member?.id, debounced],
    queryFn: () => ai<{ hits: { text: string; kind: string; title: string; link: string }[] }>(`${workspace.id}/projects/${member!.id}/search?q=${encodeURIComponent(debounced)}`),
    enabled: Boolean(member) && debounced.length >= 3, retry: false,
  }).data?.hits ?? []
  // "Ask" opens a question box only with a model, so without one the typed words would be lost
  const asks = useQuery({ queryKey: ['circleai', 'ask-state', workspace.id, member?.id], queryFn: () => ai<{ ai: string }>(`${workspace.id}/projects/${member!.id}/asks`), enabled: Boolean(member), retry: false }).data
  const run = (action: () => void) => () => { onClose(); action() }
  const go = (to: string) => run(() => navigate(to))
  const matching = (items: PaletteItem[]) => items.filter((item) => item.title.toLowerCase().includes(typed.toLowerCase()))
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
  const createNow = target && status && workspace.role !== 'guest' && typed.length >= 3 ? () => {
    onClose()
    create.mutateAsync({ title: typed, project_id: target.id, status_id: status.id, assignee_ids: me ? [me] : [] })
      .then((made) => toast(t('Task added to {name}. No milestone. Owner: you.', { name: target.name }), { duration: 10_000, action: { label: t('Undo'), onClick: () => remove.mutate({ taskId: made.id, version: made.version }) }, cancel: { label: t('Open'), onClick: () => navigate(`/work/${target.id}/${made.id}`) } }))
      .catch(() => toast.error(`The task was not saved. Try again.`))
  } : undefined

  const groups: PaletteGroup[] = [
    { heading: t('Do'), items: matching([
      { id: 'new-task', icon: <PlusIcon />, title: t('New task'), onSelect: run(onNewTask) },
      ...(workspace.role === 'guest' ? [] : [{ id: 'upload', icon: <DocIcon />, title: t('Upload a recording'), onSelect: go('/notes/upload') }]),
      { id: 'new-note', icon: <DocIcon />, title: t('New note'), onSelect: run(() => project && !teamspace ? sayNoDocSpace(project.id, navigate) : void createPage.mutateAsync(teamspace ? { teamspace_id: teamspace.id } : {}).then((page) => navigate(`/docs/${page.id}`))) },
    ]) },
    { heading: t('Go to'), items: matching([
      { id: 'inbox', icon: <InboxIcon />, title: t('Inbox'), onSelect: go('/inbox') },
      { id: 'my-tasks', icon: <TasksIcon />, title: t('My tasks'), onSelect: go('/my-tasks') },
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
      onSelect: go(task.path),
    })) : [] },
    { heading: t('Notes'), items: typed ? (pages.data ?? []).map((page) => {
      const edited = tree.find((item) => item.id === page.id)?.updated_at
      return {
        id: page.id,
        icon: <DocIcon />,
        title: pageTitle(page),
        meta: [edited ? t('Doc, edited {n1}', { n1: format(new Date(edited), 'EEE d MMM') }) : t('Doc'), projectOfPage(page.teamspace_id)].filter(Boolean).join(', '),
        onSelect: go(`/docs/${page.id}`),
      }
    }) : [] },
    { heading: t('Said in meetings'), items: typed ? said.map((line) => ({ id: `${line.note_id}-${line.seq}`, icon: <DocIcon />, title: line.text, meta: `${line.speaker}, ${clock(line.start)}, ${line.title}`, onSelect: go(`/notes/${line.note_id}`) })) : [] },
  ]
  // meetings, tasks and docs already have a group above
  // a task listed by its title above is not repeated, but one found by a comment or its description is kept
  const inText = (hit: { kind: string; link: string }, at: number) => ['Tasks', 'Features'].includes(hit.kind)
    && !(tasks.data ?? []).some((task) => hit.link.endsWith(task.id)) && memory.findIndex((other) => other.link === hit.link) === at
  const more = memory.filter((hit, at) => ['Decisions', 'Scope', 'Milestones', 'Open proposals'].includes(hit.kind) || inText(hit, at))
  if (typed && more.length) groups.push({ heading: t('In project memory'), items: more.map((hit, at) => ({ id: `memory-${at}`, icon: <DocIcon />, title: hit.text, meta: [hit.kind, ['Tasks', 'Features'].includes(hit.kind) ? hit.title : '', project!.name].filter(Boolean).join(', '), onSelect: go(hit.link) })) })
  if (createNow) groups.push({ heading: t('Create'), items: [{ id: 'create-now', icon: <PlusIcon />, title: t('New task \'{typed}\' in {name}', { typed, name: target!.name }), meta: t('Ctrl Enter'), onSelect: createNow }] })
  // D164: the ask row is last, so Enter never calls a model by position, unless the text ends in "?"
  if (member && typed && asks?.ai === 'on') {
    const row = { heading: t('Ask'), items: [{ id: 'ask', icon: <DocIcon />, title: t('Ask: {typed}', { typed }), meta: member.name, onSelect: run(() => navigate(`/projects/${member.id}/ask`, { state: { q: typed } })) }] }
    if (typed.endsWith('?')) groups.unshift(row)
    else groups.push(row)
  }
  return (
    <div onKeyDownCapture={(event) => { if (createNow && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.stopPropagation(); createNow() } }}>
      <PaletteView query={query} onQueryChange={setQuery} groups={groups} onClose={onClose} />
    </div>
  )
}
