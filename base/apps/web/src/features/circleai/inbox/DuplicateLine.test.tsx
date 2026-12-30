import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { DuplicateLine } from './DuplicateLine'
import type { Item } from './api'

afterEach(cleanup)

const item = { id: 'a', kind: 'task', state: 'proposed', can_decide: true, duplicate_of: 't1', duplicate_key: 'ATL-4', duplicate_title: 'Update the privacy page' } as Item

test('a duplicate row names the task and offers Link to it and Create anyway', () => {
  const onLink = mock(() => {})
  const onCreate = mock(() => {})
  render(<DuplicateLine item={item} busy={false} onLink={onLink} onCreate={onCreate} />)
  expect(screen.getByText('Looks like ATL-4 Update the privacy page')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Link to it' }))
  fireEvent.click(screen.getByRole('button', { name: 'Create anyway' }))
  expect(onLink).toHaveBeenCalledTimes(1)
  expect(onCreate).toHaveBeenCalledTimes(1)
})

test('a row with no duplicate shows nothing', () => {
  const { container } = render(<DuplicateLine item={{ ...item, duplicate_of: null }} busy={false} onLink={() => {}} onCreate={() => {}} />)
  expect(container.innerHTML).toBe('')
})
