import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { readFileSync } from 'node:fs'
import { HelpRequestDialog } from './HelpRequestDialog'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original; cleanup() })

// an open task with no estimate and no due date, which the week workload never lists
const bare = { id: 't1', title: 'Write the brief', project_id: 'p1', due_at: null, estimate: null }
// not assigned to me, so the my-tasks list never returns it, yet the task page menu preselects it
const neither = { id: 't3', title: 'Plan the offsite', project_id: 'p1', due_at: null, estimate: null }
const dated = { id: 't2', title: 'Ship the build', project_id: 'p1', due_at: '2026-12-30T12:00:00', estimate: 3 }

function serve() {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input instanceof URL ? input.href : typeof input === 'string' ? input : input.url)
    const byId = [bare, dated, neither].find((task) => url.endsWith(`/tasks/${task.id}`))
  if (byId) return Response.json(byId)
  if (url.endsWith('/tasks/query')) return Response.json({ items: [bare, dated], next_cursor: null })
    if (/\/projects(\?|$)/.test(url)) return Response.json({ items: [{ id: 'p1', name: 'Meridian' }], next_cursor: null })
    if (/\/workload\/week/.test(url) || /\/workload$/.test(url)) return Response.json({ unit: 'points', members: [] })
    if (/\/members(\?|$)/.test(url)) return Response.json({ items: [{ id: 'm2', user_id: 'u2', display_name: 'Ann Lee', email: 'ann@x.test', role: 'member', version: 1 }], next_cursor: null })
    return Response.json([])
  }) as unknown as typeof fetch
}

test('lists an open task without an estimate or a due date, with its project', async () => {
  serve()
  renderWithWorkspace(<HelpRequestDialog onClose={() => {}} />)
  expect(await screen.findByText('Write the brief')).toBeTruthy()
  expect(screen.getByText('Ship the build')).toBeTruthy()
  expect(await screen.findAllByText('Meridian')).toBeTruthy()
  expect(screen.getByText('2026-12-30')).toBeTruthy()
})

test('a preselected task starts checked; Send is enabled once a teammate is picked', async () => {
  serve()
  renderWithWorkspace(<HelpRequestDialog taskIds={['t1']} onClose={() => {}} />)
  const box = (await screen.findByText('Write the brief')).closest('label')?.querySelector('[role="checkbox"]') as Element
  await waitFor(() => expect(box.getAttribute('aria-checked')).toBe('true'))
  const send = screen.getByRole('button', { name: 'Send request' }) as HTMLButtonElement
  expect(send.disabled).toBe(true)
  await waitFor(() => {
    fireEvent.keyDown(screen.getByLabelText('Ask'), { key: 'ArrowDown' })
    expect(screen.getByRole('option', { name: 'Ann Lee' })).toBeTruthy()
  })
  fireEvent.click(screen.getByRole('option', { name: 'Ann Lee' }))
  await waitFor(() => expect(send.disabled).toBe(false))
})

test('a preselected task missing from the my-tasks list is fetched by id, listed, checked and sendable', async () => {
  serve()
  renderWithWorkspace(<HelpRequestDialog taskIds={['t3']} onClose={() => {}} />)
  const box = (await screen.findByText('Plan the offsite')).closest('label')?.querySelector('[role="checkbox"]') as Element
  await waitFor(() => expect(box.getAttribute('aria-checked')).toBe('true'))
  const send = screen.getByRole('button', { name: 'Send request' }) as HTMLButtonElement
  fireEvent.keyDown(screen.getByLabelText('Ask'), { key: 'ArrowDown' })
  fireEvent.click(screen.getByRole('option', { name: 'Ann Lee' }))
  await waitFor(() => expect(send.disabled).toBe(false))
})

test('the dialog scrolls inside, keeps Send in a fixed footer and cannot grow sideways', () => {
  const src = readFileSync(new URL('./HelpRequestDialog.tsx', import.meta.url), 'utf8')
  expect(src).toContain('<DialogContent className="flex flex-col gap-3 overflow-hidden">')
  expect(src).toMatch(/className="flex min-h-0 min-w-0 flex-1 flex-col [^"]*overflow-y-auto overflow-x-hidden"/)
  expect(src).toContain('<fieldset className="flex min-w-0 flex-col">') // a fieldset is min-content wide unless told otherwise
  expect(src).toContain('w-full min-w-0') // search boxes
  expect(src).toMatch(/className="flex shrink-0 justify-end gap-2"/)
})
