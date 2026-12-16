import { expect, test } from 'bun:test'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useAutosave } from './useAutosave'

test('saves once after the pause, shows Saved, and skips an unchanged value', async () => {
  const saved: string[] = []
  const { result } = renderHook(() => useAutosave('a', async (text) => { saved.push(text) }, 10))
  act(() => { result.current.change('ab'); result.current.change('abc') })
  await waitFor(() => expect(result.current.state).toBe('saved'))
  expect(saved).toEqual(['abc'])
  act(() => { result.current.change('abc'); result.current.flush() })
  expect(saved).toEqual(['abc'])
})

test('flush saves at once and a failed save says so and keeps the text for a retry', async () => {
  let fail = true
  const saved: string[] = []
  const { result } = renderHook(() => useAutosave('', async (text) => { if (fail) throw new Error('no'); saved.push(text) }, 1000))
  act(() => { result.current.change('x'); result.current.flush() })
  await waitFor(() => expect(result.current.state).toBe('failed'))
  fail = false
  act(() => result.current.flush())
  await waitFor(() => expect(result.current.state).toBe('saved'))
  expect(saved).toEqual(['x'])
})
