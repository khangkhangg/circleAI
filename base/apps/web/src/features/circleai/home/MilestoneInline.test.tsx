import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { DateWords } from './MilestoneEdit'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  toast.dismiss()
  globalThis.fetch = original
})

type Call = { method: string; path: string; body: string }

function open(post: () => Promise<Response>) {
  const calls: Call[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    const body = init?.body ? String(init.body) : input instanceof Request && method !== 'GET' ? await input.clone().text() : ''
    if (method !== 'GET') calls.push({ method, path: url.pathname, body })
    if (method === 'POST' && url.pathname.endsWith('/milestones')) return post()
    if (method === 'PATCH') return Response.json({ id: 'm1', name: 'Renamed', target_at: '2030-01-01', project_id: 'p1', position: 1, version: 2 })
    if (method !== 'GET') return Response.json({})
    if (url.pathname.endsWith('/milestones')) return Response.json({ items: [{ id: 'm1', name: 'Launch', target_at: '2030-01-01', project_id: 'p1', position: 1, version: 1 }], next_cursor: null })
    if (url.pathname.endsWith('/statuses')) return Response.json({ items: [{ id: 'open', name: 'Todo', category: 'unstarted' }], next_cursor: null })
    if (url.pathname.endsWith('/tasks')) return Response.json({ items: [], next_cursor: null })
    return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  return calls
}

const box = () => screen.findByPlaceholderText('Add milestone') as Promise<HTMLInputElement>
const add = async (text: string) => {
  const input = await box()
  fireEvent.change(input, { target: { value: text } })
  fireEvent.submit(input.closest('form')!)
  return input
}

test('Add milestone shows the row at once with a pending look, and the answer settles it', async () => {
  let release: () => void = () => {}
  const calls = open(() => new Promise<Response>((resolve) => { release = () => resolve(Response.json({ id: 'm9', name: 'Beta', target_at: null, project_id: 'p1', position: 2, version: 1 })) }))
  const input = await add('Beta')
  const row = await waitFor(() => { const found = document.querySelector('[data-pending]'); if (!found) throw new Error('no pending row'); return found })
  expect(row.textContent).toContain('Beta')
  expect(row.getAttribute('aria-busy')).toBe('true')
  expect(row.className).toContain('text-muted-foreground')
  expect(row.querySelector('button') === null).toBe(true)
  expect(input.value).toBe('')
  release()
  await waitFor(() => expect(document.querySelector('[data-pending]')?.getAttribute('aria-busy')).toBe('false'))
  expect(calls.filter((call) => call.method === 'POST').length).toBe(1)
}, 20_000)

test('a refused Add milestone removes the row, keeps the typed text and says why', async () => {
  open(async () => Response.json({ error: 'The milestone changed' }, { status: 409 }))
  const input = await add('Beta')
  await waitFor(() => expect(document.querySelector('[data-pending]') === null).toBe(true))
  await waitFor(() => expect(input.value).toBe('Beta'))
  await waitFor(() => expect(document.querySelector('[data-sonner-toast]') !== null).toBe(true))
}, 20_000)

const startRename = async () => {
  fireEvent.click(await screen.findByTitle('Rename Launch'))
  return (await screen.findByLabelText('Rename Launch')) as HTMLInputElement
}

test('click on a milestone name renames it in place: Enter saves and a check mark shows for 2 s', async () => {
  const calls = open(async () => Response.json({}))
  const input = await startRename()
  expect(screen.queryByText('Open Launch') === null).toBe(true)
  fireEvent.change(input, { target: { value: 'Renamed' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  await waitFor(() => expect(calls.some((call) => call.method === 'PATCH' && call.body.includes('Renamed'))).toBe(true))
  expect(await screen.findByRole('status')).toBeTruthy()
  await waitFor(() => expect(screen.queryByText('Saved') === null).toBe(true), { timeout: 4000 })
}, 20_000)

test('Esc cancels the rename and leaving the box saves it', async () => {
  const calls = open(async () => Response.json({}))
  let input = await startRename()
  fireEvent.change(input, { target: { value: 'Nope' } })
  fireEvent.keyDown(input, { key: 'Escape' })
  expect(screen.queryByLabelText('Rename Launch') === null).toBe(true)
  expect(calls.some((call) => call.method === 'PATCH')).toBe(false)
  input = await startRename()
  fireEvent.change(input, { target: { value: 'Renamed' } })
  fireEvent.blur(input)
  await waitFor(() => expect(calls.some((call) => call.method === 'PATCH' && call.body.includes('Renamed'))).toBe(true))
}, 20_000)

test('the Home page scrolls with room for the bottom bar on a phone', async () => {
  open(async () => Response.json({}))
  await box()
  expect(document.querySelector('.work-list')!.parentElement!.className).toContain('max-md:pb-24')
})

test('in the empty milestone box Enter with no date saves with no date, and without the option it waits for a date', () => {
  const saved: string[] = []
  render(<DateWords value={null} optional onSave={(day) => saved.push(day)} />)
  fireEvent.keyDown(screen.getByLabelText('New date'), { key: 'Enter' })
  expect(saved).toEqual([''])
  cleanup()
  render(<DateWords value={null} onSave={(day) => saved.push(day)} />)
  fireEvent.keyDown(screen.getByLabelText('New date'), { key: 'Enter' })
  expect(saved).toEqual([''])
})
