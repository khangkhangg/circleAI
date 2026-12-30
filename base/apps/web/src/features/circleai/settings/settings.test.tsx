import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { ProviderCard } from './AiSettingsPage'

afterEach(cleanup)

const show = (provider: string, part: 'speech' | 'language' = 'speech') => render(
  <QueryClientProvider client={new QueryClient()}>
    <WorkspaceContext.Provider value={{ workspace: { id: 'w1', role: 'owner' } } as never}>
      <MemoryRouter><ProviderCard part={part} saved={{ provider, base_url: 'http://127.0.0.1:9000/v1', model: 'm', has_key: true, remote: false, name: provider }} /></MemoryRouter>
    </WorkspaceContext.Provider>
  </QueryClientProvider>,
)

test('a cloud provider warns that the audio leaves, and the saved key is never filled in', () => {
  show('groq')
  expect(screen.getByText(/receives the meeting audio/)).toBeTruthy()
  expect((screen.getByLabelText('API key') as HTMLInputElement).value).toBe('')
  expect(screen.getByRole('button', { name: 'Test connection' })).toBeTruthy()
})

test('a local address shows no warning', () => {
  show('local')
  expect(screen.queryByText(/receives the meeting/)).toBeNull()
})

test('only the language model has a field for the embedding model name', () => {
  show('local')
  expect(screen.queryByLabelText('Embedding model')).toBeNull()
  cleanup()
  show('local', 'language')
  expect(screen.getByLabelText('Embedding model')).toBeTruthy()
})

test('None says what it does and Save stays off until the form changes', () => {
  show('none')
  expect(screen.getByText(/fixed sample transcript so you can try the app without a model/)).toBeTruthy()
  expect((screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement).disabled).toBe(true)
  cleanup()
  show('groq')
  expect(screen.queryByText(/fixed sample transcript/)).toBeNull()
})
