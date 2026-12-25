import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'bun:test'
import { ImportSummary } from './ImportTasksCard'

afterEach(cleanup)

test('lists warnings with row numbers, caps at 20, and names the status fallback', () => {
  const warnings = Array.from({ length: 22 }, (_, i) => ({ row: i + 2, reason: 'Due date not understood, left empty.' }))
  render(<ImportSummary result={{ import_id: 'i', created: 3, skipped: 0, failed: [], warnings, unknown_statuses: ['Doing', 'Blocked'], first_status: 'Todo' }} />)
  expect(screen.getByText('22 warnings')).toBeTruthy()
  expect(screen.getAllByText(/^Row \d+: Due date/).length).toBe(20)
  expect(screen.getByText('and 2 more')).toBeTruthy()
  expect(screen.getByText('Statuses not found, put in Todo: Doing, Blocked')).toBeTruthy()
})
