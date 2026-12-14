import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { useRecord } from './context'
import { RecordProvider, RecordStatus, seriesTitle } from './Record'

const realFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = realFetch; localStorage.clear() })

function setUp(tabLevel: number) {
  const calls: { method: string; url: string; body?: string }[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    calls.push({ method: init?.method ?? 'GET', url, body: typeof init?.body === 'string' ? init.body : undefined })
    const json = url.endsWith('/recordings') ? { unfinished: [], notices: [] } : url.endsWith('/notes') && init?.method === 'POST' ? { note_id: 'n1', recording_id: 'r1' } : { items: [], notes: [] }
    return new Response(JSON.stringify(json), { headers: { 'Content-Type': 'application/json' } })
  }) as typeof fetch
  const stream = () => ({ getTracks: () => [], getAudioTracks: () => [{ addEventListener() {} }] })
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => stream(), getDisplayMedia: async () => stream() } })
  Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Chrome/141.0 Safari/537.36' })
  let meters = 0
  Object.assign(globalThis, {
    AudioContext: class {
      createMediaStreamDestination() { return { stream: {} } }
      createMediaStreamSource() { return { connect() {} } }
      // the second source opened is the call tab
      createAnalyser() { const level = meters++ % 2 ? tabLevel : 0.5; return { fftSize: 4, getByteTimeDomainData: (out: Uint8Array) => out.fill(128 + Math.round(level * 127)) } }
      close() {}
    },
    MediaRecorder: class extends EventTarget { start() {} pause() {} resume() {} stop() { this.dispatchEvent(new Event('stop')) } },
  })
  const Open = () => <button onClick={useRecord().open}>Open record</button>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <WorkspaceContext value={{ workspace: { id: 'w1', name: 'H', role: 'owner' } } as never}>
        <MemoryRouter><RecordProvider><Open /><RecordStatus /></RecordProvider></MemoryRouter>
      </WorkspaceContext>
    </QueryClientProvider>,
  )
  return calls
}

const created = (calls: { method: string; url: string; body?: string }[]) => calls.filter((call) => call.method === 'POST' && call.url.endsWith('/notes'))

test('nothing starts without the consent tick, then the recording bar shows', async () => {
  const calls = setUp(0.5)
  await userEvent.click(screen.getByText('Open record'))
  const start = screen.getByRole('button', { name: 'Start recording' })
  expect(start.hasAttribute('disabled')).toBe(true)
  screen.getByText('Tick the box above to start.')
  await userEvent.click(screen.getByRole('checkbox'))
  await userEvent.click(start)
  await screen.findByText('Stop and save')
  expect(JSON.parse(created(calls)[0].body!)).toMatchObject({ live: true, consent: true, type: 'meeting' })
  await userEvent.click(screen.getByText('Stop and save'))
  screen.getByText('Resume')
})

test('a silent call tab is refused after 5 seconds and no note is made', async () => {
  const calls = setUp(0)
  await userEvent.click(screen.getByText('Open record'))
  await userEvent.click(screen.getByRole('checkbox'))
  await userEvent.click(screen.getByRole('button', { name: 'Start recording' }))
  await waitFor(() => screen.getByRole('alert'), { timeout: 7000 })
  expect(screen.getByRole('alert').textContent).toBe("This tab has no sound. Share again and tick 'Also share tab audio'.")
  screen.getByText('Share the tab again to start.')
  expect(created(calls)).toEqual([])
}, 10_000)

test('a meeting that repeats keeps its title', () => {
  const at = (days: number) => ({ type: 'meeting', title: 'Weekly sync', created_at: new Date(2026, 11, 14 - days, 10, 5).toISOString() }) as never
  expect(seriesTitle([at(7)], new Date(2026, 11, 14, 10, 0))).toBe('Weekly sync')
  expect(seriesTitle([at(1)], new Date(2026, 11, 14, 10, 0))).toBeUndefined()
})
