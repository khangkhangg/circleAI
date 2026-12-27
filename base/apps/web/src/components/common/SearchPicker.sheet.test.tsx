import { afterEach, expect, mock, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { SearchPicker } from './SearchPicker'

const original = window.matchMedia
afterEach(() => { cleanup(); window.matchMedia = original })

// phone: below sm and a touch screen; desktop: neither
const device = (phone: boolean) => {
  window.matchMedia = ((query: string) => ({ matches: phone, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}

const picker = (onSelect: (value: string) => void) => (
  <SearchPicker label="Owner" placeholder="Search" emptyText="No matches" trigger={<button type="button">Open</button>} options={[{ value: 'a', label: 'Ann' }, { value: 'b', label: 'Bob' }]} selected={[]} onSelect={onSelect} />
)

test('phone sheet: backdrop, safe area, no keyboard focus, closes on a tap outside and gives focus back', async () => {
  device(true)
  const onSelect = mock(() => {})
  const user = userEvent.setup()
  render(picker(onSelect))
  const trigger = screen.getByRole('button', { name: 'Open' })
  await user.click(trigger)
  const input = screen.getByPlaceholderText('Search')
  expect(document.activeElement).not.toBe(input)
  expect(document.querySelector('[data-slot="popover-content"]')?.className).toContain('max-sm:pb-safe')
  const backdrop = document.querySelector('.fixed.inset-0') as HTMLElement
  expect(backdrop).not.toBeNull()
  await user.click(backdrop)
  await waitFor(() => expect(!!screen.queryByPlaceholderText('Search')).toBe(false))
  expect(onSelect).not.toHaveBeenCalled()
  expect(document.activeElement).toBe(trigger)
})

test('desktop: no backdrop and the search field has focus', async () => {
  device(false)
  const user = userEvent.setup()
  render(picker(() => {}))
  await user.click(screen.getByRole('button', { name: 'Open' }))
  expect(document.activeElement).toBe(screen.getByPlaceholderText('Search'))
  expect(document.querySelector('.fixed.inset-0')).toBeNull()
})

test('phone sheet locks the page scroll while open', async () => {
  device(true)
  const user = userEvent.setup()
  render(picker(() => {}))
  await user.click(screen.getByRole('button', { name: 'Open' }))
  await waitFor(() => expect(document.body.style.overflowY === 'hidden').toBe(true))
})
