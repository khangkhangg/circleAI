import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ItemMenu } from './ItemMenu'

afterEach(cleanup)

test('the row menu lists its verbs and runs the chosen one', async () => {
  const open = mock(() => {})
  render(<ItemMenu name="Launch" items={[{ label: 'Open', onSelect: open }, { label: 'Copy link', onSelect: () => {} }]} />)
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Launch' }))
  expect(await screen.findByRole('menuitem', { name: 'Copy link' })).toBeTruthy()
  fireEvent.click(screen.getByRole('menuitem', { name: 'Open' }))
  expect(open).toHaveBeenCalled()
})

test('on a fine pointer the button shows on row hover and focus only, and the menu is wide enough for its longest verb', async () => {
  render(<ItemMenu name="Launch" items={[{ label: 'Open on roadmap', onSelect: () => {} }]} />)
  const trigger = screen.getByRole('button', { name: 'Actions for Launch' })
  expect(trigger.hasAttribute('data-row-menu')).toBe(true)
  fireEvent.click(trigger)
  expect((await screen.findByRole('menu')).className).toContain('min-w-48')
  expect((await screen.findByRole('menuitem', { name: 'Open on roadmap' })).className).toContain('whitespace-nowrap')
})

test('index.css hides row menus at rest on a fine pointer and shows them on hover, focus and when open', async () => {
  const css = await Bun.file(new URL('../../../index.css', import.meta.url)).text()
  const rule = css.slice(css.indexOf('[data-row-menu]'))
  expect(css).toContain('@media (hover: hover) and (pointer: fine)')
  expect(rule).toContain('opacity: 0')
  expect(rule).toContain(':hover > [data-row-menu]')
  expect(rule).toContain(':focus-within > [data-row-menu]')
  expect(rule).toContain('[data-row-menu][data-popup-open]')
})

test('a danger item is red and carries the trash icon', async () => {
  render(<ItemMenu name="Launch" items={[{ label: 'Open', onSelect: () => {} }, { label: 'Delete', onSelect: () => {}, danger: true }]} />)
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Launch' }))
  const del = await screen.findByRole('menuitem', { name: 'Delete' })
  expect(del.getAttribute('data-variant')).toBe('destructive')
  expect(del.querySelector('svg')).toBeTruthy()
  expect((await screen.findByRole('menuitem', { name: 'Open' })).getAttribute('data-variant')).not.toBe('destructive')
})
