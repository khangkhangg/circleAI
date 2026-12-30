import { expect, test } from 'bun:test'
import { render, screen } from '@testing-library/react'
import { MentionPicker } from './MentionPicker'

test('the picker shows the full name with the email under it, not beside it', () => {
  const items = [{ title: 'Role Member One', subtext: 'circleai.member1@example.test', onItemClick: () => {} }]
  render(<MentionPicker items={items} selectedIndex={0} loadingState="loaded" onItemClick={() => {}} />)
  const name = screen.getByText('Role Member One')
  expect(screen.getByText('circleai.member1@example.test').parentElement).toBe(name.parentElement)
  expect(name.parentElement?.className).toContain('flex-col')
})
