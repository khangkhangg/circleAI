import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { CommentText } from './CommentText'

afterEach(cleanup)

test('a Shift+Enter break shows as a line break, with no backslash', () => {
  const { container } = render(<CommentText text={'Lan, first draft is in Figma.\\\nPlease check'} members={[]} />)
  expect(container.textContent).toBe('Lan, first draft is in Figma.\nPlease check')
  expect(container.firstElementChild?.className).toContain('whitespace-pre-wrap')
})
