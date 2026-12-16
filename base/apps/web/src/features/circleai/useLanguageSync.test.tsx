import { afterAll, afterEach, expect, mock, test } from 'bun:test'
import { cleanup, renderHook } from '@testing-library/react'
import { setLanguage } from './i18n'

const real = { ...(await import('./switches')) }
mock.module('./switches', () => ({ useSwitches: () => ({ off: ['english'], known: true }) }))
const { useLanguageSync } = await import('./useLanguageSync')

// the mock must not leak into other test files
afterAll(() => { mock.module('./switches', () => real) })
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
