import { afterEach, beforeEach, expect, test, vi } from 'bun:test'
import { act, cleanup, render, screen } from '@testing-library/react'
import { SlowHint } from './SlowHint'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

test('nothing at 3 s, the hint at 4 s', () => {
  render(<SlowHint />)
  act(() => void vi.advanceTimersByTime(3000))
  expect(screen.queryByRole('status')).toBeNull()
  act(() => void vi.advanceTimersByTime(1000))
  expect(screen.getByRole('status').textContent).toBe('Still working...')
})
