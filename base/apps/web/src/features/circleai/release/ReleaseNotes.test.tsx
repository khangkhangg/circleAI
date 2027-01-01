import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ReleaseNotes } from './ReleaseNotes'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original; cleanup() })

const note = (over: object = {}) => ({
  id: 'n1', release_id: 'r1', slug: 'v1-4', version: 'v1.4', status: 'draft',
  title_en: 'Faster boards', title_vi: '', summary_en: 'Boards load faster.', summary_vi: '',
  items: [{ id: 'i1', position: 0, kind: 'new', text_en: 'Quick filters', text_vi: '', ai_drafted: false }],
  image: null, published_at: null, updated_at: null, missing_vi: true, ...over,
})

function serve(items: object[]) {
  const calls: { url: string; method: string; body: unknown }[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof URL ? input.href : typeof input === 'string' ? input : input.url)
    const method = init?.method ?? 'GET'
    calls.push({ url, method, body: init?.body ? JSON.parse(String(init.body)) : undefined })
    if (method === 'GET') return Response.json({ items })
    return Response.json(items[0] ?? note())
  }) as typeof fetch
  return calls
}

const view = () => renderWithWorkspace(<ReleaseNotes projectId="p1" releaseId="r1" releaseName="v1.4" projectName="Meridian" />)

test('a saved note shows its title, a kind chip in the preview and the English fallback chip', async () => {
  serve([note()])
  view()
  expect(await screen.findByDisplayValue('Faster boards')).toBeTruthy()
  expect(screen.getAllByText('New').length).toBeGreaterThan(0)
  expect(screen.getByText('Vietnamese shows English')).toBeTruthy()
})

test('publish is disabled with the reason while the summary is empty', async () => {
  serve([note({ summary_en: '' })])
  view()
  await screen.findByDisplayValue('Faster boards')
  expect((screen.getByRole('button', { name: 'Publish' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByText('Write a title and a summary first')).toBeTruthy()
})

test('a task key in a line blocks publishing', async () => {
  serve([note({ items: [{ id: 'i1', position: 0, kind: 'fixed', text_en: 'Closes MER-12', text_vi: '', ai_drafted: false }] })])
  view()
  await screen.findByDisplayValue('Faster boards')
  expect((screen.getByRole('button', { name: 'Publish' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByText('Remove private names and task keys')).toBeTruthy()
})

test('Save draft patches the note with the edited title', async () => {
  const calls = serve([note()])
  view()
  const title = await screen.findByDisplayValue('Faster boards')
  fireEvent.change(title, { target: { value: 'Quicker boards' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save draft' }))
  await waitFor(() => expect(calls.some((c) => c.method === 'PATCH')).toBe(true))
  const patch = calls.find((c) => c.method === 'PATCH')!
  expect(patch.url).toBe('/api/projects/p1/release-notes/n1')
  expect((patch.body as { title_en: string }).title_en).toBe('Quicker boards')
})

test('Publish posts to the publish route once the checklist passes', async () => {
  const calls = serve([note()])
  view()
  await screen.findByDisplayValue('Faster boards')
  fireEvent.click(screen.getByRole('button', { name: 'Publish' }))
  await waitFor(() => expect(calls.some((c) => c.url.endsWith('/n1/publish'))).toBe(true))
})

test('a published note shows Unpublish and its public address', async () => {
  const calls = serve([note({ status: 'published' })])
  view()
  await screen.findByDisplayValue('Faster boards')
  expect(screen.getByText('/changelog/v1-4')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Unpublish' }))
  await waitFor(() => expect(calls.some((c) => c.url.endsWith('/n1/unpublish'))).toBe(true))
})

test('Draft from tasks creates the note, then fills it from the release tasks', async () => {
  const calls = serve([])
  view()
  fireEvent.click(await screen.findByRole('button', { name: 'Draft from tasks' }))
  await waitFor(() => expect(calls.some((c) => c.url.endsWith('/draft-from-tasks'))).toBe(true))
  expect(calls.find((c) => c.method === 'POST')!.url).toBe('/api/projects/p1/release-notes')
})

test('the language switch shows the Vietnamese fields', async () => {
  serve([note({ title_vi: 'Bảng nhanh hơn' })])
  view()
  await screen.findByDisplayValue('Faster boards')
  fireEvent.click(screen.getByRole('button', { name: 'Tiếng Việt' }))
  expect(screen.getByDisplayValue('Bảng nhanh hơn')).toBeTruthy()
})

test('add and remove change the lines', async () => {
  serve([note()])
  view()
  await screen.findByDisplayValue('Quick filters')
  fireEvent.click(screen.getByRole('button', { name: 'Add line' }))
  expect(screen.getAllByRole('textbox', { name: 'Line text' }).length).toBe(2)
  fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]!)
  expect(screen.getAllByRole('textbox', { name: 'Line text' }).length).toBe(1)
})
