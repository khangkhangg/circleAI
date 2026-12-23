import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { FinalFinding } from './FinalFinding'
import type { Finding } from './api'

afterEach(cleanup)

const finding: Finding = { final: true, results: [{ objective: 'Grow', objective_id: 'o1', id: 'k1', name: 'Hire 10', unit: 'number', verdict: 'partly', actual: 5, target: 10, due: '2026-12-31', why: 'Half hired' }] }

test('a result is one 40 px row with its value of target, progress and name on one line', async () => {
  renderWithWorkspace(<FinalFinding finding={finding} projectId="p1" period="2026-Q4" />, { path: '/' })
  const bar = await screen.findByRole('progressbar')
  expect(bar.getAttribute('aria-valuenow')).toBe('5')
  const line = bar.closest('div.group')!
  expect(line.className).toContain('min-h-row')
  expect(line.className).not.toContain('flex-col')
  expect(line.textContent).toContain('Hire 10')
  expect(line.textContent).toContain('5')
  expect(line.textContent).toContain('10')
})

test('the target row says when the last check-in was, and says nothing when there is none', async () => {
  const withCheck: Finding = { ...finding, results: [{ ...finding.results[0], checked_at: '2026-12-12' }] }
  const { unmount } = renderWithWorkspace(<FinalFinding finding={withCheck} projectId="p1" period="2026-Q4" />, { path: '/' })
  const cell = await screen.findByTitle(/^Check-in/)
  expect(cell.textContent).toMatch(/^\d+ \w+$/)
  expect((cell.getAttribute('title') ?? '').length).toBeGreaterThan(cell.textContent!.length)
  expect(cell.className).toContain('whitespace-nowrap')
  expect(cell.className).toContain('text-right')
  unmount()
  renderWithWorkspace(<FinalFinding finding={{ ...finding, results: [{ ...finding.results[0], checked_at: null }] }} projectId="p1" period="2026-Q4" />, { path: '/' })
  await screen.findByRole('progressbar')
  expect(screen.queryByText(/Check-in/)).toBeNull()
})
