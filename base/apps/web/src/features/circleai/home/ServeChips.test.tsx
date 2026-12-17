import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ServeChips } from './ServeChips'

afterEach(cleanup)

const result = { id: 'r', name: 'R', percent: 10, actual: 1, due: '2099-01-01', state: 'on_track' as const }

test('each served objective links to it with a status chip', () => {
  const serves = [
    { id: 'o1', name: 'Grow bookings', key_results: [result] },
    { id: 'o2', name: 'Cut costs', key_results: [{ ...result, state: 'missed' as const }] },
  ]
  renderWithWorkspace(<ServeChips serves={serves} period="2026-Q4" />, { path: '/' })
  expect(screen.getByRole('link', { name: /Grow bookings/ }).getAttribute('href')).toBe('/objectives?period=2026-Q4&objective=o1')
  expect(screen.queryByText('On track')).toBeNull()
  expect(screen.getByText('At risk')).toBeTruthy()
})

test('a served objective has a menu to open, copy and remove it', async () => {
  const remove = mock(() => {})
  renderWithWorkspace(<ServeChips serves={[{ id: 'o1', name: 'Grow bookings', key_results: [result] }]} period="2026-Q4" onRemove={remove} />, { path: '/' })
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Grow bookings' }))
  expect(await screen.findByRole('menuitem', { name: 'Copy link' })).toBeTruthy()
  fireEvent.click(screen.getByRole('menuitem', { name: 'Remove' }))
  expect(remove).toHaveBeenCalledWith('o1')
})

test('the serves state decides the At risk chip, and key results are the fallback only when it is missing', () => {
  const lateResult = { ...result, state: 'missed' as const }
  renderWithWorkspace(<ServeChips serves={[
    { id: 'a', name: 'Risky one', state: 'at_risk', key_results: [result] },
    { id: 'b', name: 'Calm one', state: 'on_track', key_results: [lateResult] },
  ]} period="2026-Q4" />, { path: '/' })
  expect(screen.getAllByText('At risk')).toHaveLength(1)
  expect(screen.getByText('Risky one').closest('li')!.textContent).toContain('At risk')
  expect(screen.getByText('Calm one').closest('li')!.textContent).not.toContain('At risk')
})

test('quiet chips link in grey, so the same objective is not blue twice on a page', () => {
  renderWithWorkspace(<ServeChips quiet serves={[{ id: 'o1', name: 'Grow bookings', key_results: [result] }]} period="2026-Q4" />, { path: '/' })
  const link = screen.getByRole('link', { name: /Grow bookings/ })
  expect(link.className).toContain('text-muted-foreground')
  expect(link.className).not.toContain('text-primary')
})
