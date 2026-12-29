import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ContextPage } from './ContextPage'

const original = globalThis.fetch
afterEach(() => { toast.dismiss(); cleanup(); globalThis.fetch = original })

const context = { entries: [{ id: 'e1', section: 'brief', versions: [{ text: 'Intro\n- a point', by_name: 'Hana', at: '2026-12-01T00:00:00Z' }], used_by: [] }], can_edit: true, rules: { access: 'everyone', guests: 0, ai: 'on', audio_delete_days: 30, remote: false, line: '' } }

test('a bullet in an entry reads as a bullet, and Delete waits behind an Undo', async () => {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${String(input)}`)
    return Response.json(String(input).includes('/context') ? context : { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  const row = await screen.findByText(/a point/)
  expect(row.textContent).not.toContain('- a point')
  fireEvent.click(row)
  fireEvent.click(await screen.findByRole('button', { name: 'More' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect(calls.some((call) => call.startsWith('DELETE'))).toBe(false) // the server hears it only when the Undo toast closes
  expect(await screen.findByRole('button', { name: 'Undo' })).toBeTruthy()
})

test('adding an entry says Entry added with an Undo that deletes it', async () => {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${String(input)}`)
    return Response.json(init?.method === 'POST' ? { id: 'new1' } : String(input).includes('/context') ? context : { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  fireEvent.click((await screen.findAllByRole('button', { name: 'Add context' }))[0] as HTMLElement)
  const form = (await screen.findByRole('dialog')).querySelector('form')!
  ;(form.elements.namedItem('text') as HTMLInputElement).value = 'A new rule'
  fireEvent.submit(form)
  await screen.findByText('Entry added')
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('DELETE') && call.includes('/context/new1'))).toBe(true))
})

test('Add entry uses the shared Select for the section and sends it', async () => {
  const bodies: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'POST') bodies.push(String(init.body))
    return Response.json(init?.method === 'POST' ? { id: 'new1' } : String(input).includes('/context') ? context : { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  fireEvent.click((await screen.findAllByRole('button', { name: 'Add context' }))[0] as HTMLElement)
  const dialog = await screen.findByRole('dialog')
  expect(dialog.querySelector('select')).toBeNull()
  expect(within(dialog).getByRole('combobox', { name: 'Section' })).toBeTruthy()
  fireEvent.submit(dialog.querySelector('form')!)
  await waitFor(() => expect(JSON.parse(bodies[0] ?? '{}').section).toBeTruthy())
})

test('Esc closes Add entry while focus is in the Entry box (N7-08)', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => Response.json(String(input).includes('/context') ? context : { items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  fireEvent.click((await screen.findAllByRole('button', { name: 'Add context' }))[0] as HTMLElement)
  const dialog = await screen.findByRole('dialog')
  const box = await waitFor(() => {
    const el = dialog.querySelector('[contenteditable]') as HTMLElement | null
    if (!el) throw new Error('editor not ready')
    return el
  })
  box.focus()
  fireEvent.keyDown(box, { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByRole('dialog')).toBe(false))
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

test('the entry panel is on the shared shell: close button, section row, Escape closes', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => Response.json(String(input).includes('/context') ? context : { items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  fireEvent.click(await screen.findByText(/a point/))
  expect(await screen.findByRole('button', { name: 'Close panel' })).toBeTruthy()
  expect(screen.getByRole('button', { name: /Section/ })).toBeTruthy()
  fireEvent.keyDown(window, { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByRole('button', { name: 'Close panel' })).toBe(false))
})

test('Escape closes the entry panel and puts focus back on its row', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => Response.json(String(input).includes('/context') ? context : { items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  const row = (await screen.findByText(/a point/)).closest('button') as HTMLElement
  fireEvent.click(row)
  await screen.findByText('History')
  fireEvent.keyDown(window, { key: 'Escape' })
  await waitFor(() => expect(document.activeElement).toBe(row))
})

test('a section with no entries says so and offers Add', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => Response.json(String(input).includes('/context') ? context : { items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  for (const name of ['Rules', 'Guardrails', 'Policies', 'Glossary']) expect(await screen.findByText(`Nothing in ${name} yet`)).toBeTruthy()
  expect(screen.getAllByRole('button', { name: 'Add context' }).length).toBe(1)
  for (const name of ['Rules', 'Guardrails', 'Policies', 'Glossary']) expect(screen.getByRole('button', { name: `Add to ${name}` }).closest('h2')).toBeTruthy()
})

test('the entry panel has an Expand panel button that widens it', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => Response.json(String(input).includes('/context') ? context : { items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  fireEvent.click(await screen.findByText(/a point/))
  const panel = (await screen.findByRole('button', { name: 'Expand panel' })).closest('.w-panel')
  expect(panel?.className).not.toContain('xl:w-2/3')
  fireEvent.click(screen.getByRole('button', { name: 'Expand panel' }))
  expect(panel?.className).toContain('xl:w-2/3')
})
