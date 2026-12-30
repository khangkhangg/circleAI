import type { TaskRecord, TaskRelationRecord } from '@orbit/api/generated/types.gen'
import { relationGroupOf } from '@/features/tasks/relationsLib'
import { statusOf } from './work'

/** D236: a new "blocker blocks blocked" link closes a loop when `blocked` already leads to `blocker`. */
export async function makesLoop(blocker: string, blocked: string, blockedBy: (id: string) => Promise<string[]>): Promise<boolean> {
  const seen = new Set<string>()
  const queue = [blocker]
  for (let id = queue.pop(); id; id = queue.pop()) {
    if (id === blocked) return true
    if (seen.has(id)) continue
    seen.add(id)
    queue.push(...await blockedBy(id))
  }
  return false
}

export interface Link { blocker: string; blocked: string; late: boolean; pushes: number }

/** The links that still hold: the blocker is not done. `pushes` is how many days it ends after the task it blocks. */
export function openLinks(blockedBy: Record<string, string[]>, tasks: readonly TaskRecord[], statuses: Parameters<typeof statusOf>[1]): Link[] {
  const byId = new Map(tasks.map((task) => [task.id, task]))
  const day = (due: string | null | undefined) => (due ? Date.parse(due.slice(0, 10)) : NaN)
  return Object.entries(blockedBy).flatMap(([blocked, blockers]) => blockers.flatMap((blocker) => {
    const [from, to] = [byId.get(blocker), byId.get(blocked)]
    if (!from || !to || statusOf(from, statuses) === 'done' || statusOf(to, statuses) === 'done') return []
    const pushes = Math.round((day(from.due_at) - day(to.due_at)) / 86_400_000)
    return [{ blocker, blocked, late: pushes > 0, pushes: pushes > 0 ? pushes : 0 }]
  }))
}

export const linkChips = (links: readonly Link[], id: string) => ({
  waitsOn: links.filter((link) => link.blocked === id).length || undefined,
  blocks: links.filter((link) => link.blocker === id).length || undefined,
})

/** Open blockers read on a page: one request each, so only the first 20 (shortcut: the rest show no link, replace with one project-links call). */
export const LINK_FETCH_CAP = 20
export const waitingTasks = (tasks: readonly TaskRecord[]) => tasks.filter((task) => task.blocked).slice(0, LINK_FETCH_CAP)

/** Titles of the tasks that block this one and are not done yet. */
export const openBlockerTitles = (relations: readonly TaskRelationRecord[], statuses: Parameters<typeof statusOf>[1]) =>
  relations
    .filter((relation) => relationGroupOf(relation) === 'blocked_by' && statuses.find((status) => status.id === relation.task.status_id)?.category !== 'completed')
    .map((relation) => relation.task.title)
