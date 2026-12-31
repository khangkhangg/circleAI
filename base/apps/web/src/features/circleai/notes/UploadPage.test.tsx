import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { UploadPage } from './UploadPage'

const original = globalThis.fetch
afterEach(() => {
  voice = {}
  globalThis.fetch = original
  cleanup()
})

const PROJECTS = [
  { id: 'p1', name: 'Meridian portal', key: 'MER', updated_at: '2026-12-01T00:00:00Z' },
  { id: 'p2', name: 'Lumen brand', key: 'LUM', updated_at: '2026-12-20T00:00:00Z' },
]

let voice: Record<string, string> = {}
const posted: string[] = []

function serve() {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = new URL(new Request(input).url).pathname
    if (path.endsWith('/projects')) return Response.json({ items: PROJECTS, next_cursor: null })
    if (path.endsWith('/settings/voice')) return Response.json({ admin: true, values: Object.fromEntries(Object.entries(voice).map(([name, value]) => [`voice.${name}`, { value }])) })
    if (path.endsWith('/suggest-project')) return Response.json({ project_id: 'p1' })
    if (init?.method === 'POST') posted.push(String(init.body))
    if (path.endsWith('/privacy')) return Response.json({ line: 'Audio is sent to Gemini', remote: true })
    return Response.json({ items: [], next_cursor: null })
  }) as unknown as typeof fetch
}

function mount() {
  serve()
  renderWithWorkspace(<Routes><Route path="/notes/upload" element={<UploadPage />} /></Routes>, { path: '/notes/upload' })
}

test('the project picker has a search, the recent project first and No project (only you) before them', async () => {
  mount()
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /No project \(only you\)/ }))
  const names = (await screen.findAllByRole('option')).map((option) => option.textContent)
  expect(names).toEqual(['No project (only you)', 'Lumen brand', 'Meridian portal'])
  await user.type(screen.getByPlaceholderText('Search projects'), 'mer')
  await waitFor(() => expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Meridian portal']))
})

test('the upload says why it waits for the consent box, and the box is not asked for a voice memo', async () => {
  mount()
  const user = userEvent.setup()
  const input = document.querySelector('input[type=file]') as HTMLInputElement
  await user.upload(input, new File(['abc'], 'sync.m4a', { type: 'audio/mp4' }))
  expect(await screen.findByText('Tick the box to upload')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Upload and process' }).hasAttribute('disabled')).toBe(true)
  await user.click(screen.getByRole('checkbox'))
  expect(screen.queryByText('Tick the box to upload')).toBeNull()
  await user.click(screen.getByRole('combobox', { name: 'Note type' }))
  await user.click(await screen.findByRole('option', { name: 'Voice memo' }))
  await waitFor(() => expect(screen.queryByRole('checkbox')).toBeNull())
  expect(screen.getByRole('button', { name: 'Upload and process' }).hasAttribute('disabled')).toBe(false)
})

test('the visibility choice names who sees the note, and project members wait for a project', async () => {
  mount()
  expect(await screen.findByText('Only me')).toBeTruthy()
  const members = screen.getByRole('radio', { name: /This project's members/ })
  expect(members.hasAttribute('disabled') || members.getAttribute('aria-disabled') === 'true').toBe(true)
  expect(screen.getByText('Pick a project first.')).toBeTruthy()
  expect(await screen.findByText('Audio is sent to Gemini')).toBeTruthy()
})

test('the page has a 56 px header with the crumb and one 20 px title, and the consent row is 44 px on a phone', async () => {
  mount()
  const title = await screen.findByRole('heading', { name: 'Upload a recording' })
  expect(title.className).toContain('text-xl')
  const crumb = screen.getByRole('link', { name: 'Notes' })
  expect(crumb.closest('header')?.className).toContain('h-header')
  expect(crumb.getAttribute('href')).toBe('/notes')
  expect(screen.getByRole('checkbox').closest('label')?.className).toContain('max-sm:min-h-11')
})

test('the consent row says why, and the disabled button says what is missing', async () => {
  mount()
  expect(await screen.findByText('Choose a file to upload')).toBeTruthy()
  const input = document.querySelector('input[type=file]') as HTMLInputElement
  await userEvent.setup().upload(input, new File(['abc'], 'sync.m4a', { type: 'audio/mp4' }))
  expect(await screen.findByText(/We ask because a recording holds other people's voices/)).toBeTruthy()
})

test('with 20 more projects the picker still opens with its search field', async () => {
  for (let n = 0; n < 20; n++) PROJECTS.push({ id: `x${n}`, name: `Project ${n}`, key: `PX${n}`, updated_at: '2026-11-01T00:00:00Z' })
  mount()
  await userEvent.setup().click(await screen.findByRole('button', { name: /No project \(only you\)/ }))
  expect(screen.getByPlaceholderText('Search projects')).toBeTruthy()
  PROJECTS.length = 2
})

test('whole workspace is offered to admins, and a wider choice asks first', async () => {
  voice = { default_visibility: 'me' }
  mount()
  const user = userEvent.setup()
  await user.upload(document.querySelector('input[type=file]') as HTMLInputElement, new File(['abc'], 'sync.m4a', { type: 'audio/mp4' }))
  await user.click(await screen.findByRole('radio', { name: /Whole workspace/ }))
  expect(await screen.findByText('Share with the whole workspace?')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.getByRole('radio', { name: /Only me/ }).getAttribute('aria-checked')).toBe('true')
  await user.click(screen.getByRole('radio', { name: /Whole workspace/ }))
  await user.click(await screen.findByRole('button', { name: 'Share with everyone' }))
  expect(screen.getByRole('radio', { name: /Whole workspace/ }).getAttribute('aria-checked')).toBe('true')
})

test('a project is only offered from the title, and accepting it still asks', async () => {
  voice = { suggest_project: 'suggest', auto_tag: 'suggest' }
  mount()
  const user = userEvent.setup()
  await user.upload(document.querySelector('input[type=file]') as HTMLInputElement, new File(['abc'], 'Meridian kickoff.m4a', { type: 'audio/mp4' }))
  expect(await screen.findByText('This sounds like Meridian portal.')).toBeTruthy()
  expect(screen.getByRole('radio', { name: /Only me/ }).getAttribute('aria-checked')).toBe('true')
  await user.click(screen.getByRole('button', { name: 'Accept' }))
  expect(await screen.findByText('Share with project members?')).toBeTruthy()
})

test('an accepted project hides the banner and is the one the note is filed in', async () => {
  voice = { suggest_project: 'suggest', auto_tag: 'suggest' }
  mount()
  const user = userEvent.setup()
  await user.upload(document.querySelector('input[type=file]') as HTMLInputElement, new File(['abc'], 'Meridian kickoff.m4a', { type: 'audio/mp4' }))
  await user.click(await screen.findByRole('button', { name: 'Accept' }))
  await user.click(await screen.findByRole('button', { name: 'Share' }))
  expect(screen.queryByText('This sounds like Meridian portal.')).toBeNull()
  await user.click(screen.getByRole('checkbox'))
  await user.click(screen.getByRole('button', { name: 'Upload and process' }))
  await waitFor(() => expect(posted.some((body) => body.includes('"project_id":"p1"') && body.includes('"consent":true'))).toBe(true))
})
