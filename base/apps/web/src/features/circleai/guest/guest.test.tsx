import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router'
import { GuestPage } from './GuestPage'
import { ShareDialog } from './ShareDialog'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const open = (status: number, body: unknown) => {
  globalThis.fetch = (async () => Response.json(body, { status })) as unknown as typeof fetch
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/guest/abc']}><Routes><Route path="/guest/:token" element={<GuestPage />} /></Routes></MemoryRouter>
    </QueryClientProvider>,
  )
}

test('the guest page shows the shared task and its quote, with nothing to decide', async () => {
  open(200, { project: 'Portal', guest: 'Lukas', by: 'Maya', done: 1, total: 2, milestones: [], scope: [], decisions: [], expires_at: '2026-12-30T00:00:00Z',
    tasks: [{ id: 't', title: 'Confirm the test users', status: 'Todo', owner: null, due: null, quote: { text: 'Can you confirm them?', speaker: 'Maya', at: 631 } }] })
  expect(await screen.findByText('Confirm the test users')).toBeTruthy()
  expect(screen.getByText('1 of 2 tasks done (50%)')).toBeTruthy()
  expect(screen.getByText(/Can you confirm them/)).toBeTruthy()
  expect(screen.queryByRole('button', { name: /Accept|Decline/ })).toBeNull()
})

test('a link that stopped working says so', async () => {
  open(404, { error: 'This link does not work.' })
  expect(await screen.findByText('This link does not work.')).toBeTruthy()
})

test('sharing shows the link to copy when no email went out', async () => {
  globalThis.fetch = (async (_: unknown, init?: RequestInit) => Response.json(init?.method === 'POST' ? { id: 's', path: '/guest/xyz', emailed: false } : { shares: [], decisions: [] })) as typeof fetch
  renderWithWorkspace(<ShareDialog projectId="p1" tasks={[{ id: 't', title: 'Confirm the test users' }]} onClose={() => {}} />)
  fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'Lukas' } })
  fireEvent.click(screen.getByRole('button', { name: 'Create link' }))
  expect(((await screen.findByLabelText('Guest link')) as HTMLInputElement).value).toEndWith('/guest/xyz')
})

test('a guest sees why the project is at risk, accepts what waits on them and comments', async () => {
  const sent: string[] = []
  const page = { project: 'Portal', guest: 'Lukas', by: 'Maya', done: 0, total: 1, milestones: [], scope: [], decisions: [], expires_at: '2026-12-30T00:00:00Z', tasks: [],
    risk: { reason: 'A date change is proposed' }, waiting: [{ id: 'pr1', title: 'Confirm the users', due: null, answer: null, quote: null, replies: [] }],
    features: [{ id: 'f1', title: 'Slot picker', milestone: 'M3', done: 4, total: 6, text: 'Pick a free time', at_risk: true, tasks: [] }] }
  globalThis.fetch = (async (_: unknown, init?: RequestInit) => { if (init?.method === 'POST') sent.push(String(init.body)); return Response.json(page) }) as unknown as typeof fetch
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={['/guest/abc']}><Routes><Route path="/guest/:token" element={<GuestPage />} /></Routes></MemoryRouter></QueryClientProvider>)
  expect(await screen.findByText('A date change is proposed')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Accept task' }))
  fireEvent.change(screen.getByLabelText('Comment on Confirm the users'), { target: { value: 'Yes' } })
  fireEvent.click(screen.getByRole('button', { name: 'Comment' }))
  await waitFor(() => expect(sent).toEqual(['{"item":"pr1","kind":"accept"}', '{"item":"pr1","kind":"comment","text":"Yes"}']))
  fireEvent.click(screen.getByRole('link', { name: /Slot picker/ }))
  expect(await screen.findByText('4 of 6 tasks done. You see 0 of the 6 tasks.')).toBeTruthy()
})

test('a failed share list says it in plain words, not the raw message', async () => {
  globalThis.fetch = (async () => Response.json({ error: 'boom: SQLSTATE 42' }, { status: 403 })) as unknown as typeof fetch
  renderWithWorkspace(<ShareDialog projectId="p1" tasks={[]} onClose={() => {}} />)
  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toBe('You do not have permission to do that.')
})
