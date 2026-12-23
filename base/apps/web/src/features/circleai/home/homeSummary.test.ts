import { expect, test } from 'bun:test'
import { homeSummary } from './homeHeader'

test('the Home summary sentence shows live counts, and nothing for an empty project', () => {
  expect(homeSummary(3, 10, 2)).toBe('3 of 10 tasks done, 2 late')
  expect(homeSummary(0, 0, 0)).toBe('')
})
