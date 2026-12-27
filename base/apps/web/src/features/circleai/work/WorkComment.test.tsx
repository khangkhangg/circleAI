import { afterEach, beforeEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { CommentRecord } from '@orbit/api/generated/types.gen'
import { Toaster } from 'sonner'
import { WorkComment } from './WorkComment'

const original = globalThis.fetch
let calls: { method: string; url: string }[] = []
let fail = false
beforeEach(() => {
  calls = []
  fail = false
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input instanceof Request ? input : null
    calls.push({ method: request?.method ?? init?.method ?? 'GET', url: String(request?.url ?? input) })
    if (fail) return Response.json({ detail: 'no' }, { status: 500 })
    return Response.json({ id: 'c1', body: 'hello', body_json: null, author_id: 'u1', created_at: '2026-12-10T09:00:00Z', updated_at: '2026-12-10T09:00:00Z', version: 2, can_edit: true, can_delete: true })
  }) as unknown as typeof fetch
})
afterEach(() => { cleanup(); globalThis.fetch = original })

const comment = { id: 'c1', body: 'hello', body_json: null, author_id: 'u1', created_at: '2026-12-10T09:00:00Z', updated_at: '2026-12-10T09:00:00Z', version: 1, can_edit: true, can_delete: true } as unknown as CommentRecord
const view = (undoMs: number) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>
    <Toaster />
    <WorkComment comment={comment} author="Ann" at="now" workspaceId="w1" taskId="t1" members={[]} onReply={() => {}} undoMs={undoMs} />
  </QueryClientProvider>,
)
const deletes = () => calls.filter((call) => call.method === 'DELETE')
const pressDelete = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Comment actions' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
}

test('when the timer fires the delete goes out and the toast with Undo is gone', async () => {
  const user = userEvent.setup()
  view(60)
  await pressDelete(user)
  expect(await screen.findByRole('button', { name: 'Undo' })).toBeTruthy()
  await waitFor(() => expect(deletes()).toHaveLength(1), { timeout: 5000 })
  await waitFor(() => expect(!!screen.queryByRole('button', { name: 'Undo' })).toBe(false), { timeout: 5000 })
})

test('leaving the page within the undo time still sends the delete', async () => {
  const user = userEvent.setup()
  view(60_000)
  await pressDelete(user)
  expect(deletes()).toHaveLength(0)
  window.dispatchEvent(new Event('pagehide'))
  await waitFor(() => expect(deletes()).toHaveLength(1))
})

test('unmounting within the undo time sends the delete once', async () => {
  const user = userEvent.setup()
  const { unmount } = view(60_000)
  await pressDelete(user)
  unmount()
  await waitFor(() => expect(deletes()).toHaveLength(1))
})

test('Undo keeps the comment and sends nothing', async () => {
  const user = userEvent.setup()
  view(60_000)
  await pressDelete(user)
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  expect(screen.getByText('hello')).toBeTruthy()
  window.dispatchEvent(new Event('pagehide'))
  expect(deletes()).toHaveLength(0)
})

const startEdit = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Comment actions' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Edit' }))
  const box = screen.getByLabelText('Edit comment') as HTMLTextAreaElement
  await user.type(box, ' there')
  return box
}

test('Enter that confirms an IME word (keyCode 229) does not save', async () => {
  const user = userEvent.setup()
  view(60_000)
  const box = await startEdit(user)
  fireEvent.keyDown(box, { key: 'Enter', keyCode: 229 })
  expect(calls.filter((call) => call.method !== 'GET')).toHaveLength(0)
  fireEvent.keyDown(box, { key: 'Enter', keyCode: 13 })
  await waitFor(() => expect(calls.filter((call) => call.method !== 'GET')).toHaveLength(1))
})

test('a refused edit shows a toast', async () => {
  const user = userEvent.setup()
  view(60_000)
  const box = await startEdit(user)
  fail = true
  fireEvent.keyDown(box, { key: 'Enter', keyCode: 13 })
  expect(await screen.findByText('Could not save the comment')).toBeTruthy()
})
