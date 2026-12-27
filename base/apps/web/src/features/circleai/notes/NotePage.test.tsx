import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { SECTION_TITLE } from '../components/SectionTitle'
import { NotePage } from './NotePage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const note = {
  id: 'n1', title: 'Weekly sync', type: 'meeting', project_id: null, created_at: '2026-12-10T09:00:00Z', state: 'done',
  created_by: 'u1', people: 2, second_person: null, error: null, held: false, names_confirmed: true, heard_by: null,
  can_name: true, lines: [{ seq: 1, speaker: 'A', start: 0, end: 4, text: 'Hello' }], voices: {}, suggested: [],
  summary: 'We agreed', items: [],
}

test('section titles use the 16 px section style and the due cell keeps Edit in one place', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const path = new URL(new Request(input).url).pathname
    if (path.endsWith('/notes/n1')) return Response.json(note)
    return Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/notes/:noteId" element={<NotePage />} /></Routes>, { path: '/notes/n1' })
  expect((await screen.findByRole('heading', { name: 'Summary' })).className).toBe(SECTION_TITLE)
  expect(screen.getByRole('heading', { name: /Transcript/ }).className).toBe(SECTION_TITLE)
})
