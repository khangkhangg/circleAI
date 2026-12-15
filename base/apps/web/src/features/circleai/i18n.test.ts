import { afterEach, expect, test } from 'bun:test'
import { locale, setLanguage, t, tn } from './i18n'
import { vi } from './vi'
import { SWITCHES } from './switches'

afterEach(() => setLanguage('en'))

test('English is the default and returns the text unchanged', () => {
  expect(t('Save as doc')).toBe('Save as doc')
  expect(t('Add to {name}', { name: 'Work' })).toBe('Add to Work')
})

test('Vietnamese uses the table, fills values and falls back to English', () => {
  setLanguage('vi')
  expect(t('Save as doc')).toBe(vi['Save as doc'])
  expect(t('Add to {name}', { name: 'Work' })).toBe(vi['Add to {name}'].replace('{name}', 'Work'))
  expect(t('A sentence nobody translated')).toBe('A sentence nobody translated')
})

test('every Vietnamese entry keeps the same {values} as its English key', () => {
  const names = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join()
  for (const [en, text] of Object.entries(vi)) expect(names(text)).toBe(names(en))
})

test('the language switch is in Settings, Features', () => {
  expect(SWITCHES.map((item) => item.key)).toContain('english')
})

test('tn picks the one or other form, and dates follow the language', () => {
  expect(tn(1, '{count} task', '{count} tasks')).toBe('1 task')
  expect(tn(3, '{count} task', '{count} tasks')).toBe('3 tasks')
  expect(locale()).toBe('en-GB')
  setLanguage('vi')
  expect(locale()).toBe('vi-VN')
})
