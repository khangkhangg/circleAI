import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { vi } from '../vi'
import { ObjectivesPage } from './ObjectivesPage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const show = (path: string, gate?: Promise<void>) => {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') calls.push(`${init.method} ${url.pathname}`)
    if (gate && url.pathname.endsWith('/restore')) await gate
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [] })
    if (/\/comments/.test(url.pathname)) return Response.json({ comments: [] })
    if (/\/objectives$/.test(url.pathname)) {
      const result = { id: 'kr1', name: 'Result 1', how: 'typed', unit: 'number', start: 0, target: 6, actual: 1, state: 'on_track', percent: 20, expected: null, due: null, direction: 'up', history: [], owner: { id: 'u', name: 'Hana' }, source: null, project_id: null, objective_id: 'o' }
      return Response.json({ period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: [result] }], projects: [], members: [] })
    }
    return Response.json({ id: 'x', ok: true })
  }) as typeof fetch
  renderWithWorkspace(<ObjectivesPage />, { path })
  return calls
}

test('deleting an objective needs no confirm and the 10 s Undo restores it', async () => {
  const calls = show('/objectives?period=2026-Q4&objective=o')
  await userEvent.setup().click(await screen.findByRole('button', { name: 'More' }))
    await userEvent.setup().click(await screen.findByRole('menuitem', { name: 'Delete objective' }))
  await waitFor(() => expect(calls).toContain('DELETE /ai/workspaces/workspace-1/objectives/o'))
  expect(screen.queryByRole('dialog') === null).toBe(true)
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls).toContain('POST /ai/workspaces/workspace-1/objectives/o/restore'))
})

const deleteKeyResult = async () => {
  await userEvent.setup().click(await screen.findByRole('button', { name: 'More' }))
  await userEvent.setup().click(await screen.findByRole('menuitem', { name: 'Delete key result' }))
}

test('deleting a key result needs no confirm, hides it at once and sends nothing until the Undo toast closes', async () => {
  const calls = show('/objectives?period=2026-Q4&result=kr1')
  await deleteKeyResult()
  await waitFor(() => expect(screen.queryAllByText('Result 1')).toHaveLength(0))
  expect(screen.queryByRole('dialog') === null).toBe(true)
  expect(calls.some((call) => call.startsWith('DELETE'))).toBe(false)
})

test('the objective delete toast has a Vietnamese line', () => {
  expect(vi['Deleted objective "{n1}"']).toBeTruthy()
})

function pause() {
  let release!: () => void
  const gate = new Promise<void>((resolve) => { release = resolve })
  return { gate, release }
}

test('a key result is back on screen at once after Undo and nothing was sent', async () => {
  const calls = show('/objectives?period=2026-Q4&result=kr1')
  await deleteKeyResult()
  await waitFor(() => expect(screen.queryAllByText('Result 1')).toHaveLength(0))
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(screen.getAllByText('Result 1').length).toBeGreaterThan(0))
  expect(calls.some((call) => call.startsWith('DELETE') || call.includes('/restore'))).toBe(false)
})

test('an objective is back on screen at once after Undo, before the restore answers', async () => {
  const { gate, release } = pause()
  show('/objectives?period=2026-Q4&objective=o', gate)
  await userEvent.setup().click(await screen.findByRole('button', { name: 'More' }))
    await userEvent.setup().click(await screen.findByRole('menuitem', { name: 'Delete objective' }))
  await waitFor(() => expect(screen.queryAllByText('Grow')).toHaveLength(0))
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(screen.getAllByText('Grow').length).toBeGreaterThan(0))
  release()
}, 20_000)
