import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'

/** NF40: the Bug template in the quick add row shows a Severity control when the project has the field. */
const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

let withField = true
const field = { id: 'f1', name: 'Severity', options: [{ id: 'o1', name: 'Sev1' }, { id: 'o2', name: 'Sev2' }, { id: 'o3', name: 'Sev3' }] }
const routes: [RegExp, unknown][] = [
  [/\/fields\/?$/, { items: withField ? [field] : [] }],
  [/\/statuses\/?/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }],
  [/\/members\/?/, { items: [], next_cursor: null }],
]

function install() {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/fields\/?$/.test(url.pathname)) return Response.json({ items: withField ? [field] : [] })
    const hit = routes.find(([path]) => path.test(url.pathname))?.[1]
    return Response.json(hit ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

async function pickBug() {
  await userEvent.keyboard('c')
  await userEvent.click(await screen.findByRole('button', { name: /^Template/ }, { timeout: 15000 }))
  await userEvent.click(await screen.findByRole('menuitem', { name: /Bug/ }))
}

const open = () => {
  install()
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work' })
}

test('Bug template in the quick add row shows the Severity control', async () => {
  withField = true
  open()
  await pickBug()
  expect(await screen.findByRole('button', { name: 'Severity: Sev3' })).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Severity: Sev3' }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Sev1' }))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Severity: Sev1' })).toBeTruthy())
}, 60_000)

test('a project without the Severity field shows no control', async () => {
  withField = false
  open()
  await pickBug()
  await waitFor(() => expect(screen.getByRole('button', { name: 'Template: Bug' })).toBeTruthy())
  expect(screen.queryByRole('button', { name: /^Severity/ })).toBeNull()
}, 60_000)
