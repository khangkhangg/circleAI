import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ItemMenu } from './ItemMenu'

afterEach(cleanup)

test('the row menu lists its verbs and runs the chosen one', async () => {
  const open = mock(() => {})
  render(<ItemMenu name="Launch" items={[{ label: 'Open', onSelect: open }, { label: 'Copy link', onSelect: () => {} }]} />)
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Launch' }))
  expect(await screen.findByRole('menuitem', { name: 'Copy link' })).toBeTruthy()
  fireEvent.click(screen.getByRole('menuitem', { name: 'Open' }))
  expect(open).toHaveBeenCalled()
})
