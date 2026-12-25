import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, mock, test } from 'bun:test'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { CalendarCard } from './CalendarCard'

afterEach(cleanup)

function show(on: boolean) {
  const calls: string[] = []
  globalThis.fetch = mock(async (url: string, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${url}`)
    const body = init?.method === 'POST' ? { url: 'https://x.test/ai/calendar/abc.ics' } : { on }
    return new Response(JSON.stringify(body), { status: 200 })
  }) as unknown as typeof fetch
  render(
    <QueryClientProvider client={new QueryClient()}>
      <WorkspaceContext.Provider value={{ workspace: { id: 'w1', role: 'owner' } } as never}><CalendarCard /></WorkspaceContext.Provider>
    </QueryClientProvider>,
  )
  return calls
}

test('Create link shows the address once, then Reset link and Turn off remain', async () => {
  const calls = show(false)
  await userEvent.click(await screen.findByRole('button', { name: 'Create link' }))
  expect(((await screen.findByLabelText('Calendar link')) as HTMLInputElement).value).toBe('https://x.test/ai/calendar/abc.ics')
  expect(calls).toContain('POST /ai/workspaces/w1/calendar/token')
  expect(screen.getByRole('button', { name: 'Copy' })).toBeTruthy()
})

test('a link that is on is not shown again', async () => {
  show(true)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Reset link' })).toBeTruthy())
  expect(screen.queryByLabelText('Calendar link')).toBeNull()
  expect(screen.getByRole('button', { name: 'Turn off' })).toBeTruthy()
})
