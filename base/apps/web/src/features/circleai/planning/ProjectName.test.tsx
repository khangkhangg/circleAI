import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ProjectName } from './ProjectName'

afterEach(cleanup)

test('Enter saves the new name and shows it at once', async () => {
  const onSave = mock(() => new Promise<void>(() => {}))
  render(<ProjectName name="Booking" onSave={onSave} />)
  fireEvent.click(screen.getByRole('button', { name: 'Booking' }))
  const input = screen.getByRole('textbox')
  fireEvent.change(input, { target: { value: 'Booking v2' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onSave).toHaveBeenCalledWith('Booking v2')
  expect(screen.getByRole('button', { name: 'Booking v2' })).toBeTruthy()
})

test('Escape cancels without saving', () => {
  const onSave = mock(async () => {})
  render(<ProjectName name="Booking" onSave={onSave} />)
  fireEvent.click(screen.getByRole('button', { name: 'Booking' }))
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Other' } })
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' })
  expect(onSave).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Booking' })).toBeTruthy()
})

test('a failed save brings the old name back', async () => {
  render(<ProjectName name="Booking" onSave={() => Promise.reject(new Error('no'))} />)
  fireEvent.click(screen.getByRole('button', { name: 'Booking' }))
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Other' } })
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' })
  await waitFor(() => expect(screen.getByRole('button', { name: 'Booking' })).toBeTruthy())
})

test('the Home page can ask for the name as the page heading', () => {
  render(<ProjectName name="Booking" level="h1" onSave={async () => {}} />)
  expect(screen.getByRole('heading', { level: 1, name: 'Booking' })).toBeTruthy()
})
