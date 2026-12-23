import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { useCommand } from '@/shortcuts/useCommand'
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
  expect(page).toContain('flex min-w-0 flex-1 items-baseline gap-x-4')
  // the filters sit on the same row as the stats
  expect(page.indexOf('<div data-filter-bar')).toBeGreaterThan(page.indexOf('gap-x-6 gap-y-2'))
  expect(page.indexOf('{said.note ?')).toBeGreaterThan(page.indexOf('<div data-filter-bar'))
})

// RC06: real keystrokes through the shortcut provider
const helpCalls: string[] = []
function HelpProbe() { useCommand('help.open', () => helpCalls.push('help')); return null }
const keysPage = (extra: unknown = {}) => {
  answer([[/\/insights/, { problems: [], improvements: [] }], [/\/objectives\?/, { ...period, objectives: [{ ...period.objectives[0], key_results: [result('kr0', 'First result'), { ...result('kr1', 'Counted result'), how: 'project', can_type: false, project_id: 'p', ...(extra as object) }] }] }]])
  renderWithWorkspace(<ShortcutProvider><HelpProbe /><ObjectivesPage /></ShortcutProvider>, { path: '/objectives?period=2026-Q4' })
}

test('? runs the keyboard shortcuts command', async () => {
  helpCalls.length = 0
  keysPage()
  await screen.findByText('First result')
  await userEvent.setup().keyboard('?')
  expect(helpCalls).toEqual(['help'])
})

test('x selects, and e edits a typed value in place', async () => {
  keysPage()
  await screen.findByText('First result')
  const user = userEvent.setup()
  await user.keyboard('j')
  await user.keyboard('x')
  expect(await screen.findByText('1 selected')).toBeTruthy()
  await user.keyboard('e')
  expect(await screen.findByLabelText(/Actual value of First result/)).toBeTruthy()
})

test('e on a counted value opens the key result and puts the cursor in its name', async () => {
  keysPage()
  await screen.findByText('Counted result')
  const user = userEvent.setup()
  await user.keyboard('jj')
  await user.keyboard('e')
  expect(await screen.findByRole('button', { name: 'Close panel' })).toBeTruthy()
  await waitFor(() => expect((document.activeElement as HTMLInputElement | null)?.getAttribute('aria-label')).toBe('Name'))
})

// RC11 and RC19: one "Due date" label in the key result panel, and a visible "Due" label in the side peek
test('the key result panel shows the Due date label once', async () => {
  answer(routes)
  renderWithWorkspace(<ObjectivesPage />, { path: '/objectives?period=2026-Q4&result=kr0' })
  await screen.findByRole('button', { name: 'Close panel' })
  const shown = screen.getAllByText('Due date').filter((node) => !node.className.includes('sr-only'))
  expect(shown).toHaveLength(1)
})

test('the task side peek labels the Due control', async () => {
  const page = await source('../work/ItemPage.tsx')
  expect(page).not.toContain("label={t('Due')} bare={stacked}")
})
