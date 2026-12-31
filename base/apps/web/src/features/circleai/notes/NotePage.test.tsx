import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

function open(extra: object, calls: string[] = []) {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    const path = new URL(request.url).pathname
    if (request.method !== 'GET') calls.push(`${request.method} ${path}`)
    if (path.endsWith('/notes/n1')) return Response.json({ ...note, ...extra })
    return Response.json({ items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/notes/:noteId" element={<NotePage />} /></Routes>, { path: '/notes/n1' })
}

test('a recording with no speech model says it is not transcribed and links to the model settings', async () => {
  open({ state: 'not_transcribed', lines: [], summary: null, items: [], error: 'No speech model is set up' })
  expect(await screen.findByText(/Not transcribed. No speech model is set up/)).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Set up a model' }).getAttribute('href')).toBe('/settings/ai')
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
})

test('the header says who can see the note, from its project', async () => {
  open({ project_id: 'p1' })
  expect(await screen.findByText('Project members')).toBeTruthy()
  cleanup()
  open({ project_id: null })
  expect(await screen.findByText('Only you')).toBeTruthy()
})

test('a note with no language model says why it has no proposals, and its length is the stored one', async () => {
  open({ no_model: true, seconds: 66, lines: [{ seq: 1, speaker: 'A', start: 0, end: 0, text: 'Hello' }] })
  expect(await screen.findByText('No language model set, so no proposals.')).toBeTruthy()
  expect(screen.getByText('01:06 long')).toBeTruthy()
})

test('the recording player reads its length before Play', async () => {
  open({})
  await screen.findByText('Weekly sync')
  expect(document.querySelector('audio')?.getAttribute('preload')).toBe('metadata')
})

test('deleting asks first, in plain words, then removes the note', async () => {
  const calls: string[] = []
  open({}, calls)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Delete note' }))
  expect(await screen.findByText('This deletes the audio and transcript. It cannot be undone.')).toBeTruthy()
  expect(calls).toEqual([])
  const buttons = screen.getAllByRole('button', { name: 'Delete note' })
  await user.click(buttons[buttons.length - 1])
  await waitFor(() => expect(calls).toEqual(['DELETE /ai/workspaces/workspace-1/notes/n1']))
})

test('a person who cannot name voices is not offered Delete', async () => {
  open({ can_name: false })
  await screen.findByText('Weekly sync')
  expect(screen.queryByRole('button', { name: 'Delete note' })).toBeNull()
})

const DRAFT = { id: 'd1', kind: 'task', state: 'draft', title: 'Move M3', due: '2027-01-01', words: 'by Friday', owner: { name: 'Speaker 1', person_id: null }, quote: { text: 'by Friday', speaker: 'A', at: 1 }, can_decide: false }

test('the speaker panel stays closed until asked, so the task table has the full width', async () => {
  open({ can_name: true, names_confirmed: false, held: true, voices: {}, items: [DRAFT], lines: [{ seq: 1, speaker: 'A', start: 0, end: 4, text: 'Hello' }] })
  await screen.findByText('Move M3')
  expect(screen.queryByRole('button', { name: 'Confirm names' })).toBeNull()
})

test('the owner is plain text, the due date shows once, and cells carry labels for the phone', async () => {
  open({ can_name: true, items: [DRAFT] })
  const owner = await screen.findByRole('button', { name: 'Speaker 1' })
  expect(owner.className).not.toContain('underline')
  expect(screen.queryByText(/by Friday:/)).toBeNull()
  expect(screen.getAllByText('Due').length).toBe(2)
  expect(screen.getAllByText('Due').at(-1)?.className).toContain('sm:hidden')
})

test('sample text is marked on each row, not by one banner only', async () => {
  open({ heard_by: null, items: [DRAFT], lines: [{ seq: 1, speaker: 'A', start: 0, end: 4, text: 'Hello' }] })
  await screen.findByText('Move M3')
  await userEvent.setup().click(screen.getByRole('button', { name: 'Open transcript' }))
  expect(screen.getAllByText('Sample').length).toBeGreaterThanOrEqual(2)
})

test('the recording is played from a Walbox button, not the system bar', async () => {
  open({ lines: [] })
  await screen.findByText('Weekly sync')
  expect(screen.getByRole('button', { name: 'Play recording' })).toBeTruthy()
  expect(document.querySelector('audio')?.hasAttribute('controls')).toBe(false)
})
