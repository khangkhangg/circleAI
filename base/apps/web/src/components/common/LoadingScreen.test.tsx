import { expect, test } from 'bun:test'
import { render } from '@testing-library/react'
import { LoadingScreen } from './LoadingScreen'

test('shows the still shell skeleton, with no spinner and no loading copy', () => {
  const { container, getByRole } = render(<LoadingScreen />)
  const indicator = getByRole('status', { name: 'Loading' })
  expect(container.querySelector('[data-slot="orbit-loader"]')).toBeNull()
  expect(indicator.textContent).toBe('')
  // the same sizes as index.html: a 260 px sidebar, a 56 px header and 40 px rows
  expect(indicator.innerHTML).toContain('height: 56px')
  expect(indicator.querySelectorAll('[style*="height: 40px"]').length).toBe(5)
})
