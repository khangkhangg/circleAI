import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { FormFields } from './FormFields'

afterEach(cleanup)

test('the file field is a button-looking label with a 44 px touch height, and the real input stays named', () => {
  const uploads = { files: [], busy: false, add: async () => {}, remove: () => {} } as never
  render(<FormFields fields={[{ id: 'f', type: 'file', label: 'Attach file' } as never]} values={{}} onChange={() => {}} errors={{}} uploads={uploads} />)
  const input = screen.getByLabelText('Attach file') as HTMLInputElement
  expect(input.type).toBe('file')
  expect(input.className).toContain('sr-only')
  const button = input.closest('label')!
  expect(button.className).toContain('border')
  expect(button.className).toContain('touch:min-h-11')
  expect(button.textContent).toContain('Choose files')
})
