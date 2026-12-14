import type { TaskRecord } from '@orbit/api/generated/types.gen'
import type { Feature, Group } from './work'

export type Zoom = 'week' | 'month' | 'quarter'
// pixels a day, and how far into the window today sits, as each board draws it
export const SCALES = {
  roadmap: { week: 13.5, month: 6.75, quarter: 4.67, past: 0.37 },
  work: { week: 60, month: 14.4, quarter: 4.67, past: 0.45 },
} as const

const DAY = 86_400_000
export const dayNumber = (date: string) => Date.parse(date.slice(0, 10)) / DAY
export const isoDay = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)

/** A track of `px` pixels a day. It opens on a window of `view` pixels and scrolls to any date outside it. */
export function scale(today: string, px: number, past: number, view: number, dates: readonly string[]) {
  const first = dayNumber(today) - (past * view) / px
  const days = dates.map(dayNumber)
  const start = Math.min(first, ...days.map((day) => day - 3))
  // the room after the last date is for its label
  const end = Math.max(first + view / px, ...days.map((day) => day + 20))
  return { start, px, home: (first - start) * px, width: (end - start) * px, x: (date: string) => (dayNumber(date) - start) * px }
}

export interface Stuck { id: string; on?: string; depth: number; pushes: number; blocks: boolean }

/** 1 chain for each task that nothing blocks. A task lands as late as its latest blocker. */
export function chains(links: readonly { blocker: string; blocked: string }[], waiting: readonly string[], due: (id: string) => string | null | undefined): Stuck[][] {
  const after = (id: string) => links.filter((link) => link.blocker === id).map((link) => link.blocked)
  const blocked = new Set(links.map((link) => link.blocked))
  const roots = [...new Set([...links.map((link) => link.blocker), ...waiting])].filter((id) => !blocked.has(id))
  const seen = new Set<string>()
  const found = roots.map((root) => {
    const rows: Stuck[] = []
    const walk = (id: string, depth: number, lands: number, on?: string) => {
      if (seen.has(id)) return
      seen.add(id)
      const own = due(id) ? dayNumber(due(id)!) : NaN
      const end = Math.max(...[own, lands].filter((day) => !Number.isNaN(day)))
      // a blocker that is not stuck itself is only named as what the others wait on
      const listed = on !== undefined || waiting.includes(id)
      if (listed) rows.push({ id, ...(on === undefined ? {} : { on }), depth, pushes: own && end > own ? end - own : 0, blocks: after(id).length > 0 })
      // the one due first is read first
      for (const next of after(id).sort((a, b) => (due(a) ?? '').localeCompare(due(b) ?? ''))) walk(next, listed ? depth + 1 : depth, end, id)
    }
    walk(root, 0, -Infinity)
    return rows
  })
  return found.filter((rows) => rows.length).sort((a, b) => Number(b.length > 1) - Number(a.length > 1))
}

export type Row =
  | { kind: 'milestone'; id: string; open: boolean; group: Group }
  | { kind: 'feature'; id: string; open: boolean; group: Group; feature: Feature }
  | { kind: 'task'; id: string; depth: 1 | 2; task: TaskRecord }
  | { kind: 'fold'; id: string; hidden: TaskRecord[] }

/** The rows on screen. Undated tasks have no place on a timeline. */
export function timelineRows(groups: readonly Group[], { toggled, shown, opens, fold = false, only }: {
  toggled: Record<string, boolean | undefined>; shown: (task: TaskRecord) => boolean; opens: (feature: Feature, group: Group) => boolean; fold?: boolean
  /** the tasks to keep, and no feature or milestone without 1 of them */
  only?: ReadonlySet<string>
}): Row[] {
  const kept = (task: TaskRecord) => !only || only.has(task.id)
  return groups.flatMap((group) => {
    const features = group.features.filter((feature) => !only || feature.children.some(kept))
    if (only && !features.length && !group.tasks.some(kept)) return []
    const id = group.milestone?.id ?? 'none'
    const open = toggled[id] ?? (group.done < group.total || !group.total)
    const rows: Row[] = [{ kind: 'milestone', id, open, group }]
    if (!open) return rows
    for (const feature of features) {
      const set = toggled[feature.task.id]
      const isOpen = set ?? opens(feature, group)
      rows.push({ kind: 'feature', id: feature.task.id, open: isOpen, group, feature })
      if (!isOpen) continue
      const dated = feature.children.filter((task) => task.due_at && kept(task)).sort((a, b) => a.due_at!.localeCompare(b.due_at!))
      // opened by hand shows every task, opened by default only the ones that matter
      const listed = set ? dated : dated.filter(shown)
      const hidden = dated.filter((task) => !listed.includes(task))
      if (fold && hidden.length) rows.push({ kind: 'fold', id: `${feature.task.id} fold`, hidden })
      for (const task of listed) rows.push({ kind: 'task', id: task.id, depth: 2, task })
    }
    for (const task of group.tasks.filter((item) => item.due_at && kept(item) && shown(item))) rows.push({ kind: 'task', id: task.id, depth: 1, task })
    return rows
  })
}
