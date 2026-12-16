import { t } from '@/features/circleai/i18n'

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

/** The next date a month and day fall on: this year, or next year when it has passed. */
function monthDay(month: number, day: number, today: Date) {
  const date = new Date(today.getFullYear(), month, day)
  if (date.getMonth() !== month) return null
  if (date < new Date(today.getFullYear(), today.getMonth(), today.getDate())) date.setFullYear(date.getFullYear() + 1)
  return iso(date)
}

/** A typed date as YYYY-MM-DD: "today", "tomorrow", "next week", "fri", "next fri", "12/24", "dec 24" or ISO. */
export function parseDay(text: string, today = new Date()): string | null {
  const word = text.trim().toLowerCase()
  if (/^\d{4}-\d{2}-\d{2}$/.test(word)) return Number.isNaN(Date.parse(word)) ? null : word
  const from = (days: number) => iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days))
  if (word === 'today') return from(0)
  if (word === 'tomorrow') return from(1)
  const ahead = /^in (\d+) (day|week)s?$/.exec(word)
  if (ahead) return from(Number(ahead[1]) * (ahead[2] === 'week' ? 7 : 1))
  if (word === 'next week') return from(7)
  const weekday = /^(?:next )?([a-z]{3})[a-z]*$/.exec(word)
  const at = weekday ? DAYS.indexOf(weekday[1]) : -1
  if (at >= 0) return from(((at - today.getDay() + 6) % 7) + 1)
  const slash = /^(\d{1,2})\/(\d{1,2})$/.exec(word)
  if (slash) return monthDay(Number(slash[1]) - 1, Number(slash[2]), today)
  const named = /^([a-z]{3})[a-z]* (\d{1,2})$/.exec(word)
  const month = named ? MONTHS.indexOf(named[1]) : -1
  return named && month >= 0 ? monthDay(month, Number(named[2]), today) : null
}

/** The year to show beside a typed date when it is not this year: "2027 (next year)", or "" for this year. */
export function yearNote(day: string, today = new Date()): string {
  const year = Number(day.slice(0, 4))
  if (year === today.getFullYear()) return ''
  return year === today.getFullYear() + 1 ? `${year} (${t('next year')})` : String(year)
}
