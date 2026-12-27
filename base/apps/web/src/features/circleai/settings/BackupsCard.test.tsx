import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, mock, test } from 'bun:test'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { BackupsCard } from './BackupsCard'

afterEach(cleanup)

const list = { backups: [{ name: 'a', size: 2048, created_at: new Date().toISOString(), verified: true }, { name: 'b', size: 10, created_at: new Date().toISOString(), verified: false }] }

function show(role: string, listStatus = 200, drill: object = { ok: true, seconds: 1, checks: [] }) {
  const calls: string[] = []
  globalThis.fetch = mock(async (url: string, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${url}`)
    const post = init?.method === 'POST'
    return new Response(JSON.stringify(post ? drill : list), { status: post ? 200 : listStatus })
  }) as unknown as typeof fetch
  render(<QueryClientProvider client={new QueryClient()}><WorkspaceContext.Provider value={{ workspace: { id: 'w1', role } } as never}><BackupsCard /></WorkspaceContext.Provider></QueryClientProvider>)
  return calls
}

test('owner sees the list and runs the drill', async () => {
  const calls = show('owner')
  expect(await screen.findByText('Verified')).toBeTruthy()
  expect(screen.getByText('Not verified')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Run restore test' }))
  expect(await screen.findByText(/Restore test passed/)).toBeTruthy()
  expect(calls).toContain('GET /ai/admin/backups?workspace=w1')
  expect(calls).toContain('POST /ai/admin/backups/drill?workspace=w1')
})

test('a failed drill names the first failed check', async () => {
  show('owner', 200, { ok: false, seconds: 1, checks: [{ name: 'integrity', ok: true }, { name: 'row counts', ok: false, detail: 'tasks' }] })
  await userEvent.click(await screen.findByRole('button', { name: 'Run restore test' }))
  expect(await screen.findByText(/failed at .*row counts \(tasks\)/)).toBeTruthy()
})

test('admin sees the list without the button', async () => {
  show('admin')
  await screen.findByText('Verified')
  expect(screen.queryByRole('button', { name: 'Run restore test' })).toBeNull()
})

test('member sees nothing and fetches nothing', () => {
  const calls = show('member')
  expect(screen.queryByText('Backups')).toBeNull()
  expect(calls).toEqual([])
})

test('404 shows the off state', async () => {
  show('owner', 404)
  expect(await screen.findByText(/Backups are off/)).toBeTruthy()
  expect(screen.queryByText(/CIRCLEAI_BACKUP_DIR/)).toBeNull()
})

test('drill failure shows a plain message', async () => {
  show('owner')
  await screen.findByText('Verified')
  globalThis.fetch = mock(async () => new Response('{}', { status: 500 })) as unknown as typeof fetch
  await userEvent.click(screen.getByRole('button', { name: 'Run restore test' }))
  expect(await screen.findByRole('alert')).toBeTruthy()
})
