import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { TaskFieldProperties } from './TaskFieldProperties'

const original = globalThis.fetch
afterEach(() => {
  globalThis.fetch = original
})

function show(labelNames: string[]) {
  globalThis.fetch = (async () => Response.json({ items: [], next_cursor: null })) as unknown as typeof fetch
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <TaskFieldProperties workspaceId="w1" taskId="t1" projectId="p1" readOnly={false} onLogTime={() => {}} labelNames={labelNames} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('a Bug in a project with no fields gets the setup line with a link to Settings', async () => {
  const link = await show(['Bug']).findByRole('link', { name: 'Set up quality tracking to track severity' })
  expect(link.getAttribute('href')).toBe('/tasks/projects/p1/settings/fields')
})

test('another task gets no line', async () => {
  const view = show(['Feature'])
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(view.queryByRole('link')).toBeNull()
})
