import { afterEach, beforeEach, expect, test, vi } from 'bun:test'
import { useEffect, useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { PanelPending } from './PanelPending'

const NOT_FOUND = 'This key result or objective is not here any more.'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

// the page swaps PanelPending for the real panel as soon as the id is in the data
function Page({ arriveAt, settled = true, onClose = () => {} }: { arriveAt?: number; settled?: boolean; onClose?: () => void }) {
  const [here, setHere] = useState(false)
  useEffect(() => {
    if (arriveAt === undefined) return
    const id = setTimeout(() => setHere(true), arriveAt)
    return () => clearTimeout(id)
  }, [arriveAt])
  return here ? <p>the panel</p> : <PanelPending settled={settled} onClose={onClose} />
}

test('skeleton at 1 s, not-found at 5 s', () => {
  render(<Page />)
  act(() => void vi.advanceTimersByTime(1000))
  expect(screen.queryByText(NOT_FOUND)).toBeNull()
  act(() => void vi.advanceTimersByTime(4000))
  expect(screen.getByRole('status').textContent).toContain(NOT_FOUND)
})

test('stays a skeleton while the query is still fetching', () => {
  render(<Page settled={false} />)
  act(() => void vi.advanceTimersByTime(9000))
  expect(screen.queryByText(NOT_FOUND)).toBeNull()
})

test('the id arriving at 2 s shows the panel and no not-found', () => {
  render(<Page arriveAt={2000} />)
  act(() => void vi.advanceTimersByTime(6000))
  expect(screen.getByText('the panel')).toBeTruthy()
  expect(screen.queryByText(NOT_FOUND)).toBeNull()
})

test('Close calls onClose', () => {
  let closed = 0
  render(<Page onClose={() => closed++} />)
  act(() => void vi.advanceTimersByTime(5000))
  fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  expect(closed).toBe(1)
})
