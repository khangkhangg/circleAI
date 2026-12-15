import type { Item } from './api'
import { locale } from '@/features/circleai/i18n'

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
  : owner.person_id ? `Accepted. ${firstName(owner.name)} has the task.` : `Accepted. The task has no owner, because ${owner.name} is not a workspace member.`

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
  if (item.kind === 'date_change') return `${done ? 'Moved' : 'Move'} ${item.title}${item.was ? ` from ${shortDay(item.was)}` : ''}${item.due ? ` to ${shortDay(item.due)}` : ''}`
  const start = done ? (item.owner.name ? `Added a task for ${item.owner.name}` : 'Added a task') : item.owner.name ? `Give ${item.owner.name} a task` : 'Add a task'
  return `${start}: ${item.title}${item.due ? `, due ${shortDay(item.due)}` : ''}`
}

/** D101: only the speaker reads "You said this". */
export function saidAbout(item: Pick<Item, 'quote' | 'owner'>, me: string): string {
  if (!item.quote) return ''
  const own = item.quote.speaker === item.owner.name
  if (item.quote.person_id === me) return own ? 'You said this about your own work.' : 'You said this in the meeting.'
  if (own) return `${item.quote.speaker} said this about their own work.`
  // asking takes the owner's name and a question, or nothing shows that it was a request
  const asked = item.owner.person_id === me && item.quote.text.includes('?') && item.quote.text.includes(firstName(item.owner.name ?? ''))
  return asked ? `${item.quote.speaker} asked you in the meeting.` : `${item.quote.speaker} said this in the meeting.`
}
