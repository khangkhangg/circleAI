import type { Group } from '../work/work'
const DAY = 86_400_000

/** What the top of the roadmap says about the last milestone and the current one. */
export function roadmapLines(project: string, groups: { name?: string; due?: string; done: number; total: number }[], today: string) {
  const due = groups.flatMap((group) => (group.due ? [group.due] : [])).sort().at(-1)
  const left = due ? Math.round((Date.parse(due) - Date.parse(today)) / DAY) : 0
  const current = groups.find((group) => group.name && group.done < group.total)
  const done = groups.reduce((sum, group) => sum + group.done, 0)
  const total = groups.reduce((sum, group) => sum + group.total, 0)
  const day = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
  return {
    line: due ? `${project} is due ${day(due)}, ${left < 0 ? `${-left} ${left === -1 ? 'day' : 'days'} ago` : `in ${left} ${left === 1 ? 'day' : 'days'}`}.` : `${project} has no due date.`,
    note: `${done} of ${total} tasks are done.${current ? ` ${current.total - current.done} are open in ${current.name}.` : ''}`,
  }
}

/** D244: the groups with only the tasks that are linked or blocked, and no empty feature or milestone. */
export function onlyLinked(groups: Group[], keep: ReadonlySet<string>): Group[] {
  return groups.map((group) => ({
    ...group,
    features: group.features.map((feature) => ({ ...feature, children: feature.children.filter((task) => keep.has(task.id)) })).filter((feature) => feature.children.length),
    tasks: group.tasks.filter((task) => keep.has(task.id)),
  })).filter((group) => group.features.length || group.tasks.length)
}
