import { useState } from 'react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import type { Feature, Group } from './work'
import { t } from '@/features/circleai/i18n'

export type Zoom = 'week' | 'month' | 'quarter'
const ZOOM = 'circleai.timeline-zoom'

/** The zoom someone picked stays when they come back from a task. */
export function useZoom(key = ZOOM, first: Zoom = 'month') {
  const [zoom, setZoom] = useState<Zoom>(() => (localStorage.getItem(key) as Zoom | null) ?? first)
  return [zoom, (next: Zoom) => { localStorage.setItem(key, next); setZoom(next) }] as const
}
// pixels a day, and how far into the window today sits, as each board draws it
export const SCALES = {
  roadmap: { week: 13.5, month: 6.75, quarter: 4.67, past: 0.37 },
  work: { week: 60, month: 14.4, quarter: 4.67, past: 0.45 },
} as const

const DAY = 86_400_000
export const dayNumber = (date: string) => Date.parse(date.slice(0, 10)) / DAY
export const isoDay = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)

/** The chart is as wide as its window, and `past` of it lies before today. A window under 800 px scrolls. `shift` moves it by days. */
export function scale(today: string, px: number, past: number, view: number, shift = 0) {
  const width = Math.max(view, 800)
  const start = dayNumber(today) - (past * width) / px + shift
  return { start, width, x: (date: string) => (dayNumber(date) - start) * px }
}

/** Days to move the window right so the next milestone shows, while today stays in view. */
export function fitShift(today: string, dates: readonly string[], px: number, past: number, view: number) {
  const { start, width } = scale(today, px, past, view, 0)
  const end = start + width / px
  const now = dayNumber(today)
  const next = Math.min(...dates.map(dayNumber).filter((day) => day > now))
  if (!Number.isFinite(next) || next < end - 2) return 0
  return Math.max(0, Math.min(Math.ceil(next + 3 - end), Math.floor(now - 2 - start)))
}

/** Where a bar's label goes: right while it fits, else left, else the side with more room, cut short. */
export function side(from: number, to: number, need: number, left: number, right: number, before = false) {
  // a link line enters a bar from the right 8 px out, so its name keeps 20 px clear of it
  const gap = before ? 20 : 10
  const after = right - to - gap
  const ahead = from - left - 8
  const end = (before && ahead >= need) || (need > after && ahead > after)
  return end ? { from: left + 8, to: from - 8, end } : { from: to + gap, to: right, end }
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

/** The rows on screen. Undated tasks have no place on a timeline, so a fold row counts them. */
export function timelineRows(groups: readonly Group[], { toggled, shown, opens, defaultOpen, fold = false, only, focus }: {
  toggled: Record<string, boolean | undefined>; shown: (task: TaskRecord) => boolean; opens: (feature: Feature, group: Group) => boolean;
  /** a milestone nobody opened by hand: the roadmap opens only the first that is not done */
  defaultOpen?: (group: Group) => boolean; fold?: boolean
  /** the tasks to keep, and no feature or milestone without 1 of them */
  only?: ReadonlySet<string>
  /** the chosen chain: other milestones close, and other features go */
  focus?: ReadonlySet<string>
}): Row[] {
  // a task that is itself a feature has its own row: never a second one as somebody's task
  const featureTasks = new Set(groups.flatMap((group) => group.features.map((feature) => feature.task.id)))
  const kept = (task: TaskRecord) => !featureTasks.has(task.id) && (!only || only.has(task.id))
  const chosen = (task: TaskRecord) => Boolean(focus?.has(task.id))
  return groups.flatMap((group) => {
    const features = group.features.filter((feature, at, all) => all.findIndex((item) => item.task.id === feature.task.id) === at && (!only || feature.children.some(kept)))
    if (only && !features.length && !group.tasks.some(kept)) return []
    const id = group.milestone?.id ?? 'none'
    const set = toggled[id]
    const open = set ?? (focus ? group.tasks.some(chosen) || features.some((feature) => feature.children.some(chosen)) : defaultOpen ? defaultOpen(group) : group.done < group.total || !group.total)
    const rows: Row[] = [{ kind: 'milestone', id, open, group }]
    if (!open) return rows
    for (const feature of focus && !set ? features.filter((item) => item.children.some(chosen)) : features) {
      const hand = toggled[feature.task.id]
      const isOpen = hand ?? opens(feature, group)
      rows.push({ kind: 'feature', id: feature.task.id, open: isOpen, group, feature })
      if (!isOpen) continue
      const children = feature.children.filter(kept)
      const dated = children.filter((task) => task.due_at).sort((a, b) => a.due_at!.localeCompare(b.due_at!))
      // opened by hand shows every task, opened by default only the ones that matter
      const listed = hand ? dated : dated.filter(shown)
      const hidden = children.filter((task) => !listed.includes(task) && (hand || (fold && task.due_at)))
      if (hidden.length) rows.push({ kind: 'fold', id: t('{id} fold', { id: feature.task.id }), hidden })
      for (const task of listed) rows.push({ kind: 'task', id: task.id, depth: 2, task })
    }
    const alone = group.tasks.filter(kept)
    const undated = set ? alone.filter((task) => !task.due_at) : []
    if (undated.length) rows.push({ kind: 'fold', id: t('{id} fold', { id }), hidden: undated })
    for (const task of alone.filter((item) => item.due_at && (set || shown(item)))) rows.push({ kind: 'task', id: task.id, depth: 1, task })
    return rows
  })
}

/** The features of a milestone, earliest first, as the boards list them. */
export const sortedByStart = (features: Feature[]) => {
  const first = (feature: Feature) => feature.children.flatMap((task) => [task.due_start_at ?? task.due_at]).filter(Boolean).sort()[0] ?? '9'
  return [...features].sort((a, b) => first(a).localeCompare(first(b)))
}
