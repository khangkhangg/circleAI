import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { GroupHeader } from './lists'

afterEach(cleanup)

test('a group name is a heading that holds the toggle button', () => {
  render(<GroupHeader name="Design" open onToggle={() => {}} />)
  const heading = screen.getByRole('heading', { level: 3, name: 'Design' })
  expect(heading.querySelector('button')).toBeTruthy()
})

test('inside a heading of its own the group header adds none', () => {
  render(<h2><GroupHeader heading={false} name="Design" open onToggle={() => {}} /></h2>)
  expect(screen.getAllByRole('heading')).toHaveLength(1)
})
