import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { CapacityDialog } from './CapacityDialog'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

test('blank means the default and untouched people are not saved', async () => {
  const bodies: string[] = []
  globalThis.fetch = (async (_i: RequestInfo | URL, init?: RequestInit) => {
    if (init?.body) bodies.push(String(init.body))
    return Response.json({ saved: 1 })
  }) as unknown as typeof fetch
  const members = [
    { user: { id: 'a', name: 'Ana' }, capacity: 8, load: 0 },
    { user: { id: 'b', name: 'Ben' }, capacity: 10, load: 0 },
  ]
  const settings = { unit: 'points', default_week: 10, set: ['a'], capacity: { a: 8, b: 10 } }
  renderWithWorkspace(<CapacityDialog members={members as never} unit="points" settings={settings as never} onClose={() => {}} />)
  const [ana, ben] = (await screen.findAllByRole('spinbutton', {}, { timeout: 15000 })) as HTMLInputElement[]
  expect(ana.value).toBe('8')
  expect(ben.value).toBe('')
  fireEvent.change(ana, { target: { value: '' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(bodies.length).toBe(1), { timeout: 15000 })
  expect(JSON.parse(bodies[0])).toEqual({ capacities: [{ user_id: 'a', amount: null }] })
})

test('opens with focus on the first number box so typing sets a capacity', async () => {
  const members = [{ user: { id: 'a', name: 'Ana' }, capacity: 8, load: 0 }]
  const settings = { unit: 'points', default_week: 10, set: ['a'], capacity: { a: 8 } }
  renderWithWorkspace(<CapacityDialog members={members as never} unit="points" settings={settings as never} onClose={() => {}} />)
  const [ana] = (await screen.findAllByRole('spinbutton', {}, { timeout: 15000 })) as HTMLInputElement[]
  await waitFor(() => expect(document.activeElement).toBe(ana), { timeout: 15000 })
})
