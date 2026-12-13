import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { format } from 'date-fns'
import { useCreatePage, usePageSearch, usePageTree } from '@/features/docs/api/pages'
import { useTeamspaces } from '@/features/docs/api/teamspaces'
import { pageTitle } from '@/features/docs/pageTree'
import { useProjects } from '@/features/tasks/api/projects'
import { useTaskReferences } from '@/features/tasks/taskReferences'
import { useMembers } from '@/features/workspaces/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useDebouncedValue } from '@/lib/useDebouncedValue'
import { DocIcon, InboxIcon, PlusIcon, TasksIcon } from '../shell/icons'
import { projectLinks } from '../shell/model'
import { statusIcon } from '../shell/statusIcon'
import { useSaid } from '../notes/api'
import { clock } from '../notes/upload'
import { PaletteView, type PaletteGroup, type PaletteItem } from './PaletteView'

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
  const teamspace = teamspaces.find((item) => item.project_id === project?.id)

  const run = (action: () => void) => () => { onClose(); action() }
  const go = (to: string) => run(() => navigate(to))
  const matching = (items: PaletteItem[]) => items.filter((item) => item.title.toLowerCase().includes(typed.toLowerCase()))
  const projectOfPage = (teamspaceId: string | null) => {
    const projectId = teamspaces.find((item) => item.id === teamspaceId)?.project_id
    return projects.find((item) => item.id === projectId)?.name
  }

  const groups: PaletteGroup[] = [
    { heading: 'Do', items: matching([
      { id: 'new-task', icon: <PlusIcon />, title: 'New task', onSelect: run(onNewTask) },
      ...(workspace.role === 'guest' ? [] : [{ id: 'upload', icon: <DocIcon />, title: 'Upload a recording', onSelect: go('/notes/upload') }]),
      { id: 'new-note', icon: <DocIcon />, title: 'New note', onSelect: run(() => void createPage.mutateAsync(teamspace ? { teamspace_id: teamspace.id } : {}).then((page) => navigate(`/docs/${page.id}`))) },
    ]) },
    { heading: 'Go to', items: matching([
      { id: 'inbox', icon: <InboxIcon />, title: 'Inbox', onSelect: go('/inbox') },
      { id: 'my-tasks', icon: <TasksIcon />, title: 'My tasks', onSelect: go('/my-tasks') },
      ...(project ? projectLinks(workspace.role, project.id).map((link) => ({ id: link.to, icon: <DocIcon />, title: link.label, meta: project.name, onSelect: go(link.to) })) : []),
    ]) },
    { heading: 'Tasks', items: typed ? (tasks.data ?? []).map((task) => ({
      id: task.id,
      icon: statusIcon(task.status?.category),
      title: task.title,
      meta: [members.find((member) => member.id === task.assigneeId)?.name, task.dueAt ? `due ${format(new Date(task.dueAt), 'd MMM')}` : '', task.projectName].filter(Boolean).join(', '),
      onSelect: go(task.path),
    })) : [] },
    { heading: 'Notes', items: typed ? (pages.data ?? []).map((page) => {
      const edited = tree.find((item) => item.id === page.id)?.updated_at
      return {
        id: page.id,
        icon: <DocIcon />,
        title: pageTitle(page),
        meta: [edited ? `Doc, edited ${format(new Date(edited), 'EEE d MMM')}` : 'Doc', projectOfPage(page.teamspace_id)].filter(Boolean).join(', '),
        onSelect: go(`/docs/${page.id}`),
      }
    }) : [] },
    { heading: 'Said in meetings', items: typed ? said.map((line) => ({ id: `${line.note_id}-${line.seq}`, icon: <DocIcon />, title: line.text, meta: `${line.speaker}, ${clock(line.start)}, ${line.title}`, onSelect: go(`/notes/${line.note_id}`) })) : [] },
  ]
  return <PaletteView query={query} onQueryChange={setQuery} groups={groups} onClose={onClose} />
}
