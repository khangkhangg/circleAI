import { afterEach, expect, test } from 'bun:test'
import { fireEvent, render, within } from '@testing-library/react'
import { ThemeProvider } from '@/lib/theme'
import { setLanguage } from '@/features/circleai/i18n'
import { AppearancePage } from './AppearancePage'

afterEach(() => {
  localStorage.clear()
  const root = document.documentElement
  root.className = ''
  for (const name of ['data-flat', 'data-floating', 'data-new-ui', 'data-font', 'data-text-size']) root.removeAttribute(name)
})


test('a text size scales the page, and pressing the chosen size again keeps it', () => {
  const view = render(<ThemeProvider><AppearancePage /></ThemeProvider>)
  const group = view.getByRole('group', { name: 'Text size' })
  const defaultSize = view.getByRole('button', { name: 'Default' })
  const large = view.getByRole('button', { name: 'Large' })
  expect(group.contains(large)).toBe(true)
  expect(defaultSize.getAttribute('aria-pressed')).toBe('true')

  fireEvent.click(large)
  expect(large.getAttribute('aria-pressed')).toBe('true')
  expect(document.documentElement.dataset.textSize).toBe('large')
  expect(localStorage.getItem('orbit:text-size')).toBe('large')

  fireEvent.click(large)
  expect(large.getAttribute('aria-pressed')).toBe('true')
  expect(document.documentElement.dataset.textSize).toBe('large')
})

test('Reduce motion keeps its choice in this browser and marks the page', () => {
  const view = render(<ThemeProvider><AppearancePage /></ThemeProvider>)
  const group = view.getByRole('group', { name: 'Reduce motion' })
  expect(within(group).getByRole('button', { name: 'System' }).getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(within(group).getByRole('button', { name: 'On' }))
  expect(localStorage.getItem('circleai.motion')).toBe('on')
  expect(document.documentElement.classList.contains('reduce-motion')).toBe(true)
  fireEvent.click(within(group).getByRole('button', { name: 'Off' }))
  expect(document.documentElement.classList.contains('motion-ok')).toBe(true)
  expect(document.documentElement.classList.contains('reduce-motion')).toBe(false)
})

test('the Appearance page reads in Vietnamese when that language is on', () => {
  setLanguage('vi')
  try {
    const view = render(<ThemeProvider><AppearancePage /></ThemeProvider>)
    for (const word of ['Giảm chuyển động', 'Cỡ chữ', 'Phông chữ', 'Giao diện màu']) expect(view.getAllByText(word).length).toBeGreaterThan(0)
    expect(view.queryByText('Text size')).toBeNull()
  } finally {
    setLanguage('en')
  }
})
