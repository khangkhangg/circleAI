import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { AnswerPage, AskPage } from '../ask/AskPage'
import { MemoryPage } from './MemoryPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const answer = (routes: [RegExp, unknown][], status = 200) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const found = routes.find(([path]) => path.test(url))
    return Response.json(found?.[1] ?? { items: [], next_cursor: null }, { status: found ? status : 200 })
  }) as typeof fetch
}
const show = (path: string) => renderWithWorkspace(
  <Routes>
    <Route path="projects/:projectId/memory" element={<MemoryPage />} />
    <Route path="projects/:projectId/ask" element={<AskPage />} />
    <Route path="projects/:projectId/ask/:questionId" element={<AnswerPage />} />
  </Routes>, { path })

const memory = { ai: 'off', waiting: [], unreadable: [], newest: null, recordings: 'Recordings still become text, on this server.',
  rows: [{ kind: '1:1 notes', count: 1, detail: 'The ones you are in', last: null, sources: [{ id: 'n1', title: 'Priya check-in', link: '/notes/n1', at: '2026-12-01T10:00:00Z', private: true }] }] }

test('with the AI off, Ask shows what search covers and the saved answers, and private titles can be hidden', async () => {
  answer([[/\/asks$/, { ai: 'off', questions: [{ id: 'q1', question: 'Why move M3?', at: '2026-12-01T10:00:00Z', state: 'done', sources: 4 }] }], [/\/memory$/, memory]])
  show('/projects/p1/ask')
  ;(await screen.findByText('What search covers')).closest('details')!.open = true // it is a closed disclosure under the results
  expect(screen.getAllByRole('heading', { level: 1, name: 'Ask' }).length).toBe(1)
  expect(screen.getByText('Saved answers 1')).toBeTruthy()
  expect(screen.getByRole('textbox', { name: 'Search what the team recorded' })).toBeTruthy()
  fireEvent.click(screen.getAllByRole('button', { name: /1:1 notes/ }).at(-1)!)
  expect(screen.getByText('Priya check-in')).toBeTruthy()
  fireEvent.click(screen.getByRole('switch'))
  expect(screen.getByText('Private to you')).toBeTruthy()
})

test('memory rows sit in a container the narrow layout can stack', async () => {
  answer([[/\/memory$/, memory]])
  show('/projects/p1/memory')
  const row = (await screen.findAllByRole('button')).find((item) => item.classList.contains('memory-row'))
  expect(row?.closest('.memory-list')).toBeTruthy()
})

test('a reader without access sees the lock and no project name', async () => {
  answer([[/\/memory$/, { error: "You cannot see this project's memory." }]], 403)
  show('/projects/p1/memory')
  expect(await screen.findByText("You cannot see this project's memory.")).toBeTruthy()
})

const done = { id: 'q1', project_id: 'p1', question: 'Why move M3?', at: '2026-12-01T10:00:00Z', state: 'done', ai: 'on', read: 2, used: 1, removed: 0, deleted: 1, seconds: 38, remote: false, typical: 38,
  sentences: [{ text: 'Staff test late.', sources: [1] }],
  sources: [{ n: 1, kind: 'Meeting notes', title: 'Weekly sync', link: '/notes/n1', at: '2026-12-01T10:00:00Z', private: null, note_id: 'n1', text: 'We cannot test before the 21st', speaker: 'Lukas', start: 627 }] }

test('an answer shows the stored quote, and saving asks first when it used a private 1:1', async () => {
  answer([[/\/doc$/, { check: 'a private 1:1' }], [/\/asks\/q1$/, done]])
  show('/projects/p1/ask/q1')
  expect(await screen.findByText('Staff test late.')).toBeTruthy()
  expect(screen.getByText('1 sentence was removed, because its source was deleted.')).toBeTruthy()
  expect(screen.getByRole('button', { name: /Play 10 seconds/ })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Save as doc' }))
  expect(await screen.findByText('This answer used a private 1:1. It will be written again for the team without it.')).toBeTruthy()
})

test('a model that did not answer keeps the question', async () => {
  answer([[/\/asks\/q1$/, { ...done, state: 'failed', sentences: [], sources: [] }]])
  show('/projects/p1/ask/q1')
  expect(await screen.findByText('The language model did not answer. Your question is kept.')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
})

test('research offers gaps, a suggestion is accepted by its stored place, and writing can be stopped', async () => {
  const sent: string[] = []
  const research = { ...done, kind: 'research', sentences: [{ text: 'It is five.', heading: 'Money', sources: [1], at: 0 }, { text: 'Who pays.', gap: true, sources: [], at: 1 }] }
  answer([[/\/asks\/q1$/, research]])
  show('/projects/p1/ask/q1')
  expect(await screen.findByText('What the material does not say')).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Money' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Go deeper' })).toBeNull()
  cleanup()
  answer([[/\/accept$/, { task_id: 't1' }], [/\/asks\/q1$/, { ...done, kind: 'suggest', sentences: [{ title: 'Ask for the budget', text: 'Nobody owns it.', sources: [1], at: 2 }] }]])
  const fetched = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => { sent.push(`${String(input)} ${init?.body ?? ''}`); return fetched(input, init) }) as typeof fetch
  show('/projects/p1/ask/q1')
  fireEvent.click(await screen.findByRole('button', { name: 'Accept task' }))
  await screen.findByText('Ask for the budget')
  expect(sent.some((line) => line.includes('/accept') && line.includes('"n":2'))).toBe(true)
  cleanup()
  answer([[/\/asks\/q1$/, { ...done, state: 'writing', sentences: [] }]])
  show('/projects/p1/ask/q1')
  expect(await screen.findByRole('button', { name: 'Stop' })).toBeTruthy()
})

test('a member without access can ask for it', async () => {
  answer([[/\/memory$/, { error: 'Not found' }], [/access-request$/, { sent: false }]], 404)
  show('/projects/p1/memory')
  const ask = await screen.findByRole('button', { name: 'Ask for access' })
  answer([[/access-request$/, { sent: false }]])
  fireEvent.click(ask)
  expect(await screen.findByText('No email was sent. Ask the workspace owner to add you.')).toBeTruthy()
})

test('an answer offers its source list as a file', async () => {
  answer([[/\/asks\/q1$/, done]])
  show('/projects/p1/ask/q1')
  const calls: string[] = []
  const wrapped = globalThis.fetch
  globalThis.fetch = ((input: RequestInfo | URL) => {
    calls.push(String(input))
    return wrapped(input)
  }) as typeof fetch
  URL.createObjectURL = () => 'blob:x'
  URL.revokeObjectURL = () => {}
  fireEvent.click(await screen.findByRole('button', { name: 'Download the source list' }))
  await waitFor(() => expect(calls.some((url) => url.endsWith('/asks/q1/sources'))).toBe(true))
})
