import { afterEach, expect, spyOn, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { RebalanceDialog } from './RebalanceDialog'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

test.each([
  ['due_soon', 'due within a day'],
  ['blocked', 'are blocked'],
  ['no_room', 'nobody else has room'],
  [null, 'Nobody is over capacity'],
])('an empty plan with reason %s says why', async (reason, text) => {
  globalThis.fetch = (async () =>
    Response.json({ unit: 'points', suggestions: [], blocked_reason: reason })) as unknown as typeof fetch
  renderWithWorkspace(
    <RebalanceDialog query={{ period: 'week', from: '', team: '' }} members={[]} onEdit={() => {}} onClose={() => {}} />,
  )
  expect(await screen.findByText(new RegExp(text, 'i'))).toBeTruthy()
})

test.each([
  [12, 'nothing can move', 'blocked'],
  [4, 'is not over capacity', undefined],
])('one person with load %d: shows "%s"', async (load, text, reason) => {
  globalThis.fetch = (async () => Response.json({
    unit: 'points', suggestions: [], blocked_reason: null, blocked: reason ? [{ user_id: 'a', reason }] : [],
  })) as unknown as typeof fetch
  const members = [{ user: { id: 'a', name: 'Ana' }, capacity: 10, load }]
  renderWithWorkspace(
    <RebalanceDialog query={{ period: 'week', from: '', team: '' }} members={members as never} only="a" onEdit={() => {}} onClose={() => {}} />,
  )
  expect(await screen.findByText(new RegExp(text, 'i'))).toBeTruthy()
})

test('Accept refetches the numbers before the Undo toast, which stays 10 seconds', async () => {
  const log: string[] = []
  const spy = spyOn(toast, 'success').mockImplementation(((_: unknown, opts?: { duration?: number }) => {
    log.push(`toast ${opts?.duration}`)
    return 1
  }) as never)
  const move = { from_user: 'a', to_user: 'b', task_ids: ['t1'], points: 4, from_before: 12, from_after: 8, to_before: 2, to_after: 6, reason: 'x' }
  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'POST') {
      log.push('apply')
      return Response.json({ apply_id: 'z', moved: ['t1'], failed: [] })
    }
    log.push('get')
    return Response.json({ unit: 'points', suggestions: [move] })
  }) as unknown as typeof fetch
  const members = [{ user: { id: 'a', name: 'Ana' }, capacity: 10, load: 12 }, { user: { id: 'b', name: 'Ben' }, capacity: 10, load: 2 }]
  renderWithWorkspace(<RebalanceDialog query={{ period: 'week', from: '', team: '' }} members={members as never} onEdit={() => {}} onClose={() => {}} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Accept' }))
  await waitFor(() => expect(log.at(-1)).toBe('toast 10000'))
  expect(log.slice(log.indexOf('apply') + 1, -1)).toContain('get')
  spy.mockRestore()
})
