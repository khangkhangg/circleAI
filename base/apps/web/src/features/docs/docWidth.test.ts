import { beforeEach, expect, test } from 'bun:test'
import { pageColumnClass, readDocWidth } from './docWidth'

beforeEach(() => localStorage.clear())

test('the personal width defaults to the text column and reads the saved choice', () => {
  expect(readDocWidth()).toBe('text')
  localStorage.setItem('orbit.docs.width', 'wide')
  expect(readDocWidth()).toBe('wide')
  localStorage.setItem('orbit.docs.width', 'nonsense')
  expect(readDocWidth()).toBe('text')
})

test('full width takes the pane minus a 48 px gutter, the other widths keep their caps', () => {
  expect(pageColumnClass(true, 'text')).toContain('max-w-none')
  expect(pageColumnClass(true, 'wide')).toContain('px-12')
  expect(pageColumnClass(false, 'wide')).toContain('max-w-[1100px]')
  expect(pageColumnClass(false, 'text')).toBe('max-w-[760px]')
})
