import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Tip } from './Tip'

afterEach(cleanup)

test('Escape closes a tooltip that is open', async () => {
  render(
    <TooltipProvider delay={0}>
      <Tip label="Copy link"><button type="button">Copy</button></Tip>
    </TooltipProvider>,
  )
  await userEvent.hover(screen.getByRole("button"))
  expect(await screen.findByText('Copy link')).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(!!screen.queryByText('Copy link')).toBe(false))
})
