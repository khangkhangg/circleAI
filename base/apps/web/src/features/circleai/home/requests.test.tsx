import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

/** Renders Home with every answer empty, except the paths in `hang`, which never answer. */
const open = (hang: RegExp[] = []) => {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    calls.push(`${init?.method ?? 'GET'} ${url.pathname}${url.search}`)
    if (hang.some((pattern) => pattern.test(url.pathname))) return new Promise<Response>(() => {})
    if (url.pathname.endsWith('/projects')) return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null })
    return Response.json({ items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [], decisions: [], features: [], ai: [], private: {}, ai_off: false, off: [], known: true })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  return calls
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 1200))

test('Home asks for the portfolio once, not again when a later part mounts', async () => {
  const calls = open()
  await screen.findByText('Scope', {}, { timeout: 5000 })
  await settle()
  expect(calls.filter((call) => call.includes('/portfolio'))).toHaveLength(1)
  expect(calls.find((call) => call.includes('/portfolio'))).toContain('&project=p1') // the service then reads only this project
}, 20_000)

test('the task list is read in pages of 100, so 300 tasks need 3 requests and not 6', async () => {
  const calls = open()
  await settle()
  expect(calls.find((call) => call.includes('/tasks?'))).toContain('limit=100')
}, 20_000)

test('the decisions read does not wait for the meeting notes', async () => {
  const calls = open([/\/notes$/])
  await settle()
  expect(calls.some((call) => call.includes('/decisions'))).toBe(true)
}, 20_000)

test('sections paint while the tasks are still loading', async () => {
  open([/\/tasks$/])
  expect(await screen.findByText('Scope', {}, { timeout: 5000 })).toBeTruthy()
  expect(document.querySelector('[data-testid="milestones-loading"]') === null).toBe(false)
}, 20_000)

test('Home does not wait for the switches before it asks for the decisions, and skips labels and fields', async () => {
  const calls = open([/\/features$/])
  await settle()
  expect(calls.some((call) => call.includes('/decisions'))).toBe(true)
  expect(calls.some((call) => /\/labels|\/fields/.test(call))).toBe(false)
}, 20_000)
