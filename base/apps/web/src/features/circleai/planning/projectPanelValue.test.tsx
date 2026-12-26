import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ProjectPanel } from './ProjectPanel'

afterEach(cleanup)

const row = { id: 'p1', name: 'Atlas', rank: 1, done: 0, total: 0, state: 'on_track', reason: null, lead: null, due: null, serves: [], feeds: [], hidden_objective: false, money: true, value: 100, cost: 10, why: 'Biggest lever', roi: 10, can_value: true, mine: true, start: null, meeting: null, proposal: null, milestones: [], people: [] }
const data = { period: '2026-Q4', objectives: [], projects: [], members: [], can_rank: true, can_edit: true, sum: { projects: 0, value: 0, cost: 0 } }

test('people who can set value see the value fields as rows that open on click', () => {
  renderWithWorkspace(<ProjectPanel row={row as never} data={data as never} period="2026-Q4" hidden={false} admin onClose={() => {}} />, { path: '/' })
  fireEvent.click(screen.getByRole('button', { name: 'Why it matters' }))
  expect(screen.getByRole('textbox', { name: 'Why it matters' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Value' }))
  expect(screen.getByRole('textbox', { name: 'Value' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Cost' }))
  expect(screen.getByRole('textbox', { name: 'Cost' })).toBeTruthy()
})
