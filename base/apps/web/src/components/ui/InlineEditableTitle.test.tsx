import { expect, test } from 'bun:test'
import { fireEvent, screen } from '@testing-library/react'
import { render } from '@/test/render'
import { InlineEditableTitle } from './InlineEditableTitle'

function setup() {
  const saved: string[] = []
  render(<InlineEditableTitle value="Launch" onSave={(v) => saved.push(v)} />)
  return { saved, box: screen.getByRole('textbox', { name: 'Title' }) as HTMLInputElement }
}

test('Enter saves a changed value', () => {
  const { saved, box } = setup()
  box.focus()
  fireEvent.change(box, { target: { value: 'Launch v2' } })
  fireEvent.keyDown(box, { key: 'Enter' })
  expect(saved).toEqual(['Launch v2'])
})

test('Escape reverts and blur on unchanged or empty does not save', () => {
  const { saved, box } = setup()
  box.focus()
  fireEvent.change(box, { target: { value: 'Other' } })
  fireEvent.keyDown(box, { key: 'Escape' })
  expect(box.value).toBe('Launch')
  fireEvent.change(box, { target: { value: '  ' } })
  fireEvent.blur(box)
  expect(saved).toEqual([])
})
