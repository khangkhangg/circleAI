import { afterEach, expect, test } from 'bun:test'
import { act, cleanup, render, screen } from '@testing-library/react'
import { Toaster, toast } from 'sonner'
import { undoToast } from './undoToast'

afterEach(() => { cleanup(); toast.dismiss() })

test('two calls with one id show one toast', async () => {
  render(<Toaster />)
  act(() => { undoToast('Archived objective "A"', () => {}, undefined, undefined, undefined, 'remove-a'); undoToast('Archived objective "A"', () => {}, undefined, undefined, undefined, 'remove-a') })
  expect((await screen.findAllByText('Archived objective "A"')).length).toBe(1)
})
