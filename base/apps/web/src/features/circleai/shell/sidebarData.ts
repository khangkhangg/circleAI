import { useQueries } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useLatestNotifications } from '@/features/inbox/api'
import { useInbox } from '../inbox/api'
import { usePageTree } from '@/features/docs/api/pages'
import { useTeamspaces } from '@/features/docs/api/teamspaces'
import { childrenOf, pageTitle, type TreePage } from '@/features/docs/pageTree'
import { statusesQuery } from '@/features/tasks/api/projects'
import { STATUS_PROJECTS_CAP } from '@/features/tasks/tasksLib'
import { useTasks } from '@/features/tasks/api/tasks'
import { isClosedCategory } from '@/features/tasks/taskMeta'
import type { Doc } from './model'

/** UE02: the statuses of the 10 projects holding most of my tasks, not one request per project. A task in any other project counts as open. */
export function busiestProjects(tasks: readonly { project_id: string }[]): string[] {
  const counts = new Map<string, number>()
  for (const task of tasks) counts.set(task.project_id, (counts.get(task.project_id) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, STATUS_PROJECTS_CAP).map(([id]) => id)
}

export function docTree(pages: (TreePage & { title: string })[], teamspaceId: string, parentId: string | null = null): Doc[] {
  return childrenOf(pages, parentId)
    .filter((page) => page.teamspace_id === teamspaceId)
    .map((page) => ({ id: page.id, title: pageTitle(page), docs: docTree(pages, teamspaceId, page.id) }))
}

/** The sidebar's Inbox and My tasks counts and each project's doc tree. A guest gets none of them. */
export function useSidebarData(workspaceId: string, userId: string, projectIds: string[], guest: boolean) {
  const waiting = useInbox(workspaceId, false, !guest).data
  const unread = useLatestNotifications(workspaceId, { unread: true, limit: 100 }).data?.items.length
  // The task list, its statuses and the page tree wait 1 s so the page's own data is asked for first
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), 1000)
    return () => clearTimeout(timer)
  }, [])
  const mine = useTasks(workspaceId, { assignee_id: userId }, { exhaustive: true, enabled: !guest && userId !== '' && settled }).data?.pages.flatMap((page) => page.items) ?? []
  const statuses = useQueries({ queries: busiestProjects(mine).map((id) => statusesQuery(workspaceId, id)) }).flatMap((query) => query.data ?? [])
  const open = mine.filter((task) => !isClosedCategory(statuses.find((status) => status.id === task.status_id)?.category))
  const teamspaces = useTeamspaces(workspaceId, !guest).data ?? []
  const pages = usePageTree(workspaceId, !guest && settled).data ?? []
  const docs = Object.fromEntries(projectIds.map((id) => {
    const teamspace = teamspaces.find((item) => item.project_id === id)
    return [id, teamspace ? docTree(pages, teamspace.id) : []]
  }))
  return { inbox: waiting ? waiting.waiting.length + waiting.unnamed.length + (waiting.proposal_notices?.length ?? 0) + (waiting.quality_notices?.length ?? 0) + (waiting.check_ins_due?.length ?? 0) : 0, unread, myTasks: open.length, docs }
}
