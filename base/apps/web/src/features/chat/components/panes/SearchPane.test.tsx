import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ChatContext } from '../../api/chatContext'
import { SearchPane } from './SearchPane'

afterEach(cleanup)

const file = (fileName: string) => ({ id: fileName, fileName, mimeType: 'audio/mp4', fileSize: 3, url: '/x' })

/** One search hit with this body and these files, shown in a pane that searches "sync". */
function view(body: string, attachments: ReturnType<typeof file>[] = []) {
  const message = { id: 'm1', conversationId: 'c1', body, attachments, authorId: 'u1', createdAt: '2026-12-30T10:00:00Z', threadRootId: null }
  const client = { searchMessages: async () => ({ items: [{ message, conversationId: 'c1', ranges: [] }], cursor: null }), listConversations: async () => [] }
  renderWithWorkspace(
    <ChatContext.Provider value={{ client: client as never, workspaceId: 'w1', currentUserId: 'u1' }}>
      <SearchPane conversationId="c1" query="sync" />
    </ChatContext.Provider>,
  )
}

test('a hit with no body and no files says "No text"', async () => {
  view('')
  expect(await screen.findByText('No text')).toBeTruthy()
  expect(screen.queryByText('Attachment')).toBeNull()
})

test('a hit with no body and files says "Attachment" and names the file, or counts them', async () => {
  view('', [file('sync.m4a')])
  expect(await screen.findByText('Attachment')).toBeTruthy()
  expect(screen.getByText('sync.m4a')).toBeTruthy()
  expect(screen.queryByText('No text')).toBeNull()
  cleanup()
  view('', [file('a.m4a'), file('b.m4a')])
  expect(await screen.findByText('Attachment')).toBeTruthy()
  expect(screen.getByText('2 files')).toBeTruthy()
})

test('a hit with a body shows the body and no fallback', async () => {
  view('We sync at ten', [file('sync.m4a')])
  expect(await screen.findByText(/We sync at ten/)).toBeTruthy()
  expect(screen.queryByText('Attachment')).toBeNull()
  expect(screen.queryByText('No text')).toBeNull()
})
