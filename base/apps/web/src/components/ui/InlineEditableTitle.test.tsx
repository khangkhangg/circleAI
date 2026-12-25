import { expect, mock, test } from 'bun:test'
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

test('Escape reverts an edit, keeps focus and stays inside the field', () => {
  const { saved, box } = setup()
  const outside = mock(() => {})
  document.addEventListener('keydown', outside)
  box.focus()
  fireEvent.change(box, { target: { value: 'Other' } })
  fireEvent.keyDown(box, { key: 'Escape' })
  expect(box.value).toBe('Launch')
  expect(document.activeElement).toBe(box)
  expect(outside).not.toHaveBeenCalled()
  fireEvent.keyDown(box, { key: 'Escape' }) // nothing to cancel now, so a panel may close
  expect(outside).toHaveBeenCalledTimes(1)
  fireEvent.blur(box)
  expect(saved).toEqual([])
  document.removeEventListener('keydown', outside)
})
