import { expect, test } from 'bun:test'
import { render, screen } from '@testing-library/react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

test('select fields use the shared input style and allow compact widths', () => {
  const view = render(
    <>
      <Select items={[{ value: 'one', label: 'One' }]} defaultValue="one">
        <SelectTrigger aria-label="Standard"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="one">One</SelectItem></SelectContent>
      </Select>
      <Select items={[{ value: 'one', label: 'One' }]} defaultValue="one">
        <SelectTrigger aria-label="Compact" size="sm" className="w-16"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="one">One</SelectItem></SelectContent>
      </Select>
    </>,
  )

  const standard = view.getByRole('combobox', { name: 'Standard' })
  const compact = view.getByRole('combobox', { name: 'Compact' })
  for (const trigger of [standard, compact]) {
    for (const style of ['rounded-md', 'border-input', 'bg-surface']) {
      expect(trigger.classList.contains(style)).toBe(true)
    }
  }
  expect(standard.classList.contains('w-full')).toBe(true)
  expect(compact.classList.contains('w-16')).toBe(true)
  expect(compact.getAttribute('data-size')).toBe('sm')
})

test('options and checkboxes keep a 44 px touch target on a phone', () => {
  render(
    <Select items={[{ value: 'one', label: 'One' }]} defaultValue="one" defaultOpen>
      <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
      <SelectContent><SelectItem value="one">One</SelectItem></SelectContent>
    </Select>,
  )
  expect(screen.getByRole('option', { name: 'One' }).className).toContain('pointer-coarse:min-h-11')
})

test('the hidden form input carries the trigger name', () => {
  const view = render(
    <Select items={[{ value: 'one', label: 'One' }]} defaultValue="one">
      <SelectTrigger aria-label="Role">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="one">One</SelectItem>
      </SelectContent>
    </Select>,
  )
  const hidden = view.container.querySelector('input[aria-hidden="true"]')
  expect(hidden?.getAttribute('title')).toBe('Role')
})

test('the hidden form input takes its name from aria-labelledby too', () => {
  const view = render(
    <>
      <span id="role-label">Delete after</span>
      <Select items={[{ value: 'one', label: 'One' }]} defaultValue="one">
        <SelectTrigger aria-labelledby="role-label">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="one">One</SelectItem>
        </SelectContent>
      </Select>
    </>,
  )
  expect(view.container.querySelector('input[aria-hidden="true"]')?.getAttribute('title')).toBe('Delete after')
})
