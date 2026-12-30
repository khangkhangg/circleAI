import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { VoiceSettingsPage } from './VoiceSettingsPage'

afterEach(cleanup)

const item = (value: string | boolean | null) => ({ value, source: 'default' })
const view = (admin: boolean) => ({
  admin,
  values: Object.fromEntries(Object.entries({ tier: 'cloud', provider: 'gemini', model: 'gemini-2.5-flash', api_key: 'set', language: 'auto', default_visibility: 'me', suggest_project: 'suggest', keep_ask_audio: 'delete', auto_tag: 'suggest', notify_hosted: false }).map(([k, v]) => [`voice.${k}`, item(v)])),
  warnings: ['Google may use free-tier content to improve its products. Turn billing on before you record meetings.'],
  local_models: [],
  models: { gemini: ['gemini-2.5-flash'] },
  locked: [],
})

const show = async (admin: boolean) => {
  globalThis.fetch = (async (url: string) => new Response(JSON.stringify(String(url).includes('voice') ? view(admin) : { audio_days: 30 }), { headers: { 'Content-Type': 'application/json' } })) as typeof fetch
  render(
    <QueryClientProvider client={new QueryClient()}>
      <WorkspaceContext.Provider value={{ workspace: { id: 'w1', role: admin ? 'owner' : 'member' } } as never}>
        <MemoryRouter><VoiceSettingsPage /></MemoryRouter>
      </WorkspaceContext.Provider>
    </QueryClientProvider>,
  )
  await screen.findByText('Where should voice be turned into text?')
}

test('an admin sees the Gemini billing warning, a masked key, and Hosted by CircleAI disabled', async () => {
  await show(true)
  expect(screen.getByText(/Turn billing on/)).toBeTruthy()
  expect(screen.getByLabelText('API key, set').textContent).toBe('\u2022'.repeat(16))
  expect((screen.getByLabelText('Hosted by CircleAI') as HTMLInputElement).disabled || screen.getByLabelText('Hosted by CircleAI').getAttribute('aria-disabled') === 'true').toBe(true)
})

test('a member has the admin rows locked', async () => {
  await show(false)
  expect(screen.getByRole('button', { name: 'Replace' }).hasAttribute('disabled')).toBe(true)
})
