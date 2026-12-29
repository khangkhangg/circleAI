import { afterEach, expect, test } from 'bun:test'
import { useLocation } from 'react-router'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { TicketsTab } from './TicketsTab'

const originalFetch = globalThis.fetch
const originalMedia = window.matchMedia
afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
  window.matchMedia = originalMedia
})

// the window is `width` px wide: a `(max-width: Npx)` query matches when it is at most N
function widthIs(width: number) {
  window.matchMedia = ((query: string) => ({
    matches: width <= Number(/max-width: (\d+)px/.exec(query)?.[1] ?? 0),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia
}

const ticket = (id: string, code: string) => ({
  id, code, title: `Title ${code}`, severity: 'High', status: 'new', kind: 'bug', form: 'Bug report', from: 'Maya',
  guest: false, email: null, project_id: 'p1', milestone_id: null, task_id: null, reply: null, created_at: '2026-12-17T09:00:00Z',
})

function serve(routes: Record<string, unknown>, failing = '') {
  globalThis.fetch = (async (input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url
    const found = Object.keys(routes).find((path) => url.endsWith(path))
    return Response.json(found ? routes[found] : { items: [] }, { status: found && found === failing ? 500 : 200 })
  }) as unknown as typeof fetch
}

const list = { '/intake/tickets': { waiting: [ticket('a', 'REQ-1'), ticket('b', 'REQ-2')], decided: [], can_decide: true } }
const detail = { ...ticket('b', 'REQ-2'), description: 'It spins.', answers: [], duplicate_of: null, files: [] }

test('on a wide window the peek has the panel width and the first ticket is open', async () => {
  widthIs(1440)
  serve({ ...list, '/intake/tickets/a': { ...detail, id: 'a', code: 'REQ-1', title: 'Title REQ-1' } })
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>)
  expect(await screen.findByText('It spins.')).toBeTruthy()
  const sheet = screen.getByRole('heading', { name: 'Title REQ-1' }).closest('.w-panel')
  expect(sheet).not.toBeNull()
  expect(sheet?.className).toContain('max-sheet:fixed')
})

test('below 1100 px nothing covers the list until a row is tapped, and then the peek resolves', async () => {
  widthIs(1024)
  serve({ ...list, '/intake/tickets/b': detail })
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>)
  fireEvent.click(await screen.findByText('Title REQ-2'))
  expect(await screen.findByText('It spins.')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Close panel' })).toBeTruthy()
})

test('on a phone the peek is a full screen sheet, the first ticket stays closed and a failed load can be retried', async () => {
  widthIs(390)
  serve({ ...list, '/intake/tickets/b': { problem: { detail: 'nope' } } }, '/intake/tickets/b')
  const { container } = renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>)
  expect(container.querySelector('[data-phone]')).toBeNull()
  fireEvent.click(await screen.findByText('Title REQ-2'))
  expect(container.querySelector('[data-phone]')).not.toBeNull()
  expect(await screen.findAllByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(screen.queryByText('It spins.')).toBeNull()
})

test('on a phone a ticket row is one line, the title cuts with an ellipsis', async () => {
  widthIs(390)
  serve({ ...list, '/intake/tickets/b': { ...detail, title: 'A very long ticket title that will not fit on one line of the panel' } })
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>)
  const row = (await screen.findByText('Title REQ-2')).closest('button')!
  expect(row.className).not.toContain('flex-wrap')
  expect(screen.getByText('Title REQ-2').className).toContain('truncate')
})

test('a long title wraps to 2 lines and keeps the full text in its title', async () => {
  widthIs(1024)
  const long = 'A very long ticket title that will not fit on one line of the panel'
  serve({ ...list, '/intake/tickets/b': { ...detail, title: long } })
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>)
  fireEvent.click(await screen.findByText('Title REQ-2'))
  const heading = await screen.findByRole('heading', { name: long })
  expect(heading.getAttribute('title')).toBe(long)
  expect(heading.className).toContain('line-clamp-2')
})

function Where() {
  return <p data-testid="where">{useLocation().search}</p>
}

test('R4-14: the open ticket is in the address, and a reload with it opens that ticket', async () => {
  widthIs(1024)
  serve({ ...list, '/intake/tickets/b': detail })
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /><Where /></ShortcutProvider>, { path: '/inbox?tab=tickets&ticket=b' })
  expect(await screen.findByText('It spins.')).toBeTruthy()
  fireEvent.click(await screen.findByRole('button', { name: 'Close panel' }))
  await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('?tab=tickets'))
  fireEvent.click(await screen.findByText('Title REQ-2'))
  await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('?tab=tickets&ticket=b'))
})

test('the ticket panel has an Expand panel button that widens the sheet', async () => {
  widthIs(1440)
  serve({ ...list, '/intake/tickets/a': { ...detail, id: 'a', code: 'REQ-1', title: 'Title REQ-1' } })
  renderWithWorkspace(<ShortcutProvider><TicketsTab bar={null} /></ShortcutProvider>, { path: '/inbox' })
  const sheet = (await screen.findByRole('heading', { name: 'Title REQ-1' })).closest('.w-panel')
  expect(sheet?.className).not.toContain('xl:w-2/3')
  fireEvent.click(await screen.findByRole('button', { name: 'Expand panel' }))
  expect(sheet?.className).toContain('xl:w-2/3')
})
