import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster, toast } from 'sonner'
import { plainFailure } from '../components/failure'
import { useOptimisticRemove } from './optimisticRemove'

afterEach(() => { cleanup(); toast.dismiss() })

let count = 0
function setup() {
  const label = `Deleted A${(count += 1)}`
  const calls: string[] = []
  let answer!: { resolve: () => void; reject: (error: Error) => void }
  function Probe() {
    const { hidden, remove } = useOptimisticRemove()
    return (
      <div>
        <Toaster />
        {hidden.has('a') ? null : <p>row A</p>}
        <button type="button" onClick={() => remove({
          id: 'a',
          message: label,
          send: () => { calls.push('delete'); return new Promise<void>((resolve, reject) => { answer = { resolve, reject } }) },
          restore: async () => { calls.push('restore') },
        })}>Delete A</button>
      </div>
    )
  }
  render(<QueryClientProvider client={new QueryClient()}><Probe /></QueryClientProvider>)
  return { calls, label, answer: () => answer }
}

test('the row hides and the Undo toast shows before the server answers', async () => {
  const { calls, label } = setup()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Delete A' }))
  expect(screen.queryByText('row A')).toBeNull()
  expect(await screen.findByText(label)).toBeTruthy()
  expect(calls).toEqual(['delete'])
})

test('a failed delete brings the row back and says so in plain words', async () => {
  const { answer, label } = setup()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Delete A' }))
  const undoToastEl = (await screen.findByText(label)).closest('[data-sonner-toast]')!
  await act(async () => answer().reject(new Error('boom')))
  await waitFor(() => expect(screen.getByText('row A')).toBeTruthy())
  await waitFor(() => expect(undoToastEl.isConnected).toBe(false), { timeout: 4000 })
  await waitFor(() => expect(document.body.textContent).toContain(plainFailure(new Error('boom'))), { timeout: 4000 })
})

test('Undo before the server answers waits for it, then restores once', async () => {
  const { calls, answer } = setup()
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Delete A' }))
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  expect(calls).toEqual(['delete'])
  await act(async () => answer().resolve())
  await waitFor(() => expect(calls).toEqual(['delete', 'restore']))
  await waitFor(() => expect(screen.getByText('row A')).toBeTruthy())
})

test('Undo after the server answered restores at once', async () => {
  const { calls, answer } = setup()
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Delete A' }))
  await act(async () => answer().resolve())
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls).toEqual(['delete', 'restore']))
})

test('Undo while the delete later fails restores nothing twice', async () => {
  const { calls, answer } = setup()
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Delete A' }))
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  await act(async () => answer().reject(new Error('boom')))
  await waitFor(() => expect(screen.getByText('row A')).toBeTruthy())
  expect(calls).toEqual(['delete'])
})

test('after Undo the item shows again at once, before the restore has finished', async () => {
  const calls: string[] = []
  let finish!: () => void
  function Ghosts() {
    const { hidden, ghosts, remove } = useOptimisticRemove<string>()
    const rows = [...['row Z'].filter(() => !hidden.has('z')), ...ghosts.values()]
    return (
      <div>
        <Toaster />
        {rows.map((row) => <p key={row}>{row}</p>)}
        <button type="button" onClick={() => remove({ id: 'z', item: 'row Z', message: 'Deleted Z', send: async () => { calls.push('delete') }, restore: () => new Promise<void>((resolve) => { calls.push('restore'); finish = resolve }) })}>Delete Z</button>
      </div>
    )
  }
  render(<QueryClientProvider client={new QueryClient()}><Ghosts /></QueryClientProvider>)
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Delete Z' }))
  expect(screen.queryByText('row Z')).toBeNull()
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls).toEqual(['delete', 'restore']))
  expect(screen.getByText('row Z')).toBeTruthy()
  await act(async () => finish())
})
