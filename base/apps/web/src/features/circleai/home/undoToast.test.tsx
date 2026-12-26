import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { UndoBody, undoToast } from './undoToast'
import { Toaster } from '@/components/ui/sonner'

afterEach(cleanup)
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

test('the Undo timer stops while the pointer is over the toast and runs on after it leaves', async () => {
  const done = mock(() => {})
  render(<UndoBody message="Deleted" onUndo={() => {}} onDone={done} ms={80} />)
  const body = screen.getByRole('status')
  fireEvent.pointerEnter(body)
  await wait(160)
  expect(done).not.toHaveBeenCalled()
  fireEvent.pointerLeave(body)
  await wait(160)
  expect(done).toHaveBeenCalled()
})

test('focus on the Undo button also holds the timer, and Undo runs the action', async () => {
  const done = mock(() => {})
  const undo = mock(() => {})
  render(<UndoBody message="Deleted" onUndo={undo} onDone={done} ms={60} />)
  fireEvent.focus(screen.getByRole('button', { name: 'Undo' }))
  await wait(140)
  expect(done).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
  expect(undo).toHaveBeenCalled()
})

test('the toast is wide, with the load as a quiet second line', async () => {
  render(<Toaster />)
  undoToast('Assigned to Maya.', () => {}, undefined, undefined, 'Maya is at 12 of 10 pts.')
  const note = await screen.findByText('Maya is at 12 of 10 pts.')
  expect(note.closest('[data-sonner-toaster]')?.getAttribute('style')).toContain('--container-md')
  expect(screen.getByText('Assigned to Maya.')).toBeTruthy()
})
