import { locale } from '@/features/circleai/i18n'
const DAY = 86_400_000

/** What the top of the roadmap says about the last milestone and the current one. */
export function roadmapLines(project: string, groups: { name?: string; due?: string; done: number; total: number }[], today: string, { late, waiting = 0, proposed }: { late?: { title: string; pushes: number }; waiting?: number; proposed?: string } = {}) {
  const due = groups.flatMap((group) => (group.due ? [group.due] : [])).sort().at(-1)
  const left = due ? Math.round((Date.parse(due) - Date.parse(today)) / DAY) : 0
  const current = groups.find((group) => group.name && group.done < group.total)
  const done = groups.reduce((sum, group) => sum + group.done, 0)
  const total = groups.reduce((sum, group) => sum + group.total, 0)
  const day = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
  if (late) return {
    line: `${late.title} waits on a task due ${late.pushes} ${late.pushes === 1 ? 'day' : 'days'} after it.`,
    note: [
      waiting ? `${waiting} ${waiting === 1 ? 'task waits' : 'tasks wait'} on people outside.` : '',
      current?.due ? `${current.name} is due ${day(current.due)}${proposed ? `, and ${day(proposed).slice(4)} is proposed` : ''}.` : '',
    ].filter(Boolean).join(' '),
  }
  return {
    line: due ? `${project} is due ${day(due)}, ${left < 0 ? `${-left} ${left === -1 ? 'day' : 'days'} ago` : `in ${left} ${left === 1 ? 'day' : 'days'}`}.` : `${project} has no due date.`,
    note: `${done} of ${total} tasks are done.${current ? ` ${current.total - current.done} are open in ${current.name}.` : ''}`,
  }
}

/** The widths of the Blocking table at 1440, from the board: the last column takes the rest. */
export const BLOCKING_COLUMNS = ['w-2/7', 'w-3/10', 'w-1/7', 'w-1/8'] as const
