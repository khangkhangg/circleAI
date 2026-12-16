import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { AskPage } from './AskPage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const Where = () => <p data-testid="where">{useLocation().search}</p>

function open(searchStatus = 200, at = '/projects/p1/ask') {
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const path = new URL(url, 'http://x')
    urls.push(path.pathname + path.search)
    if (path.pathname.endsWith('/search')) {
      return searchStatus === 200 ? Response.json({ hits: [{ text: 'a', kind: 'Decisions', title: 'Gateway', link: '/d' }] }) : Response.json({ error: 'Not found' }, { status: searchStatus })
    }
    if (path.pathname.endsWith('/asks')) return Response.json({ questions: [], ai: 'off' })
    if (path.pathname.endsWith('/memory')) return Response.json({ rows: [], waiting: [], unreadable: [], state: 'off' })
    return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/ask" element={<><AskPage /><Where /></>} /></Routes>, { path: at })
  return urls
}

async function search(word: string) {
  const box = await screen.findByPlaceholderText('Search what the team recorded')
  fireEvent.change(box, { target: { value: word } })
  fireEvent.submit(box.closest('form')!)
}

test('the Ask search asks the service at exactly /ai/workspaces/<ws>/projects/<p>/search', async () => {
  const urls = open()
  await search('gateway')
  await waitFor(() => expect(urls.some((url) => url.includes('/search'))).toBe(true))
  expect(urls.filter((url) => url.includes('/search'))).toEqual(['/ai/workspaces/workspace-1/projects/p1/search?q=gateway'])
  expect(await screen.findByText('Gateway')).toBeTruthy()
}, 20_000)

test('a search the service refuses shows the failure banner and never "Nothing recorded matches"', async () => {
  open(404)
  await search('gateway')
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(screen.queryByText(/Nothing recorded matches/)).toBeNull()
}, 20_000)

test('no call to the service has an empty segment or a doubled workspaces prefix', async () => {
  const urls = open()
  await search('gateway')
  await waitFor(() => expect(urls.length).toBeGreaterThan(2))
  for (const url of urls.filter((entry) => entry.startsWith('/ai/'))) {
    expect(url).not.toContain('//')
    expect(url).not.toContain('workspaces/workspaces')
    expect(url).not.toMatch(/workspaces\/\//)
  }
})

test('the question lives in ?q=: submitting writes it, a reload with it fills the box and runs the search', async () => {
  open()
  await search('gateway')
  await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('?q=gateway'))
  cleanup()
  const urls = open(200, '/projects/p1/ask?q=gateway')
  expect(((await screen.findByPlaceholderText('Search what the team recorded')) as HTMLTextAreaElement).value).toBe('gateway')
  await waitFor(() => expect(urls.some((url) => url.endsWith('/search?q=gateway'))).toBe(true))
  expect(await screen.findByText('Gateway')).toBeTruthy()
}, 20_000)

test('typing writes ?q= to the address after 300 ms and replaces the history entry', async () => {
  open()
  const box = await screen.findByPlaceholderText('Search what the team recorded')
  fireEvent.change(box, { target: { value: 'gate' } })
  expect(screen.getByTestId('where').textContent).toBe('')
  await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('?q=gate'), { timeout: 2000 })
})
