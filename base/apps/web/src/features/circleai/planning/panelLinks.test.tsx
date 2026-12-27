import { readFileSync } from 'node:fs'
import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { useLocation } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ObjectivesPage } from './ObjectivesPage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const result = { id: 'kr1', name: 'Result 1', how: 'typed', unit: 'number', start: 0, target: 6, actual: 1, state: 'on_track', percent: 20, expected: null, due: null, direction: 'up', history: [], owner: { id: 'u', name: 'Hana' }, source: null, project_id: null, objective_id: 'o' }
const objective = { id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: [result] }

function Where() {
  return <output aria-label="url">{useLocation().search}</output>
}

function show(path: string) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [] })
    if (/\/comments/.test(url.pathname)) return Response.json({ comments: [] })
    if (/\/history$/.test(url.pathname)) return Response.json({ history: [] })
    return Response.json({ period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, objectives: [objective], projects: [], members: [] })
  }) as typeof fetch
  renderWithWorkspace(<><ObjectivesPage /><Where /></>, { path })
}

test('closing a key result panel opened from a link drops result= from the address', async () => {
  show('/objectives?period=2026-Q4&result=kr1')
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Close panel' }))
  await waitFor(() => expect(screen.getByLabelText('url').textContent).toBe('?period=2026-Q4'))
})

test('opening a key result puts result= in the address so a reload keeps the panel', async () => {
  show('/objectives?period=2026-Q4')
  await userEvent.setup().click(await screen.findByText('Result 1'))
  await waitFor(() => expect(screen.getByLabelText('url').textContent).toContain('result=kr1'))
})

test('an objective name wraps instead of being cut to a few letters', async () => {
  show('/objectives?period=2026-Q4')
  const name = await screen.findByText('Grow', { selector: 'span.font-semibold' })
  expect(name.className).not.toContain('truncate')
})

test('the objective in the breadcrumb is a link that opens the objective panel', async () => {
  show('/objectives?period=2026-Q4&result=kr1')
  const link = await screen.findByRole('link', { name: 'Grow' })
  expect(link.getAttribute('href')).toContain('objective=o')
  await userEvent.setup().click(link)
  await waitFor(() => expect(screen.getByLabelText('url').textContent).toBe('?period=2026-Q4&objective=o'))
})

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('at 1024 the list keeps a readable name column and the panel column is held while the page loads', () => {
  const css = source('../../../index.css')
  const tracks = css.match(/--kr-columns: minmax\(([^)]*)\)/g) ?? []
  expect(tracks.length).toBe(4)
  for (const track of tracks) expect(track).toContain('minmax(9rem, 1fr)')
  const page = source('./ObjectivesPage.tsx')
  expect(page.slice(page.indexOf('if (!data) return'))).toContain('<PanelSkeleton />')
})

test('on a phone the check-in name does not claim a 12 rem row, and each confidence dot has a word', () => {
  const page = source('./CheckInPage.tsx')
  expect(page).toContain('basis-48 max-sm:basis-auto')
  expect(page).toContain('<span className="sr-only">{CONFIDENCE[id]}</span>')
})
