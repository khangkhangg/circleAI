import type { Item } from './api'
import { locale, t } from '@/features/circleai/i18n'

const format = (value: string, options: Intl.DateTimeFormatOptions) => new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString(locale(), options).replace(',', '')
export const shortDay = (value: string) => format(value, { weekday: 'short', day: 'numeric', month: 'short' })
export const dayTime = (value: string) => new Date(value).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
const localDay = (value: string) => (value.length === 10 ? value : new Date(value).toLocaleDateString('en-CA'))
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(localDay(to)) - Date.parse(localDay(from))) / 86_400_000)

/** D18: a declined item can be restored for 30 days. */
export const restoreUntil = (decidedAt: string) => format(new Date(Date.parse(decidedAt) + 30 * 86_400_000).toISOString(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export const firstName = (name: string) => (/^Speaker \d+$/.test(name) ? name : name.split(' ')[0]!)

export const acceptedText = (owner: { name: string | null; person_id: string | null }) => !owner.name
  ? 'Accepted.'
  : owner.person_id ? t('Accepted. {n1} has the task.', { n1: firstName(owner.name) }) : t('Accepted. The task has no owner, because {name} is not a workspace member.', { name: owner.name })

/** Tasks-mytasks: what meetings gave this person in the last 7 days. */
export const fromMeetings = (items: readonly Item[], today: string) => items.filter((item) => item.kind === 'task' && item.mine && item.task_id && daysBetween(item.decided_at!, today) < 7)

export const restoreNote = (decidedAt: string, reason: string | null) => `${shortDay(decidedAt)}. Restore until ${restoreUntil(decidedAt)}.${reason ? ` ${reason}` : ''}`

/** Rows keep the place they had on this visit. `kept` are rows decided here, which the server no longer lists. */
export function inPlace<T extends { id: string }>(order: string[], listed: T[], kept: Record<string, T>): { rows: T[]; order: string[] } {
  const next = [...order, ...listed.filter((row) => !order.includes(row.id)).map((row) => row.id)]
  const rows = [...listed.filter((row) => !kept[row.id]), ...Object.values(kept)]
  return { rows: rows.sort((a, b) => next.indexOf(a.id) - next.indexOf(b.id)), order: next }
}

export function sentence(item: Pick<Item, 'kind' | 'title' | 'due' | 'was' | 'owner' | 'state'>): string {
  const done = item.state === 'applied' || item.state === 'accepted'
  if (item.kind === 'date_change') return `${done ? 'Moved' : 'Move'} ${item.title}${item.was ? t(' from {n1}', { n1: shortDay(item.was) }) : ''}${item.due ? ` to ${shortDay(item.due)}` : ''}`
  const start = done ? (item.owner.name ? t('Added a task for {name}', { name: item.owner.name }) : 'Added a task') : item.owner.name ? t('Give {name} a task', { name: item.owner.name }) : 'Add a task'
  return `${start}: ${item.title}${item.due ? t(', due {n1}', { n1: shortDay(item.due) }) : ''}`
}

/** D101: only the speaker reads "You said this". */
export function saidAbout(item: Pick<Item, 'quote' | 'owner'>, me: string): string {
  if (!item.quote) return ''
  const own = item.quote.speaker === item.owner.name
  if (item.quote.person_id === me) return own ? t('You said this about your own work.') : t('You said this in the meeting.')
  if (own) return t('{speaker} said this about their own work.', { speaker: item.quote.speaker })
  // asking takes the owner's name and a question, or nothing shows that it was a request
  const asked = item.owner.person_id === me && item.quote.text.includes('?') && item.quote.text.includes(firstName(item.owner.name ?? ''))
  return asked ? t('{speaker} asked you in the meeting.', { speaker: item.quote.speaker }) : t('{speaker} said this in the meeting.', { speaker: item.quote.speaker })
}
