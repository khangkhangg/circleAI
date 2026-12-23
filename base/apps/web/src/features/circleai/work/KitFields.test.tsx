import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { KitFields } from './KitFields'

const original = globalThis.fetch
afterEach(() => {
  globalThis.fetch = original
})

const option = (id: string, name: string) => ({ id, name, color: '#888', position: 0 })
const KIT = [
  { id: 'f-sev', name: 'Severity', kind: 'select', options: ['Sev1', 'Sev2', 'Sev3', 'Sev4'].map((name, index) => option(`o${index + 1}`, name)) },
  { id: 'f-build', name: 'Found in build', kind: 'text', options: [] },
  { id: 'f-env', name: 'Environment', kind: 'select', options: ['Production', 'Staging'].map((name) => option(name, name)) },
]

function show(fields: unknown[], labelNames: string[], puts: unknown[] = [], onSeverity?: (name: string | null) => void) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const request = input as Request
    const path = new URL(request.url).pathname
    if (request.method === 'PUT') {
      puts.push(await request.json())
      return Response.json({ items: [] })
    }
    if (path.includes('/projects/')) return Response.json({ items: fields, next_cursor: null })
    if (path.endsWith('/fields')) return Response.json({ items: [{ field_id: 'f-build', value: '2.4.1' }], next_cursor: null })
    return Response.json({ items: [], next_cursor: null })
  }) as unknown as typeof fetch
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <KitFields workspaceId="w1" projectId="p1" taskId="t1" labelNames={labelNames} disabled={false} stacked onSeverity={onSeverity} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('a project with the kit shows Severity, Found in build and Environment, and saves a pick', async () => {
  const puts: unknown[] = []
  const view = show(KIT, ['Bug'], puts)
  expect(await view.findByRole('combobox', { name: 'Severity' })).toBeTruthy()
  expect(view.getByRole('combobox', { name: 'Environment' })).toBeTruthy()
  await waitFor(() => expect((view.getByLabelText('Found in build') as HTMLInputElement).value).toBe('2.4.1'))
  expect(view.queryByText('Set up quality tracking to track severity')).toBeNull()
  await userEvent.click(view.getByRole('combobox', { name: 'Severity' }))
  await userEvent.click(await view.findByRole('option', { name: 'Sev2' }))
  await waitFor(() => expect(puts).toEqual([{ value: 'o2' }]))
})

test('a Bug in a project without the kit gets one quiet line that links to the settings', async () => {
  const view = show([], ['Bug'])
  const link = await view.findByRole('link', { name: 'Set up quality tracking to track severity' })
  expect(link.getAttribute('href')).toBe('/tasks/projects/p1/settings/fields')
})

test('a task that is not a Bug gets nothing without the kit', async () => {
  const view = show([], ['Feature'])
  await waitFor(() => expect(view.container.textContent).toBe(''))
})

test('picking a Severity option tells the page, so the Sev label follows the field', async () => {
  const seen: Array<string | null> = []
  const view = show(KIT, ['Bug'], [], (name) => seen.push(name))
  await userEvent.click(await view.findByRole('combobox', { name: 'Severity' }))
  await userEvent.click(await view.findByRole('option', { name: 'Sev3' }))
  await waitFor(() => expect(seen).toEqual(['Sev3']))
})
