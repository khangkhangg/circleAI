import { afterEach, expect, mock, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, within } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { PlanningHeader, StickyBlock } from './PlanningHeader'

afterEach(cleanup)

const periods: [string, string][] = [['2026-Q3', 'Q3 2026'], ['2026-Q4', 'Q4 2026']]

function show(onChange = () => {}) {
  renderWithWorkspace(
    <PlanningHeader page="alignment" title="31 of 38 projects" subtitle="Q4 2026" period={{ value: '2026-Q4', options: periods, onChange }} action={<button type="button">New thing</button>} />,
  )
}

test('shows the title, the subtitle and the primary action', () => {
  show()
  expect(screen.getByRole('heading', { level: 1, name: '31 of 38 projects' })).toBeTruthy()
  expect(screen.getByText('Q4 2026', { selector: 'div' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'New thing' })).toBeTruthy()
})

test('the switch links the three pages and marks the current one', () => {
  show()
  const nav = within(screen.getByRole('navigation', { name: 'Planning pages' }))
  expect(nav.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/objectives', '/alignment', '/my-okrs'])
  expect(nav.getByRole('link', { name: 'Alignment' }).getAttribute('aria-current')).toBe('page')
  expect(nav.getByRole('link', { name: 'Objectives' }).getAttribute('aria-current')).toBeNull()
  // 390: 44 px targets on touch, and the row wraps instead of overflowing
  expect(nav.getByRole('link', { name: 'My OKRs' }).className).toContain('touch:min-h-11')
  expect(screen.getByRole('heading', { level: 1 }).parentElement?.parentElement?.className).toContain('flex-wrap')
})

test('keyboard reaches the links in order and the period callback fires', async () => {
  const onChange = mock(() => {})
  show(onChange)
  const user = userEvent.setup()
  const nav = within(screen.getByRole('navigation', { name: 'Planning pages' }))
  nav.getByRole('link', { name: 'Objectives' }).focus()
  await user.tab()
  expect(document.activeElement).toBe(nav.getByRole('link', { name: 'Alignment' }))
  await user.click(screen.getByRole('combobox', { name: 'Period' }))
  await user.click(await screen.findByRole('option', { name: 'Q3 2026' }))
  expect(onChange).toHaveBeenCalledWith('2026-Q3')
})

test('the sticky block stays on screen while rows scroll', () => {
  renderWithWorkspace(<StickyBlock>Showing 3 of 12</StickyBlock>)
  expect(screen.getByText('Showing 3 of 12').className).toContain('sticky top-0')
})

test('the old tabs row is gone and the other planning pages stay one link away', () => {
  renderWithWorkspace(<PlanningHeader page="objectives" title="12 objectives" insights={3} />)
  expect(screen.queryByRole('navigation', { name: 'Workspace pages' })).toBeNull()
  expect(screen.getAllByRole('link', { name: 'Objectives' })).toHaveLength(1)
  const related = within(screen.getByRole('navigation', { name: 'Related pages' }))
  expect(related.getByRole('link', { name: 'Projects' }).getAttribute('href')).toBe('/projects')
  expect(related.getByRole('link', { name: 'Insights 3' }).getAttribute('href')).toBe('/insights')
})

test('Alignment and My OKRs get New objective unless the page brings its own button', () => {
  renderWithWorkspace(<PlanningHeader page="my-okrs" title="Mine" />)
  expect(screen.getByRole('button', { name: 'New objective' }).getAttribute('href')).toBe('/objectives?new=1')
})
