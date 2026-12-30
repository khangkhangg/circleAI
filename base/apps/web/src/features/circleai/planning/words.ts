import type { Objectives } from './api'
import { distinctKeyResults } from './myKeyResults'
import { locale, t, tn } from '@/features/circleai/i18n'

export const day = (value: string, year = false) => new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }).replace(',', '')

export const periodName = (period: string) => /^\d{4}-\d\d$/.test(period)
  ? new Date(`${period}-01T12:00:00`).toLocaleDateString(locale(), { month: 'short', year: 'numeric' })
  : period.includes('-Q') ? `${period.slice(5)} ${period.slice(0, 4)}` : period

export type Scale = 'month' | 'quarter' | 'year'
export const scaleOf = (period: string): Scale => /^\d{4}-\d\d$/.test(period) ? 'month' : period.includes('-Q') ? 'quarter' : 'year'
const month = (today: Date, step: number) => { const at = new Date(today.getFullYear(), today.getMonth() + step, 1); return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}` }
/** The period of one scale that holds today, and the few around it to pick from. */
export const periodOf = (scale: Scale, today: Date) => scale === 'month' ? month(today, 0) : scale === 'year' ? String(today.getFullYear()) : currentPeriod(today)
export const periodsFor = (scale: Scale, today: Date) => scale === 'month' ? [-1, 0, 1].map((step) => month(today, step)) : scale === 'year' ? [-1, 0, 1].map((step) => String(today.getFullYear() + step)) : periods(today)

/** The quarter before, this one, the next one, this year and the next. */
export function periods(today: Date) {
  const year = today.getFullYear()
  const quarter = Math.floor(today.getMonth() / 3)
  const quarters = [-1, 0, 1].map((step) => `${year + Math.floor((quarter + step) / 4)}-Q${((quarter + step + 4) % 4) + 1}`)
  return [...quarters, String(year), String(year + 1)]
}

export const nextPeriod = (period: string) => {
  const [year, quarter] = period.split('-Q')
  return quarter ? `${Number(year) + (quarter === '4' ? 1 : 0)}-Q${(Number(quarter) % 4) + 1}` : String(Number(year) + 1)
}

export const currentPeriod = (today: Date) => periods(today)[1]!

export function amount(value: number, unit: string) {
  const text = value.toLocaleString('en-US', { maximumFractionDigits: 2 })
  return unit === 'money' ? `$${text}` : unit === 'percent' ? `${text}%` : text
}

export const count = (n: number, word: string) => tn(n, `{count} ${word}`, `{count} ${word}s`)

export function headline(data: Objectives) {
  const name = periodName(data.period)
  const results = distinctKeyResults(data.objectives)
  const quiet = { risk: [], note: '' }
  if (data.closed) {
    const achieved = data.closed.achieved ?? results.filter((result) => result.state === 'achieved').length
    return { line: t('{name}: {achieved} achieved, {n3} missed. Closed by {by_name} on {n5}.', { name, achieved, n3: data.closed.missed ?? results.length - achieved, by_name: data.closed.by_name, n5: day(data.closed.at, true) }), ...quiet, note: data.can_reopen ? (data.closed.reopen_until ? t('Read only. You can reopen this {word} until {date}.', { word: data.period.includes('-Q') ? t('quarter') : t('year'), date: day(data.closed.reopen_until, true) }) : t('Read only. This {word} can be reopened for 14 days.', { word: (data.period.includes('-Q') ? t('quarter') : t('year')) })) : 'Read only.' }
  }
  if (data.starts_in) return { line: t('{name} starts on {n2}, in {n3}. {n4}, {n5}.', { name, n2: day(data.start), n3: count(data.starts_in, 'day'), n4: count(data.objectives.length, 'objective'), n5: count(results.length, 'key result') }), ...quiet }
  if (data.ended) return { line: t('{name} ended on {n2}. {n3} to close.', { name, n2: day(data.end), n3: count(results.length, 'key result') }), ...quiet }
  const on = data.objectives.reduce((sum, objective) => sum + objective.on_track, 0)
  const kind = data.period.includes('-Q') ? 'quarter' : 'year'
  return { line: t('{name}: {on} of {n3} on track.', { name, on, n3: count(results.length, 'key result') }), risk: results.filter((result) => result.state === 'at_risk'), note: t('{n1} left. {gone}% of the {kind} is gone.', { n1: count(data.days_left, 'day'), gone: data.gone, kind }) }
}
