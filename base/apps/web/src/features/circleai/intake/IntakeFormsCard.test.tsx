import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { ChatProvider } from '@/features/chat/api/ChatProvider'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { IntakeFormsCard } from './IntakeFormsCard'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

test('a member sees each form title as a link to the form, and no New form button', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const body = url.includes('/intake')
      ? { forms: [{ id: 'f1', title: 'Bug report', link: '/f/abc', access: 'guests', closed_at: null, month: 3 }], can_manage: false }
      : { items: [], next_cursor: null }
    return Response.json(body)
  }) as unknown as typeof fetch
  renderWithWorkspace(<ChatProvider enabled={false}><IntakeFormsCard projectId="p1" /></ChatProvider>, { role: 'member', path: '/' })
  const link = await screen.findByRole('link', { name: 'Bug report' })
  expect(link.getAttribute('href')).toBe('/f/abc')
  expect(screen.queryByRole('button', { name: /New form/ })).toBeNull()
})
