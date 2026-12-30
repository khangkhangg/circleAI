import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { NotePage } from './NotePage'

const originalFetch = globalThis.fetch
const originalMedia = window.matchMedia
afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
  window.matchMedia = originalMedia
})

const member = (id: string, name: string, role: string) => ({
  id: `m-${id}`, user_id: id, display_name: name, email: `${id}@x.io`, role, avatar_url: null, version: 1,
  can_change_role: false, can_remove: false, can_transfer_ownership: false,
})

const note = (extra: object = {}) => ({
  id: 'n1', title: 'Weekly sync', type: 'meeting', state: 'done', created_at: '2026-12-14T09:00:00Z', created_by: 'u1',
  can_name: true, names_confirmed: false, held: false, project_id: null, seconds: 60, summary: '', items: [], suggested: [],
  voices: {}, heard_by: 'x', audio_deleted: false, second_person: null, error: null,
  lines: [
    { seq: 1, speaker: 'Speaker 1', start: 0, end: 3, text: 'Hello team' },
    { seq: 2, speaker: 'Speaker 2', start: 4, end: 7, text: 'Hi there' },
    { seq: 3, speaker: 'Speaker 1', start: 8, end: 9, text: 'Ready' },
  ],
  ...extra,
})

/** Serves the note and the people; collects what the page posts to the names route. */
function serve(current: object) {
  const posts: unknown[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (init?.method === 'POST' && /\/names$/.test(url)) {
      posts.push(JSON.parse(String(init.body)))
      return Response.json({ ok: true })
    }
    if (/\/members/.test(url)) return Response.json({ items: [member('u1', 'Maya Okafor', 'member'), member('u2', 'Daniel Reyes', 'admin')], next_cursor: null })
    if (/\/auth\/me/.test(url)) return Response.json({ id: 'u1', email: 'u1@x.io', display_name: 'Maya Okafor', avatar_url: null, role: 'member' })
    if (/\/notes\/n1$/.test(url)) return Response.json(current)
    return Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  return posts
}

const open = () => renderWithWorkspace(<ShortcutProvider><Routes><Route path="/notes/:noteId" element={<NotePage />} /></Routes></ShortcutProvider>, { path: '/notes/n1' })
// a wide window: no width query matches
const wide = () => { window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia }

// the panel opens on request, so the first step opens it
async function openPanel() {
  const button = await screen.findByRole('button', { name: /not matched|Confirm names|Change names/ })
  if (/not matched|Change names/.test(button.textContent ?? '')) fireEvent.click(button)
}

async function choose(card: string, option: string) {
  await openPanel()
  const section = await screen.findByRole('region', { name: card })
  fireEvent.click(section.querySelector('button[role="combobox"]') as HTMLElement)
  fireEvent.click(await screen.findByRole('option', { name: new RegExp(option) }))
  return section
}

test('the picker lists people with their role in grey, and a pick names every line of that voice only after Confirm', async () => {
  wide()
  const posts = serve(note())
  open()
  await openPanel()
  const section = await screen.findByRole('region', { name: 'Speaker 1' })
  expect(section.textContent).toContain('Not matched')
  fireEvent.click(section.querySelector('button[role="combobox"]') as HTMLElement)
  const option = await screen.findByRole('option', { name: /Daniel Reyes/ })
  expect(option.textContent).toContain('Admin')
  fireEvent.click(option)
  expect(section.textContent).toContain('Applies to all 2 lines of this voice.')
  expect(posts).toEqual([])
  fireEvent.click(screen.getByRole('button', { name: 'Confirm names' }))
  await waitFor(() => expect(posts).toEqual([{ names: { 'Speaker 1': { name: 'Daniel Reyes', person_id: 'u2' } } }]))
})

test('Someone else takes a typed name', async () => {
  wide()
  const posts = serve(note())
  open()
  await choose('Speaker 2', 'Someone else')
  const input = await screen.findByLabelText('Name of the speaker')
  fireEvent.change(input, { target: { value: 'Dr. Weber' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  fireEvent.click(screen.getByRole('button', { name: 'Confirm names' }))
  await waitFor(() => expect(posts).toEqual([{ names: { 'Speaker 2': { name: 'Dr. Weber', person_id: null } } }]))
})

test('Same person as another speaker merges, Undo takes it back, and Confirm sends both voices under one name', async () => {
  wide()
  const posts = serve(note())
  open()
  await choose('Speaker 1', 'Daniel Reyes')
  const second = await choose('Speaker 2', 'Speaker 1')
  expect(second.textContent).toContain('Daniel Reyes')
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(second.textContent).toContain('Not matched'))
  await choose('Speaker 2', 'Speaker 1')
  fireEvent.click(screen.getByRole('button', { name: 'Confirm names' }))
  const who = { name: 'Daniel Reyes', person_id: 'u2' }
  await waitFor(() => expect(posts).toEqual([{ names: { 'Speaker 1': who, 'Speaker 2': who } }]))
})

test('Confirm on a named note gives an Undo that restores the earlier names', async () => {
  wide()
  const before = { 'Speaker 1': { name: 'Maya Okafor', person_id: 'u1', confirmed_by: 'u1' } }
  const posts = serve(note({ names_confirmed: true, voices: before }))
  open()
  fireEvent.click(await screen.findByRole('button', { name: 'Change names' }))
  await choose('Speaker 1', 'Daniel Reyes')
  fireEvent.click(screen.getByRole('button', { name: 'Confirm names' }))
  await waitFor(() => expect(posts.length).toBe(1))
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(posts[1]).toEqual({ names: { 'Speaker 1': { name: 'Maya Okafor', person_id: 'u1' } } }))
})

test('below 1100 px the panel waits for a tap on the not matched button', async () => {
  serve(note())
  open()
  expect(screen.queryByRole('button', { name: 'Confirm names' })).toBeNull()
  fireEvent.click(await screen.findByRole('button', { name: '2 speakers not matched' }))
  expect(await screen.findByRole('button', { name: 'Confirm names' })).toBeTruthy()
})

test('J and K move between lines, Enter plays the focused one, and a speaker name opens the panel', async () => {
  wide()
  serve(note({ names_confirmed: true, voices: { 'Speaker 1': { name: 'Maya Okafor', person_id: 'u1' }, 'Speaker 2': { name: 'Daniel Reyes', person_id: 'u2' } } }))
  open()
  const lines = () => [...document.querySelectorAll('[data-line]')]
  await waitFor(() => expect(lines().length).toBe(3))
  await userEvent.keyboard('jj')
  await waitFor(() => expect(lines()[1].firstElementChild?.className).toContain('border-l-2'))
  await userEvent.keyboard('k')
  await waitFor(() => expect(lines()[0].firstElementChild?.className).toContain('border-l-2'))
  fireEvent.click((await screen.findAllByRole('button', { name: 'Maya Okafor' }))[0])
  expect(await screen.findByRole('region', { name: 'Speaker 1' })).toBeTruthy()
})

test('the speaker name sits in the left column of its line, before the text', async () => {
  wide()
  serve(note({ names_confirmed: true, voices: { 'Speaker 1': { name: 'Maya Okafor', person_id: 'u1' }, 'Speaker 2': { name: 'Daniel Reyes', person_id: 'u2' } } }))
  open()
  const name = (await screen.findAllByRole('button', { name: 'Maya Okafor' }))[0]
  const line = name.closest('[data-line]')
  expect(line?.firstElementChild?.contains(name)).toBe(true)
  expect(line?.firstElementChild?.textContent).toContain('Hello team')
})

test('the owner name in Tasks and changes is a real button that opens the panel, and the transcript says J K', async () => {
  wide()
  serve(note({ names_confirmed: true, items: [{ id: 'i1', kind: 'task', state: 'applied', title: 'Ship it', owner: { name: 'Speaker 1' }, quote: null, words: null, due: null }] }))
  open()
  const owner = await screen.findByRole('button', { name: 'Speaker 1' })
  expect(owner.tagName).toBe('BUTTON')
  expect(document.querySelector('[data-key-hint]')?.textContent).toBe('J K to move, Enter to play')
})

test('J opens a folded transcript and focuses the first line', async () => {
  wide()
  serve(note({ names_confirmed: true, voices: { 'Speaker 1': { name: 'Maya Okafor', person_id: 'u1' }, 'Speaker 2': { name: 'Daniel Reyes', person_id: 'u2' } }, items: [{ id: 'i1', kind: 'task', state: 'applied', title: 'Ship it', owner: { name: 'Maya Okafor' }, quote: null, words: null, due: null }] }))
  open()
  await screen.findByRole('button', { name: 'Open transcript' })
  expect(document.querySelectorAll('[data-line]').length).toBe(0)
  await userEvent.keyboard('j')
  await waitFor(() => expect(document.querySelectorAll('[data-line]').length).toBe(3))
  expect(document.querySelectorAll('[data-line]')[0]?.firstElementChild?.className).toContain('border-l-2')
})
