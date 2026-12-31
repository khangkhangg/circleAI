import { afterEach, expect, test } from 'bun:test'
import { act, cleanup, screen, within } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ControlRow, PageHead, PrimaryAction } from './PageFrame'

afterEach(cleanup)

const LONG = 'A'.repeat(90)

function show(page: 'projects' | 'insights' = 'projects', insights?: number) {
  return renderWithWorkspace(
    <>
      <PageHead page={page} title={LONG} subtitle="Q4 2026, 5 days left" insights={insights} primary={<PrimaryAction label="New project" />} secondary={<button type="button">More</button>} />
      <ControlRow count="Showing 3 of 12" filters={<button type="button">Team</button>} active={2} />
    </>,
  )
}

test('one h1 comes first, a 90 character title truncates with its full text in title', () => {
  show()
  const h1 = screen.getByRole('heading', { level: 1 })
  expect(document.querySelectorAll('h1')).toHaveLength(1)
  expect(screen.getAllByRole('heading')[0]).toBe(h1)
  expect(h1.getAttribute('title')).toBe(LONG)
  expect(h1.className).toContain('truncate')
})

test('tab order is h1, the tabs, the primary button, then the control row', () => {
  show()
  const h1 = screen.getByRole('heading', { level: 1 })
  const nav = screen.getByRole('navigation', { name: 'Workspace pages' })
  const primary = screen.getByRole('button', { name: 'New project' })
  const row = document.querySelector('[data-control-row]')!
  const follows = (a: Node, b: Node) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
  expect(follows(h1, nav)).toBe(true)
  expect(follows(nav, primary)).toBe(true)
  expect(follows(primary, row)).toBe(true)
})

test('the same tabs on every page, the current one is marked', () => {
  show('projects')
  const links = within(screen.getByRole('navigation', { name: 'Workspace pages' })).getAllByRole('link')
  expect(links.slice(0, 5).map((link) => link.textContent)).toEqual(['Projects', 'Objectives', 'Alignment', 'My OKRs', 'Insights'])
  expect(links.filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.textContent)).toEqual(['Projects'])
})

test('the Insights dot shows only when there is something to count', () => {
  show('insights', 0)
  expect(document.querySelector('nav .bg-primary')).toBeNull()
  cleanup()
  show('insights', 3)
  expect(document.querySelector('nav .bg-primary')).not.toBeNull()
  expect(screen.getByText('Insights 3')).toBeTruthy()
})

test('touch targets: icon only primary at 390, tabs and the row are 44 px', () => {
  show()
  const primary = screen.getByRole('button', { name: 'New project' })
  expect(primary.className).toContain('max-sm:size-11')
  expect(screen.getByText('New project').className).toContain('max-sm:sr-only')
  const row = document.querySelector('[data-control-row]')!
  expect(row.className).toContain('h-11')
  expect(row.className).toContain('fit-44')
})

test('the shadow is only for a stuck row and never animates under reduced motion', () => {
  show()
  const row = document.querySelector('[data-control-row]')!
  expect(row.className).not.toContain('stuck-shadow')
  expect(row.className).toContain('motion-safe:transition-shadow')
})

test('below 1280 px the filters fold into a sheet whose badge shows the chosen count', () => {
  const original = window.matchMedia
  window.matchMedia = ((query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  try {
    show()
    const button = screen.getByRole('button', { name: /^Filters/ })
    expect(within(button).getByText('2')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Team' })).toBeNull()
  } finally {
    window.matchMedia = original
  }
})

test('the title row is 56 px, the tab strip owns no border, and the tabs are 44 px below 1024', () => {
  show()
  const h1 = screen.getByRole('heading', { level: 1 })
  const title = h1.closest('.page-head-title')!
  expect(title.className).toContain('h-14')
  expect(title.className).not.toContain('min-h-14')
  const nav = screen.getByRole('navigation', { name: 'Workspace pages' })
  expect(nav.className).not.toContain('border-b')
  expect(within(nav).getAllByRole('link')[0].className).toContain('max-lg:h-11')
})

test('the stuck shadow shows only while the row is stuck', () => {
  const original = globalThis.IntersectionObserver
  let report: (visible: boolean) => void = () => {}
  globalThis.IntersectionObserver = class {
    constructor(callback: (entries: unknown[]) => void) {
      report = (visible) => callback([{ isIntersecting: visible }])
    }
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver
  try {
    show()
    const row = document.querySelector('[data-control-row]')!
    // the probe sits fully above the row, so a stuck row pushes it out of view instead of touching the edge
    expect(row.firstElementChild?.className).toContain('-top-2')
    expect(row.className).not.toContain('stuck-shadow')
    act(() => report(false))
    expect(row.className).toContain('stuck-shadow')
    act(() => report(true))
    expect(row.className).not.toContain('stuck-shadow')
  } finally {
    globalThis.IntersectionObserver = original
  }
})
