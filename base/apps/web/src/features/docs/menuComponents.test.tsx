import { afterAll, afterEach, expect, mock, spyOn, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { en } from '@blocknote/core/locales'

import { toast } from 'sonner'
import type { ReactElement } from 'react'
import { blockNoteMenu } from './editor/menuComponents'

const custom = spyOn(toast, 'custom').mockImplementation(() => 1)

// The spy must not outlive this file: other tests render real toasts.
afterAll(() => custom.mockRestore())

afterEach(() => {
  cleanup()
  custom.mockClear()
})

function open(undo: () => void) {
  const { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } = blockNoteMenu(undo)
  render(
    <DropdownMenu open>
      <DropdownMenuTrigger>Grip</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>{[<i key="i" />, en.table_handle.add_below_menuitem]}</DropdownMenuItem>
        <DropdownMenuItem>{[<i key="i" />, en.table_handle.delete_row_menuitem]}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  )
}

test('the table row menu uses the shared menu: red delete, and deleting gives a 6 s Undo', async () => {
  const undo = mock(() => {})
  open(undo)
  const add = await screen.findByRole('menuitem', { name: 'Add row below' })
  const del = screen.getByRole('menuitem', { name: 'Delete row' })
  expect(add.getAttribute('data-variant')).toBe('default')
  expect(del.getAttribute('data-variant')).toBe('destructive')
  expect(del.className).toContain('min-h-8')
  fireEvent.click(add)
  expect(custom).not.toHaveBeenCalled()
  fireEvent.click(del)
  expect(custom).toHaveBeenCalledTimes(1)
  const body = (custom.mock.calls[0][0] as unknown as (id: number) => ReactElement<{ message: string; ms: number; onUndo: () => void }>)(1)
  expect(body.props.message).toBe('Row deleted')
  expect(body.props.ms).toBe(6000)
  body.props.onUndo()
  expect(undo).toHaveBeenCalledTimes(1)
})
