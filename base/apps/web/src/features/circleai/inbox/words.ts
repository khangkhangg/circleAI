import type { Item } from './api'

const format = (value: string, options: Intl.DateTimeFormatOptions) => new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString('en-GB', options).replace(',', '')
export const shortDay = (value: string) => format(value, { weekday: 'short', day: 'numeric', month: 'short' })
export const dayTime = (value: string) => new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to.slice(0, 10)) - Date.parse(from.slice(0, 10))) / 86_400_000)

/** D18: a declined item can be restored for 30 days. */
export const restoreUntil = (decidedAt: string) => format(new Date(Date.parse(decidedAt) + 30 * 86_400_000).toISOString(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export const firstName = (name: string) => name.split(' ')[0]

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
  return item.owner.person_id === me ? `${item.quote.speaker} asked you in the meeting.` : `${item.quote.speaker} said this in the meeting.`
}
