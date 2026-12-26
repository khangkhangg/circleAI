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

test('overdue and this week rows share one grid with the title on its own line', async () => {
  const day = (offset: number) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10)
  const task = (id: string, title: string, offset: number) => ({ id, title, due: day(offset), points: 3, version: 1 })
  globalThis.fetch = (async () =>
    Response.json({
      user: { id: 'a', name: 'a' }, unit: 'points', capacity: 10, load: 0, done: 0, overdue: 1, blocked: 0,
      features_done: 0, weeks: [{ tasks: [task('t1', 'PW test late', -5), task('t2', 'PW test soon', 1)] }],
      days: [], key_results: [], objectives: {}, features_by_month: {},
    })) as unknown as typeof fetch
  const props = { tab: 'workload', onTab: () => {}, filter: '', onFilter: () => {}, phone: false, query: { period: 'week', from: '', project_id: '' }, members: [], unit: 'points', onClose: () => {} } as Record<string, unknown>
  renderWithWorkspace(<MemberPanel {...(({ ...props, userId: 'a' }) as unknown as Parameters<typeof MemberPanel>[0])} />)
  const rows = (await screen.findAllByText(/^PW test/)).map((title) => title.closest('li') as HTMLElement)
  expect(rows[0]?.className).toBe(rows[1]?.className)
  expect(rows[0]?.className).toContain('flex-wrap')
  expect(rows[0]?.querySelector('[class*="w-full"]')?.contains(screen.getByText(/Overdue \d+ days/))).toBe(true)
})

test('Escape closes the panel', async () => {
  let closed = 0
  globalThis.fetch = (async () => Response.json({})) as unknown as typeof fetch
  renderWithWorkspace(<MemberPanel {...(({ tab: 'workload', onTab: () => {}, filter: '', onFilter: () => {}, phone: false, query: { period: 'week', from: '', project_id: '' }, members: [], unit: 'points', onClose: () => { closed++ }, userId: 'a' }) as unknown as Parameters<typeof MemberPanel>[0])} />)
  fireEvent.keyDown(document.body, { key: 'Escape' })
  expect(closed).toBe(1)
})

test('one point reads "pt" and the unit sits in a fixed column so the dates line up', async () => {
  globalThis.fetch = (async () =>
    Response.json({
      user: { id: 'a', name: 'a' }, unit: 'points', capacity: 10, load: 1, done: 0, overdue: 0, blocked: 0, features_done: 0,
      weeks: [{ tasks: [{ id: 't1', title: 'PW one', due: '2026-01-01', points: 1, version: 1 }] }],
      days: [], key_results: [], objectives: {}, features_by_month: {},
    })) as unknown as typeof fetch
  renderWithWorkspace(<MemberPanel {...(({ tab: 'workload', onTab: () => {}, filter: '', onFilter: () => {}, phone: false, query: { period: 'week', from: '', project_id: '' }, members: [], unit: 'points', onClose: () => {}, userId: 'a' }) as unknown as Parameters<typeof MemberPanel>[0])} />)
  const unit = await screen.findByText('pt')
  expect(unit.className).toContain('w-8')
})
