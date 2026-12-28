import { afterEach, beforeEach, expect, test } from 'bun:test'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { testWorkspace } from '@/test/workspace'
import { Palette } from './Palette'
import { CopyIcon } from '../shell/icons'
import { render } from '@testing-library/react'
import { rememberRecent } from './recent'

const realFetch = globalThis.fetch
let status = 200
beforeEach(() => {
  status = 200
  localStorage.clear()
  globalThis.fetch = (async () => new Response(JSON.stringify(status === 200 ? { items: [], lines: [], hits: [], next_cursor: null } : { error: 'permission' }), { status, headers: { 'content-type': 'application/json' } })) as unknown as typeof fetch
})
afterEach(() => { globalThis.fetch = realFetch; localStorage.clear() })

const open = () => renderWithWorkspace(<Palette onClose={() => {}} onNewTask={() => {}} />, { path: '/inbox' })

test('it opens with the actions, the places to go, and the cursor in the search field', async () => {
  open()
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Search')))
  expect(screen.getByText('Actions')).toBeTruthy()
  expect(screen.getByText('Go to')).toBeTruthy()
  expect(screen.getByText('Copy link')).toBeTruthy()
  expect(screen.getByText('Reduce motion')).toBeTruthy()
})

test('places opened from the palette come back first under Recent, kept per workspace', async () => {
  rememberRecent(testWorkspace().id, { id: 'x', title: 'Kế hoạch quý 4', to: '/docs/x' })
  open()
  expect(await screen.findByRole('option', { name: /Kế hoạch quý 4/ })).toBeTruthy()
  expect(screen.getByText('Recent').parentElement?.textContent).toBe('Recent1')
})

test('typing letters finds a place by word starts and skips accents', async () => {
  open()
  fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'my tk' } })
  await waitFor(() => expect(screen.getByRole('listbox').textContent).toContain('My tasks'))
  expect(screen.getByRole('listbox').textContent).not.toContain('Inbox')
})

test('a search the server refuses says so in plain words, with Retry', async () => {
  status = 403
  open()
  fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'road' } })
  const alert = await screen.findByRole('alert', {}, { timeout: 4000 })
  expect(alert.textContent).toContain('permission')
  expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
})

test('an empty palette shows at most 5 actions and no Switch to rows', async () => {
  open()
  const actions = (await screen.findByText('Actions')).closest('[cmdk-group]')!
  expect(actions.querySelectorAll('[role=option]').length).toBeLessThanOrEqual(5)
  expect(document.body.textContent).not.toContain('Switch to')
})

test('a fresh profile fills Recent from what was opened, newest first', async () => {
  const first = open()
  fireEvent.click(await screen.findByRole('option', { name: /My tasks/ }))
  first.unmount()
  open()
  const recent = (await screen.findByText('Recent')).closest('[cmdk-group]')!
  expect(recent.textContent).toContain('My tasks')
})

test('the create row sits in the Tasks group, and Switch to rows come only from a typed query', async () => {
  const source = await Bun.file(new URL('./Palette.tsx', import.meta.url)).text()
  expect(source).not.toContain("heading: t('Create')")
  expect(source).toMatch(/const createNow = project && target && status/)
  expect(source).toMatch(/typed \? projects : \[\]/)
  expect(source).toMatch(/said\.slice\(0, 3\)/)
    // each quote carries a 10-second clip of its recording, played by the shared clip hook
    expect(source).toContain('clip.toggle(line.note_id, line.start, 10)')
  expect(source).not.toContain("heading: t('In project memory')")
  expect(source).toContain('icon: <QuoteIcon />, title: line.text')
})

test('on a page with no project, text that matches nothing still offers New task', async () => {
  open()
  fireEvent.change(await screen.findByLabelText('Search'), { target: { value: 'zzqx' } })
  expect(await screen.findByRole('option', { name: /New task/ })).toBeTruthy()
})

test('typing "inb" puts the Inbox page group before a project switch (UE04)', async () => {
  const project = { id: 'p1', name: 'Align private probe', key: 'AP', color: '', version: 1 }
  globalThis.fetch = (async (url: string) => new Response(JSON.stringify(String(url).includes('/projects') && !String(url).includes('/projects/') ? { items: [project], next_cursor: null } : { items: [], lines: [], hits: [], next_cursor: null }), { status: 200, headers: { 'content-type': 'application/json' } })) as unknown as typeof fetch
  open()
  fireEvent.change(await screen.findByLabelText('Search'), { target: { value: 'inb' } })
  const options = await screen.findAllByRole('option')
  expect(options[0]!.textContent).toContain('Inbox')
  // R4-22: G A goes to Activity, so the Inbox row shows no key
  expect(options[0]!.textContent).not.toContain('G')
})

test('Switch to rows are capped at 5 with a count and sit below Tasks and pages (N7-14)', async () => {
  const items = Array.from({ length: 8 }, (_, n) => ({ id: `p${n}`, name: `Worldwide ${n}`, key: `W${n}`, color: '', version: 1 }))
  globalThis.fetch = (async (url: string) => new Response(JSON.stringify(!String(url).includes('/projects/') ? { items, next_cursor: null } : { items: [], lines: [], hits: [], next_cursor: null }), { status: 200, headers: { 'content-type': 'application/json' } })) as unknown as typeof fetch
  open()
  fireEvent.change(await screen.findByLabelText('Search'), { target: { value: 'wor' } })
  await waitFor(() => expect(screen.getByText('3 more projects')).toBeTruthy())
  expect(screen.getAllByRole('option').filter((o) => o.textContent?.includes('Switch to')).length).toBe(5)
})

test('page actions join Actions, never a page group such as Objectives, and the search input fills its row', async () => {
  const source = await Bun.file(new URL('./Palette.tsx', import.meta.url)).text()
  const view = await Bun.file(new URL('./PaletteView.tsx', import.meta.url)).text()
  expect(source).not.toContain('groups[0]?.items.push')
  expect(source).toContain("addTo(t('Actions'), matching(pageActions))")
  expect(view).toMatch(/<Command\.Input[^>]*className="[^"]*\bh-full\b/)
})

test('Copy link has its own copy icon, not the page icon', async () => {
  open()
  const row = (await screen.findByText('Copy link')).closest('[role=option]')!
  const copy = render(<CopyIcon />).container.querySelector('svg')!
  expect(row.querySelector('svg')!.innerHTML).toBe(copy.innerHTML)
})

