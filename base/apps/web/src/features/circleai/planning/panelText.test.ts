import { expect, test } from 'bun:test'
import { attribution, flagDetail, keyResultBadge, moveLine } from './panelText'

test('a key result state maps to the badge word', () => {
  expect(keyResultBadge('on_track')).toBe('on-track')
  expect(keyResultBadge('at_risk')).toBe('at-risk')
  expect(keyResultBadge('achieved')).toBe('done')
  expect(keyResultBadge('no_value')).toBe('not-started')
})

test('a late task gives its due date and days late, a blocked one what it waits on', () => {
  expect(flagDetail({ kind: 'late', task_id: 'a', title: 'A', days: 1, due: '2026-12-02' })).toContain('1 day late')
  expect(flagDetail({ kind: 'late', task_id: 'a', title: 'A', days: 2, due: '2026-12-02' })).toContain('2 days late')
  expect(flagDetail({ kind: 'blocked', task_id: 'b', title: 'B', days: null, waits_on: 'Insurer API access' })).toBe('Blocked by Insurer API access')
})

test('the proposal reads as a move and names the speaker and the meeting', () => {
  const proposal = { id: 'q', quote: 'Safer.', milestone: 'M3', was: '2026-12-18', due: '2026-12-22', speaker: 'Priya Nair', meeting: 'Sprint review', at: '2026-12-01' }
  expect(moveLine(proposal)).toContain('M3 moves from')
  expect(attribution(proposal)).toStartWith('Priya Nair, Sprint review')
})
