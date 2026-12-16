import { useState } from 'react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'

/** Levels shown below a root: deeper tasks sit on the last one, so a deep tree does not push titles off the row. */
export const MAX_DEPTH = 2

export interface NestedRow { task: TaskRecord; depth: number; foldable: boolean; parent?: TaskRecord }

/**
 * One group's flat task list as rows in tree order. A task sits under its parent only when the
 * parent is in the same list. Otherwise it is a root and carries its parent for a chip, unless that
 * parent is `rootId` (a feature, whose header row already names it). A folded parent hides its subtree.
 */
export function nestRows(list: readonly TaskRecord[], all: readonly TaskRecord[], folded: ReadonlySet<string>, rootId?: string): NestedRow[] {
  const ids = new Set(list.map((task) => task.id))
  const kids = new Map<string, TaskRecord[]>()
  for (const task of list) if (task.parent_task_id && ids.has(task.parent_task_id)) kids.set(task.parent_task_id, [...(kids.get(task.parent_task_id) ?? []), task])
  const rows: NestedRow[] = []
  const seen = new Set<string>()
  const visit = (task: TaskRecord, depth: number, parent?: TaskRecord) => {
    if (seen.has(task.id)) return
    seen.add(task.id)
    const below = kids.get(task.id) ?? []
    rows.push({ task, depth: Math.min(depth, MAX_DEPTH), foldable: below.length > 0, parent })
    if (!folded.has(task.id)) for (const child of below) visit(child, depth + 1)
  }
  for (const task of list) {
    if (task.parent_task_id && ids.has(task.parent_task_id)) continue
    const parent = task.parent_task_id && task.parent_task_id !== rootId ? all.find((item) => item.id === task.parent_task_id) : undefined
    visit(task, 0, parent)
  }
  return rows
}

/** Every level below each task: how many there are and how many are done. */
export function descendantCounts(all: readonly TaskRecord[], isDone: (task: TaskRecord) => boolean) {
  const kids = new Map<string, TaskRecord[]>()
  for (const task of all) if (task.parent_task_id) kids.set(task.parent_task_id, [...(kids.get(task.parent_task_id) ?? []), task])
  const counts = new Map<string, { done: number; total: number }>()
  const count = (id: string, guard: number): { done: number; total: number } => {
    const known = counts.get(id)
    if (known) return known
    const sum = { done: 0, total: 0 }
    if (guard > 0) for (const child of kids.get(id) ?? []) {
      const below = count(child.id, guard - 1)
      sum.total += 1 + below.total
      sum.done += (isDone(child) ? 1 : 0) + below.done
    }
    counts.set(id, sum)
    return sum
  }
  for (const id of kids.keys()) count(id, 8)
  return counts
}

/** The parents a person folded in this project. They stay folded on the next visit. */
export function useFolded(projectId: string) {
  const key = `circleai.work.folded.${projectId}`
  const read = () => { try { return new Set<string>(JSON.parse(localStorage.getItem(key) ?? '[]')) } catch { return new Set<string>() } }
  const [folded, setFolded] = useState(read)
  const toggle = (id: string) => setFolded((old) => {
    const next = new Set(old)
    if (!next.delete(id)) next.add(id)
    try { localStorage.setItem(key, JSON.stringify([...next])) } catch { /* shortcut: a full or blocked store only loses the memory, replace if folds must sync */ }
    return next
  })
  return [folded, toggle] as const
}
