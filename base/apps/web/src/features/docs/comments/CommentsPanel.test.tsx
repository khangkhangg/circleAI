import { afterEach, describe, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import { CommentsPanel } from './CommentsPanel'

afterEach(cleanup)

function renderPanel(overrides: Partial<Parameters<typeof CommentsPanel>[0]> = {}) {
  const props = {
    filter: 'open' as const,
    onFilterChange: mock(() => {}),
    openCount: 0,
    resolvedCount: 0,
    loading: false,
    listRef: mock(() => {}),
    composerRef: mock(() => {}),
    onClose: mock(() => {}),
    ...overrides,
  }
  return { view: render(<CommentsPanel {...props} />), props }
}

describe('CommentsPanel', () => {
  test('explains how to start a thread when nothing is open', () => {
    const { view } = renderPanel()
    expect(view.getByRole('region', { name: 'Comments' })).toBeTruthy()
    expect(view.getByText('No open comments')).toBeTruthy()
    expect(view.getByText(/^Select text in the page and press .*Alt.*M to comment$/)).toBeTruthy()
  })

  test('shows a skeleton shaped like rows while loading', () => {
    const { view } = renderPanel({ loading: true })
    const skeleton = view.container.querySelector('[data-comments-skeleton]')
    expect(skeleton?.children).toHaveLength(3)
    expect(view.queryByText('No open comments')).toBeNull()
  })

  test('a failed load offers Retry', () => {
    const onRetry = mock(() => {})
    const { view } = renderPanel({ error: true, onRetry })
    fireEvent.click(view.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(view.queryByText('No open comments')).toBeNull()
  })

  test('header shows the total and the tabs show their own counts', () => {
    const { view, props } = renderPanel({ openCount: 2, resolvedCount: 1 })
    expect(view.container.querySelector('[data-comments-count]')?.textContent).toBe('3')
    expect(view.getByRole('radio', { name: /Open\s*2/ }).getAttribute('aria-checked')).toBe('true')
    expect(view.getByRole('radio', { name: /Resolved\s*1/ })).toBeTruthy()
    expect(view.queryByText(/No open comments/)).toBeNull()
    expect(props.listRef).toHaveBeenCalled()
    expect(view.container.querySelector('[data-comments-composer]')).toBeTruthy()
  })

  test('tabs are 36 px, 44 on touch', () => {
    const { view } = renderPanel()
    expect(view.getByRole('radiogroup').className).toContain('[&_button]:h-9')
    expect(view.getByRole('radiogroup').className).toContain('touch:[&_button]:h-11')
  })

  test('switches to resolved threads and closes', async () => {
    const { view, props } = renderPanel({ openCount: 1 })
    fireEvent.click(view.getByRole('radio', { name: /Resolved/ }))
    expect(props.onFilterChange).toHaveBeenCalledWith('resolved')
    fireEvent.click(view.getByRole('button', { name: 'Close panel' }))
    await waitFor(() => expect(props.onClose).toHaveBeenCalledTimes(1))
  })

  test('Escape closes the panel', () => {
    const { props } = renderPanel({ openCount: 1 })
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(props.onClose).toHaveBeenCalledTimes(1)
  })

  test('Escape leaves a panel alone while a menu is open', () => {
    const { props } = renderPanel({ openCount: 1 })
    const menu = document.createElement('div')
    menu.setAttribute('role', 'menu')
    document.body.append(menu)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    menu.remove()
    expect(props.onClose).not.toHaveBeenCalled()
  })

  test('the resolved tab has its own empty state', () => {
    const { view } = renderPanel({ filter: 'resolved', openCount: 3 })
    expect(view.getByText('No resolved comments')).toBeTruthy()
    expect(view.container.querySelector('[data-comments-empty="resolved"]')).toBeTruthy()
  })
})
