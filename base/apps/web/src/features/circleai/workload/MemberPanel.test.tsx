import { afterEach, expect, test } from 'bun:test'
import { useState } from 'react'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { MemberPanel } from './MemberPanel'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

test('the capacity text of one member never carries over to the next', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const id = String(input).includes('/member/b') ? 'b' : 'a'
    return Response.json({ user: { id, name: id }, unit: 'points', capacity: 10, load: 0, done: 0, overdue: 0, blocked: 0, features_done: 0, weeks: [], days: [], key_results: [], objectives: {}, features_by_month: {} })
  }) as unknown as typeof fetch
  const props = { tab: 'workload', onTab: () => {}, filter: '', onFilter: () => {}, phone: false, query: { period: 'week', from: '', project_id: '' }, members: [], unit: 'points', onClose: () => {} } as Record<string, unknown>
  function Switch() {
    const [id, setId] = useState('a')
    return (
      <>
        <button onClick={() => setId('b')}>next</button>
        <MemberPanel {...(({ ...props, userId: id }) as unknown as Parameters<typeof MemberPanel>[0])} />
      </>
    )
  }
  renderWithWorkspace(<Switch />)
  const box = (await screen.findByLabelText('Capacity a week')) as HTMLInputElement
  fireEvent.change(box, { target: { value: '5' } })
  expect(box.value).toBe('5')
  fireEvent.click(screen.getByText('next'))
  expect(((await screen.findByLabelText('Capacity a week')) as HTMLInputElement).value).toBe('')
})
