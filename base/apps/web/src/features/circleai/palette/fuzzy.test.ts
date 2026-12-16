import { expect, test } from 'bun:test'
import { fold, fuzzy } from './fuzzy'

test('accents fold away, so "ke hoach" finds "Kế hoạch"', () => {
  expect(fold('Kế hoạch Đà Nẵng')).toBe('ke hoach da nang')
  expect(fuzzy('Kế hoạch quý 4', 'ke hoach')).not.toBeNull()
  expect(fuzzy('Đà Nẵng', 'da nang')).not.toBeNull()
})

test('a match is a contiguous run, then word starts, then letters in order', () => {
  expect(fuzzy('New task', 'task')?.rank).toBe(0)
  expect(fuzzy('Go to my tasks', 'gmt')?.rank).toBe(2)
  expect(fuzzy('Go to my tasks', 'my ta')?.rank).toBe(0)
  expect(fuzzy('Open the Roadmap page', 'road pa')?.rank).toBe(1)
  expect(fuzzy('New task', 'zz')).toBeNull()
})

test('it says which letters matched, so the palette can bold them', () => {
  expect(fuzzy('New task', 'task')?.at).toEqual([4, 5, 6, 7])
  expect(fuzzy('Go to my tasks', 'gmt')?.at).toEqual([0, 6, 9])
})

test('an empty query matches everything', () => {
  expect(fuzzy('Anything', '  ')).toEqual({ rank: 0, at: [] })
})
