import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { useAvailableCommands } from '@/shortcuts/useCommand'
import { InboxPage } from './InboxPage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const proposal = (id: string, title: string) => ({
  id, kind: 'task', state: 'proposed', title, due: null, words: null, was: null, open_tasks: null, reason: null, decided_by: null,
  decided_at: null, created_at: '2026-12-10T09:00:00Z', owner: { name: null, person_id: null }, project_id: 'p1', sample: false,
  lead: false, mine: false, reads: false, can_decide: true, note: null, quote: null, private: null, task_id: null,
})

const notice = (id: string) => ({
  id, kind: 'comment_mentioned', actor_user_id: 'u2', created_at: '2026-12-10T09:00:00Z', read_at: null, task_id: null, task_title: 'Pay',
})

function serve(waiting: unknown[], notices: unknown[] = [], due: unknown[] = []) {
  const posts: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if ((init?.method ?? (input instanceof Request ? input.method : 'GET')) !== 'GET') posts.push(url.pathname)
    if (/\/notifications\/?$/.test(url.pathname)) return Response.json({ items: notices, next_cursor: null })
    if (/\/inbox$/.test(url.pathname)) return Response.json({ waiting, applied: [], declined: [], unnamed: [], proposal_notices: [], check_ins_due: due })
    if (/\/proposals\/p\d$/.test(url.pathname)) return Response.json({ ...(waiting[0] as object), lines: [], comments: [] })
    return Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  return posts
}

function Keys() {
  return <p data-testid="keys">{useAvailableCommands()().map((command) => command.id).join(' ')}</p>
}

const mount = (path: string) =>
  renderWithWorkspace(<ShortcutProvider><InboxPage /><Keys /></ShortcutProvider>, { path })

const current = () => [...document.querySelectorAll('[aria-current="true"]')].map((node) => node.textContent)

test('To decide: j and k move the open proposal and its fill, Escape closes it, Enter opens it again', async () => {
  serve([proposal('p1', 'First task'), proposal('p2', 'Second task')])
  const user = userEvent.setup()
  mount('/inbox')
  await screen.findByRole('button', { name: /First task/ })
  expect(current()).toEqual([])
  await user.keyboard('j')
  await waitFor(() => expect(current()[0]).toContain('First task'))
  await user.keyboard('j')
  await waitFor(() => expect(current()[0]).toContain('Second task'))
  expect(document.activeElement?.id).toBe('row-p2')
  expect(document.getElementById('row-p2')?.closest('.bg-selected')).not.toBeNull()
  await user.keyboard('k')
  await waitFor(() => expect(current()[0]).toContain('First task'))
  await user.keyboard('{Escape}')
  await waitFor(() => expect(current()).toEqual([]))
  expect(document.activeElement?.id).toBe('row-p1')
  await user.keyboard('{Enter}')
  await waitFor(() => expect(current()[0]).toContain('First task'))
})

test('check-in nudges are borderless rows and five show before Show more', async () => {
  serve([], [], Array.from({ length: 7 }, (_, n) => ({ id: `r${n}`, name: `Result ${n}`, days: 3 })))
  mount('/inbox')
  await screen.findByText(/Result 0/)
  expect(screen.queryByText(/Result 5/)).toBeNull()
  const row = screen.getByText(/Result 0/).closest('button') as HTMLElement
  expect(row.className).not.toContain('border-border')
  fireEvent.click(screen.getByRole('button', { name: /Show 2 more/ }))
  expect(await screen.findByText(/Result 6/)).toBeTruthy()
})

test('a panel opens on load only for an item in the URL that is in the list', async () => {
  serve([proposal('p1', 'First task'), proposal('p2', 'Second task')])
  mount('/inbox?item=p2')
  await waitFor(() => expect(current()[0]).toContain('Second task'))
  cleanup()
  serve([proposal('p1', 'First task')])
  mount('/inbox?item=gone')
  await screen.findByRole('button', { name: /First task/ })
  expect(current()).toEqual([])
})

test('Mentions: j moves, x ticks, e archives the ticked rows, and the keys are in the shortcuts list', async () => {
  const posts = serve([], [notice('n1'), notice('n2')])
  const user = userEvent.setup()
  mount('/inbox?tab=mentions')
  await screen.findAllByText(/mentioned you/)
  const keys = screen.getByTestId('keys').textContent ?? ''
  for (const id of ['inbox.down', 'inbox.up']) expect(keys).toContain(id)
  expect(keys).not.toContain('inbox.archive')
  await user.keyboard('j')
  expect(document.activeElement?.id).toBe('mention-n1')
  await waitFor(() => expect(screen.getByTestId('keys').textContent).toContain('inbox.select'))
  for (const id of ['inbox.open', 'inbox.archive']) expect(screen.getByTestId('keys').textContent).toContain(id)
  await user.keyboard('j')
  expect(document.activeElement?.id).toBe('mention-n2')
  await user.keyboard('x')
  expect(screen.getAllByLabelText('Selected')).toHaveLength(1)
  await user.keyboard('e')
  await waitFor(() => expect(posts.some((path) => path.includes('n2'))).toBe(true))
  expect(posts.some((path) => path.includes('n1'))).toBe(false)
})

test('a proposal title stays on one line so rows keep their height beside the panel', async () => {
  serve([proposal('p1', 'A very long first task title that would wrap in a narrow list')])
  mount('/inbox')
  const row = await screen.findByRole('button', { name: /A very long/ })
  expect(row.className).toContain('truncate')
})
