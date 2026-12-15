import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, test } from 'bun:test'
import { MemoryRouter } from 'react-router'
import { RouteProgress } from './RouteProgress'

afterEach(cleanup)

test('the bar stays hidden for quick loads and shows after 150 ms', async () => {
  const client = new QueryClient()
  const view = render(<QueryClientProvider client={client}><MemoryRouter><RouteProgress /></MemoryRouter></QueryClientProvider>)
  expect(view.queryByRole('progressbar')).toBeNull()
  await new Promise((done) => setTimeout(done, 100))
  expect(view.queryByRole('progressbar')).toBeNull()
  expect(await view.findByRole('progressbar')).toBeTruthy()
})
