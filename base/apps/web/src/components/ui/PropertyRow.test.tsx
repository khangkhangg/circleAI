import { expect, test } from 'bun:test'
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render } from '@/test/render'
import { PropertyRow } from './PropertyRow'

function setup() {
  const calls: string[] = []
  render(
    <PropertyRow label="Owner" renderEditor={() => <input aria-label="edit" defaultValue="Ann" />} onSave={() => calls.push('save')} onCancel={() => calls.push('cancel')}>
      Ann
    </PropertyRow>,
  )
  return calls
}

test('shows label and plain value at rest', () => {
  setup()
  expect(screen.getByText('Owner')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Owner' }).textContent).toBe('Ann')
})

test('click opens editor, Enter saves and shows Saved chip that clears after 1.5 s', async () => {
  const calls = setup()
  fireEvent.click(screen.getByRole('button', { name: 'Owner' }))
  fireEvent.keyDown(screen.getByLabelText('edit'), { key: 'Enter' })
  expect(calls).toEqual(['save'])
  const chip = screen.getByText('Saved')
  expect(chip.closest('[role="status"]')?.className).toContain('animate-tick')
  await act(() => new Promise((r) => setTimeout(r, 1600)))
  expect(screen.queryByText('Saved')).toBeNull()
})

test('Escape cancels without saving', () => {
  const calls = setup()
  fireEvent.click(screen.getByRole('button', { name: 'Owner' }))
  fireEvent.keyDown(screen.getByLabelText('edit'), { key: 'Escape' })
  expect(calls).toEqual(['cancel'])
  expect(screen.queryByText('Saved')).toBeNull()
  expect(screen.getByRole('button', { name: 'Owner' })).toBeTruthy()
})

test('blur saves', () => {
  const calls = setup()
  fireEvent.click(screen.getByRole('button', { name: 'Owner' }))
  fireEvent.blur(screen.getByLabelText('edit'))
  expect(calls).toEqual(['save'])
})

test('readOnly is plain muted text: no button, no tab stop, still named by its label', () => {
  render(<PropertyRow label="Id" readOnly renderEditor={() => null}>7</PropertyRow>)
  expect(screen.queryByRole('button')).toBeNull()
  const value = screen.getByRole('group', { name: 'Id' })
  expect(value.textContent).toBe('7')
  expect(value.className).toContain('text-muted-foreground')
  expect(value.className).not.toContain('opacity')
  expect(value.getAttribute('tabindex')).toBeNull()
})

function ratio(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (bl ?? 0)
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05)
}

test('muted value text has 4.5:1 on the panel and page background in light and dark', () => {
  const css = readFileSync(join(import.meta.dir, '..', '..', 'index.css'), 'utf8')
  expect(css).toMatch(/--muted-foreground:\s*var\(--text-2\)/)
  for (const head of [':root', ':root.dark']) {
    const body = [...css.matchAll(/^([^\n{]+) \{([^}]*)\}/gm)].find((m) => m[1] === head && m[2]?.includes('--text-2: #'))?.[2] ?? ''
    const hex = (name: string) => body.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))?.[1] ?? ''
    for (const bg of ['surface', 'bg']) expect(ratio(hex('text-2'), hex(bg))).toBeGreaterThanOrEqual(4.5)
  }
})

function row(onSave: () => unknown) {
  render(
    <PropertyRow label="Owner" renderEditor={() => <input aria-label="edit" defaultValue="Ann" />} onSave={onSave as () => void}>
      Ann
    </PropertyRow>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Owner' }))
  return screen.getByLabelText('edit')
}

test('focus returns to the value button after Enter and after Escape', async () => {
  for (const key of ['Enter', 'Escape']) {
    const input = row(() => {})
    fireEvent.keyDown(input, { key })
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Owner' })))
    cleanup()
  }
})

test('Saved is not shown when the save says nothing changed', () => {
  fireEvent.keyDown(row(() => false), { key: 'Enter' })
  expect(screen.queryByText('Saved')).toBeNull()
})

test('Saved waits for a promise and is not shown when it fails', async () => {
  fireEvent.keyDown(row(() => Promise.reject(new Error('no'))), { key: 'Enter' })
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
  expect(screen.queryByText('Saved')).toBeNull()
  cleanup()
  fireEvent.keyDown(row(() => Promise.resolve()), { key: 'Enter' })
  expect(screen.queryByText('Saved')).toBeNull()
  await waitFor(() => expect(screen.getByText('Saved')).toBeTruthy())
})

test('the value button fades its hover background over the base duration, off under reduced motion', () => {
  setup()
  const cls = screen.getByRole('button', { name: 'Owner' }).className
  for (const token of ['transition-colors', 'duration-base', 'ease-out', 'motion-reduce:transition-none']) expect(cls).toContain(token)
})
