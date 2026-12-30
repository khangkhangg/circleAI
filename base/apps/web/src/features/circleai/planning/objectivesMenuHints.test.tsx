import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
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

const keysPage = (extra: unknown = {}) => {
  answer([[/\/insights/, { problems: [], improvements: [] }], [/\/objectives\?/, { ...period, objectives: [{ ...period.objectives[0], key_results: [result('kr0', 'First result'), { ...result('kr1', 'Counted result'), how: 'project', can_type: false, project_id: 'p', ...(extra as object) }] }] }]])
  renderWithWorkspace(<ShortcutProvider><ObjectivesPage /></ShortcutProvider>, { path: '/objectives?period=2026-Q4' })
}

test('UC05: the key result menu shows the Enter hint on Open', async () => {
  keysPage()
  await screen.findByText('First result')
  await userEvent.setup().click(screen.getByRole('button', { name: /More for First result/ }))
  const open = await screen.findByRole('menuitem', { name: /Open/ })
  expect(open.querySelector('kbd')?.textContent).toBe('Enter')
})

test('UC07: a new objective shows its row before the save answers', async () => {
  keysPage()
  const real = globalThis.fetch
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
    init?.method === 'POST' ? new Promise(() => {}) : real(input, init)) as typeof fetch
  await screen.findByText('First result')
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'New objective' }))
  await user.type(screen.getByRole('textbox', { name: /Objective name/ }), 'Ship it{Enter}')
  expect(await screen.findByText('Ship it')).toBeTruthy()
})

test('C44: an objective with no key results says so in its row', async () => {
  answer([[/\/insights/, { problems: [], improvements: [], due: [] }], [/\/objectives\?/, { ...period, objectives: [{ ...period.objectives[0], key_results: [] }] }]])
  renderWithWorkspace(<ShortcutProvider><ObjectivesPage /></ShortcutProvider>, { path: '/objectives?period=2026-Q4' })
  expect((await screen.findAllByText('No key results yet')).length).toBeGreaterThan(0)
})
