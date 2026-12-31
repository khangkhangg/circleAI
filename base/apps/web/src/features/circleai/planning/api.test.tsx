import { afterEach, expect, spyOn, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { useSave } from './api'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

function Save() {
  const save = useSave('w1')
  return <button type="button" onClick={() => save.mutate({ path: 'key-results/k1/check-ins' })}>Save</button>
}

test('a failed save shows an error that stays until closed', async () => {
  globalThis.fetch = (async () => Response.json({ error: 'Busy.' }, { status: 500 })) as unknown as typeof fetch
  const error = spyOn(toast, 'error')
  renderWithWorkspace(<Save />)
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(error).toHaveBeenCalledWith('Could not save. The server answered 500.', { id: 'server-busy', duration: Infinity, closeButton: true, action: { label: 'Try again', onClick: expect.any(Function) } }))
  error.mockRestore()
})
