import { expect, test } from 'bun:test'
import { render, screen } from '@testing-library/react'
import { Checkbox } from './checkbox'

test('a 16 px box has a 44 px hit area', () => {
  render(<Checkbox aria-label="Done" />)
  expect(screen.getByRole('checkbox').className).toContain('after:-inset-3.5')
})
