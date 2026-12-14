import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { TemplatesPage } from '../templates/TemplatesPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

test('deleting a saved template asks first', async () => {
  const sent: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input)
    const method = input instanceof Request ? input.method : (init?.method ?? 'GET')
    if (method === 'DELETE') sent.push(url)
    const own = { id: 't1', kind: 'task', name: 'Our bug', scope: 'me', project_id: null, headings: [], tasks: ['Fix it'], can_edit: true, maker_name: 'Hana', changed_by: 'Hana', changed_at: '2026-12-14T00:00:00Z' }
    return Response.json(url.endsWith('/templates') ? { templates: [own] } : { presets: [], items: [] })
  }) as typeof fetch
  renderWithWorkspace(<TemplatesPage />)
  fireEvent.click(await screen.findByRole('button', { name: /Our bug/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Delete template' }))
  expect(sent).toEqual([])
  expect(screen.getByRole('button', { name: 'Keep' })).toBeTruthy()
})
