import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { TicketsTab } from './TicketsTab'

const originalFetch = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
})

const held = { id: 's1', code: 'REQ-9', title: 'Buy now', severity: null, status: 'new', kind: 'bug', form: 'Bug report', from: 'Anonymous', guest: false, email: 'bot@x.example', project_id: 'p1', milestone_id: null, task_id: null, reply: null, created_at: '2026-12-17T09:00:00Z', held: 'honeypot' }

function serve(calls: string[], spam: unknown[]) {
  globalThis.fetch = (async (input: string | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.url
    calls.push(`${init?.method ?? 'GET'} ${url.split('/intake')[1]}`)
    return Response.json(url.endsWith('/intake/tickets') ? { waiting: [], decided: [], spam, can_decide: true } : { ok: true })
  }) as unknown as typeof fetch
}

test('the Spam tab counts held tickets, releases one, and asks before deleting', async () => {
  const calls: string[] = []
  serve(calls, [held])
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>)
  fireEvent.click(await screen.findByRole('button', { name: 'Spam 1' }))
  expect(await screen.findByText('Buy now')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Release' }))
  await waitFor(() => expect(calls).toContain('POST /tickets/s1/release'))
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
  expect(calls).not.toContain('DELETE /tickets/s1')
  fireEvent.click(screen.getByRole('button', { name: 'Delete this ticket' }))
  await waitFor(() => expect(calls).toContain('DELETE /tickets/s1'))
})
