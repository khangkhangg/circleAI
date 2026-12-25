import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HelpInboxRow } from './HelpInboxRow'
import { unitWord } from './hooks'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const bodies: unknown[] = []

function posts() {
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'POST') { urls.push(String(input)); bodies.push(init.body) }
    return Response.json({})
  }) as unknown as typeof fetch
  return urls
}

const request = { id: 'r1', from_user: 'u1', task_id: 't1', message: 'Need a hand', status: 'open' }

test.each([['Accept', 'accept'], ['Decline', 'decline']])('%s posts to the %s route', async (label, verb) => {
  const urls = posts()
  renderWithWorkspace(<HelpInboxRow workspaceId="workspace-1" request={request} />)
  fireEvent.click(screen.getByRole('button', { name: label }))
  await waitFor(() => expect(bodies.at(-1)).toBe('{}'))
    await waitFor(() => expect(urls.some((u) => u.endsWith(`/workload/help-requests/r1/${verb}`))).toBe(true))
})

test('unit word is h for hours and pts for points', () => {
  expect(unitWord('hours')).toBe('h')
  expect(unitWord('points')).toBe('pts')
})
