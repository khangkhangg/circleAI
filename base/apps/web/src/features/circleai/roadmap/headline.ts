import { locale, t, tn } from '@/features/circleai/i18n'
const DAY = 86_400_000
const days = (n: number) => tn(n, '{count} day', '{count} days')

/** What the top of the roadmap says about the last milestone and the current one. */
export function roadmapLines(project: string, groups: { name?: string; due?: string; done: number; total: number }[], today: string, { late, waiting = 0, proposed, launch }: { late?: { title: string; pushes: number }; waiting?: number; proposed?: string; launch?: string } = {}) {
  // the project launch date wins over the last milestone, so Home and Roadmap agree
  const due = launch || groups.flatMap((group) => (group.due ? [group.due] : [])).sort().at(-1)
  const left = due ? Math.round((Date.parse(due) - Date.parse(today)) / DAY) : 0
  const current = groups.find((group) => group.name && group.done < group.total)
  const done = groups.reduce((sum, group) => sum + group.done, 0)
  const total = groups.reduce((sum, group) => sum + group.total, 0)
  const day = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
  if (late) return {
    line: t('{title} waits on a task due {pushes} after it.', { title: late.title, pushes: days(late.pushes) }),
    note: [
      waiting ? tn(waiting, '{count} task waits on people outside.', '{count} tasks wait on people outside.') : '',
      current?.due ? t('{name} is due {date}{extra}.', { name: current.name, date: day(current.due), extra: proposed ? t(', and {n1} is proposed', { n1: day(proposed).slice(4) }) : '' }) : '',
    ].filter(Boolean).join(' '),
  }
  return {
    line: due ? t('{project} is due {date}, {when}.', { project, date: day(due), when: left < 0 ? t('{days} ago', { days: days(-left) }) : t('in {days}', { days: days(left) }) }) : t('{project} has no due date.', { project }),
    note: t('{done} of {total} tasks are done.{extra}', { done, total, extra: current ? t(' {n1} are open in {name}.', { n1: current.total - current.done, name: current.name }) : '' }),
  }
}

/** The widths of the Blocking table at 1440, from the board: the last column takes the rest. */
/** Which of the five columns show: the Owner column (2) gives its room to the open milestone panel. */
export const blockingShown = (panelOpen: boolean) => [0, 1, 2, 3, 4].filter((index) => !(panelOpen && index === 2))

export const BLOCKING_COLUMNS = ['w-2/7', 'w-3/10', 'w-1/7', 'w-1/8'] as const
