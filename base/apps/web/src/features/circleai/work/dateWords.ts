import { locale, t } from '@/features/circleai/i18n'

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

/** The next date a month and day fall on: this year, or next year when it has passed. */
function monthDay(month: number, day: number, today: Date) {
  const date = new Date(today.getFullYear(), month, day)
  if (date.getMonth() !== month) return null
  if (date < new Date(today.getFullYear(), today.getMonth(), today.getDate())) date.setFullYear(date.getFullYear() + 1)
	if (date.getMonth() !== month) return null // 29 Feb has no next year
  return iso(date)
}

const full = (year: number, month: number, day: number) => {
  const date = new Date(year, month - 1, day)
  return date.getMonth() === month - 1 && date.getDate() === day ? iso(date) : null
}
// a full date: "1 dec 2026", "dec 1, 2026", "1 thang 12 2026", and 12/1/2026 (month first in English, day first in Vietnamese or when the first number is over 12)
const fullDate = (word: string): string | null | undefined => {
  const dayFirst = /^(?:ngày |ngay )?(\d{1,2}) (?:tháng|thang) (\d{1,2}),? (?:năm |nam )?(\d{4})$/.exec(word)
  if (dayFirst) return full(Number(dayFirst[3]), Number(dayFirst[2]), Number(dayFirst[1]))
  const dMonY = /^(\d{1,2}) ([a-z]{3})[a-z]*,? (\d{4})$/.exec(word)
  if (dMonY && MONTHS.indexOf(dMonY[2]) >= 0) return full(Number(dMonY[3]), MONTHS.indexOf(dMonY[2]) + 1, Number(dMonY[1]))
  const monDY = /^([a-z]{3})[a-z]* (\d{1,2}),? (\d{4})$/.exec(word)
  if (monDY && MONTHS.indexOf(monDY[1]) >= 0) return full(Number(monDY[3]), MONTHS.indexOf(monDY[1]) + 1, Number(monDY[2]))
  const num = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(word)
  if (num) {
    const [first, second] = [Number(num[1]), Number(num[2])]
    return locale().startsWith('vi') || first > 12 ? full(Number(num[3]), second, first) : full(Number(num[3]), first, second)
  }
  return undefined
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
  const complete = fullDate(word)
  if (complete !== undefined) return complete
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
