import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { Burnup } from './Burnup'

afterEach(cleanup)

const week = (scope: number, done: number, i: number) => ({ day: `2026-12-${10 + i}`, scope, done })

test('the burn-up draws scope and done lines and says the latest count', () => {
  const { container } = render(<Burnup points={[week(4, 0, 0), week(5, 1, 1), week(6, 3, 2)]} />)
  expect(container.querySelectorAll('polyline').length).toBe(2)
  expect(screen.getAllByText('3 of 6 tasks done').length).toBeGreaterThan(0)
})

test('a project with no tasks shows no chart', () => {
  const { container } = render(<Burnup points={[week(0, 0, 0), week(0, 0, 1)]} />)
  expect(container.innerHTML).toBe('')
})
