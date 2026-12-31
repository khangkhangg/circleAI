import { afterEach, expect, test } from 'bun:test'
import { act, cleanup, render, screen } from '@testing-library/react'
import { OfflineBanner } from './OfflineBanner'

afterEach(cleanup)

test('the offline banner shows on offline and a failed request, and goes on online', () => {
  render(<OfflineBanner />)
  expect(screen.queryByText(/You are offline/)).toBeNull()
  act(() => { window.dispatchEvent(new Event('offline')) })
  expect(screen.getByText(/You are offline/)).toBeTruthy()
  act(() => { window.dispatchEvent(new Event('online')) })
  expect(screen.queryByText(/You are offline/)).toBeNull()
  act(() => { window.dispatchEvent(new Event('circleai:unreached')) })
  expect(screen.getByText(/You are offline/)).toBeTruthy()
})
