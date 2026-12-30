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

test('Tip renders its button as a direct child, so [&>:not(:last-child)]:hidden works', () => {
  render(
    <TooltipProvider delay={0}>
      <div data-testid="bar">
        <Tip label="One"><button type="button">One</button></Tip>
        <Tip label="Two"><button type="button">Two</button></Tip>
        <Tip label="Three"><button type="button">Three</button></Tip>
      </div>
    </TooltipProvider>,
  )
  const bar = screen.getByTestId('bar')
  expect([...bar.children].map((el) => el.tagName)).toEqual(['BUTTON', 'BUTTON', 'BUTTON'])
  expect(bar.querySelectorAll(':scope > :not(:last-child)').length).toBe(2)
})
