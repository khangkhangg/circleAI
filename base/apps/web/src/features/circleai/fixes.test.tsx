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
