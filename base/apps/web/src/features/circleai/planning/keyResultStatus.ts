import type { KeyResult } from './api'

type State = KeyResult['state']

/**
 * The one reading of a key result for Home, the panel, the objectives page and the portfolio. With no value it is
 * "not started" until its due date has passed, then "missed". With a value the server's state stands.
 */
export function keyResultStatus(result: { actual: number | null; due?: string | null; state?: State; confidence?: string | null }, today: string): State {
  const said = result.confidence === 'at_risk' || result.confidence === 'on_track' ? result.confidence : null
  const status = pace(result, today)
  return said && (status === 'on_track' || status === 'at_risk') ? said : status
}

function pace(result: { actual: number | null; due?: string | null; state?: State }, today: string): State {
  if (result.state === 'done' || result.state === 'achieved') return result.state
  if (result.actual === null) return result.due && result.due.slice(0, 10) < today ? 'missed' : 'not_started'
  return !result.state || result.state === 'not_started' || result.state === 'no_value' ? 'on_track' : result.state
}

/** Drops a key result shown twice: the same id, or the same name, target and due day (the data can hold copies). */
export function uniqueResults<T extends { id: string; name: string; target?: number | null; due?: string | null }>(rows: readonly T[]): T[] {
  const ids = new Set<string>()
  const same = new Set<string>()
  return rows.filter((row) => {
    const key = `${row.name.trim().toLowerCase()}|${row.target ?? ''}|${row.due?.slice(0, 10) ?? ''}`
    if (ids.has(row.id) || same.has(key)) return false
    ids.add(row.id)
    same.add(key)
    return true
  })
}

// The local calendar date: toISOString gives the UTC date, a day behind in UTC+7 before 07:00.
export const todayIso = () => new Date().toLocaleDateString('en-CA')
