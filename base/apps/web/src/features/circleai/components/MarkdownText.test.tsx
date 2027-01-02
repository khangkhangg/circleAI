import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MarkdownText } from './MarkdownText'

afterEach(cleanup)

test('bullets, numbers and inline marks read as formatted text, not raw markdown', () => {
  const { container } = render(<MarkdownText text={'Intro **bold** and _soft_\n- a point\n- another\n1. first'} />)
  expect(screen.getByText('bold').tagName).toBe('STRONG')
  expect(screen.getByText('soft').tagName).toBe('EM')
  expect(container.textContent).toContain('a point')
  expect(container.textContent).not.toContain('- a point')
  expect(container.querySelectorAll('ul > li').length).toBe(2)
  expect(container.querySelector('ol > li')?.textContent).toBe('first')
})

test('a link keeps its address', () => {
  render(<MarkdownText text="see [site](https://a.b)" />)
  expect(screen.getByRole('link', { name: 'site' }).getAttribute('href')).toBe('https://a.b')
})

test('an indented bullet nests and a checklist keeps its boxes', () => {
  const { container } = render(<MarkdownText text={'- one\n  - nested\n- [ ] todo\n- [x] done'} />)
  expect(container.querySelector('ul ul li')?.textContent).toBe('nested')
  const boxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
  expect(boxes.length).toBe(2)
  expect(boxes[1].checked).toBe(true)
  expect(container.textContent).not.toContain('[ ]')
})
