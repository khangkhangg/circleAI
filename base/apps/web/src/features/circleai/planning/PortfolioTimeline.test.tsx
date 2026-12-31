import { afterEach, expect, test } from 'bun:test'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import type { Portfolio, ProjectFacts } from './api'
import { Timeline } from './PortfolioTimeline'
import { wideScreen } from '@/test/wide'

wideScreen()

afterEach(cleanup)

const row = {
  id: 'p', name: 'Meridian', rank: 1, state: 'at_risk', reason: '', done: 4, total: 10, finished: false, due: '2026-12-18', days: 2, start: '2026-10-01',
  lead: null, serves: [], hidden_objective: false, people: [], meeting: null, proposal: null,
  flags: [{ kind: 'late', task_id: 'a', title: 'A', days: 2 }, { kind: 'late', task_id: 'b', title: 'B', days: 1 }, { kind: 'late', task_id: 'c', title: 'C', days: 1 }],
  milestones: [],
} as unknown as ProjectFacts
const data = { period: '2026-Q4', objectives: [], projects: [row] } as unknown as Portfolio
const show = () => render(<Timeline data={data} rows={[row]} zoom="quarter" onOpen={() => {}} />).container
const wait = (ms: number) => act(() => new Promise<void>((done) => setTimeout(done, ms)))

test('focusing a row shows the hover card at once, and Escape closes it', async () => {
  const box = show()
  const button = box.querySelector('button')!
  expect(button.tabIndex).toBe(0)
  await act(async () => { button.focus() })
  await wait(20)
  expect(box.querySelector('[role="tooltip"]')).not.toBeNull()
  fireEvent.keyDown(button, { key: 'Escape' })
  expect(box.querySelector('[role="tooltip"]')).toBeNull()
})

test('Escape anywhere on the page closes a card opened by the pointer', async () => {
  const box = show()
  fireEvent.pointerEnter(box.querySelector('button')!.parentElement!, { pointerType: 'mouse' })
  await wait(350)
  expect(box.querySelector('[role="tooltip"]')).not.toBeNull()
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(box.querySelector('[role="tooltip"]')).toBeNull()
})

test('resting the pointer on a row shows the card after 300 ms', async () => {
  const box = show()
  fireEvent.pointerEnter(box.querySelector('button')!.parentElement!, { pointerType: 'mouse' })
  await wait(100)
  expect(box.querySelector('[role="tooltip"]')).toBeNull()
  await wait(300)
  expect(box.querySelector('[role="tooltip"]')).not.toBeNull()
})

test('a touch tap never opens the hover card', async () => {
  const box = show()
  fireEvent.pointerEnter(box.querySelector('button')!.parentElement!, { pointerType: 'touch' })
  await wait(400)
  expect(box.querySelector('[role="tooltip"]')).toBeNull()
})

test('the late and blocked pill has a gutter of its own, so it never covers the count', () => {
  const box = show()
  const pill = box.querySelector('[title="3 late"]')!
  expect(pill.parentElement!.className).toContain('w-24')
  expect(pill.parentElement!.previousElementSibling!.tagName).toBe('BUTTON')
})

test('with the side panel open the pill column goes, so the chart keeps its width', () => {
  const box = render(<Timeline data={data} rows={[row]} zoom="quarter" compact onOpen={() => {}} />).container
  expect(box.querySelector('[title="3 late"]')).toBeNull()
})

test('the next milestone date and a proposed date are written beside their diamonds', () => {
  const dated = { ...row, milestones: [{ name: 'M3', due: '2026-12-18', done: 0, total: 3, state: 'At risk', proposed: '2026-12-22' }] } as unknown as ProjectFacts
  const box = render(<Timeline data={{ ...data, projects: [dated] }} rows={[dated]} zoom="quarter" onOpen={() => {}} />).container
  expect(box.textContent).toContain('Proposed')
  expect([...box.querySelectorAll('g[data-centre] text')].map((item) => item.textContent).join('|')).toMatch(/18 Dec.*Proposed.*22 Dec|Proposed.*22 Dec.*18 Dec/)
})

test('a row says its state in a word and names its end date', () => {
  const text = show().querySelector('button')!.textContent ?? ''
  expect(text).toContain('At risk')
  expect(text).toContain('Due Fri 18 Dec')
})

test('the late count is quiet grey text, not a red pill', () => {
  const box = show()
  const text = box.querySelector('[title="3 late"]')!
  expect(text.className).toContain('text-muted-foreground')
  expect(text.className).not.toContain('bg-danger-tint')
  expect(text.className).not.toContain('text-destructive')
})
