import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { SearchHits } from './AskSearch'

afterEach(cleanup)

test('hits are grouped by kind with a count', () => {
  const hits = [
    { text: 'a', kind: 'Decisions', title: 'Pay by card', link: '/d' },
    { text: 'b', kind: 'Tasks', title: 'Gateway', link: '/t' },
    { text: 'c', kind: 'Decisions', title: 'Idempotency', link: '/d2' },
  ]
  renderWithWorkspace(<SearchHits query="x" hits={hits} loading={false} />, { path: '/' })
  expect(screen.getByRole('heading', { name: 'Decisions (2)' })).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Tasks (1)' })).toBeTruthy()
  expect(screen.getAllByRole('listitem')).toHaveLength(3)
})

test('a failed search says so and offers Try again instead of "Nothing recorded matches"', () => {
  renderWithWorkspace(<SearchHits query="x" hits={undefined} loading={false} error={new Error('x')} onRetry={() => {}} />, { path: '/' })
  expect(screen.queryByText(/Nothing recorded matches/)).toBeNull()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
})
