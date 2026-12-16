import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ResultRows } from './ResultRows'

afterEach(cleanup)

const row = (i: number, extra = {}) => ({ id: `k${i}`, name: `Result ${i}`, state: 'no_value' as const, percent: null, actual: null, due: '2999-01-01', ...extra })

test('no value reads Not started before the due day and Missed after it', () => {
  const { rerender } = render(<ResultRows results={[row(0)]} />)
  expect(screen.getByText('Not started')).toBeTruthy()
  rerender(<ResultRows results={[row(0, { due: '2020-01-01' })]} />)
  expect(screen.getByText('Missed')).toBeTruthy()
})

test('11 key results show 5, then expand in place and fold back, and a copy shows once', () => {
  render(<ResultRows results={[...Array.from({ length: 11 }, (_, i) => row(i)), row(0, { id: 'copy' })]} />)
  expect(screen.getAllByText(/^Result \d+$/)).toHaveLength(5)
  fireEvent.click(screen.getByRole('button', { name: 'Show 6 more' }))
  expect(screen.getAllByText(/^Result \d+$/)).toHaveLength(11)
  fireEvent.click(screen.getByRole('button', { name: 'Show fewer' }))
  expect(screen.getAllByText(/^Result \d+$/)).toHaveLength(5)
})
