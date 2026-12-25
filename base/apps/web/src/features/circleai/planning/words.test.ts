import { expect, test } from 'bun:test'
import { headline, periods } from './words'

test('the period menu crosses the year', () => {
  expect(periods(new Date(2026, 11, 3))).toEqual(['2026-Q3', '2026-Q4', '2027-Q1', '2026', '2027'])
  expect(periods(new Date(2027, 0, 5))[0]).toBe('2026-Q4')
})

test('the headline counts what is on track and names what is at risk', () => {
  const data = { period: '2026-Q4', closed: null, starts_in: 0, ended: false, days_left: 28, gone: 70, objectives: [{ on_track: 1, key_results: [{ id: 'a', name: 'A', state: 'on_track' }, { id: 'b', name: 'B', state: 'at_risk' }] }] }
  const said = headline(data as never)
  expect(said.line).toBe('Q4 2026: 1 of 2 key results on track.')
  expect(said.risk.map((result) => result.name)).toEqual(['B'])
  expect(said.note).toBe('28 days left. 70% of the quarter is gone.')
})

test('a closed quarter says it can be reopened', () => {
  const data = { period: '2026-Q4', closed: { by_name: 'Hana Kimura', at: '2027-01-04' }, can_reopen: true, objectives: [] }
  expect(headline(data as never).note).toBe('Read only. This quarter can be reopened for 14 days.')
  expect(headline({ ...data, can_reopen: false } as never).note).toBe('Read only.')
})

