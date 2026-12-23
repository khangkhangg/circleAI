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

test('fewer than 2 weeks of history shows one quiet line, not a chart', () => {
  const { container } = render(<Burnup points={[week(0, 0, 0), week(0, 0, 1), week(5, 0, 2), week(5, 0, 3)].slice(0, 1).concat(week(5, 0, 6))} />)
  expect(container.querySelector('svg')).toBeNull()
  expect(screen.getByText('Not enough history yet')).toBeTruthy()
})

test('the chart has a baseline and week labels at both ends', () => {
  const { container } = render(<Burnup points={[week(4, 0, 0), week(5, 1, 1), week(6, 3, 2)]} />)
  expect(container.querySelector('line')).not.toBeNull()
  expect(container.querySelectorAll('[data-end]').length).toBe(2)
})
