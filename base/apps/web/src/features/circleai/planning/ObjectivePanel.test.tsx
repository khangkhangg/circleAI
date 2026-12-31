import { afterEach, expect, mock, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { useCommand } from '@/shortcuts/useCommand'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ObjectivesPage } from './ObjectivesPage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const owner = { id: 'u', name: 'Hana' }
const result = { id: 'kr1', name: 'Result 1', how: 'typed', unit: 'number', start: 0, target: 6, actual: 3, state: 'on_track', percent: 50, expected: null, due: null, direction: 'up', history: [], owner, source: null, project_id: null, objective_id: 'o', can_type: true }

function show(page: React.ReactNode = <ObjectivesPage />, failKr = false) {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') calls.push(`${init.method} ${url.pathname} ${init.body ?? ''}`)
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [] })
    if (/\/comments/.test(url.pathname)) return Response.json({ comments: [] })
    if (/\/portfolio/.test(url.pathname)) return Response.json({ projects: [] })
    if (/\/objectives$/.test(url.pathname)) {
      return Response.json({
        period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, can_reopen: false, starts_in: 0, days_left: 0, gone: 100,
        objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', level: 'company', state: 'on_track', on_track: 1, project_ids: ['p1'], owner, key_results: [result] }],
        projects: [{ id: 'p1', name: 'Hotel PMS' }, { id: 'p2', name: 'Portal' }], members: [owner],
      })
    }
    if (failKr && /key-results$/.test(url.pathname)) return Response.json({ error: 'The server is busy' }, { status: 503 })
    return Response.json({ id: 'kr9', ok: true })
  }) as typeof fetch
  renderWithWorkspace(page, { path: '/objectives?period=2026-Q4&objective=o' })
  return calls
}

test('the objective panel uses the shared shell: expand, close, borderless title and a rollup', async () => {
  show()
  expect(await screen.findByRole('button', { name: 'Expand panel' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Close panel' })).toBeTruthy()
  expect(screen.getByLabelText('Name').className).not.toContain('border ')
  expect(screen.getByText('1 of 1')).toBeTruthy()
})

test('the objective panel shows the status chip and a short comment box', async () => {
  show()
  const comment = await screen.findByLabelText('Comment')
  expect(comment.className).toContain('min-h-10')
  expect(document.querySelector('[data-panel] .order-last')?.textContent).toBe('On track')
})

test('the add pill sends the typed name', async () => {
  const calls = show()
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a key result/ }))
  await user.type(screen.getByLabelText('Key result name'), 'Rooms sold')
  await user.type(screen.getByLabelText('Target'), '10{Enter}')
  await waitFor(() => expect(calls.some((call) => call.startsWith('POST /ai/workspaces/workspace-1/objectives/o/key-results') && call.includes('Rooms sold'))).toBe(true))
})

test('Enter keeps the add box open, empty and focused, so three go in a row', async () => {
  const calls = show()
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a key result/ }))
  const box = screen.getByLabelText('Key result name') as HTMLInputElement
  for (const name of ['One', 'Two', 'Three']) {
    await user.type(box, name)
    await user.type(screen.getByLabelText('Target'), '1{Enter}')
  }
  await waitFor(() => expect(calls.filter((call) => call.startsWith('POST') && call.includes('key-results')).length).toBe(3))
  expect(box.value).toBe('')
  expect(document.activeElement).toBe(box)
  expect(screen.getAllByRole('button', { name: 'Close panel' })).toHaveLength(1) // no key result panel opened
})

test('the on-track count is read from the rows, not from the server total', async () => {
  const before = { ...result }
  Object.assign(result, { state: 'at_risk', percent: 57, actual: 3 })
  try {
    show() // the objective still says on_track: 1, the only row is at risk
    expect((await screen.findAllByText('57%')).length).toBeGreaterThan(0)
    expect(screen.getByText('0 of 1')).toBeTruthy()
  } finally {
    Object.assign(result, before)
  }
})

test('linking a project goes through the Link picker', async () => {
  const calls = show()
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Link' }))
  await user.click(await screen.findByRole('option', { name: /Portal/ }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('PATCH') && call.includes('"project_ids":["p1","p2"]'))).toBe(true))
})

test('C inside the objective panel adds a key result and the global New task does not run', async () => {
  const newTask = mock(() => {})
  function Probe() {
    useCommand('task.create', newTask)
    return null
  }
  show(<ShortcutProvider><Probe /><ObjectivesPage /></ShortcutProvider>)
  const user = userEvent.setup()
  await user.click(await screen.findByText('Details'))
  await user.keyboard('c')
  expect(await screen.findByLabelText('Key result name')).toBeTruthy()
  expect(newTask).not.toHaveBeenCalled()
})

test('at phone width the panel has Back and its controls keep the 44 px touch classes', async () => {
  const matchMedia = window.matchMedia
  window.matchMedia = ((query: string) => ({ matches: query.includes('max-width'), addEventListener() {}, removeEventListener() {} })) as never
  try {
    show()
    const user = userEvent.setup()
    expect(await screen.findByRole('button', { name: 'Back' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'More' }).className).toContain('size-11')
    expect(screen.getByRole('button', { name: /Add a key result/ }).className).toContain('touch:min-h-11')
    expect(screen.getByRole('button', { name: 'Link' }).className).toContain('touch:min-h-11')
    expect(screen.getByRole('button', { name: 'Unlink Hotel PMS' }).className).toContain('touch:size-11')
    await user.click(screen.getByRole('button', { name: 'More' }))
    expect(await screen.findByText('Delete objective')).toBeTruthy()
  } finally {
    window.matchMedia = matchMedia
  }
})

test('a key result name with no Target says Set a target first', async () => {
  show()
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a key result/ }))
  await user.type(screen.getByLabelText('Key result name'), 'Rooms sold')
  expect(await screen.findByText('Set a target first')).toBeTruthy()
})

test('a failed key result save keeps the typed text, says so inline and Retry sends it again', async () => {
  const calls = show(<ObjectivesPage />, true)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a key result/ }))
  await user.type(screen.getByLabelText('Key result name'), 'Rooms sold')
  await user.type(screen.getByLabelText('Target'), '10{Enter}')
  expect(await screen.findByText('Not saved. Try again.', {}, { timeout: 10000 })).toBeTruthy()
  expect((screen.getByLabelText('Key result name') as HTMLInputElement).value).toBe('Rooms sold')
  expect((screen.getByLabelText('Target') as HTMLInputElement).value).toBe('10')
  await user.click(screen.getByRole('button', { name: 'Retry' }))
  await waitFor(() => expect(calls.filter((call) => call.startsWith('POST /ai/workspaces/workspace-1/objectives/o/key-results')).length).toBe(2))
})

test('a Target that is not a number keeps what was typed and says so', async () => {
  show()
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a key result/ }))
  await user.type(screen.getByLabelText('Key result name'), 'Rooms sold')
  await user.type(screen.getByLabelText('Target'), 'abc')
  await user.click(screen.getByRole('button', { name: 'Add' }))
  expect(await screen.findByText('Target must be a number')).toBeTruthy()
  expect((screen.getByLabelText('Target') as HTMLInputElement).value).toBe('abc')
})
