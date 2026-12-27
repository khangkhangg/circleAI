import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, afterAll, beforeAll } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor, configure, getConfig } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'
import { ScopeSection } from './ScopeSection'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const line = { id: 'l1', title: 'Billing', in_scope: 1, moved_to: null, created_at: '2026-01-01', history: [{ what: 'Added', note: null, by_name: 'Maya', at: '2026-01-01' }] }
const calls: { method: string; path: string; body: unknown }[] = []

function open(scope: unknown[] = [line]) {
  calls.length = 0
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? 'GET'
    if (url.pathname.includes('/projects/p1/') && method !== 'GET') {
      calls.push({ method, path: url.pathname.split('/projects/p1/')[1], body: init?.body ? JSON.parse(String(init.body)) : null })
      return Response.json({ ok: true, id: `n${calls.length}` })
    }
    if (url.pathname.endsWith('/milestones')) return Response.json({ items: [{ id: 'm1', name: 'Launch', target_at: '2026-12-31', project_id: 'p1', position: 1, version: 1 }], next_cursor: null })
    return Response.json({ items: [], next_cursor: null, scope, dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
}

// the full suite loads the machine: waits for rows and toasts get 5 s
const slowWaits = getConfig().asyncUtilTimeout
beforeAll(() => configure({ asyncUtilTimeout: 5000 }))
afterAll(() => configure({ asyncUtilTimeout: slowWaits }))

test('a scope row menu deletes at once and Undo puts the line back', async () => {
  open()
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Billing' }))
  expect(await screen.findByRole('menuitem', { name: 'Rename' })).toBeTruthy()
  expect(screen.getByRole('menuitem', { name: 'Move out of scope' })).toBeTruthy()
  fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(calls.at(-1)).toEqual({ method: 'DELETE', path: 'scope/l1', body: null }))
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls.at(-1)).toEqual({ method: 'POST', path: 'scope', body: { title: 'Billing', in_scope: true } }))
}, 60_000)

test('Rename edits the title in place and saves on Enter', async () => {
  open()
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Billing' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Rename' }))
  const input = await screen.findByLabelText('Rename Billing')
  await userEvent.clear(input)
  await userEvent.type(input, 'Invoicing{Enter}')
  await waitFor(() => expect(calls.at(-1)).toEqual({ method: 'PUT', path: 'scope/l1', body: { title: 'Invoicing' } }))
})

test('pasting several lines into Add line adds one scope line for each', async () => {
  open()
  const field = await screen.findAllByRole('button', { name: 'Add line' })
  fireEvent.click(field[0])
  const input = await screen.findByPlaceholderText('Add line')
  fireEvent.paste(input, { clipboardData: { getData: () => '- Reports\nExports\n\n' } })
  await waitFor(() => expect(calls.filter((call) => call.path === 'scope').map((call) => (call.body as { title: string }).title)).toEqual(['Reports', 'Exports']))
  expect(await screen.findByText('Added 2 lines')).toBeTruthy()
})

test('the title of a scope line is a button that opens the line panel', async () => {
  open()
  fireEvent.click(await screen.findByRole('button', { name: /^Billing/ }))
  expect(await screen.findByRole('heading', { name: 'Billing' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Close panel' })).toBeTruthy()
}, 60_000)

test('deleting a scope line hides it and shows Undo before the server answers; Undo then recreates it', async () => {
  open()
  const inner = globalThis.fetch
  let release!: () => void
  const gate = new Promise<void>((resolve) => { release = resolve })
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'DELETE') await gate
    return inner(input, init)
  }) as typeof fetch
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Billing' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect(await screen.findByText('Deleted "Billing"')).toBeTruthy()
  expect(screen.queryByRole('button', { name: /^Billing/ })).toBeNull()
  expect(calls.filter((call) => call.method === 'DELETE')).toHaveLength(0)
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  release()
  await waitFor(() => expect(calls.at(-1)).toEqual({ method: 'POST', path: 'scope', body: { title: 'Billing', in_scope: true } }))
}, 60_000)

test('a failed delete puts the scope line back', async () => {
  open()
  const inner = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'DELETE') return Response.json({ error: 'no', status: 500 }, { status: 500 })
    return inner(input, init)
  }) as typeof fetch
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Billing' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect(await screen.findByRole('button', { name: /^Billing/ }, { timeout: 8000 })).toBeTruthy()
}, 60_000)

test('the scope table gives the free width to the title, and a row holds two lines', async () => {
  const css = (await import('node:fs')).readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
  expect(css).toContain('--scope-columns: minmax(15rem, 1fr) 11rem minmax(0, 18rem);')
  expect(css).toContain('--scope-columns-bare: minmax(15rem, 1fr) minmax(0, 18rem);')
  open()
  const row = (await screen.findByRole('button', { name: /^Billing/ })).closest('.grid')!
  expect(row.className).toContain('py-2')
  expect(row.parentElement!.className).toContain('min-h-row')
  expect(row.parentElement!.className).toContain('-mx-2')
  expect(css).toMatch(/--scope-columns-bare: minmax\(0, 1fr\) auto;/)
}, 60_000)

test('the scope line menu opens the line, and Esc closes the line panel', async () => {
  open()
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Billing' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Open' }))
  expect(await screen.findByRole('button', { name: 'Close panel' })).toBeTruthy()
  fireEvent.keyDown(document.body, { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByRole('button', { name: 'Close panel' })).toBe(false))
}, 60_000)

test('with no scope lines it says so once and offers the add row', async () => {
  open([])
  expect(await screen.findByText('No scope lines yet. Add what is in and out of scope.')).toBeTruthy()
  expect(screen.queryByText('Nothing is in scope yet') === null).toBe(true)
  expect(screen.queryByText('Nothing is ruled out yet') === null).toBe(true)
}, 60_000)

test('after Undo recreates a line with a new id, a second delete uses that id', async () => {
  open()
  const inner = globalThis.fetch
  let hold: Promise<void> | undefined
  let release!: () => void
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if ((init?.method ?? 'GET') === 'GET' && hold) await hold
    const answer = await inner(input, init)
    if (init?.method === 'POST' && String(input).endsWith('/scope')) hold = new Promise<void>((resolve) => { release = resolve })
    return answer
  }) as typeof fetch
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Billing' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls.at(-1)).toEqual({ method: 'POST', path: 'scope', body: { title: 'Billing', in_scope: true } }))
  await new Promise((resolve) => setTimeout(resolve, 100))
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Billing' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(calls.filter((call) => call.method === 'DELETE').map((call) => call.path)).toEqual(['scope/l1', 'scope/n2']))
  expect(screen.queryByRole('alert')).toBeNull()
  release()
}, 60_000)

test('the scope row menu is hover-only and carries the row menu attribute', async () => {
  open()
  expect((await screen.findByRole('button', { name: 'Actions for Billing' })).hasAttribute('data-row-menu')).toBe(true)
})

test('while the Undo POST is still open the row takes no action, and afterwards Delete uses the new id', async () => {
  open()
  const inner = globalThis.fetch
  let release!: () => void
  let hold: Promise<void> | undefined
  const gate = new Promise<void>((resolve) => { release = resolve })
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if ((init?.method ?? 'GET') === 'GET' && hold) await hold
    if (init?.method === 'POST' && String(input).endsWith('/scope')) {
      await gate
      hold = new Promise<void>(() => undefined)
    }
    return inner(input, init)
  }) as typeof fetch
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Billing' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect((screen.getByRole('button', { name: 'Actions for Billing' }) as HTMLButtonElement).disabled).toBe(true))
  release()
  await waitFor(() => expect((screen.getByRole('button', { name: 'Actions for Billing' }) as HTMLButtonElement).disabled).toBe(false))
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Billing' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(calls.filter((call) => call.method === 'DELETE').map((call) => call.path)).toEqual(['scope/l1', 'scope/n2']))
}, 60_000)

test('while the page still loads the section is a skeleton, not "0 in, 0 out"', () => {
  const home = { data: { scope: [], dates: [], can_edit: true }, isError: false } as never
  const view = (loading: boolean) => (
    <Routes><Route path="/projects/:projectId/home" element={<ScopeSection loading={loading} projectId="p1" home={home} action={{} as never} features={[]} onPick={() => {}} />} /></Routes>
  )
  renderWithWorkspace(view(true), { path: '/projects/p1/home' })
  expect(screen.queryByText('Out of scope')).toBeNull()
  cleanup()
  renderWithWorkspace(view(false), { path: '/projects/p1/home' })
  expect(screen.getByText('Out of scope')).toBeTruthy()
})
