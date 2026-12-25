import { expect, mock, test } from 'bun:test'
import { fireEvent, render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { MessageListError } from './MessageListError'

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('a failed load shows calm text and a Retry that works', () => {
  const retry = mock(() => {})
  const { getByRole, getByText } = render(<MessageListError text="Could not load." offline={false} onRetry={retry} />)
  expect(getByRole('alert').textContent).toContain('Could not load.')
  fireEvent.click(getByText('Retry'))
  expect(retry).toHaveBeenCalledTimes(1)
})

test('offline says so instead of the error text', () => {
  const { getByRole } = render(<MessageListError text="Could not load." offline onRetry={() => {}} />)
  expect(getByRole('alert').textContent).toContain('offline')
  expect(getByRole('alert').textContent).not.toContain('Could not load.')
})

test('toolbar buttons are 36 px, the reaction row has a quick add, new rows fade in', () => {
  expect(source('./MessageToolbar.tsx')).toContain('[&_button]:size-9')
  expect(source('./MessageReactions.tsx')).toContain('data-slot="reaction-add"')
  expect(source('./MessageList.tsx')).toContain('animate-appear motion-reduce:animate-none')
})
