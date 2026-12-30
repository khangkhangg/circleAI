import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, render, screen } from '@testing-library/react'
import { ObjectiveChips, ObjectivePicker } from './ObjectiveChips'

afterEach(cleanup)

const objectives = [{ id: 'a', name: 'Grow' }, { id: 'b', name: 'Retain' }]

test('with nothing chosen the picker has no count and there is no chip row', () => {
  const box = render(<><ObjectivePicker objectives={objectives} rows={[]} picked={[]} onChange={() => {}} /><ObjectiveChips objectives={objectives} picked={[]} onChange={() => {}} /></>).container
  expect(screen.getByRole('button', { name: 'All objectives' }).textContent).toBe('All objectives')
  expect(box.querySelector('[role="group"]')).toBeNull()
})

test('a chosen objective shows a count on the picker and a chip that removes it', async () => {
  const calls: string[][] = []
  render(<><ObjectivePicker objectives={objectives} rows={[]} picked={['a', 'b']} onChange={() => {}} /><ObjectiveChips objectives={objectives} picked={['a', 'b']} onChange={(ids) => calls.push(ids)} /></>)
  expect(screen.getByRole('button', { name: /Objectives/ }).textContent).toContain('2')
  await userEvent.setup().click(screen.getByRole('button', { name: 'Remove Grow' }))
  await userEvent.setup().click(screen.getByRole('button', { name: 'Clear objectives' }))
  expect(calls).toEqual([['b'], []])
})

const open = async (picked: string[], list: Parameters<typeof ObjectivePicker>[0]['objectives'], none?: number | null, calls: string[][] = []) => {
  render(<ObjectivePicker objectives={list} rows={[]} none={none} picked={picked} onChange={(ids) => calls.push(ids)} />)
  await userEvent.setup().click(screen.getByRole('button', { name: /objectives/i }))
}

test('the No objective row shows the count the service sent, not the rows loaded', async () => {
  await open([], [{ id: 'a', name: 'Grow', projects: 5 }], 403)
  expect(screen.getByRole('option', { name: /No objective/ }).textContent).toContain('403 projects')
})

test('same name, different period: told apart by level and period', async () => {
  await open([], [
    { id: 'a', name: 'Ship', projects: 2, level: 'company', period: '2026-Q4' },
    { id: 'b', name: 'Ship', projects: 1, level: 'team', period: '2027-Q1' },
  ])
  const rows = screen.getAllByRole('option', { name: /Ship/ })
  expect(rows.length).toBe(2)
  expect(rows[0].textContent).toContain('Company')
  expect(rows[1].textContent).toContain('Team')
})

test('same name, level and period with distinct ids: one row with a count that picks them all', async () => {
  const calls: string[][] = []
  await open([], [
    { id: 'a', name: 'Ship', projects: 2, level: 'company', period: '2026-Q4' },
    { id: 'b', name: 'Ship', projects: 1, level: 'company', period: '2026-Q4' },
    { id: 'a', name: 'Ship', projects: 2, level: 'company', period: '2026-Q4' },
  ], null, calls)
  const rows = screen.getAllByRole('option', { name: /Ship/ })
  expect(rows.length).toBe(1)
  expect(rows[0].textContent).toContain('x2')
  expect(rows[0].textContent).toContain('3 projects')
  await userEvent.setup().click(rows[0])
  expect(calls).toEqual([['a', 'b']])
})

test('objectives with no projects hide behind Show empty objectives', async () => {
  await open([], [{ id: 'a', name: 'Grow', projects: 3 }, { id: 'b', name: 'Idle', projects: 0 }], null)
  expect(screen.queryByRole('option', { name: /Idle/ })).toBeNull()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Show empty objectives' }))
  expect(screen.getByRole('option', { name: /Idle/ })).toBeTruthy()
})

test('the chip row keeps two chips and folds the rest into +N more', () => {
  const list = ['a', 'b', 'c', 'd'].map((id) => ({ id, name: `Obj ${id}`, projects: 1 }))
  render(<ObjectiveChips objectives={list} picked={['a', 'b', 'c', 'd']} onChange={() => {}} />)
  expect(screen.getAllByRole('button', { name: /^Remove/ }).length).toBe(2)
  expect(screen.getByRole('button', { name: '+2 more' })).toBeTruthy()
})
