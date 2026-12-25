import { afterEach, expect, mock, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { Toaster } from 'sonner'
import { useDeferredDelete } from './useDeferredDelete'

afterEach(cleanup)

function Probe({ send, ms }: { send: () => Promise<unknown>; ms: number }) {
  const { hidden, remove } = useDeferredDelete(ms)
  return (
    <>
      <Toaster />
      <button onClick={() => remove({ id: 'a', message: 'Deleted a', send })}>go</button>
      <p>{hidden.has('a') ? 'hidden' : 'shown'}</p>
    </>
  )
}

test('the row hides at once and the DELETE goes out when the toast closes', async () => {
  const send = mock(async () => {})
  render(<Probe send={send} ms={40} />)
  await userEvent.setup().click(screen.getByText('go'))
  expect(screen.getByText('hidden')).not.toBeNull()
  expect(send).not.toHaveBeenCalled()
  await waitFor(() => expect(send).toHaveBeenCalledTimes(1))
})

test('Undo brings the row back and nothing is ever sent', async () => {
  const send = mock(async () => {})
  render(<Probe send={send} ms={400} />)
  const user = userEvent.setup()
  await user.click(screen.getByText('go'))
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  expect(screen.getByText('shown')).not.toBeNull()
  await new Promise((done) => setTimeout(done, 600))
  expect(send).not.toHaveBeenCalled()
})

test('leaving the page sends a pending delete at once', async () => {
  const send = mock(async () => {})
  const view = render(<Probe send={send} ms={60_000} />)
  await userEvent.setup().click(screen.getByText('go'))
  view.unmount()
  expect(send).toHaveBeenCalledTimes(1)
})

test('a refused delete puts the row back', async () => {
  const send = mock(async () => {
    throw new Error('no')
  })
  render(<Probe send={send} ms={30} />)
  await userEvent.setup().click(screen.getByText('go'))
  await waitFor(() => expect(screen.getByText('shown')).not.toBeNull())
})
