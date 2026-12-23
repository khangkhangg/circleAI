import { beforeEach, expect, test } from 'bun:test'
import { readDocWidth } from './docWidth'

beforeEach(() => localStorage.clear())

test('the personal width defaults to the text column and reads the saved choice', () => {
  expect(readDocWidth()).toBe('text')
  localStorage.setItem('orbit.docs.width', 'wide')
  expect(readDocWidth()).toBe('wide')
  localStorage.setItem('orbit.docs.width', 'nonsense')
  expect(readDocWidth()).toBe('text')
})
