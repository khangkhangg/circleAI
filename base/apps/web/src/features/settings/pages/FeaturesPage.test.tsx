import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { render } from '@/test/render'
import { WorkspaceContext, type WorkspaceContextValue } from '@/features/workspaces/workspaceContext'
import { FeaturesPage } from './FeaturesPage'

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

test('turning a switch off saves the feature as disabled', async () => {
  let body: unknown
  globalThis.fetch = (async (input: Request) => { body = await input.clone().json(); return Response.json({}) }) as typeof fetch
  const workspace = { id: 'w', permissions: ['workspace.update'], disabled_features: ['mail'] }
  render(
    <QueryClientProvider client={new QueryClient()}>
      <WorkspaceContext value={{ workspace } as unknown as WorkspaceContextValue}>
        <MemoryRouter><FeaturesPage /></MemoryRouter>
      </WorkspaceContext>
    </QueryClientProvider>,
  )
  expect(screen.getByRole('switch', { name: /^Mail/ }).getAttribute('aria-checked')).toBe('false')
  fireEvent.click(screen.getByRole('switch', { name: /^Chat/ }))
  await waitFor(() => expect(body).toEqual({ disabled: ['mail', 'chat'] }))
})
