import { afterEach, expect, test } from 'bun:test'
import { Route, Routes } from 'react-router'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, within } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import type { ProjectFacts } from './api'
import { ProjectModal } from './ProjectModal'
import { ProjectsPage } from './ProjectsPage'

/** Portfolio-timeline-click-modal-1440: the facts of a project in one dialog. */
const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original; localStorage.removeItem('circleai.portfolio-layout') })

const maya = { id: 'u1', name: 'Maya Okafor' }
const row = {
  id: 'p1', name: 'Meridian patient portal', rank: 1, done: 41, total: 76, finished: false, state: 'at_risk', reason: null,
  due: '2027-02-12', days: 60, lead: maya, start: '2026-10-19',
  serves: [{ id: 'o1', name: 'Deliver on the promised dates', key_results: [{ id: 'k1', name: 'M3 Booking flow tasks done', state: 'at_risk', percent: 64, actual: 14, target: 22, due: null }] }],
  hidden_objective: false, feeds: [], money: false, value: null, cost: null, why: null, roi: null, typed_by: null, typed_at: null,
  can_value: false, mine: true, meeting: { id: 'm1', title: 'Sprint review', at: '2026-12-01' },
  proposal: { id: 'x', quote: 'The booking calendar needs a second pass.', milestone: 'M3 Booking flow', was: '2026-12-18', due: '2026-12-22', speaker: 'Priya Nair', meeting: 'Sprint review', at: '2026-12-01' },
  flags_total: 1, flags_late: 1,
  flags: [{ task_id: 't1', title: 'Confirm slot rules', kind: 'late', days: 1, waits_on: null, due: '2026-12-02', owner: 'Daniel Reyes' }],
  milestones: [{ name: 'M1 Discovery', due: '2026-10-30', done: 11, total: 11, state: 'Done', proposed: null }, { name: 'M3 Booking flow', due: '2026-12-18', done: 14, total: 22, state: 'At risk', proposed: '2026-12-22' }, { name: 'M5 Launch', due: null, done: 0, total: 9, state: 'Not started', proposed: null }],
  people: [maya, { id: 'u2', name: 'Priya Nair' }],
} as unknown as ProjectFacts

test('the dialog shows the same facts as the board and its buttons work', async () => {
  const user = userEvent.setup()
  let closed = 0
  renderWithWorkspace(<ProjectModal row={row} onClose={() => { closed += 1 }} />, { path: '/' })
  const dialog = await screen.findByRole('dialog', { name: 'Meridian patient portal' })
  expect(within(dialog).getByRole('heading', { level: 2, name: 'Meridian patient portal' })).toBeTruthy()
  expect(within(dialog).getAllByText('At risk').length).toBeGreaterThan(0)
  expect(within(dialog).getByText(/41 of 76/)).toBeTruthy()
  for (const text of ['Maya Okafor', 'Sprint review', 'Deliver on the promised dates', 'M3 Booking flow tasks done', 'M1 Discovery', '11 of 11', 'Not started', 'Confirm slot rules', 'Priya Nair']) {
    expect(within(dialog).getAllByText(new RegExp(text)).length).toBeGreaterThan(0)
  }
  expect(within(dialog).getByText(/moves from/)).toBeTruthy()
  expect(within(dialog).getByText(/The booking calendar needs a second pass/)).toBeTruthy()
  expect(within(dialog).getByRole('link', { name: 'Open objective' })).toBeTruthy()
  for (const name of ['Open roadmap', 'Review proposed date', 'Open project']) expect(within(dialog).getByText(name).closest('a')).not.toBeNull()
  await user.click(within(dialog).getByRole('button', { name: 'Close' }))
  expect(closed).toBe(1)
}, 30_000)

test('Esc closes the dialog', async () => {
  const user = userEvent.setup()
  let closed = 0
  renderWithWorkspace(<ProjectModal row={row} onClose={() => { closed += 1 }} />, { path: '/' })
  await screen.findByRole('dialog')
  await user.keyboard('{Escape}')
  expect(closed).toBeGreaterThan(0)
}, 30_000)

test('clicking a project row on the timeline opens the dialog', async () => {
  const user = userEvent.setup()
  const portfolio = { period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects: [row], counts: { total: 1, on_track: 1, at_risk: 0, done: 0 }, objectives: [], on_track: 0, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null } }
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    return Response.json(/portfolio/.test(url) ? portfolio : /insights/.test(url) ? { problems: [], improvements: [], due: [] } : { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  localStorage.setItem('circleai.portfolio-layout', 'timeline')
  renderWithWorkspace(<Routes><Route path="/projects" element={<ProjectsPage />} /></Routes>, { path: '/projects' })
  await user.click((await screen.findAllByRole('button', { name: /Meridian patient portal/ }, { timeout: 15000 }))[0]!)
  expect(await screen.findByRole('dialog', { name: 'Meridian patient portal' })).toBeTruthy()
}, 60_000)

const open = async (value: ProjectFacts) => {
  renderWithWorkspace(<ProjectModal row={value} onClose={() => {}} />, { path: '/' })
  return screen.findByRole('dialog', { name: value.name })
}

test('the dialog is 840 px wide on screens above the phone breakpoint and its title wraps', async () => {
  const dialog = await open(row)
  expect(dialog.className).toContain('w-210')
  expect(dialog.className).toContain('sm:max-w-210')
  expect(within(dialog).getByRole('heading', { level: 2 }).className).not.toContain('truncate')
})

test('Review proposed date shows for a proposed milestone date and hides without one', async () => {
  const withDate = { ...row, proposal: null, milestones: row.milestones.map((m, i) => (i === 0 ? { ...m, proposed: '2026-11-15' } : m)) } as ProjectFacts
  const dialog = await open(withDate)
  expect(within(dialog).getByText('Review proposed date').closest('a')!.getAttribute('href')).toContain('milestone=M1%20Discovery')
  cleanup()
  const none = await open({ ...row, proposal: null, milestones: row.milestones.map((m) => ({ ...m, proposed: null })) } as ProjectFacts)
  expect(within(none).queryByText('Review proposed date')).toBeNull()
})

test('the Open objective link has a 44 px touch area', async () => {
  const source = await Bun.file(new URL('./ProjectModal.tsx', import.meta.url)).text()
  const line = source.split('\n').find((row) => row.includes("t('Open objective')")) ?? ''
  expect(line).toContain('touch:min-h-11')
})
