import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { MilestoneList } from './roadmap/MilestoneList'
import { PAGE_TITLE } from './components/PageTitle'
import { AskPage } from './ask/AskPage'
import { ContextPage } from './context/ContextPage'
import { DecisionsPage } from './decisions/DecisionsPage'

const originalFetch = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
})

const answer = (routes: [RegExp, unknown][]) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    return Response.json(routes.find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

const show = (path: string, element: React.ReactNode, route: string) =>
  renderWithWorkspace(<Routes><Route path={route} element={element} /></Routes>, { path })

test('Ask with a model shows suggested questions, the box at the bottom with a keyboard hint, and one title size', async () => {
  answer([[/\/asks$/, { ai: 'on', questions: [] }]])
  show('/projects/p1/ask', <AskPage />, '/projects/:projectId/ask')
  const title = await screen.findByRole('heading', { level: 1, name: 'Ask' })
  expect(title.className).toBe(PAGE_TITLE)
  for (const name of ['What changed this week?', 'Which tasks are late?', 'What did we decide this week?']) expect(screen.getByRole('button', { name })).toBeTruthy()
  expect(screen.getByRole('textbox', { name: 'Ask about this project' })).toBeTruthy()
  expect(screen.getByText('Enter to send, Shift+Enter for a new line')).toBeTruthy()
  expect(screen.getByText('Ask your first question')).toBeTruthy()
})

test('Ask without a model keeps its title and box, says so, and searches what the team recorded', async () => {
  const urls: string[] = []
  answer([[/\/asks$/, { ai: 'off', questions: [] }], [/\/memory$/, { ai: 'off', state: 'off', waiting: [], unreadable: [], newest: null, recordings: '', rows: [{ kind: 'Decisions', detail: '', count: 3 }, { kind: 'Tasks', detail: '', count: 0 }] }], [/\/search\?q=/, { hits: [{ text: 'We chose Hetzner.', kind: 'decision', title: 'Hosting', link: '/projects/p1/decisions' }] }]])
  const plain = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => { urls.push(String(input instanceof Request ? input.url : input)); return plain(input, init) }) as typeof fetch
  show('/projects/p1/ask', <AskPage />, '/projects/:projectId/ask')
  expect(await screen.findByRole('heading', { level: 1, name: 'Ask' })).toBeTruthy()
  expect(screen.getByText('No AI model set up: searching what the team already recorded. Add a model in Settings, AI models for answers.')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Open AI models' }).getAttribute('href')).toBe('/settings/ai')
  expect(screen.getByText('What search covers')).toBeTruthy()
  const box = screen.getByRole('textbox', { name: 'Search what the team recorded' }) as HTMLTextAreaElement
  expect(box.disabled).toBe(false)
  fireEvent.change(box, { target: { value: 'hosting' } })
  fireEvent.click(screen.getByRole('button', { name: 'Ask' }))
  expect(await screen.findByRole('link', { name: 'Hosting' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Decisions' }))
  await waitFor(() => expect(urls.some((url) => url.includes('search?q=Decisions'))).toBe(true))
})

test('Ask without a model offers no chips when the project has nothing recorded', async () => {
  answer([[/\/asks$/, { ai: 'off', questions: [] }], [/\/memory$/, { ai: 'off', state: 'off', waiting: [], unreadable: [], newest: null, recordings: '', rows: [{ kind: 'Tasks', detail: '', count: 0 }] }]])
  show('/projects/p1/ask', <AskPage />, '/projects/:projectId/ask')
  expect(await screen.findByText(/No AI model set up/)).toBeTruthy()
  expect(screen.queryByText('What search covers')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Tasks' })).toBeNull()
  expect(screen.queryByRole('group', { name: 'Suggested questions' })).toBeNull()
})

test('empty Decisions and Context explain themselves, offer the next step and share the title size', async () => {
  answer([[/\/decisions$/, { decisions: [], ai_off: false }]])
  show('/projects/p1/decisions', <DecisionsPage />, '/projects/:projectId/decisions')
  expect(await screen.findByText('Decisions appear after a meeting is recorded and reviewed.')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Record a meeting' }).getAttribute('href')).toBe('/notes/upload')
  expect(screen.getAllByRole('button', { name: 'Add decision' }).length).toBeGreaterThan(0)
  expect(screen.getByRole('heading', { level: 1, name: 'Decisions' }).className).toBe(PAGE_TITLE)
  cleanup()
  answer([[/\/context$/, { entries: [], can_edit: true, rules: { access: 'workspace', guests: 0, ai: 'workspace', audio_delete_days: 30, remote: false, line: '' } }]])
  show('/projects/p1/context', <ContextPage />, '/projects/:projectId/context')
  expect(await screen.findByText('Nothing to remember yet')).toBeTruthy()
  expect(screen.getAllByRole('button', { name: 'Add context' }).length).toBeGreaterThan(0)
  expect(screen.getByRole('heading', { level: 1, name: 'Context' }).className).toBe(PAGE_TITLE)
})

test('Home, Work and Roadmap use the same page title component', async () => {
  for (const file of ['home/HomePage.tsx', 'work/WorkPage.tsx', 'roadmap/RoadmapPage.tsx']) {
    const source = await Bun.file(new URL(file, import.meta.url)).text()
    expect(source).toContain('<PageTitle>')
    expect(source).not.toMatch(/<h1 className="text-/)
  }
})

const milestone = (id: string, name: string, target_at: string | null) => ({ id, name, target_at, version: 1, position: 0, description: null }) as never
const group = (m: ReturnType<typeof milestone>, done: number, total: number) => ({ milestone: m, features: [], tasks: [], done, total, blocked: 0 })

test('the roadmap milestone list shows date and progress, a No date button when missing, and starts an empty milestone', async () => {
  const added: [string, string][] = []
  renderWithWorkspace(
    <MilestoneList
      workspaceId="w1"
      projectId="p1"
      canEdit
      onAdd={(title, id) => added.push([title, id])}
      groups={[group(milestone('m1', 'Beta', '2026-12-24T12:00:00Z'), 1, 3), group(milestone('m2', 'Launch', null), 0, 0)]}
    />,
  )
  expect(screen.getByText('1 of 3 done')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'No date' })).toBeTruthy()
    expect(screen.getByText('No tasks yet')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Add task' }))
  fireEvent.change(screen.getByPlaceholderText('New task'), { target: { value: 'Pack boxes' } })
  fireEvent.submit(screen.getByPlaceholderText('New task').closest('form')!)
  await waitFor(() => expect(added).toEqual([['Pack boxes', 'm2']]))
})
