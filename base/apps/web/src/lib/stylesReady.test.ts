import { afterEach, expect, test } from 'bun:test'
import { whenStylesLoaded } from './stylesReady'

afterEach(() => document.head.replaceChildren())

const link = (loaded: boolean) => {
  const el = document.createElement('link')
  el.rel = 'stylesheet'
  el.href = '/x.css'
  Object.defineProperty(el, 'sheet', { value: loaded ? {} : null, configurable: true })
  document.head.append(el)
  return el
}

test('there is no wait when the page has no stylesheet link', async () => {
  await whenStylesLoaded(50)
})

test('a stylesheet that is already loaded does not wait', async () => {
  link(true)
  await whenStylesLoaded(50)
})

test('a stylesheet that is not loaded holds the render until it loads', async () => {
  const el = link(false)
  let done = false
  const wait = whenStylesLoaded(1000).then(() => { done = true })
  await new Promise((resolve) => setTimeout(resolve, 20))
  expect(done).toBe(false)
  el.dispatchEvent(new Event('load'))
  await wait
  expect(done).toBe(true)
})

test('a stylesheet that fails to load stops the wait too', async () => {
  const el = link(false)
  const wait = whenStylesLoaded(1000)
  el.dispatchEvent(new Event('error'))
  await wait
})

test('the wait gives up after the timeout and the app renders anyway', async () => {
  link(false)
  const start = Date.now()
  await whenStylesLoaded(40)
  expect(Date.now() - start).toBeGreaterThanOrEqual(35)
})
