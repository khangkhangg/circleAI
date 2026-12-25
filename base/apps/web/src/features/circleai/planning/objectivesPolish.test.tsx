import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { setLanguage } from '../i18n'
import { ObjectivesPage } from './ObjectivesPage'

let holdPost = false
let holdCheckIn = false
let failCheckIn = false
let failPatch = false
const original = globalThis.fetch
afterEach(() => {
  holdPost = false
  holdCheckIn = false
  failCheckIn = false
  failPatch = false
  cleanup()
  globalThis.fetch = original
})

const owner = { id: 'u', name: 'Hana' }
const kr = (extra: object = {}) => ({
  id: 'kr1', name: 'Result 1', how: 'typed', unit: 'number', start: 0, target: 6, actual: 1, state: 'on_track', percent: 20,
  expected: null, due: null, direction: 'up', history: [], owner, source: null, project_id: null, objective_id: 'o', can_type: true, ...extra,
})

function show(path: string, results = [kr()], ended = false, slow = false) {
  const calls: string[] = []
  let posted = false
  const objectives: Array<Record<string, unknown>> = [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner, key_results: results }]
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') {
      calls.push(`${init.method} ${url.pathname} ${init.body ?? ''}`)
      posted = true
      if (init?.method === 'PATCH' && failPatch) return new Response('{}', { status: 500 })
  if (/check-ins$/.test(url.pathname) && failCheckIn) return new Response('{}', { status: 500 })
    if (/check-ins$/.test(url.pathname) && holdCheckIn) await new Promise(() => {}) // the save is slow on a busy Pi
    if (/key-results$/.test(url.pathname)) return Response.json({ id: 'kr9' })
      if (/\/objectives$/.test(url.pathname)) {
        if (holdPost) await new Promise(() => {}) // the save is slow on a busy Pi
        objectives.push({ id: 'o2', name: JSON.parse(String(init.body)).name, visible: 'everyone', on_track: 0, project_ids: [], owner, key_results: [] })
        return Response.json({ id: 'o2' })
      }
      return Response.json({ ok: true })
    }
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [] })
    if (/\/comments/.test(url.pathname)) return Response.json({ comments: [] })
    if (/\/portfolio/.test(url.pathname)) return Response.json({ projects: [] })
    if (/\/objectives$/.test(url.pathname)) {
      if (slow && posted) await new Promise(() => {}) // the page refetch is slow on a busy Pi
      return Response.json({ period: '2026-Q4', ended, end: '2026-12-31', closed: false, can_edit: true, starts_in: 0, days_left: 0, gone: 100, objectives, projects: [{ id: 'p1', name: 'Alpha' }, { id: 'p2', name: 'Beta' }], members: [{ id: 'u', name: 'Hana' }] })
    }
    return Response.json({ ok: true })
  }) as typeof fetch
  renderWithWorkspace(<ObjectivesPage />, { path })
  return calls
}

const panel = '/objectives?period=2026-Q4&result=kr1'

test('closing a quarter shows a result with no target as No target, not Missed', async () => {
  show('/objectives?period=2026-Q4', [kr({ target: null })], true)
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Close quarter' }))
  expect(await screen.findByText('No target')).toBeTruthy()
  expect(screen.queryByText('Missed')).toBeNull()
})

test('a check-in has its own button and the autosaved field does not send it', async () => {
  const calls = show(panel)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a check-in/ }))
  await user.type(await screen.findByLabelText('New value'), '3')
  await user.click(screen.getByRole('button', { name: 'Add check-in' }))
  await waitFor(() => expect(calls.some((call) => call.includes('/key-results/kr1/check-ins'))).toBe(true))
  calls.length = 0
  await user.click(await screen.findByRole('button', { name: /Add a check-in/ }))
  await user.type(await screen.findByLabelText('New value'), '4')
  await user.clear(screen.getByRole('textbox', { name: 'Name' }))
  await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Renamed{Enter}')
  await waitFor(() => expect(calls.some((call) => call.startsWith('PATCH'))).toBe(true), { timeout: 3000 })
  expect(calls.some((call) => call.includes('check-ins'))).toBe(false)
})

test('Escape folds the check-in form first and closes the key result panel the next time', async () => {
  show(panel)
  await userEvent.setup().click(await screen.findByRole('button', { name: /Add a check-in/ }))
  fireEvent.keyDown(await screen.findByLabelText('New value'), { key: 'Escape' })
  await waitFor(() => expect(screen.queryByLabelText('New value')).toBeNull())
  expect(screen.queryByRole('button', { name: 'Close panel' }) === null).toBe(false)
  fireEvent.keyDown(document.body, { key: 'Escape' })
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Close panel' })).toBeNull())
})

test('Escape closes the objective panel when focus is in the Name box', async () => {
  show('/objectives?period=2026-Q4&objective=o')
  const name = await screen.findByLabelText('Name')
  name.focus()
  fireEvent.keyDown(name, { key: 'Escape' })
  await waitFor(() => expect(screen.queryByLabelText('Name')).toBeNull())
})

test('Escape closes the key result panel when focus is in the Name box', async () => {
  show(panel)
  const name = await screen.findByRole('textbox', { name: 'Name' })
  name.focus()
  fireEvent.keyDown(name, { key: 'Escape' })
  await waitFor(() => expect(screen.queryByRole('textbox', { name: 'Name' })).toBeNull())
})

for (const [what, open] of [['key result', '&result=kr1'], ['objective', '&objective=o']] as const) {
  test(`Escape closes the ${what} panel when focus is outside it, as after More and Details`, async () => {
    show(`/objectives?period=2026-Q4${open}`)
    await screen.findByRole('button', { name: 'Close panel' })
    // the row's More menu is not used here, because happy-dom never finishes its closing animation
    fireEvent.keyDown(document.body, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Close panel' })).toBeNull())
  })
}

test('Escape still closes the objective panel after the Level was changed in it', async () => {
  show('/objectives?period=2026-Q4&objective=o')
  const user = userEvent.setup()
  await user.click(await screen.findByRole('combobox', { name: 'Level' }))
  await user.click(await screen.findByRole('option', { name: 'Person' }))
  fireEvent.keyDown(screen.getByLabelText('Name'), { key: 'Escape' })
  await waitFor(() => expect(screen.queryByLabelText('Name')).toBeNull())
})

test('the row buttons appear on hover and focus, not at rest', async () => {
  show('/objectives?period=2026-Q4')
  const more = await screen.findByRole('button', { name: 'More for Result 1' })
  expect(more.className).toContain('opacity-0')
  expect(more.className).toContain('group-hover:opacity-100')
  expect(more.className).toContain('group-focus-within:opacity-100')
})

test('a new objective opens its panel at once', async () => {
  show('/objectives?period=2026-Q4')
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'New objective' }))
  await user.type(await screen.findByRole('textbox', { name: 'Objective name' }), 'Fresh{Enter}')
  expect(await screen.findByRole('button', { name: 'Close panel' })).toBeTruthy()
  expect(screen.queryByRole('textbox', { name: 'Objective name' })).toBeNull()
})

test('the project switches list has a search box', async () => {
  show('/objectives?period=2026-Q4&objective=o')
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Link a project' }))
  await user.type(await screen.findByRole('searchbox', { name: 'Search projects' }), 'bet')
  expect(screen.queryByText('Alpha')).toBeNull()
  expect(screen.getByText('Beta')).toBeTruthy()
})

test('a new objective row shows at once, before the slow save answers', async () => {
  show('/objectives?period=2026-Q4', [kr()], false)
  holdPost = true
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'New objective' }))
  await user.type(await screen.findByRole('textbox', { name: 'Objective name' }), 'Fresh{Enter}')
  expect(await screen.findByText('Fresh')).toBeTruthy()
})

test('a new objective opens its panel before the slow page refetch answers', async () => {
  show('/objectives?period=2026-Q4', [kr()], false, true)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'New objective' }))
  await user.type(await screen.findByRole('textbox', { name: 'Objective name' }), 'Fresh{Enter}')
  expect(await screen.findByRole('button', { name: 'Close panel' })).toBeTruthy()
})

test('the plus on an objective opens the new key result with its name focused, before the refetch answers', async () => {
  show('/objectives?period=2026-Q4', [kr()], false, true)
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Add to Grow' }))
  const field = await screen.findByRole('textbox', { name: 'Name' })
  await waitFor(() => expect(document.activeElement).toBe(field))
})

test('the owner sees a Tag field in the key result panel and a Risk reason field in an objective panel without children', async () => {
  show(panel)
  expect(await screen.findByLabelText('Tag')).not.toBeNull()
  cleanup()
  show('/objectives?period=2026-Q4&objective=o')
  expect(await screen.findByLabelText('Risk reason')).not.toBeNull()
})

test('a check-in typed by someone other than the owner says who entered it and for whom', async () => {
  show(panel, [kr({ history: [{ id: 1, value: 3, note: null, by_name: 'Boss', by_id: 'x', at: '2026-12-10T09:00:00Z' }, { id: 2, value: 2, note: null, by_name: 'Hana', by_id: 'u', at: '2026-12-09T09:00:00Z' }] })])
  expect(await screen.findByText(/entered by Boss for Hana: 3/)).not.toBeNull()
  expect(screen.getByText(/Hana: 2/).textContent).not.toContain('entered by')
})

test('the key result panel has the name as its title, Details before Check-ins, and a pace line in one unit', async () => {
  show(panel, [kr({ expected: 4, history: [{ id: 1, value: 3, note: null, by_name: 'Hana', by_id: 'u', at: '2026-12-10T09:00:00Z' }] })])
  expect(((await screen.findByRole('textbox', { name: 'Name' })) as HTMLInputElement).value).toBe('Result 1')
  const details = screen.getByRole('heading', { name: 'Details' })
  const checkins = screen.getByRole('heading', { name: /Check-ins/ })
  expect(details.compareDocumentPosition(checkins) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(screen.getByText(/Expected 67% today/)).not.toBeNull()
})

test('the objective panel shows the linked projects and the rest behind Show more, with a hint under Risk reason', async () => {
  show('/objectives?period=2026-Q4&objective=o')
  expect(await screen.findByText(/Keeps a child at risk from making this objective At risk/)).not.toBeNull()
  expect(screen.queryByText('Beta')).toBeNull()
  const more = await screen.findByRole('button', { name: 'Link a project' })
  await userEvent.setup().click(more)
  expect(await screen.findByText('Beta')).not.toBeNull()
})

test('the at risk summary wraps instead of being cut, and the date note goes first', async () => {
  const source = await Bun.file(new URL('./ObjectivesPage.tsx', import.meta.url)).text()
  expect(source).not.toContain('min-w-0 truncate text-xl font-semibold')
  expect(source).toContain('title={said.note || undefined}')
})

for (const [field, value] of [['Name', 'Renamed'], ['Start', '2'], ['Target', '8']] as const) {
  test(`the ${field} of a key result is saved when focus leaves it, not only on Enter`, async () => {
    const calls = show(panel)
    if (field !== 'Name') await userEvent.setup().click(await screen.findByRole('button', { name: field }))
    const box = await screen.findByRole('textbox', { name: field })
    await userEvent.setup().clear(box)
    await userEvent.setup().type(box, value)
    fireEvent.blur(box)
    await waitFor(() => expect(calls.some((call) => call.startsWith('PATCH') && call.includes(value))).toBe(true), { timeout: 400 })
  })
}

test('a start that is not a number is not saved on blur', async () => {
  const calls = show(panel)
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Start' }))
  const box = await screen.findByRole('textbox', { name: 'Start' })
  await userEvent.setup().clear(box)
  await userEvent.setup().type(box, 'abc')
  fireEvent.blur(box)
  await new Promise((done) => setTimeout(done, 800))
  expect(calls.some((call) => call.startsWith('PATCH'))).toBe(false)
  expect(screen.getByRole('alert').textContent).toContain('Enter a number')
})

test('Esc in an edited field puts the saved value back and keeps the panel open', async () => {
  show(panel)
  const box = await screen.findByRole('textbox', { name: 'Name' })
  await userEvent.setup().type(box, 'x')
  fireEvent.keyDown(box, { key: 'Escape' })
  expect((box as HTMLInputElement).value).toBe('Result 1')
  expect(screen.queryByRole('textbox', { name: 'Name' })).not.toBeNull()
})

test('a check-in shows in Check-ins at once and the form keeps its value until the save answers', async () => {
  show(panel)
  holdCheckIn = true
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a check-in/ }))
  await user.type(await screen.findByLabelText('New value'), '5')
  expect(screen.queryByText('No check-ins yet')).not.toBeNull()
  await user.click(screen.getByRole('button', { name: 'Add check-in' }))
  await waitFor(() => expect(screen.queryByText('No check-ins yet')).toBeNull())
  expect((screen.getByLabelText('New value') as HTMLInputElement).value).toBe('5')
  expect(screen.getByRole('button', { name: 'Saving' })).toHaveProperty('disabled', true)
})

test('a refused check-in leaves the form filled and takes the row back out', async () => {
  show(panel)
  failCheckIn = true
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a check-in/ }))
  await user.type(await screen.findByLabelText('New value'), '5')
  await user.click(screen.getByRole('button', { name: 'Add check-in' }))
  await waitFor(() => expect(screen.queryByText('No check-ins yet')).not.toBeNull())
  expect((screen.getByLabelText('New value') as HTMLInputElement).value).toBe('5')
})

async function checkInWith(text: string, language: 'en' | 'vi' = 'en') {
  const calls = show(panel)
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a check-in/ }))
  const box = await screen.findByLabelText('New value')
  const submit = screen.getByRole('button', { name: 'Add check-in' })
  setLanguage(language) // the labels are found in English, the number is read in the chosen language
  try {
    await user.type(box, text)
    await user.click(submit)
  } catch (error) {
    setLanguage('en')
    throw error
  }
  return calls
}

test('a Vietnamese decimal comma reaches the server as a decimal point', async () => {
  const calls = await checkInWith('1,5', 'vi')
  try {
    await waitFor(() => expect(calls.some((call) => call.includes('check-ins') && call.includes('"value":"1.5"'))).toBe(true))
  } finally {
    setLanguage('en')
  }
})

test('an English comma that could be a decimal is refused with the error row', async () => {
  const calls = await checkInWith('1,5')
  expect((await screen.findByRole('alert')).textContent).toContain('Enter a number')
  expect(calls.some((call) => call.includes('check-ins'))).toBe(false)
})

test('a target edit sends only the target, in plain digits', async () => {
  const calls = show(panel)
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Target' }))
  const box = await screen.findByRole('textbox', { name: 'Target' })
  setLanguage('vi')
  try {
    await userEvent.setup().clear(box)
    await userEvent.setup().type(box, '1.000')
    fireEvent.blur(box)
    await waitFor(() => expect(calls.some((call) => call.endsWith('key-results/kr1 {"target":"1000"}'))).toBe(true), { timeout: 1500 })
  } finally {
    setLanguage('en')
  }
})

test('a failed edit can be sent again and the field shows the stored value', async () => {
  failPatch = true
  const calls = show(panel)
  const edit = async () => {
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Target' }))
    const box = await screen.findByRole('textbox', { name: 'Target' })
    await userEvent.setup().clear(box)
    await userEvent.setup().type(box, '8')
    fireEvent.blur(box)
  }
  await edit()
  await waitFor(() => expect(calls.filter((call) => call.startsWith('PATCH')).length).toBe(1))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Target' }).textContent).toContain('6'))
  failPatch = false
  await edit()
  await waitFor(() => expect(calls.filter((call) => call.startsWith('PATCH')).length).toBe(2))
})
