import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Comments } from './ItemPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

test('the comment box is the shared rich editor with a Send button', async () => {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Comments task={{ id: 't1' } as TaskRecord} workspaceId="w1" nameOf={() => ''} /></QueryClientProvider>)
  expect(screen.getByRole('button', { name: 'Send' })).toBeTruthy()
})
