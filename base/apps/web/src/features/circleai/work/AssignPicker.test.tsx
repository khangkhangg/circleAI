import { afterEach, expect, test } from 'bun:test'
import { useState } from 'react'
import userEvent from '@testing-library/user-event'
import { cleanup, render, screen } from '@testing-library/react'
import { assignOptions, AssignPicker, loadOf, OwnerButton } from './AssignPicker'

afterEach(cleanup)

const people = [
  { id: 'p', name: 'Priya Nair' },
  { id: 't', name: 'Tomas Silva' },
  { id: 'h', name: 'Hana Kimura' },
]
const loads = new Map([
  ['p', { load: 13, capacity: 10 }],
  ['t', { load: 6, capacity: 10 }],
])

test('people are sorted by room, those without a load come last, and No owner is the last row', () => {
  const options = assignOptions({ members: people, loads, points: 3, unit: 'points', numbers: true })
  expect(options.map((option) => option.value)).toEqual(['t', 'p', 'h', 'none'])
  expect(options[0]?.hint).toBe('6 to 9 of 10 pts')
  expect(options[1]?.hint).toBe('Over by 6 pts')
  expect(options[2]?.hint).toBeUndefined()
})

test('without numbers the hint is a word', () => {
  const options = assignOptions({ members: people, loads, points: 3, unit: 'points', numbers: false })
  expect(options.map((option) => option.hint)).toEqual(['Near capacity', 'Over', undefined, undefined])
})

test('a teammate known only by a band sorts by it and shows a word', () => {
  const mixed = new Map([['p', { band: 'over' as const }], ['t', { band: 'free' as const }], ['h', { load: 6, capacity: 10 }]])
  const options = assignOptions({ members: people, loads: mixed, points: 3, unit: 'points', numbers: false, me: 'h' })
  expect(options.map((option) => option.value)).toEqual(['t', 'h', 'p', 'none'])
  expect(options.map((option) => option.hint)).toEqual(['Free', '6 to 9 of 10 pts', 'Over', undefined])
})

test('a number key picks that row, and No owner clears the owner', async () => {
  const user = userEvent.setup()
  const picked: (string | null)[] = []
  render(<AssignPicker task={{ id: 'x', title: 'Rate plans', estimate: 3, assignee_ids: ['p'] } as never} members={people} loads={loads} unit="points" numbers onAssign={(id) => picked.push(id)} trigger={<button type="button">Owner</button>} />)
  await user.click(screen.getByRole('button', { name: 'Owner' }))
  await user.keyboard('1')
  expect(picked).toEqual(['t'])
  await user.click(screen.getByRole('button', { name: 'Owner' }))
  await user.click(screen.getByText('No owner'))
  expect(picked).toEqual(['t', null])
})

test('a band-only teammate row gives a band, a full row gives numbers', () => {
  const user = { id: 't', name: 'Tomas' }
  expect(loadOf({ user, band: 'near' })).toEqual({ band: 'near' })
  expect(loadOf({ user, load: 3, capacity: 5 })).toEqual({ load: 3, capacity: 5 })
})

test('the owner avatar opens the picker on click and on Enter', async () => {
  const user = userEvent.setup()
  const picked: (string | null)[] = []
  const Wrapper = () => {
    const [open, setOpen] = useState(false)
    return <AssignPicker task={{ id: 'x', estimate: 3, assignee_ids: [] }} members={people} loads={loads} unit="points" numbers onAssign={(id) => picked.push(id)} open={open} onOpenChange={setOpen} trigger={<OwnerButton name="Priya Nair" />} />
  }
  render(<Wrapper />)
  const avatar = screen.getByRole('button', { name: /Owner: Priya Nair/ })
  await user.click(avatar)
  expect(screen.getByPlaceholderText('Search')).toBeTruthy()
  await user.keyboard('{Escape}')
  avatar.focus()
  await user.keyboard('{Enter}')
  expect(screen.getByPlaceholderText('Search')).toBeTruthy()
})

test('an owner button shows the avatar and a short name', () => {
  render(<OwnerButton name="Role Member One" />)
  expect(screen.getByText('Role O.')).toBeTruthy()
})
