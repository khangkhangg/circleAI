import { expect, test } from 'bun:test'
import { fireEvent, render, screen } from '@testing-library/react'
import { PaletteView } from './PaletteView'

test('groups results, bolds the match and runs the chosen one', () => {
  let chosen = ''
  const item = { id: 't', icon: null, title: 'Draft the test cases', meta: 'Priya Nair', onSelect: () => { chosen = 't' } }
  render(<PaletteView query="test" onQueryChange={() => {}} onClose={() => {}} groups={[{ heading: 'Tasks', items: [item] }, { heading: 'Notes', items: [] }]} />)
  expect(screen.getByText('Tasks')).toBeTruthy()
  expect(screen.queryByText('Notes')).toBeNull()
  expect(screen.getByText('test').tagName).toBe('STRONG')
  fireEvent.click(screen.getByRole('option'))
  expect(chosen).toBe('t')
})

test('says when nothing is found', () => {
  render(<PaletteView query="insurnce" onQueryChange={() => {}} onClose={() => {}} groups={[]} />)
  expect(screen.getByText("Nothing found for 'insurnce'. Try fewer letters.")).toBeTruthy()
})
