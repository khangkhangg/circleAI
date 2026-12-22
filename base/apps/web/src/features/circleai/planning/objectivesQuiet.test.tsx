import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { ObjectivesPage } from './ObjectivesPage'

let holdPost = false
const original = globalThis.fetch
afterEach(() => {
  holdPost = false
  cleanup()
  globalThis.fetch = original
})

const owner = { id: 'u', name: 'Hana' }
const kr = (extra: object = {}) => ({
  id: 'kr1', name: 'Result 1', how: 'typed', unit: 'number', start: 0, target: 6, actual: 1, state: 'on_track', percent: 20,
  expected: null, due: null, direction: 'up', history: [], owner, source: null, project_id: null, objective_id: 'o', can_type: true, ...extra,
})

function show(path: string, results = [kr()], ended = false, slow = false) {
  const calls: string[] = []
  let posted = false
  const objectives: Array<Record<string, unknown>> = [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner, key_results: results }]
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') {
      calls.push(`${init.method} ${url.pathname} ${init.body ?? ''}`)
      posted = true
      if (/key-results$/.test(url.pathname)) return Response.json({ id: 'kr9' })
      if (/\/objectives$/.test(url.pathname)) {
        if (holdPost) await new Promise(() => {}) // the save is slow on a busy Pi
        objectives.push({ id: 'o2', name: JSON.parse(String(init.body)).name, visible: 'everyone', on_track: 0, project_ids: [], owner, key_results: [] })
        return Response.json({ id: 'o2' })
      }
      return Response.json({ ok: true })
    }
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [] })
    if (/\/comments/.test(url.pathname)) return Response.json({ comments: [] })
    if (/\/portfolio/.test(url.pathname)) return Response.json({ projects: [] })
    if (/\/objectives$/.test(url.pathname)) {
      if (slow && posted) await new Promise(() => {}) // the page refetch is slow on a busy Pi
      return Response.json({ period: '2026-Q4', ended, end: '2026-12-31', closed: false, can_edit: true, starts_in: 0, days_left: 0, gone: 100, objectives, projects: [{ id: 'p1', name: 'Alpha' }, { id: 'p2', name: 'Beta' }], members: [{ id: 'u', name: 'Hana' }] })
    }
    return Response.json({ ok: true })
  }) as typeof fetch
  renderWithWorkspace(<ShortcutProvider><ObjectivesPage /></ShortcutProvider>, { path })
  return calls
}

/** Slice 1 of the Linear and Notion restyle: one quiet 40 px row, nothing boxed at rest. */
test('a key result row is one 40 px row, and the value is not a boxed button', async () => {
  show('/objectives?period=2026-Q4', [kr({ actual: null })])
  const button = await screen.findByRole('button', { name: /Actual value of/ })
  expect(button.className).not.toContain('border-control-edge')
  const row = button.closest('[data-key-result]') as HTMLElement
  expect(row.className).toContain('min-h-row')
})

test('an objective group has space above it, and the headline is not a blue link list', async () => {
  show('/objectives?period=2026-Q4', [kr({ state: 'at_risk' })])
  const section = (await screen.findByText('Grow')).closest('section') as HTMLElement
  expect(section.className).toContain('mt-4')
  expect(section.className).toContain('first:mt-0')
  expect(document.querySelector('main button.text-primary, main a.text-primary')).toBeNull()
})

test('J and K move a visible cursor, Enter opens the key result, Esc closes it, C opens the new objective box', async () => {
  const user = userEvent.setup()
  show('/objectives?period=2026-Q4', [kr({ id: 'a', name: 'Alpha result' }), kr({ id: 'b', name: 'Beta result' })])
  await screen.findByText('Alpha result')
  await user.keyboard('j')
  expect(document.querySelector('[data-result="a"]')?.hasAttribute('data-cursor')).toBe(true)
  await user.keyboard('j')
  expect(document.querySelector('[data-result="b"]')?.hasAttribute('data-cursor')).toBe(true)
  await user.keyboard('k')
  expect(document.querySelector('[data-result="a"]')?.hasAttribute('data-cursor')).toBe(true)
  await user.keyboard('{Enter}')
  const close = await screen.findByRole('button', { name: 'Close panel' })
  expect(close).toBeTruthy()
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Close panel' })).toBeNull())
  await user.keyboard('c')
  expect(await screen.findByRole('textbox', { name: 'Objective name' })).toBeTruthy()
})

test('the palette lists the Objectives page actions first on /objectives', async () => {
  const source = await Bun.file(new URL('../palette/Palette.tsx', import.meta.url)).text()
  expect(source).toContain("keyOf('objective.new')")
  expect(source.indexOf("t('Objectives')")).toBeLessThan(source.indexOf("heading: t('Actions')"))
})
