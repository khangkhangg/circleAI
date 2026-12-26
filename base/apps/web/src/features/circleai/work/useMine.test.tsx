import { afterEach, beforeEach, expect, test } from 'bun:test'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useMine } from './useMine'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

test('Mine is off at first, toggles, and each project remembers its own', () => {
  const first = renderHook(() => useMine('p1'))
  expect(first.result.current[0]).toBe(false)
  act(() => first.result.current[1]())
  expect(first.result.current[0]).toBe(true)
  expect(renderHook(() => useMine('p1')).result.current[0]).toBe(true)
  expect(renderHook(() => useMine('p2')).result.current[0]).toBe(false)
  act(() => first.result.current[1]())
  expect(renderHook(() => useMine('p1')).result.current[0]).toBe(false)
})
