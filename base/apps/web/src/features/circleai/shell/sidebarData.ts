import { useEffect, useState } from 'react'
import { useLatestNotifications } from '@/features/inbox/api'
import { useInbox } from '../inbox/api'
import { usePageTree } from '@/features/docs/api/pages'
import { useTeamspaces } from '@/features/docs/api/teamspaces'
import { childrenOf, pageTitle, type TreePage } from '@/features/docs/pageTree'
import { useTaskQuery } from '@/features/views/api/taskQuery'
import { PRESET_FILTERS, pageViewState } from '@/features/views/viewState'
import type { Doc } from './model'

export function docTree(pages: (TreePage & { title: string })[], teamspaceId: string, parentId: string | null = null): Doc[] {
  return childrenOf(pages, parentId)
    .filter((page) => page.teamspace_id === teamspaceId)
    .map((page) => ({ id: page.id, title: pageTitle(page), docs: docTree(pages, teamspaceId, page.id) }))
}

/** The sidebar's Inbox and My tasks counts and each project's doc tree. A guest gets none of them. */
export function useSidebarData(workspaceId: string, userId: string, projectIds: string[], guest: boolean) {
  // the page's own data is asked for first: the sidebar's side calls start 1 s later
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), 1000)
    return () => clearTimeout(timer)
  }, [])
  const waiting = useInbox(workspaceId, false, !guest && settled).data
  const unread = useLatestNotifications(workspaceId, { unread: true, limit: 100 }, settled).data?.items.length
  // The task list, its statuses and the page tree wait 1 s so the page's own data is asked for first
  // the My tasks page runs this same query, so the badge and the page header cannot differ
  const mine = useTaskQuery(workspaceId, PRESET_FILTERS.mine, pageViewState('preset:mine').display, !guest && userId !== '' && settled)
  const teamspaces = useTeamspaces(workspaceId, !guest && settled).data ?? []
  const pages = usePageTree(workspaceId, !guest && settled).data ?? []
  const docs = Object.fromEntries(projectIds.map((id) => {
    const teamspace = teamspaces.find((item) => item.project_id === id)
    return [id, teamspace ? docTree(pages, teamspace.id) : []]
  }))
  return { inbox: waiting ? waiting.waiting.length + waiting.unnamed.length + (waiting.proposal_notices?.length ?? 0) + (waiting.quality_notices?.length ?? 0) + (waiting.check_ins_due?.length ?? 0) : 0, unread, myTasks: mine.isLoading ? undefined : mine.tasks.length, docs }
}
