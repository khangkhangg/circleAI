import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { VoiceSettingsPage } from './VoiceSettingsPage'

afterEach(cleanup)

const item = (value: string | boolean | null) => ({ value, source: 'default' })
const view = (admin: boolean, tier = 'cloud', key: string | null = 'set') => ({
  admin,
  values: Object.fromEntries(Object.entries({ tier, provider: 'gemini', model: 'gemini-2.5-flash', api_key: key, language: 'auto', default_visibility: 'me', suggest_project: 'suggest', keep_ask_audio: 'delete', auto_tag: 'suggest', notify_hosted: false }).map(([k, v]) => [`voice.${k}`, item(v)])),
  warnings: ['Google may use free-tier content to improve its products. Turn billing on before you record meetings.'],
  local_models: [],
  models: { gemini: ['gemini-2.5-flash'] },
  locked: [],
})

const calls: { url: string; method: string; body: string }[] = []

const show = async (admin: boolean, tier = 'cloud', key: string | null = 'set') => {
  calls.length = 0
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    if (init?.method && init.method !== 'GET') calls.push({ url: String(url), method: init.method, body: String(init.body) })
    const answer = String(url).endsWith('/voice/test') ? { ok: true, seconds: 1.9, sample_seconds: 4, words: 13, words_per_minute: 214, where: 'Groq' } : String(url).includes('voice') ? view(admin, tier, key) : { audio_days: 30 }
    return new Response(JSON.stringify(answer), { headers: { 'Content-Type': 'application/json' } })
  }) as typeof fetch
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

test('an address that is not a web address is refused once, before anything is saved', async () => {
  await show(true, 'device')
  const user = userEvent.setup()
  await user.type(screen.getByPlaceholderText('http://127.0.0.1:11434/v1'), 'not an address')
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  expect(screen.getAllByText('Type an address such as http://127.0.0.1:11434/v1')).toHaveLength(1)
  expect(calls.filter((call) => call.method === 'PUT')).toEqual([])
})

test('choosing a card saves nothing until Save changes, and Discard puts it back', async () => {
  await show(true)
  const user = userEvent.setup()
  await user.click(screen.getByRole('radio', { name: /On this device/ }))
  expect(calls).toEqual([])
  expect(screen.getByText('Unsaved changes')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Discard' }))
  expect(screen.queryByText('Unsaved changes')).toBeNull()
  await user.click(screen.getByRole('radio', { name: /On this device/ }))
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  await screen.findByText('Saved')
  expect(calls.map((call) => [call.method, JSON.parse(call.body)])).toEqual([['PUT', { 'voice.tier': 'device' }]])
})

test('Not set is a choice that clears the speech model', async () => {
  await show(true)
  const user = userEvent.setup()
  await user.click(screen.getByRole('radio', { name: /Not set yet/ }))
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  await screen.findByText('Saved')
  expect(JSON.parse(calls[0].body)).toEqual({ 'voice.tier': 'none' })
})

test('cloud without a key stays a draft and says what is missing', async () => {
  await show(true, 'none', null)
  const user = userEvent.setup()
  expect((screen.getByRole('radio', { name: /Not set yet/ }) as HTMLElement).getAttribute('aria-checked')).toBe('true')
  await user.click(screen.getByRole('radio', { name: /Your own cloud account/ }))
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  expect((await screen.findAllByText('Type the API key')).length).toBeGreaterThan(0)
  expect(calls).toEqual([])
})

test('Test with a sample sends the draft, shows the result and saves nothing', async () => {
  await show(true, 'none', null)
  const user = userEvent.setup()
  await user.click(screen.getByRole('radio', { name: /On this device/ }))
  await user.click(screen.getByRole('button', { name: 'Test with a sample' }))
  await screen.findByText(/214 words a minute/)
  expect(calls.map((call) => [call.method, call.url.split('/settings/')[1], JSON.parse(call.body)])).toEqual([['POST', 'voice/test', { 'voice.tier': 'device' }]])
})

test('the Ask voice row shows only when a speech model is set', async () => {
  await show(true)
  expect(screen.getByText('Voice questions in Ask')).toBeTruthy()
  cleanup()
  await show(true, 'none', null)
  expect(screen.queryByText('Voice questions in Ask')).toBeNull()
})
