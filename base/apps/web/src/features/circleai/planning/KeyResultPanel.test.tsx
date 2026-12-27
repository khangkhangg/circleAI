import { afterAll, afterEach, beforeAll, expect, mock, test } from 'bun:test'
import { useState, type ReactNode } from 'react'
import userEvent from '@testing-library/user-event'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import type { WorkspaceRole } from '@orbit/api/generated/types.gen'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { useCommand } from '@/shortcuts/useCommand'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import type { CheckIn, KeyResult, Objectives } from './api'
import { paceLine } from './KeyResultProgress'

// the docs editor needs a real browser: a textarea that reports text and blocks stands in for it
const real = await import('../components/RichField')
mock.module('../components/RichField', () => ({
  RichField: ({ label, onChange }: { label: string; onChange?: (text: string, blocks: unknown[]) => void }) => (
    <textarea aria-label={label} onChange={(event) => onChange?.(event.target.value, [{ type: 'paragraph', text: event.target.value }])} />
  ),
}))
afterAll(() => mock.module('../components/RichField', () => real))
const { ResultPanel } = await import('./KeyResultPanel')
const { useCountUp } = await import('./KeyResultProgress')

const original = globalThis.fetch
let history: CheckIn[] = []
beforeAll(() => {
  globalThis.fetch = (async () => Response.json({ history })) as unknown as typeof fetch
})
afterEach(() => {
  history = []
  cleanup()
})
afterAll(() => {
  globalThis.fetch = original
})

const entry = (id: number, value: number, extra: Partial<CheckIn> = {}): CheckIn => ({ id, value, note: null, by_name: 'Maya Okafor', by_id: 'u', at: `2026-12-1${id}T09:00:00Z`, ...extra })
const kr = (extra: Partial<KeyResult> = {}) =>
  ({
    id: 'kr1',
    name: 'Bookings made online',
    unit: 'percent',
    how: 'typed',
    project_id: null,
    milestone_id: null,
    start: 0,
    due: '2027-03-31',
    direction: 'up',
    target: 40,
    actual: 33,
    percent: 83,
    expected: 36,
    state: 'at_risk',
    reason: null,
    source: null,
    owner: { id: 'u', name: 'Daniel Reyes' },
    can_type: true,
    tag: 'stretch',
    history: [],
    moves: [],
    ...extra,
  }) as KeyResult
const objectives = (result: KeyResult, can_edit: boolean) =>
  ({
    period: '2026-Q4',
    can_edit,
    members: [{ id: 'u', name: 'Daniel Reyes' }],
    projects: [],
    objectives: [{ id: 'o', name: 'Make booking easy', key_results: [result] }],
  }) as unknown as Objectives

function open({ role = 'owner', result = kr(), onCheckIn = mock(async () => {}), onDelete = mock(() => {}), onClose = mock(() => {}) }: { role?: WorkspaceRole; result?: KeyResult; onCheckIn?: ReturnType<typeof mock>; onDelete?: ReturnType<typeof mock>; onClose?: ReturnType<typeof mock> } = {}) {
  const can_edit = role === 'owner' || role === 'admin'
  renderWithWorkspace(<ResultPanel result={result} data={objectives(result, can_edit)} onClose={onClose} onCheckIn={onCheckIn as never} onDelete={onDelete} />, { role })
  return { onCheckIn, onDelete, onClose }
}
const pill = () => screen.findByRole('button', { name: /Add a check-in/ })

test('an owner edits in place, sees percent of target beside the real value, and finds Delete in More', async () => {
  const { onDelete } = open()
  expect(((await screen.findByRole('textbox', { name: 'Name' })) as HTMLInputElement).value).toBe('Bookings made online')
  expect(screen.getByRole('img', { name: '83% of target' })).not.toBeNull()
  expect(screen.getByText('33%')).not.toBeNull()
  expect(screen.getByText(/of 40% target/)).not.toBeNull()
  expect(screen.getByText('Make booking easy')).not.toBeNull()
  expect(screen.getByRole('button', { name: 'Target' })).not.toBeNull()
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'More' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Delete key result' }))
  expect(onDelete).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('a member reads the panel without edit controls or Delete but can still check in', async () => {
  open({ role: 'member' })
  expect(await screen.findByRole('heading', { name: 'Bookings made online' })).not.toBeNull()
  expect(screen.queryByRole('textbox', { name: 'Name' })).toBeNull()
  expect(screen.getByText(/Daniel Reyes owns this/)).not.toBeNull()
  await userEvent.setup().click(screen.getByRole('button', { name: 'More' }))
  expect(await screen.findByRole('menuitem', { name: 'Copy link' })).not.toBeNull()
  expect(screen.queryByRole('menuitem', { name: 'Delete key result' })).toBeNull()
  expect(await pill()).not.toBeNull()
})

test('a guest has no composer and no edit controls', async () => {
  open({ role: 'guest', result: kr({ can_type: false }) })
  expect(await screen.findByRole('heading', { name: 'Bookings made online' })).not.toBeNull()
  expect(screen.queryByRole('button', { name: /Add a check-in/ })).toBeNull()
})

test('with no check-ins the timeline says so and the pill is the one way to add', async () => {
  open()
  expect(await screen.findByText('No check-ins yet')).not.toBeNull()
  expect(screen.getAllByRole('button', { name: /Add a check-in/ })).toHaveLength(1)
})

test('three check-ins show with a change chip, the rest sit behind Show all', async () => {
  history = [entry(4, 33, { confidence: 'at_risk' }), entry(3, 31), entry(2, 28), entry(1, 20)]
  open({ result: kr({ history: history.slice(0, 2) }) })
  expect(await screen.findByText('Show all 4')).not.toBeNull()
  expect(screen.getAllByText(/Maya Okafor:/)).toHaveLength(3)
  expect(screen.getByText('+2')).not.toBeNull()
  expect(screen.getAllByText('At risk')).toHaveLength(2)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Show all 4' }))
  expect(screen.getAllByText(/Maya Okafor:/)).toHaveLength(4)
})

test('a check-in goes out with value, confidence and note, then the form folds and the pill has focus', async () => {
  const { onCheckIn } = open()
  const user = userEvent.setup()
  await user.click(await pill())
  expect((screen.getByRole('button', { name: 'Add check-in' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByText('Type a number')).not.toBeNull()
  await user.type(screen.getByLabelText('New value'), '35')
  await user.click(screen.getByRole('radio', { name: 'At risk' }))
  await user.type(screen.getByLabelText('Note, optional'), 'Phone line closed')
  await user.click(screen.getByRole('button', { name: 'Add check-in' }))
  await waitFor(() => expect(onCheckIn).toHaveBeenCalledTimes(1))
  const [, value, note, confidence, noteJson] = onCheckIn.mock.calls[0] as unknown[]
  expect([value, note, confidence]).toEqual(['35', 'Phone line closed', 'at_risk'])
  expect(String(noteJson)).toContain('Phone line closed')
  await waitFor(() => expect(!!screen.queryByLabelText('New value')).toBe(false))
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: /Add a check-in/ })))
})

test('C opens the composer, Esc folds it and keeps the text, Ctrl+Enter adds', async () => {
  const { onCheckIn, onClose } = open()
  const user = userEvent.setup()
  await pill()
  await user.keyboard('c')
  const box = (await screen.findByLabelText('New value')) as HTMLInputElement
  await waitFor(() => expect(document.activeElement).toBe(box))
  await user.type(box, '36')
  await user.keyboard('{Escape}')
  await waitFor(() => expect(!!screen.queryByLabelText('New value')).toBe(false))
  expect(onClose).not.toHaveBeenCalled()
  await user.click(await pill())
  expect(((await screen.findByLabelText('New value')) as HTMLInputElement).value).toBe('36')
  await user.keyboard('{Control>}{Enter}{/Control}')
  await waitFor(() => expect(onCheckIn).toHaveBeenCalledTimes(1))
})

test('C is ignored while a field is being typed in', async () => {
  open()
  const user = userEvent.setup()
  await user.click(await screen.findByRole('textbox', { name: 'Name' }))
  await user.keyboard('c')
  expect(screen.queryByLabelText('New value')).toBeNull()
})

test('arrow keys move through the confidence control', async () => {
  open()
  const user = userEvent.setup()
  await user.click(await pill())
  screen.getByRole('radio', { name: 'On track' }).focus()
  await user.keyboard('{ArrowRight}')
  expect(screen.getByRole('radio', { name: 'At risk' }).getAttribute('aria-checked')).toBe('true')
  await user.keyboard('{ArrowRight}{ArrowRight}')
  expect(screen.getByRole('radio', { name: 'On track' }).getAttribute('aria-checked')).toBe('true')
  await user.keyboard('{ArrowLeft}')
  expect(screen.getByRole('radio', { name: 'Off track' }).getAttribute('aria-checked')).toBe('true')
})

test('the pace line says how far from today and handles no target', () => {
  expect(paceLine(83, 86)).toBe('3% behind')
  expect(paceLine(90, 86)).toBe('4% ahead')
  expect(paceLine(86, 86)).toBe('On pace')
  expect(paceLine(57, 93)).toBe('36% behind') // 23 of 40 is 57%: percent of target, never mixed with units
  expect(paceLine(null, 86)).toBe('')
})

test('the number jumps at once when reduced motion is on', () => {
  const matchMedia = window.matchMedia
  window.matchMedia = ((query: string) => ({ matches: query.includes('reduce'), addEventListener() {}, removeEventListener() {} })) as never
  const Probe = ({ n }: { n: number }) => <p>{useCountUp(n)}</p>
  const view = render(<Probe n={10} />)
  view.rerender(<Probe n={20} />)
  expect(screen.getByText('20')).not.toBeNull()
  window.matchMedia = matchMedia
})

test('the title clamps to two lines at rest and is a one-line input to edit', async () => {
  open()
  expect((await screen.findByRole('textbox', { name: 'Name' })).tagName).toBe('INPUT')
  expect(document.querySelector('h2')?.className).toContain('line-clamp-2')
})

test('C opens the check-in composer, not the New task dialog, after clicking inside the panel', async () => {
  const newTask = mock(() => {})
  function Probe() {
    useCommand('task.create', newTask)
    return null
  }
  // the panel opens after the app has mounted, so the global listener was added first, as in the page
  function Later({ children }: { children: ReactNode }) {
    const [on, setOn] = useState(false)
    return on ? children : <button type="button" onClick={() => setOn(true)}>Open panel</button>
  }
  const result = kr()
  renderWithWorkspace(
    <ShortcutProvider>
      <Probe />
      <Later><ResultPanel result={result} data={objectives(result, true)} onClose={mock(() => {})} onCheckIn={mock(async () => {}) as never} onDelete={mock(() => {})} /></Later>
    </ShortcutProvider>,
  )
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Open panel' }))
  await user.click(await screen.findByText('Details'))
  await user.keyboard('c')
  expect(await screen.findByLabelText('New value')).toBeTruthy()
  expect(newTask).not.toHaveBeenCalled()
})

test('the progress card has the 28 px value, a pace chip and a sparkline of the check-ins', async () => {
  history = [entry(3, 33), entry(2, 28), entry(1, 20)]
  open({ result: kr({ history: history.slice(0, 2) }) })
  expect((await screen.findByText('33%')).className).toContain('text-2xl')
  expect(screen.getByText(/% (behind|ahead)|On pace/).className).toContain('rounded-md')
  expect(document.querySelector('polyline')).not.toBeNull()
})

test('the due date reads like the other property rows: borderless at rest', async () => {
  open()
  const button = await screen.findByRole('button', { name: 'Due date' })
  expect(button.className).toContain('border-transparent')
  expect(button.className).not.toContain('bg-sunken')
})

test('the breadcrumb names the objective and the Key result label', async () => {
  open()
  expect((await screen.findByRole('link', { name: 'Make booking easy' })).getAttribute('href')).toContain('objective=o')
  expect(screen.getByText('Key result')).not.toBeNull()
})

test('status, owner and period chips sit under the title', async () => {
  open()
  const meta = (await screen.findByText('Q4 2026')).closest('[data-meta]') as HTMLElement
  expect(meta.textContent).toContain('Daniel Reyes')
  expect(meta.textContent).toMatch(/On track|At risk|Missed|Not started|No value yet|Done|Achieved/)
})

test('UI05: the tag and the due date sit under the title too', async () => {
  open()
  const meta = (await screen.findByText('Q4 2026')).closest('[data-meta]') as HTMLElement
  expect(meta.textContent).toContain('Stretch')
  expect(meta.textContent).toMatch(/2027/)
})

test('a check-in row is one line: the note is cut with the full text in a tooltip and opens on click', async () => {
  const note = 'Phone line closed and the booking page now takes deposits'
  history = [entry(2, 33, { note, confidence: 'at_risk' })]
  open({ result: kr({ history }) })
  const cut = await screen.findByTitle(note)
  expect(cut.className).toContain('truncate')
  expect(cut.getAttribute('aria-expanded')).toBe('false')
  await userEvent.setup().click(cut)
  expect(cut.getAttribute('aria-expanded')).toBe('true')
  expect(screen.getAllByText(note)).toHaveLength(2)
  expect(screen.getByTitle('At risk').className).toContain('rounded-full')
})

test('the C hint is hidden on touch, section heads use the panel heading and read-only rows are not faded', async () => {
  const source = await Bun.file(new URL('./KeyResultPanel.tsx', import.meta.url)).text()
  expect(source).toContain('touch:hidden"><Kbd>C</Kbd>')
  expect(source).toContain('PANEL_HEADING')
  open({ role: 'member' })
  expect((await screen.findByRole('heading', { name: 'Details' })).className).toContain('text-base')
  expect(screen.queryByRole('button', { name: 'Nudge' })).toBeNull()
  expect(document.querySelector('[class*="opacity-50"]')).toBeNull()
})
