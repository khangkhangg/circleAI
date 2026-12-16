import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { FinalFinding } from './FinalFinding'
import type { Finding } from './api'

afterEach(cleanup)
const finding = (final: boolean): Finding => ({ final, results: [
  { objective: 'Grow', objective_id: 'o1', id: 'k1', name: 'Hire 10', unit: 'number', verdict: 'met', actual: 10, target: 10, due: '2026-12-31', why: '8 of 10 tasks done' },
  { objective: 'Grow', objective_id: 'o1', id: 'k2', name: 'Budget overrun', unit: 'percent', verdict: 'missed', actual: 12, target: 5, due: null, why: '8 of 10 tasks done, 2 late' },
] })
const show = (value: Finding | undefined) => render(<MemoryRouter><FinalFinding finding={value} projectId="p1" period="2026-Q4" /></MemoryRouter>)

test('each key result shows met or missed with its number and due date', () => {
  show(finding(true))
  expect(screen.getByText('Final finding')).toBeTruthy()
  expect(screen.getByText('Met')).toBeTruthy()
  expect(screen.getByText('Missed')).toBeTruthy()
  expect(screen.getByText(/Due .*31 Dec/)).toBeTruthy()
})

test('a missed key result offers the three actions and a met one offers none', () => {
  show(finding(true))
  expect(screen.getAllByRole('link', { name: 'Add a check-in' })).toHaveLength(1)
  expect(screen.getAllByRole('link', { name: 'Move the target date' })).toHaveLength(1)
  expect(screen.getAllByRole('link', { name: 'Add a task that moves it' })).toHaveLength(1)
})

test('an open project says so, and no results means no block', () => {
  show(finding(false))
  expect(screen.getByText('So far')).toBeTruthy()
  cleanup()
  const { container } = render(<MemoryRouter><FinalFinding finding={{ final: true, results: [] }} projectId="p1" period="2026-Q4" /></MemoryRouter>)
  expect(container.textContent).toBe('')
})
