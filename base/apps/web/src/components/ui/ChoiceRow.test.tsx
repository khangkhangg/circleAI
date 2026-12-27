import { expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { screen, waitFor } from '@testing-library/react'
import { render } from '@/test/render'
import { ChoiceRow } from './ChoiceRow'

const few: [string, string][] = [['a', 'Alpha'], ['b', 'Beta'], ['c', 'Gamma']]
const many: [string, string][] = Array.from({ length: 9 }, (_, i) => [`k${i}`, `Item ${i}`])

test('opens a list with the chosen row ticked, and picking changes the value', async () => {
  const picked: string[] = []
  const user = userEvent.setup()
  render(<ChoiceRow label="Unit" value="b" options={few} onChange={(next) => picked.push(next)} />)
  await user.click(screen.getByRole('button', { name: 'Unit' }))
  const rows = await screen.findAllByRole('option')
  expect(rows.map((row) => row.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false'])
  expect(screen.queryByRole('textbox', { name: 'Search' })).toBeNull()
  await user.click(screen.getByRole('option', { name: 'Gamma' }))
  expect(picked).toEqual(['c'])
  await waitFor(() => expect(!!screen.queryByRole('option')).toBe(false))
})

test('arrow keys and Enter select, Esc closes and returns focus to the row', async () => {
  const picked: string[] = []
  const user = userEvent.setup()
  render(<ChoiceRow label="Unit" value="a" options={few} onChange={(next) => picked.push(next)} />)
  const trigger = screen.getByRole('button', { name: 'Unit' })
  await user.click(trigger)
  await screen.findAllByRole('option')
  await user.keyboard('{ArrowDown}{Enter}')
  expect(picked).toEqual(['b'])
  await waitFor(() => expect(!!screen.queryByRole('option')).toBe(false))
  await user.click(trigger)
  await screen.findAllByRole('option')
  await user.keyboard('{Escape}')
  await waitFor(() => expect(!!screen.queryByRole('option')).toBe(false))
  await waitFor(() => expect(document.activeElement).toBe(trigger))
  expect(picked).toEqual(['b'])
})

test('a search box shows above 8 options and filters the list', async () => {
  const user = userEvent.setup()
  render(<ChoiceRow label="Project" value="" options={many} onChange={() => {}} />)
  await user.click(screen.getByRole('button', { name: 'Project' }))
  await user.type(await screen.findByRole('textbox', { name: 'Search' }), 'item 7')
  expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual(['Item 7'])
})

test('read only shows the value without a list', () => {
  render(<ChoiceRow label="Unit" value="a" options={few} onChange={() => {}} readOnly />)
  expect(screen.getByText('Alpha')).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
  expect(screen.getByRole('group', { name: 'Unit' })).toBeTruthy()
})
