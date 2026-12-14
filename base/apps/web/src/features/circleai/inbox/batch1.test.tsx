import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { cleanup, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { useDecide } from './api'
import { daysBetween, firstName, inPlace, restoreNote, saidAbout } from './words'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

test('an accept is finished when the service answers, not when every list has loaded again', async () => {
  globalThis.fetch = (async () => Response.json({ ok: true })) as unknown as typeof fetch
  const client = new QueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
  let calls = 0
  // the second load never ends, as on a slow server
  const slow = () => (calls++ ? new Promise<number>(() => {}) : Promise.resolve(1))
  const { result } = renderHook(() => ({ list: useQuery({ queryKey: ['circleai', 'slow'], queryFn: slow }), decide: useDecide('w1') }), { wrapper })
  await waitFor(() => expect(result.current.list.data).toBe(1))
  await result.current.decide.mutateAsync({ id: 'p1', action: 'accept' })
  expect(calls).toBe(2)
})

test('nobody is told they were asked unless the line names them in a question', () => {
  const owner = { name: 'Linh Tran', person_id: 'linh' }
  const quote = (text: string) => ({ text, speaker: 'Marco', person_id: 'marco', at: 0 })
  expect(saidAbout({ owner, quote: quote('Someone should update the privacy page') }, 'linh')).toBe('Marco said this in the meeting.')
  expect(saidAbout({ owner, quote: quote('Linh, can you update the privacy page?') }, 'linh')).toBe('Marco asked you in the meeting.')
})

test('the restore date and the reason are 2 sentences', () => {
  expect(restoreNote('2026-12-14T09:00:00Z', 'Done already')).toBe('Mon 14 Dec. Restore until Wed 13 Jan 2027. Done already')
  expect(restoreNote('2026-12-14T09:00:00Z', null)).toBe('Mon 14 Dec. Restore until Wed 13 Jan 2027.')
})

test('days waited are counted on the reader’s clock', () => {
  const zone = process.env.TZ
  process.env.TZ = 'Asia/Ho_Chi_Minh'
  expect(daysBetween('2026-12-13T22:41:00Z', '2026-12-14')).toBe(0)
  process.env.TZ = zone
})

test('a decided row keeps its place', () => {
  const [a, b, c] = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
  const first = inPlace([], [a, b, c], {})
  // b is no longer listed once it is decided, and it stays between a and c
  expect(inPlace(first.order, [a, c], { b }).rows).toEqual([a, b, c])
})

test('a voice with no name keeps its number', () => {
  expect([firstName('Speaker 2'), firstName('Daniel Reyes')]).toEqual(['Speaker 2', 'Daniel'])
})
