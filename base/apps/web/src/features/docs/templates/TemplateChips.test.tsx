import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { TemplateChips } from './TemplatePicker'

afterEach(cleanup)

test('a chip picks its template', () => {
  const onPick = mock()
  render(<TemplateChips onPick={onPick} />)
  fireEvent.click(screen.getByRole('button', { name: /PRD/ }))
  expect(onPick.mock.calls[0][0].id).toBe('prd')
})

test('More templates opens a searchable list and Enter picks the match', async () => {
  const onPick = mock()
  render(<TemplateChips onPick={onPick} />)
  fireEvent.click(screen.getByRole('button', { name: 'More templates' }))
  const search = await screen.findByPlaceholderText('Search templates')
  fireEvent.change(search, { target: { value: 'retro' } })
  fireEvent.keyDown(search, { key: 'Enter' })
  expect(onPick.mock.calls[0][0].id).toBe('retro')
})
