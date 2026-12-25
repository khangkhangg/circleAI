import { expect, test } from 'bun:test'
import { render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { MessageSkeleton } from './MessageSkeleton'

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('the first load shows rows shaped like messages, hidden from screen readers', () => {
  const { container } = render(<MessageSkeleton />)
  const view = container.querySelector('[data-slot="message-skeleton"]')
  expect(view?.getAttribute('aria-hidden')).toBe('true')
  expect(container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(8)
})

test('the hover toolbar is rounded, fades in and names its keys', () => {
  const toolbar = source('./MessageToolbar.tsx')
  expect(toolbar).toContain('rounded-xl')
  expect(toolbar).toContain('animate-appear')
  for (const key of ['"R"', '"T"', '"Right arrow"']) expect(toolbar).toContain(`keys=${key}`)
})

test('the composer has 36 px icon buttons, a quiet hint and a Ctrl+Enter send', () => {
  const composer = source('../composer/Composer.tsx')
  expect(composer.match(/size-9 touch:size-control/g)?.length).toBe(6)
  expect(composer).toContain('data-slot="composer-hint"')
  expect(composer).toContain('event.ctrlKey || event.metaKey')
  expect(composer).toContain('focus-within:shadow-focus')
})

test('sidebar headings are 14 px semibold and row names carry a tooltip', () => {
  expect(source('../sidebar/ChatSidebar.tsx')).toContain('text-sm font-semibold text-muted-foreground')
  expect(source('../sidebar/ConversationRow.tsx')).toContain('<Tip label={title} side="right">')
})
