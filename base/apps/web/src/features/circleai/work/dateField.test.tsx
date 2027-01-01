import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { DateField } from './ItemPage'

afterEach(cleanup)

test('a typed date shows its parsed day live, before Enter', async () => {
  const picked: string[] = []
  render(<DateField label="Due" value={null} onPick={(day) => picked.push(day)} />)
  await userEvent.click(screen.getByRole('button', { name: 'Due' }))
  await userEvent.type(screen.getByPlaceholderText('Type a date'), 'tomorrow')
  expect(screen.getByText(/^Sets /)).toBeTruthy()
  expect(picked).toEqual([])
  await userEvent.clear(screen.getByPlaceholderText('Type a date'))
  await userEvent.type(screen.getByPlaceholderText('Type a date'), 'blah')
  expect(screen.getByText('Not a date yet')).toBeTruthy()
})

test('the popover offers Today, Tomorrow, Next week and, with a date set, No date', async () => {
  const picked: string[] = []
  render(<DateField label="Due" value="2026-12-01" onPick={(day) => picked.push(day)} />)
  await userEvent.click(screen.getByRole('button', { name: 'Due' }))
  for (const name of ['Today', 'Tomorrow', 'Next week']) expect(screen.getByRole('button', { name })).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'No date' }))
  expect(picked).toEqual([''])
})

test('with no date set the popover has no No date button', async () => {
  render(<DateField label="Due" value={null} onPick={() => {}} />)
  await userEvent.click(screen.getByRole('button', { name: 'Due' }))
  expect(screen.queryByRole('button', { name: 'No date' })).toBeNull()
})

test('Enter in the typed date commits it', async () => {
  const picked: string[] = []
  render(<DateField label="Due" value={null} onPick={(day) => picked.push(day)} />)
  await userEvent.click(screen.getByRole('button', { name: 'Due' }))
  await userEvent.type(screen.getByPlaceholderText('Type a date'), '2027-02-12{Enter}')
  expect(picked).toEqual(['2027-02-12'])
})
