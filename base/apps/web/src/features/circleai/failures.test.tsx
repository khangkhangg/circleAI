import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { NewProjectPage } from './templates/NewProjectPage'
import { Talk } from './inbox/Talk'
import { MyTasks } from './work/MyTasks'
import { readFileSync } from 'node:fs'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

/** Every request answers, except a POST, which fails like a dropped connection. */
function offline(routes: [RegExp, unknown][]) {
  const posts: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method === 'POST') { posts.push(url); throw new TypeError('Failed to fetch') }
    return Response.json(routes.find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
  return posts
}

test('a failed project create keeps the name, speaks plainly and has a Retry button', async () => {
  const posts = offline([[/\/presets$/, { presets: [{ name: 'Blank', word: '', access: 'workspace', guests: true, audio: null, milestones: [] }] }]])
  renderWithWorkspace(<NewProjectPage />, { path: '/projects/new' })
  fireEvent.change(await screen.findByLabelText('Project name'), { target: { value: 'Harbor' } })
  fireEvent.click(screen.getByRole('button', { name: 'Create project' }))
  expect((await screen.findAllByText('Could not reach the server. Check your connection.')).length).toBeGreaterThan(0)
  expect(screen.queryByText(/Failed to fetch/)).toBeNull()
  expect((screen.getByLabelText('Project name') as HTMLInputElement).value).toBe('Harbor')
  fireEvent.click(screen.getAllByRole('button', { name: 'Retry' })[0])
  await waitFor(() => expect(posts.length).toBe(2))
})

test('a failed comment keeps the text and has a Retry button', async () => {
  const posts = offline([])
  renderWithWorkspace(<Talk id="p1" comments={[]} />, { path: '/inbox' })
  fireEvent.change(screen.getByLabelText('Add a comment'), { target: { value: 'Looks right' } })
  fireEvent.click(screen.getByRole('button', { name: 'Comment' }))
  expect((await screen.findAllByText(/Could not reach the server/)).length).toBeGreaterThan(0)
  expect(screen.queryByText(/Failed to fetch/)).toBeNull()
  expect((screen.getByLabelText('Add a comment') as HTMLTextAreaElement).value).toBe('Looks right')
  fireEvent.click(screen.getAllByRole('button', { name: 'Retry' })[0])
  await waitFor(() => expect(posts.length).toBe(2))
})

test('the task page comment box and a status change use the same Retry', () => {
  const page = readFileSync(new URL('./work/ItemPage.tsx', import.meta.url), 'utf8')
  expect(page).toContain('plainFailure(send.error)')
  expect(page).toContain("requestSubmit()")
  const work = readFileSync(new URL('./work/useWork.tsx', import.meta.url), 'utf8')
  expect(work).toContain('failToast(error, () => void patch(task, body)')
})

test('My tasks waits for the inbox before it lists, so the rows do not move when it arrives', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/inbox/.test(url)) return new Promise<Response>(() => {})
    return Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<MyTasks records={[]} statuses={[]} projects={[]} milestones={[]} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />, { path: '/tasks' })
  expect(screen.getByRole('list', { name: 'Loading' })).toBeTruthy()
  expect(screen.queryByText('No open tasks are yours.')).toBeNull()
  expect(screen.getByRole('heading', { name: 'My tasks' })).toBeTruthy()
})
