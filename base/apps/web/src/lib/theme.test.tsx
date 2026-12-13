import { afterEach, expect, test } from 'bun:test'
import { act, render } from '@testing-library/react'
import { DEFAULT_APP_LOOKS, setAppLook, setCustomTheme, setOpenPage } from '@/lib/customTheme'
import { ThemeProvider } from './theme'
import { useTheme } from './themeContext'

function Controls() {
  const { theme, appearance, setAppearance } = useTheme()
  return (
    <>
      <output data-testid="theme">{theme}</output>
      <output data-testid="appearance">{JSON.stringify(appearance)}</output>
      <button type="button" onClick={() => setAppearance({ theme: 'light', style: 'flat', navStyle: 'floating', font: 'literata', textSize: 'large' })}>change</button>
    </>
  )
}

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  document.documentElement.removeAttribute('style')
  document.documentElement.removeAttribute('data-flat')
  document.documentElement.removeAttribute('data-floating')
  document.documentElement.removeAttribute('data-font')
  document.documentElement.removeAttribute('data-text-size')
  setCustomTheme(null)
  setOpenPage(null)
})

test('per app colours docs, chat and tasks each in their own way, and other pages keep the chosen theme', () => {
  const root = document.documentElement
  localStorage.setItem('theme', 'light')
  const view = render(<ThemeProvider><Controls /></ThemeProvider>)
  act(() => setCustomTheme({ apps: DEFAULT_APP_LOOKS }))

  const page = (pathname: string) => {
    act(() => setOpenPage(pathname))
    return [view.getByTestId('theme').textContent, root.style.getPropertyValue('--background')]
  }
  expect(page('/tasks/ORB-1')).toEqual(['dark', '#16171a'])
  expect(page('/views/abc')).toEqual(['dark', '#16171a'])
  expect(page('/docs/page-1')).toEqual(['light', '#ffffff'])
  expect(page('/chat/general')).toEqual(['light', '#ffffff'])
  expect(page('/profile/appearance')).toEqual(['light', ''])
  expect(page('/tasks-trash')).toEqual(['light', ''])
})

test('each part of the app can take other colours, or the chosen theme, and the mix is saved', () => {
  localStorage.setItem('theme', 'light')
  const view = render(<ThemeProvider><Controls /></ThemeProvider>)
  act(() => setAppLook('docs', { sidebar: '#0e0f11', selected: '#24252a', accent: '#5e6ad2', chat: '#16171a' }))
  act(() => setAppLook('chat', null))

  expect(JSON.parse(localStorage.getItem('orbit:chat:theme')!.slice('apps:'.length))).toEqual({
    docs: '#0e0f11,#24252a,#5e6ad2,#16171a',
    chat: null,
    tasks: '#0e0f11,#24252a,#5e6ad2,#16171a',
    mail: '#f6f8fc,#d3e3fd,#0b57d0,#ffffff',
  })
  act(() => setOpenPage('/docs'))
  expect([view.getByTestId('theme').textContent, document.documentElement.style.getPropertyValue('--background')]).toEqual(['dark', '#16171a'])
  act(() => setOpenPage('/chat'))
  expect([view.getByTestId('theme').textContent, document.documentElement.style.getPropertyValue('--background')]).toEqual(['light', ''])
})

test('stored theme choices of the base app are not applied, because CircleAI has 1 look', () => {
  localStorage.setItem('theme', 'dark')
  localStorage.setItem('orbit:font', 'literata')
  render(<ThemeProvider>{null}</ThemeProvider>)
  expect(document.documentElement.classList.contains('dark')).toBe(false)
  expect(document.documentElement.dataset.font).toBe('inter')
})
