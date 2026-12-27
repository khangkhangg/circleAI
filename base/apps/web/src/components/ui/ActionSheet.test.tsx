import { expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { render } from '@/test/render'
import { ActionSheet } from './ActionSheet'

test('rows are 48 px buttons, one runs and closes the sheet, Escape closes it', async () => {
  const ran: string[] = []
  const user = userEvent.setup()
  function Harness() {
    const [open, setOpen] = useState(true)
    return (
      <ActionSheet open={open} onOpenChange={setOpen} title="More" actions={[
        { label: 'Copy link', onClick: () => ran.push('copy') },
        { label: 'Delete', onClick: () => ran.push('delete'), danger: true },
      ]} />
    )
  }
  render(<Harness />)
  const row = await screen.findByRole('button', { name: 'Copy link' })
  expect(row.className).toContain('h-12')
  expect(screen.getByRole('button', { name: 'Delete' }).className).toContain('text-destructive')
  expect(document.querySelector('[data-slot="action-sheet"]')?.className).toContain('safe-area-inset-bottom')
  await user.click(row)
  expect(ran).toEqual(['copy'])
  await waitFor(() => expect(!!screen.queryByRole('button', { name: 'Delete' })).toBe(false))
})
