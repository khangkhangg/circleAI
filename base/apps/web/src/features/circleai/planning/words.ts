import type { Objectives } from './api'
import { locale } from '@/features/circleai/i18n'

export const day = (value: string, year = false) => new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }).replace(',', '')

export const periodName = (period: string) => period.includes('-Q') ? `${period.slice(5)} ${period.slice(0, 4)}` : period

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

export const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export function headline(data: Objectives) {
  const name = periodName(data.period)
  const results = data.objectives.flatMap((objective) => objective.key_results)
  const quiet = { risk: [], note: '' }
  if (data.closed) {
    const achieved = results.filter((result) => result.state === 'achieved').length
    return { line: `${name}: ${achieved} achieved, ${results.length - achieved} missed. Closed by ${data.closed.by_name} on ${day(data.closed.at, true)}.`, ...quiet, note: data.can_reopen ? `Read only. This ${data.period.includes('-Q') ? 'quarter' : 'year'} can be reopened for 14 days.` : 'Read only.' }
  }
  if (data.starts_in) return { line: `${name} starts on ${day(data.start)}, in ${count(data.starts_in, 'day')}. ${count(data.objectives.length, 'objective')}, ${count(results.length, 'key result')}.`, ...quiet }
  if (data.ended) return { line: `${name} ended on ${day(data.end)}. ${count(results.length, 'key result')} to close.`, ...quiet }
  const on = data.objectives.reduce((sum, objective) => sum + objective.on_track, 0)
  const kind = data.period.includes('-Q') ? 'quarter' : 'year'
  return { line: `${name}: ${on} of ${count(results.length, 'key result')} on track.`, risk: results.filter((result) => result.state === 'at_risk'), note: `${count(data.days_left, 'day')} left. ${data.gone}% of the ${kind} is gone.` }
}
