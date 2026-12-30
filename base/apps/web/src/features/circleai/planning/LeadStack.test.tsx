import { afterEach, expect, mock, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, render, screen, within } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { LeadStack } from './LeadStack'

const original = window.matchMedia
afterEach(() => { cleanup(); window.matchMedia = original })

const leads = Array.from({ length: 6 }, (_, index) => ({ id: `p${index}`, name: `Person ${index}`, projects: index + 1, objectives: index }))
const setup = (props: Partial<Parameters<typeof LeadStack>[0]> = {}) => {
  const onToggle = mock((_id: string) => {})
  const onClear = mock(() => {})
  render(<LeadStack leads={leads} selected={[]} viewerId="p3" onToggle={onToggle} onClear={onClear} {...props} />)
  return { onToggle, onClear }
}
const pressed = () => screen.getAllByRole('button').filter((button) => button.hasAttribute('aria-pressed'))

test('renders nothing without leads', () => {
  const { container } = render(<LeadStack leads={[]} selected={[]} viewerId="p3" onToggle={() => {}} onClear={() => {}} />)
  expect(container.textContent).toBe('')
})

test('the viewer is first and 3 avatars show by default, the rest sit behind +N', () => {
  setup()
  expect(pressed().map((button) => button.getAttribute('aria-label'))).toEqual([
    'Person 3: 4 projects, 3 objectives', 'Person 0: 1 project, 0 objectives', 'Person 1: 2 projects, 1 objective',
  ])
  expect(screen.getByRole('button', { name: '3 more leads' }).textContent).toBe('+3')
})

test('max overrides the default', () => {
  setup({ max: 6 })
  expect(pressed()).toHaveLength(6)
  expect(screen.queryByText(/^\+/)).toBeNull()
})

test('clicking an avatar toggles it, a selected one has aria-pressed', async () => {
  const { onToggle } = setup({ selected: ['p0'] })
  const [viewer, chosen] = pressed()
  expect(viewer!.getAttribute('aria-pressed')).toBe('false')
  expect(chosen!.getAttribute('aria-pressed')).toBe('true')
  expect(chosen!.className).toContain('ring-primary')
  expect(viewer!.className).toContain('saturate-50')
  await userEvent.setup().click(viewer!)
  expect(onToggle).toHaveBeenCalledWith('p3')
})

test('nothing dims while nothing is selected; the clear button and count show only when something is', async () => {
  const first = setup()
  expect(pressed()[0]!.className).not.toContain('saturate-50')
  expect(screen.queryByRole('button', { name: 'Clear leads' })).toBeNull()
  cleanup()
  const second = setup({ selected: ['p0', 'p1'] })
  expect(screen.getByText('2')).toBeTruthy()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Clear leads' }))
  expect(second.onClear).toHaveBeenCalledTimes(1)
  expect(first.onClear).not.toHaveBeenCalled()
})

test('the +N chip opens a searchable list, Enter toggles, Escape returns focus to the chip', async () => {
  const user = userEvent.setup()
  const { onToggle } = setup()
  const chip = screen.getByRole('button', { name: '3 more leads' })
  await user.click(chip)
  const input = screen.getByPlaceholderText('Search leads')
  expect(screen.getAllByRole('option')).toHaveLength(6)
  expect(screen.getByText('4 projects, 3 objectives')).toBeTruthy()
  await user.type(input, 'Person 5')
  expect(screen.getAllByRole('option')).toHaveLength(1)
  await user.keyboard('{Enter}')
  expect(onToggle).toHaveBeenCalledWith('p5')
  await user.keyboard('{Escape}')
  expect(document.activeElement).toBe(chip)
})

test('a keyboard user toggles an avatar with Enter', async () => {
  const user = userEvent.setup()
  const { onToggle } = setup()
  await user.tab()
  expect(document.activeElement).toBe(pressed()[0])
  await user.keyboard('{Enter}')
  expect(onToggle).toHaveBeenCalledWith('p3')
})

test('on a phone one Leads button opens a sheet with Clear and Done', async () => {
  window.matchMedia = ((query: string) => ({ matches: query.includes('max-width: 639px'), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  const user = userEvent.setup()
  const { onClear } = setup({ selected: ['p1', 'p2'] })
  expect(pressed()).toHaveLength(0)
  const button = screen.getByRole('button', { name: /Leads/ })
  expect(button.textContent).toContain('2')
  await user.click(button)
  expect(screen.getAllByRole('option')).toHaveLength(6)
  await user.click(screen.getByRole('button', { name: 'Clear' }))
  expect(onClear).toHaveBeenCalledTimes(1)
  await user.click(screen.getByRole('button', { name: 'Done' }))
  expect(within(document.body).queryByRole('option')).toBeNull()
})

test('each avatar keeps a 44 px touch area and a focus ring', () => {
  const code = readFileSync(new URL('./LeadStack.tsx', import.meta.url), 'utf8')
  expect(code).toContain('touch:after:-inset-2')
  expect(code).toContain('focusRing')
})

test('watches the width of its row when the leads arrive after the first render', () => {
  const observed: Element[] = []
  const original = globalThis.ResizeObserver
  globalThis.ResizeObserver = class {
    observe(el: Element) { observed.push(el) }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  const props = { selected: [], viewerId: 'p3', onToggle: () => {}, onClear: () => {} }
  const { rerender } = render(<LeadStack leads={[]} {...props} />)
  expect(observed).toHaveLength(0)
  rerender(<LeadStack leads={leads} {...props} />)
  globalThis.ResizeObserver = original
  expect(observed).toHaveLength(1)
})
