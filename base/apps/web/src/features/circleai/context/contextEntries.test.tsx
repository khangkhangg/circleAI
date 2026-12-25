import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ContextPage } from './ContextPage'

const original = globalThis.fetch
afterEach(() => { toast.dismiss(); cleanup(); globalThis.fetch = original })

const context = { entries: [{ id: 'e1', section: 'brief', versions: [{ text: 'Intro\n- a point', by_name: 'Hana', at: '2026-12-01T00:00:00Z' }], used_by: [] }], can_edit: true, rules: { access: 'everyone', guests: 0, ai: 'on', audio_delete_days: 30, remote: false, line: '' } }

test('a bullet in an entry reads as a bullet, and Remove is at once with an Undo', async () => {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${String(input)}`)
    return Response.json(String(input).includes('/context') ? context : { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  const row = await screen.findByText(/a point/)
  expect(row.textContent).not.toContain('- a point')
  fireEvent.click(row)
  fireEvent.click(await screen.findByRole('button', { name: 'Remove' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('DELETE') && call.includes('/context/e1'))).toBe(true))
  expect(await screen.findByRole('button', { name: 'Undo' })).toBeTruthy()
})

test('adding an entry says Entry added with an Undo that deletes it', async () => {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${String(input)}`)
    return Response.json(init?.method === 'POST' ? { id: 'new1' } : String(input).includes('/context') ? context : { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  fireEvent.click(await screen.findByRole('button', { name: 'Add context' }))
  const form = (await screen.findByRole('dialog')).querySelector('form')!
  ;(form.elements.namedItem('text') as HTMLInputElement).value = 'A new rule'
  fireEvent.submit(form)
  await screen.findByText('Entry added')
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('DELETE') && call.includes('/context/new1'))).toBe(true))
})

test('a rule no decision has used says what Not used yet means', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => Response.json(String(input).includes('/context') ? context : { items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  const label = await screen.findByText('Not used yet')
  expect(label.getAttribute('title')).toBe('No decision has cited this rule yet.')
})

test('an entry with blocks draws the heading and bold run, not raw markdown', async () => {
  const blocks = [
    { type: 'heading', props: { level: 2 }, content: [{ type: 'text', text: 'Tone', styles: {} }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Plain', styles: { bold: true } }] },
  ]
  const rich = { ...context, entries: [{ ...context.entries[0], versions: [{ text: '## Tone\n**Plain**', text_json: blocks, by_name: 'Hana', at: '2026-12-01T00:00:00Z' }] }] }
  globalThis.fetch = (async (input: RequestInfo | URL) => Response.json(String(input).includes('/context') ? rich : { items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  expect((await screen.findByText('Tone')).closest('.font-semibold')).not.toBeNull()
  expect(screen.getByText('Plain').tagName).toBe('STRONG')
  expect(screen.queryByText(/##/)).toBeNull()
})
