import { finePointer } from './ProjectCard'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import type { ProjectFacts } from './api'
import { CARD, ProjectCard, placeCard } from './ProjectCard'

afterEach(cleanup)

const row = {
  id: 'p', name: 'Meridian', state: 'at_risk', reason: '2 tasks overdue', done: 4, total: 10, due: '2026-12-18', start: '2026-10-01',
  lead: { id: 'm', name: 'Maya Okafor' }, serves: [{ id: 'o', name: 'Deliver on time' }], hidden_objective: false,
  flags: [{ kind: 'late', task_id: 'a', title: 'A', days: 2 }, { kind: 'blocked', task_id: 'b', title: 'B', days: null }],
  milestones: [{ name: 'M3', due: '2026-12-18', done: 1, total: 3, state: 'At risk', proposed: null }],
  meeting: { id: 'n', title: 'Sprint review', at: '2026-12-01' }, proposal: { id: 'q', quote: 'Tuesday is safer.', milestone: 'M3', was: '2026-12-18', due: '2026-12-22', speaker: 'Priya Nair', meeting: 'Sprint review', at: '2026-12-01' },
} as unknown as ProjectFacts

test('the hover card names the project, the lead, the counts and the objective, as a tooltip', () => {
  const card = render(<ProjectCard row={row} top={10} left={20} />).container.firstElementChild!
  expect(card.getAttribute('role')).toBe('tooltip')
  for (const text of ['Meridian', 'Maya Okafor', '1 late', '1 blocked', 'Deliver on time', 'Sprint review', 'Tuesday is safer.', 'M3', 'Select the row for details and actions.']) expect(card.textContent).toContain(text)
})

test('the card stays inside the visible chart, and is left alone when the width is unknown', () => {
  expect(placeCard(316, 1000)).toBe(316)
  expect(placeCard(316, 500)).toBe(500 - CARD)
  expect(placeCard(316, 100)).toBe(0)
  expect(placeCard(316, 0)).toBe(316)
})

test('the hover card needs a mouse and a device that can hover', () => {
  expect(finePointer('mouse', () => ({ matches: true }))).toBe(true)
  expect(finePointer('mouse', () => ({ matches: false }))).toBe(false)
  expect(finePointer('touch', () => ({ matches: true }))).toBe(false)
})
