import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { useLocation } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { FinalFinding } from './FinalFinding'
import type { Finding } from './api'
import { vi } from '../vi'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const finding: Finding = { final: true, results: [{ objective: 'Grow', objective_id: 'o1', id: 'k1', name: 'Hire 10', unit: 'number', verdict: 'met', actual: 10, target: 10, due: '2026-12-31', why: '8 of 10 took the offer' }] }

const Where = () => <p data-testid="where">{useLocation().pathname + useLocation().search}</p>

const show = (canEdit: boolean) => {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x').pathname}`)
    return Response.json({ id: 'k9', ok: true })
  }) as unknown as typeof fetch
  renderWithWorkspace(<><FinalFinding finding={finding} projectId="p1" period="2026-Q4" canEdit={canEdit} /><Where /></>, { path: '/' })
  return calls
}

const menu = async () => {
  await userEvent.setup().click(screen.getByRole('button', { name: /Actions for Hire 10/ }))
}

test('people who can edit get Open, Edit, Update progress, Change status, Copy link and Delete', async () => {
  show(true)
  await menu()
  expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Open', 'Edit', 'Update progress', 'Change status', 'Add a check-in for Hire 10', 'Move the target date for Hire 10', 'Add a task that moves Hire 10', 'Copy link', 'Delete'])
})

test('readers get only Open and Copy link', async () => {
  show(false)
  await menu()
  expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Open', 'Copy link'])
})

test('Delete removes the key result and the 10 s Undo restores it with its check-ins', async () => {
  const calls = show(true)
  await menu()
  await userEvent.setup().click(screen.getByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(calls).toContain('DELETE /ai/workspaces/workspace-1/key-results/k1'))
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls).toContain('POST /ai/workspaces/workspace-1/key-results/k1/restore'))
  expect(calls.filter((call) => call.includes('/objectives/')).length).toBe(0)
})

test('Enter on the row opens it', () => {
  show(true)
  const row = screen.getByText('Hire 10').closest('[tabindex="0"]') as HTMLElement
  expect(row).toBeTruthy()
  fireEvent.keyDown(row, { key: 'Enter' })
  expect(screen.getByTestId('where').textContent).toBe('/objectives?period=2026-Q4&result=k1')
})

test('the new menu words and the delete toast have Vietnamese lines', () => {
  for (const text of ['Update progress', 'Change status', 'Deleted key result "{n1}"']) expect(text in vi).toBe(true)
})

test('an empty Final finding shows one line with the add action for editors and nothing for readers', () => {
  renderWithWorkspace(<FinalFinding finding={{ final: false, results: [] }} projectId="p1" period="2026-Q4" canEdit />, { path: '/' })
  expect(screen.getByText(/No key results to look back on/).closest('p')!.querySelector('a')!.getAttribute('href')).toBe('/objectives?period=2026-Q4')
  cleanup()
  const view = renderWithWorkspace(<FinalFinding finding={{ final: false, results: [] }} projectId="p1" period="2026-Q4" />, { path: '/' })
  expect(view.container.textContent).toBe('')
})

test('while the facts are still loading there is no false empty line', () => {
  const view = renderWithWorkspace(<FinalFinding finding={undefined} projectId="p1" period="2026-Q4" canEdit />, { path: '/' })
  expect(view.container.textContent).toBe('')
})
