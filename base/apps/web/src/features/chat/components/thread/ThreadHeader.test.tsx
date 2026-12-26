import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ChatContext } from '../../api/chatContext'
import { ThreadHeader } from './ThreadHeader'

afterEach(cleanup)

const view = (variant: 'pane' | 'full', onClose = () => {}, scrolled = false) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ChatContext.Provider value={{ client: {} as never, workspaceId: 'w1', currentUserId: 'u1' }}>
      <MemoryRouter>
        <ThreadHeader
          conversationId="c1"
          rootId="m1"
          variant={variant}
          conversationTitle="#ux-test"
          rootLine="Hello"
          following={false}
          canResize
          scrolled={scrolled}
          onResize={() => {}}
          onClose={onClose}
        />
      </MemoryRouter>
      </ChatContext.Provider>
    </QueryClientProvider>,
  )

test('the side pane names the channel the thread belongs to', () => {
  view('pane')
  expect(screen.getByRole('heading', { name: /Thread/ }).textContent).toContain('#ux-test')
})

test('the full view has a Close button in the bar, not only in the menu', async () => {
  let closed = 0
  view('full', () => (closed += 1))
  await userEvent.click(screen.getByRole('button', { name: 'Close thread' }))
  expect(closed).toBe(1)
})

test('UK12: the header shows its bottom border once the list has scrolled', () => {
  view('pane', () => {}, true)
  expect(document.querySelector('[data-slot="thread-header"]')!.className).not.toContain('border-transparent')
  cleanup()
  view('pane')
  expect(document.querySelector('[data-slot="thread-header"]')!.className).toContain('border-transparent')
})
