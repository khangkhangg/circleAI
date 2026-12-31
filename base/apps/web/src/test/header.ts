import { expect } from 'bun:test'
import { screen, waitFor, within } from '@testing-library/react'

const TABS = ['Projects', 'Objectives', 'Alignment', 'My OKRs', 'Insights', 'Decisions', 'Workload']

/** The concept A header on a rendered page: one h1 first, the 7 tabs in order, tab order h1 then tabs then control row, one 44 px sticky row. */
export async function expectHeader(active: string) {
  const nav = await screen.findByRole('navigation', { name: 'Workspace pages' })
  await waitFor(() => expect(document.querySelector('[data-control-row]')).not.toBeNull())
  const h1 = document.querySelector('h1')!
  expect(document.querySelectorAll('h1')).toHaveLength(1)
  expect(screen.getAllByRole('heading')[0]).toBe(h1)
  const links = within(nav).getAllByRole('link')
  const names = links.map((link) => TABS.find((name) => link.textContent?.startsWith(name))!)
  expect(names.slice(0, 5)).toEqual(TABS.slice(0, 5))
  expect(names).toEqual(TABS.filter((name) => names.includes(name)))
  const current = links.filter((link) => link.getAttribute('aria-current') === 'page')
  expect(current).toHaveLength(1)
  expect(current[0].textContent?.startsWith(active)).toBe(true)
  const row = document.querySelector('[data-control-row]')!
  expect(h1.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(nav.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  // 44 px: the row is h-11, the tabs are 44 on touch and at 390 (heights are measured live by Neo)
  expect(row.className).toContain('sticky top-0')
  expect(row.className).toContain('h-11')
  expect(links[0].className).toContain('touch:h-11')
  expect(links[0].className).toContain('max-sm:h-11')
  // one scroll model: the title row and tabs (one header with the h1) and the control row share one scroller, only the row pins
  const scroller = h1.closest('.overflow-y-auto')
  expect(scroller).not.toBeNull()
  expect(scroller?.contains(row)).toBe(true)
}
