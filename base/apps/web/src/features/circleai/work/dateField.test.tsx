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
