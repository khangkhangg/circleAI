import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { useAvailableCommands } from '@/shortcuts/useCommand'
import { TicketsTab } from './TicketsTab'

const originalFetch = globalThis.fetch
const originalMedia = window.matchMedia
beforeEach(() => {
  window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
})
afterEach(() => {
  window.matchMedia = originalMedia
  cleanup()
  globalThis.fetch = originalFetch
})

const ticket = (id: string, code: string) => ({ id, code, title: `Title ${code}`, severity: 'High', status: 'new', kind: 'bug', form: 'Bug', from: 'Maya', guest: false, email: null, project_id: 'p1', milestone_id: null, task_id: null, reply: null, created_at: '2026-12-17T09:00:00Z' })

function serve(routes: Record<string, unknown>, pending = false, failing = '') {
  globalThis.fetch = ((input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url
    if (pending) return new Promise<Response>(() => {})
    const found = Object.keys(routes).find((path) => url.endsWith(path))
    return Promise.resolve(Response.json(found ? routes[found] : { items: [] }, { status: found && found !== failing ? 200 : found ? 500 : 404 }))
  }) as unknown as typeof fetch
}

const list = { waiting: [ticket('a', 'REQ-1'), ticket('b', 'REQ-2')], decided: [], can_decide: true }
const detail = { ...ticket('a', 'REQ-1'), description: 'It spins.', answers: [{ label: 'Severity', value: 'High' }, { label: 'Steps', value: 'Click' }], duplicate_of: null, duplicate_of_id: null, files: [] }

function Keys() {
  return <p data-testid="keys">{useAvailableCommands()().map((command) => command.id).join(' ')}</p>
}
const mount = () => renderWithWorkspace(<ShortcutProvider><TicketsTab bar={<p>strip</p>} /><Keys /></ShortcutProvider>)

test('Escape closes the peek and the ticket keys are in the shortcut registry', async () => {
  serve({ '/intake/tickets': list, '/intake/tickets/a': detail })
  mount()
  expect(await screen.findByText('It spins.')).toBeTruthy()
  expect(screen.getByTestId('keys').textContent).toContain('tickets.accept')
  expect(screen.getByTestId('keys').textContent).toContain('tickets.close')
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(!!screen.queryByText('It spins.')).toBe(false))
})

test('the tab strip stays while the list loads and when it fails', async () => {
  serve({}, true)
  const loading = mount()
  expect(screen.getByText('strip')).toBeTruthy()
  loading.unmount()
  serve({ '/intake/tickets': { problem: 'down' } }, false, '/intake/tickets')
  mount()
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(screen.getByText('strip')).toBeTruthy()
})

test('the severity shows once in the peek, not again among the answers', async () => {
  serve({ '/intake/tickets': list, '/intake/tickets/a': detail })
  const { container } = mount()
  expect(await screen.findByText('Click')).toBeTruthy()
  expect(screen.queryByText('Severity:')).toBeNull()
  expect(container.ownerDocument.body.textContent?.match(/Severity/g)?.length).toBe(1)
})
