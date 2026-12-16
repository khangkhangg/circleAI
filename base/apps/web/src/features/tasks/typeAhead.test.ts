import { afterEach, expect, test } from 'bun:test'
import { startTypeAhead, takeTypeAhead } from './typeAhead'

afterEach(() => takeTypeAhead())
const press = (key: string) => window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))

test('keys typed between the click and the dialog are kept, Backspace included', () => {
  startTypeAhead()
  for (const key of 'Fix logn') press(key)
  press('Backspace')
  for (const key of 'in') press(key)
  expect(takeTypeAhead()).toBe('Fix login')
})

test('shortcut combinations are not held and nothing is held after the take', () => {
  startTypeAhead()
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))
  expect(takeTypeAhead()).toBe('')
  press('x')
  expect(takeTypeAhead()).toBe('')
})
