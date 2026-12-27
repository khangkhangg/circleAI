import { afterEach, expect, test } from 'bun:test'
import { QueryClient } from '@tanstack/react-query'
import { act, cleanup, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { refreshLoad, useWorkload } from './api'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const team = (load: number) => ({ truncated: false, total_projects: 1, left_out: [], unit: 'points', period: { from: '', to: '' }, members: [{ user: { id: 'u', name: 'Maya' }, capacity: 10, load, done: 0, overdue: 0, blocked: 0, uncounted: 0, features_done: 0, trend: [] }] })

function Strip() {
  const { data } = useWorkload('w', { period: 'week', from: '', project_id: '', team: '', rev: 'r1' })
  return <output data-testid="load">{data?.members[0]?.load}</output>
}

test('a strip fetch sent before the PATCH landed cannot overwrite the one sent after it', async () => {
  const sent: Array<(value: Response) => void> = []
  globalThis.fetch = (() => new Promise<Response>((resolve) => { sent.push(resolve) })) as unknown as typeof fetch
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  renderWithWorkspace(<Strip />, { client })
  await waitFor(() => expect(sent.length).toBe(1)) // the optimistic edit, before the PATCH
  await act(async () => { void refreshLoad(client, 'w') }) // the PATCH landed
  await waitFor(() => expect(sent.length).toBe(2))
  await act(async () => { sent[1](Response.json(team(8))) })
  await waitFor(() => expect(screen.getByTestId('load').textContent).toBe('8'))
  await act(async () => { sent[0](Response.json(team(1))) })
  await new Promise((done) => setTimeout(done, 50))
  expect(screen.getByTestId('load').textContent).toBe('8')
})
