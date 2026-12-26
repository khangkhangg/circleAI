import { expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { render } from '@/test/render'
import { PanelShell } from './PanelShell'

test('renders header parts, body, footer and animation class', async () => {
  let closed = 0
  let expanded = 0
  render(
    <PanelShell label="Key result" crumb="Goals / KR 1" primary={<button>Save</button>} menu={<button aria-label="Menu">m</button>} footer={<div>Composer</div>} onClose={() => closed++} onExpand={() => expanded++}>
      Body text
    </PanelShell>,
  )
  expect(screen.getByRole('region', { name: /Key result/ })).toBeTruthy()
  expect(screen.getByText('Goals / KR 1')).toBeTruthy()
  expect(screen.getByText('Body text')).toBeTruthy()
  expect(screen.getByText('Composer').parentElement?.className).toContain('border-t')
  expect(document.querySelector('.animate-panel-enter')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Expand panel' }))
  fireEvent.click(screen.getByRole('button', { name: 'Close panel' }))
  await waitFor(() => expect(closed).toBe(1))
  expect([expanded, closed]).toEqual([1, 1])
})

test('phone mode is a sheet with Back and 44 px controls', () => {
  render(
    <PanelShell label="Key result" phone onClose={() => {}} onExpand={() => {}}>
      Body
    </PanelShell>,
  )
  expect(document.querySelector('[data-phone]')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Back' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Expand panel' }).className).toContain('size-11')
  expect(screen.queryByRole('button', { name: 'Close panel' })).toBeNull()
})

test('closing plays a 120 ms exit before it unmounts, and reduced motion skips it', async () => {
  let closed = 0
  render(<PanelShell label="Key result" onClose={() => closed++}>Body</PanelShell>)
  fireEvent.click(screen.getByRole('button', { name: 'Close panel' }))
  expect(closed).toBe(0)
  const shell = document.querySelector('[class*="opacity-0"]')
  expect(shell?.className).toContain('motion-reduce:transition-none')
  expect(document.querySelector('.animate-panel-enter')).toBeNull()
  await waitFor(() => expect(closed).toBe(1))
  cleanup()
  render(<PanelShell label="Key result" onClose={() => closed++}>Body</PanelShell>)
  document.documentElement.classList.add('reduce-motion')
  try {
    fireEvent.click(screen.getByRole('button', { name: 'Close panel' }))
    expect(closed).toBe(2)
  } finally {
    document.documentElement.classList.remove('reduce-motion')
  }
})

test('actions slot shows before Expand and Close', () => {
  render(
    <PanelShell label="Task" actions={<button>Copy link</button>} onClose={() => {}} onExpand={() => {}}>
      Body
    </PanelShell>,
  )
  const names = screen.getAllByRole('button').map((b) => b.textContent || b.getAttribute('aria-label'))
  expect(names.slice(0, 3)).toEqual(['Copy link', 'Expand panel', 'Close panel'])
})

test('header gets a bottom border only after the body scrolls', () => {
  render(<PanelShell label="Task" onClose={() => {}}>Body</PanelShell>)
  const header = document.querySelector('header')!
  expect(header.className).not.toContain('border-border')
  const body = screen.getByText('Body')
  body.scrollTop = 10
  fireEvent.scroll(body)
  expect(header.className).toContain('border-border')
})

test('Escape with focus inside closes the panel and gives focus back to the opener', async () => {
  let closed = 0
  const opener = document.createElement('button')
  document.body.append(opener)
  opener.focus()
  render(
    <PanelShell label="Task" onClose={() => closed++}>
      <button>Inner</button>
      <input aria-label="Title" />
    </PanelShell>,
  )
  fireEvent.keyDown(screen.getByRole('textbox', { name: 'Title' }), { key: 'Escape' })
  expect(closed).toBe(0)
  fireEvent.keyDown(screen.getByRole('button', { name: 'Inner' }), { key: 'Escape' })
  await waitFor(() => expect(closed).toBe(1))
  expect(document.activeElement).toBe(opener)
  opener.remove()
})
