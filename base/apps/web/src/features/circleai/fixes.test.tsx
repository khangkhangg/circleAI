import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { Providers } from '@/app/Providers'
import { registerConfirmationHandler } from '@/components/common/confirmAction'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { GroupHeader } from './components/lists'
import { NotePage } from './notes/NotePage'
import { ItemPage } from './work/ItemPage'
import { AddRow } from './work/WorkPage'
import { SpeakerField } from './components/more'
import { ai } from './work/api'
import { DecisionsPage } from './decisions/DecisionsPage'
import { ContextPage } from './context/ContextPage'
import { TemplatesPage } from './templates/TemplatesPage'
import { PrivacyPage } from './privacy/PrivacyPage'
import { ShareDialog } from './guest/ShareDialog'
import { Files } from './work/Files'

const originalFetch = globalThis.fetch
const originalAudio = globalThis.Audio
afterEach(() => { cleanup(); globalThis.fetch = originalFetch; globalThis.Audio = originalAudio })
const answer = (routes: [RegExp, unknown][], calls: string[] = []) => {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    calls.push(`${init?.method ?? (input instanceof Request ? input.method : 'GET')} ${url}`)
    return Response.json(routes.find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

test('a group with no grid still offers its add button', () => {
  render(<GroupHeader name="Grow income" open onAdd={() => {}} />)
  expect(screen.getByRole('button', { name: 'Add to Grow income' })).toBeTruthy()
})

test('a quote on a note plays that part, and the page has a main area', async () => {
  const played: number[] = []
  globalThis.Audio = class { currentTime = 0; paused = false; play() { played.push(this.currentTime); return Promise.resolve() } pause() {} } as unknown as typeof Audio
  const item = { id: 'i1', kind: 'task', state: 'proposed', title: 'Fix', due: null, words: null, owner: { name: null }, can_decide: false, quote: { speaker: 'Linh', at: 33, text: 'update the page' } }
  answer([[/\/notes\/n1$/, { id: 'n1', title: 'Sync', type: 'meeting', state: 'done', created_at: '2026-12-14T09:00:00Z', lines: [], voices: {}, suggested: [], items: [item] }]])
  renderWithWorkspace(<Routes><Route path="/notes/:noteId" element={<NotePage />} /></Routes>, { path: '/notes/n1' })
  const chip = await screen.findByRole('button', { name: /update the page/ })
  expect(screen.getByRole('main')).toBeTruthy()
  fireEvent.click(chip)
  expect(played).toEqual([33])
  expect(chip.getAttribute('aria-pressed')).toBe('true')
})

test('"Delete task" asks first', async () => {
  const calls: string[] = []
  const task = { id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, field_values: [], label_ids: [], priority: 'none', number: 1, position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z' }
  answer([[/features$/, { features: [] }], [/proof$/, { proposal: null }], [/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }], [/\/tasks\?/, { items: [task], next_cursor: null }]], calls)
  const asked: string[] = []
  const unregister = registerConfirmationHandler(async (options) => { asked.push(options.title); return false })
  renderWithWorkspace(<Routes><Route path="/work/:projectId/:taskId" element={<ItemPage />} /></Routes>, { path: '/work/p1/t' })
  fireEvent.click(await screen.findByRole('button', { name: 'More' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete task' }))
  await waitFor(() => expect(asked).toEqual(['Delete task?']))
  expect(calls.filter((call) => call.startsWith('DELETE'))).toEqual([])
  unregister()
})

test('a read that meets a 502 is tried again', async () => {
  let tries = 0
  globalThis.fetch = (async () => (++tries === 1 ? Response.json({ error: 'The base app cannot be reached' }, { status: 502 }) : Response.json({ ok: true }))) as unknown as typeof fetch
  expect(await ai<{ ok: boolean }>('w1/inbox')).toEqual({ ok: true })
})

test('drop-down lists add no inline style sheet, which the content policy refuses', async () => {
  render(<Providers><Select open items={[{ value: 'a', label: 'A' }]} value="a"><SelectTrigger aria-label="List">A</SelectTrigger><SelectContent><SelectItem value="a">A</SelectItem></SelectContent></Select></Providers>)
  await screen.findByRole('option', { name: 'A' })
  expect([...document.querySelectorAll('style')].filter((style) => style.textContent?.includes('base-ui'))).toEqual([])
})

test('fonts are never inlined as data: addresses, which the content policy refuses', async () => {
  const config = await Bun.file(new URL('../../../vite.config.ts', import.meta.url)).text()
  expect(config).toContain('assetsInlineLimit')
})

test('a scope line is added with no task template menu', () => {
  answer([])
  renderWithWorkspace(<AddRow start label="Add line" onAdd={() => {}} />, { path: "/" })
  expect(screen.queryByRole('combobox', { name: 'Template' })).toBeNull()
})

test('a playing sample offers Pause', () => {
  render(<SpeakerField label="Speaker 1" state={{ kind: "open", people: [], me: false }} onPlay={() => {}} playing />)
  expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy()
})

test('files that do not load say so and offer another try', async () => {
  globalThis.fetch = (async () => Response.json({ error: 'database is locked' }, { status: 500 })) as unknown as typeof fetch
  renderWithWorkspace(<Files workspaceId="w1" taskId="t" />)
  expect(await screen.findByText('The files did not load.')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
})

test('turning off the new guest link clears it and says so', async () => {
  answer([[/\/shares\/s1$/, {}], [/\/shares$/, { id: 's1', path: '/guest/abc', emailed: false, shares: [{ id: 's1', guest_name: 'Lukas', email: null, expires_at: '2027-01-13T00:00:00Z' }] }]])
  renderWithWorkspace(<ShareDialog projectId="p1" tasks={[]} onClose={() => {}} />)
  fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: 'Lukas' } })
  fireEvent.click(screen.getByRole('button', { name: 'Create link' }))
  await screen.findByRole('textbox', { name: 'Guest link' })
  fireEvent.click(await screen.findByRole('button', { name: 'Turn off link' }))
  expect(await screen.findByText('The link is off.')).toBeTruthy()
  expect(screen.queryByRole('textbox', { name: 'Guest link' })).toBeNull()
})

test('meetings with the same name are told apart by day and time', async () => {
  const note = (id: string, created_at: string) => ({ id, title: 'Verify test', type: 'meeting', project_id: 'p1', created_at, state: 'done' })
  answer([[/\/notes\?/, { notes: [note('n1', '2026-12-14T09:05:00'), note('n2', '2026-12-14T10:30:00')] }], [/\/decisions$/, { decisions: [], ai_off: false }], [/\/context$/, { entries: [] }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  fireEvent.click((await screen.findAllByRole('button', { name: 'Add decision' }))[0]!)
  expect(await screen.findByRole('option', { name: 'Verify test, Mon 14 Dec 09:05' })).toBeTruthy()
  expect(screen.getByRole('option', { name: 'Verify test, Mon 14 Dec 10:30' })).toBeTruthy()
})

test('a read the base app holds back with 429 waits and is sent again', async () => {
  let tries = 0
  globalThis.fetch = (async () => (++tries === 1 ? Response.json({ error: 'Too many requests' }, { status: 429, headers: { 'Retry-After': '1' } }) : Response.json({ ok: true }))) as unknown as typeof fetch
  expect(await ai<{ ok: boolean }>('w1/inbox')).toEqual({ ok: true })
})

for (const [name, Page] of [['decisions', DecisionsPage], ['context', ContextPage]] as const)
  test(`${name} switched off is never asked for`, async () => {
    const calls: string[] = []
    answer([[/\/features$/, { off: [name] }]], calls)
    renderWithWorkspace(<Routes><Route path="/projects/:projectId/x" element={<Page />} /><Route path="/projects/:projectId/home" element={<p>Home here</p>} /></Routes>, { path: '/projects/p1/x' })
    await screen.findByText('Home here')
    expect(calls.filter((call) => call.endsWith(`/${name}`))).toEqual([])
  })

for (const [name, Page] of [['Templates', TemplatesPage], ['Privacy and data', PrivacyPage]] as const)
  test(`${name} has a main area`, async () => {
    answer([[/\/privacy$/, { private_notes: 0, line: '', remote: false, outside: [] }], [/\/presets$/, { presets: [] }], [/\/templates$/, { templates: [] }]])
    renderWithWorkspace(<Page />)
    expect(await screen.findByRole('main')).toBeTruthy()
  })
