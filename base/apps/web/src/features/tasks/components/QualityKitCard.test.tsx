import { afterEach, expect, mock, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { testWorkspace } from '@/test/workspace'
import { QualityKitCard } from './QualityKitCard'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original })

async function putPosition(request: Request) {
  const body = (await request.json()) as { name: string; position: number }
  return `${body.name}:${body.position}`
}

function page(have: { statuses: string[]; labels: string[]; fields: { id: string; name: string }[] }, shown: string[]) {
  const posts: string[] = []
  globalThis.fetch = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    const path = new URL(request.url).pathname
    if (request.method !== 'GET') {
      posts.push(`${request.method} ${path.split('/').slice(-1)[0]} ${request.method === 'POST' ? ((await request.json()) as { name?: string }).name ?? '' : request.method === 'PATCH' ? await putPosition(request) : ''}`.trim())
      return Response.json({ id: 'new', name: 'x', options: [], items: [] }, { status: 201 })
    }
    if (path.endsWith('/statuses')) return Response.json({ items: have.statuses.map((name, position) => ({ id: name, name, category: 'started', color: '#000', position, version: 1 })), next_cursor: null })
    if (path.endsWith('/labels')) return Response.json({ items: have.labels.map((name) => ({ id: name, name, color: '#000', project_id: 'p1', workspace_id: 'w', version: 1 })), next_cursor: null })
    if (path.endsWith('/task-fields')) return Response.json({ items: have.fields.map((field) => ({ ...field, kind: 'text', options: [], can_manage: true, project_count: 0, version: 1 })), next_cursor: null })
    if (path.endsWith('/fields')) return Response.json({ items: have.fields.filter((field) => shown.includes(field.id)).map((field) => ({ ...field, kind: 'text', options: [], version: 1 })) })
    return Response.json({ items: [], next_cursor: null })
  }) as unknown as typeof fetch
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  const workspace = testWorkspace('owner')
  const view = render(<QueryClientProvider client={client}><WorkspaceContext.Provider value={{ workspace, workspaces: [workspace], selectWorkspace: () => {} }}><QualityKitCard projectId="p1" readOnly={false} /></WorkspaceContext.Provider></QueryClientProvider>)
  return { view, posts }
}

test('the button adds only what the project lacks, and nothing happens before it is pressed', async () => {
  const { view, posts } = page({ statuses: ['In QA'], labels: ['Bug'], fields: [] }, [])
  const button = await view.findByRole('button', { name: 'Set up quality tracking' })
  await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false))
  expect(posts).toEqual([])
  await userEvent.setup().click(button)
  await waitFor(() => expect(posts.some((post) => post.startsWith('PUT') || post.startsWith('POST fields') || post.includes('Environment'))).toBe(true))
  expect(posts.filter((post) => /Verified|Reopened/.test(post)).length).toBe(2)
  expect(posts.filter((post) => /^POST \w+ Sev\d$/.test(post)).length).toBe(4)
  expect(posts.some((post) => /In QA|POST labels Bug$/.test(post))).toBe(false)
})

test('the card says what the button adds in a paragraph in the body, not in a tooltip', async () => {
  const { view } = page({ statuses: [], labels: [], fields: [] }, [])
  const text = await view.findByText(/Adds the Bug and Requirement labels, Sev1 to Sev4 severity levels and the statuses In QA, Reopened and Verified/)
  expect(text.tagName).toBe('P')
  expect(text.closest('.sr-only')).toBeNull()
})

test('a project that has everything shows the button as done and disabled', async () => {
  const fields = ['Type', 'Severity', 'Found in build', 'Environment'].map((name) => ({ id: name, name }))
  const { view } = page({ statuses: ['In QA', 'Verified', 'Reopened'], labels: ['Bug', 'Sev1', 'Sev2', 'Sev3', 'Sev4', 'Requirement'], fields }, fields.map((field) => field.id))
  const button = await view.findByRole('button', { name: 'Quality tracking is on' })
  expect((button as HTMLButtonElement).disabled).toBe(true)
})

test('a project that had the kit before the Requirement label shows an add-missing-labels button', async () => {
  const fields = ['Type', 'Severity', 'Found in build', 'Environment'].map((name) => ({ id: name, name }))
  const { view } = page({ statuses: ['In QA', 'Verified', 'Reopened'], labels: ['Bug', 'Sev1', 'Sev2', 'Sev3', 'Sev4'], fields }, fields.map((field) => field.id))
  expect(await view.findByRole('button', { name: 'Add missing kit labels' })).toBeTruthy()
})

test('the new statuses are placed between In Progress and Done, with Done last', async () => {
  const { view, posts } = page({ statuses: ['Backlog', 'Todo', 'In Progress', 'Done'], labels: ['Bug'], fields: [] }, [])
  await userEvent.setup().click(await view.findByRole('button', { name: 'Set up quality tracking' }))
  await waitFor(() => expect(posts.filter((post) => post.startsWith('PATCH')).length).toBe(4))
  expect(posts.filter((post) => post.startsWith('PATCH')).map((post) => post.split(' ').at(-1))).toEqual(['x:3', 'x:4', 'x:5', 'Done:6'])
})
