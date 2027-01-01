import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useAddKeyResult, usePlanning, type Objectives } from './api'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const list = { period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 0, objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', owner: { id: 'u', name: 'u' }, project_ids: [], on_track: 0, level: 'company', key_results: [] }], members: [], projects: [], teams: [] }

function Probe() {
  const { workspace } = useWorkspace()
  const rows = usePlanning<Objectives>(workspace.id, 'objectives?period=2026-Q4').data?.objectives[0].key_results ?? []
  const addKeyResult = useAddKeyResult(workspace.id, '2026-Q4')
  const loaded = usePlanning<Objectives>(workspace.id, 'objectives?period=2026-Q4').data
  return <div>{loaded ? <h1>Loaded</h1> : null}{rows.map((row) => <p key={row.id}>{row.id} {row.name}</p>)}<button onClick={() => void addKeyResult('o', 'People hired', '80%').catch(() => {})}>Add</button></div>
}

function serve(post: () => Promise<Response>) {
  let saved = false // the server's list holds the row once the POST has answered
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method === 'POST' && /key-results$/.test(url.pathname)) return post().then((response) => { saved = response.ok; return response })
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u', display_name: 'u', email: 'u@example.com' })
    if (/\/objectives$/.test(url.pathname)) return Response.json(saved ? { ...list, objectives: [{ ...list.objectives[0], key_results: [{ id: 'k9', name: 'People hired' }] }] } : list)
    return Response.json({})
  }) as typeof fetch
}

test('a new key result shows before the server answers, then takes the real id', async () => {
  let answer!: (response: Response) => void
  serve(() => new Promise<Response>((resolve) => { answer = resolve }))
  renderWithWorkspace(<Probe />, { path: '/objectives' })
  await screen.findByText('Loaded')
  await userEvent.setup().click(screen.getByRole('button', { name: 'Add' }))
  expect(await screen.findByText(/pending-\d+ People hired/)).toBeTruthy()
  answer(Response.json({ id: 'k9' }))
  await waitFor(() => expect(screen.getByText('k9 People hired')).toBeTruthy())
})

test('a refused save takes the row away again', async () => {
  let answer!: (response: Response) => void
  serve(() => new Promise<Response>((resolve) => { answer = resolve }))
  renderWithWorkspace(<Probe />, { path: '/objectives' })
  await screen.findByText('Loaded')
  await userEvent.setup().click(screen.getByRole('button', { name: 'Add' }))
  await screen.findByText(/People hired/)
  answer(Response.json({ error: 'no' }, { status: 422 }))
  await waitFor(() => expect(screen.queryByText(/People hired/)).toBeNull(), { timeout: 20000 })
})
