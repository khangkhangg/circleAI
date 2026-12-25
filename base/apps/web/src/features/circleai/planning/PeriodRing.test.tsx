import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { PeriodRing, periodElapsed } from './PeriodRing'

afterEach(cleanup)

test('a quarter and a year report how far they have run', () => {
  expect(periodElapsed('2026-Q1', new Date('2026-01-01T00:00:00Z'))).toBe(0)
  expect(periodElapsed('2026', new Date('2027-06-01T00:00:00Z'))).toBe(1)
  expect(periodElapsed('2026', new Date('2026-07-02T00:00:00Z'))!).toBeCloseTo(0.5, 1)
  expect(periodElapsed('later', new Date())).toBeNull()
})

test('the ring names its percent for screen readers', () => {
  render(<PeriodRing period="2026-Q4" now={new Date('2026-11-16T00:00:00Z')} />)
  expect(screen.getByRole('img').getAttribute('aria-label')).toBe('50% of the period has passed')
})
