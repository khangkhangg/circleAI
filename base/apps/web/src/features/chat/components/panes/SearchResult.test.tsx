import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { SearchResult } from './SearchPane'

afterEach(cleanup)

test('a result keeps its snippet visible: the row has no fixed height', () => {
  const message = { id: 'm1', conversationId: 'c1', authorId: 'u1', body: 'launch plan for May', attachments: [], createdAt: 1 }
  renderWithWorkspace(
    <SearchResult hit={{ message, conversationId: 'c1', ranges: [[0, 6]] } as never} members={[]} conversations={[]} conversation={undefined} currentUserId="u2" onOpen={() => {}} />,
  )
  const snippet = screen.getByText('plan for May', { exact: false })
  const row = snippet.closest('button')!
  expect(snippet.textContent).toContain('launch')
  expect(row.className).not.toMatch(/(^|\s)h-(control|8|auto)(\s|$)|overflow-hidden/)
  expect(snippet.className).toContain('line-clamp-2')
})
