import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Comments } from './ItemPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

test('a comment that does not reach the server says so under the box', async () => {
  globalThis.fetch = (async () => { throw new TypeError('') }) as unknown as typeof fetch
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Comments task={{ id: 't1' } as TaskRecord} workspaceId="w1" nameOf={() => ''} /></QueryClientProvider>)
  const box = screen.getByLabelText('Add a comment') as HTMLTextAreaElement
  fireEvent.change(box, { target: { value: 'Ship it' } })
  fireEvent.submit(box.closest('form')!)
  expect((await screen.findByRole('alert')).textContent).toContain('Not saved. Could not reach the server. Check your connection.')
  expect(box.value).toBe('Ship it')
})
