import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, render, screen } from '@testing-library/react'
import { SearchPicker } from './SearchPicker'

afterEach(cleanup)

test('after a pick the search starts empty and unfiltered next time', async () => {
  const user = userEvent.setup()
  render(
    <SearchPicker
      label="Owner"
      placeholder="Search"
      emptyText="No matches"
      trigger={<button type="button">Open</button>}
      options={[{ value: 'a', label: 'Ann' }, { value: 'b', label: 'Bob' }]}
      selected={[]}
      onSelect={() => {}}
    />,
  )
  await user.click(screen.getByRole('button', { name: 'Open' }))
  await user.type(screen.getByPlaceholderText('Search'), 'bo')
  await user.keyboard('{Enter}')
  await user.click(screen.getByRole('button', { name: 'Open' }))
  expect((screen.getByPlaceholderText('Search') as HTMLInputElement).value).toBe('')
  expect(screen.getByText('Ann')).toBeTruthy()
})
