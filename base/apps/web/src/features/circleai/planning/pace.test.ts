import { expect, test } from 'bun:test'
import { expectedPercent } from './pace'

test('expected percent is measured from start to target like the bar', () => {
  expect(expectedPercent({ start: 12, target: 40, expected: 37 })).toBe(89)
  expect(expectedPercent({ start: 10, target: 0, expected: 5 })).toBe(50)
  expect(expectedPercent({ start: 0, target: 10, expected: null })).toBeNull()
  expect(expectedPercent({ start: 5, target: 5, expected: 5 })).toBeNull()
  expect(expectedPercent({ start: 5, target: null, expected: 5 })).toBeNull()
})
