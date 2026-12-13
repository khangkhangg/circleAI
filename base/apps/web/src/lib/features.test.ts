import { expect, test } from 'bun:test'
import { isDisabledCommand, isDisabledPath } from './features'

test('a turned off feature refuses its pages and commands only', () => {
  expect(isDisabledPath('/mail/inbox', ['mail'])).toBe(true)
  expect(isDisabledPath('/mail', [])).toBe(false)
  expect(isDisabledPath('/docs', ['docs'])).toBe(true)
  expect(isDisabledPath('/docs/abc', ['docs'])).toBe(false)
  expect(isDisabledCommand('mail.reply', ['mail'])).toBe(true)
  expect(isDisabledCommand('task.logTime', ['mail'])).toBe(false)
})
