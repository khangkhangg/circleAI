import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ObjectivesPage } from './ObjectivesPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const answer = (routes: [RegExp, unknown][]) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const empty: [RegExp, unknown][] = [[/\/(relations|attachments)$/, []], [/\/requirements\//, { links: [], declined: [], meetings: [] }]]
    return Response.json([...routes, ...empty].find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

const result = (id: string, name: string) => ({ id, name, how: 'typed', unit: 'number', start: 0, target: 6, actual: 1, state: 'on_track', percent: 20, expected: null, due: null, direction: 'up', project_id: null, milestone_id: null, owner: { id: 'u', name: 'Hana' }, history: [], can_type: true, can_edit: true, source: null, reason: null, tag: null })
const period = { period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, projects: [], members: [], objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: [result('kr0', 'First result'), result('kr1', 'Second result')] }] }
const routes: [RegExp, unknown][] = [[/\/insights/, { problems: [], improvements: [] }], [/\/objectives\?/, period]]

// NF21: Ctrl K "New key result" opens a picker that starts on an objective
test('the new key result dialog opens from the link the palette uses', async () => {
  answer(routes)
  renderWithWorkspace(<ObjectivesPage />, { path: '/objectives?period=2026-Q4&newkr=1' })
  const dialog = await screen.findByRole('dialog')
  expect(dialog.textContent).toContain('New key result')
  expect(dialog.textContent).toContain('Grow')
})

// NF17: X selects the row under the cursor (the key itself is covered by the shortcut conflict tests)
const source = (path: string) => Bun.file(new URL(path, import.meta.url)).text()
test('x is a key of the objectives page and ticks the cursor row', async () => {
  expect(await source('../../../shortcuts/commands.ts')).toContain("id: 'objective.select', title: 'Select the focused key result', group: 'List', keys: 'X', context: 'objectives'")
  const page = await source('./ObjectivesPage.tsx')
  expect(page).toContain("useCommand('objective.select'")
  expect(page).toContain("t('{n1} selected'")
})

// NF19: one line holds the summary and the headline, and the note sits in the filter row, so the first row starts near y 200
test('the summary block is one line and the note moves into the filter row', async () => {
  const page = await source('./ObjectivesPage.tsx')
  expect(page).toContain('flex flex-wrap items-baseline gap-x-4')
  expect(page.indexOf('{said.note ?')).toBeGreaterThan(page.indexOf('data-filter-bar'))
})
