import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, renderHook } from '@testing-library/react'
import { setLanguage } from './i18n'

mock.module('./switches', () => ({ useSwitches: () => ({ off: ['english'], known: true }) }))
const { useLanguageSync } = await import('./useLanguageSync')

afterEach(() => { cleanup(); setLanguage('en') })

test('switching the language reloads once, and the next mount does not reload again', async () => {
  let reloads = 0
  Object.defineProperty(globalThis.location, 'reload', { configurable: true, value: () => { reloads += 1 } })
  setLanguage('en')
  renderHook(() => useLanguageSync('w'))
  await new Promise((r) => setTimeout(r, 500))
  expect(reloads).toBe(1)
  cleanup()
  renderHook(() => useLanguageSync('w'))
  expect(reloads).toBe(1)
})
