import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { Comments } from './Comments'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

test('only my own comment has a menu, and Edit opens it in place', async () => {
  const line = (id: number, mine: number) => ({ id, author: 'Hana', body: `note ${id}`, created_at: '2026-12-01T00:00:00Z', mine })
  globalThis.fetch = (async () => Response.json({ comments: [line(1, 1), line(2, 0)] })) as never
  renderWithWorkspace(<Comments kind="project" id="p1" part="list" />)
  const menus = await screen.findAllByRole('button', { name: 'Comment actions' })
  expect(menus).toHaveLength(1)
  fireEvent.click(menus[0])
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }))
  expect(await screen.findByRole('textbox', { name: 'Edit comment' })).toBeTruthy()
})

test('Enter in the edit box sends a PATCH and the list shows the new text', async () => {
  let body = 'first'
  const calls: string[] = []
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${url}`)
    if (init?.method === 'PATCH') {
      body = JSON.parse(String(init.body)).body
      return Response.json({ ok: true })
    }
    return Response.json({ comments: [{ id: 1, author: 'Hana', body, created_at: '2026-12-01T00:00:00Z', mine: 1 }] })
  }) as never
  renderWithWorkspace(<Comments kind="project" id="p1" part="list" />)
  fireEvent.click(await screen.findByRole('button', { name: 'Comment actions' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }))
  const box = await screen.findByRole('textbox', { name: 'Edit comment' })
  fireEvent.change(box, { target: { value: 'second' } })
  fireEvent.keyDown(box, { key: 'Enter' })
  await waitFor(() => expect(calls.some((c) => c.startsWith('PATCH') && c.endsWith('/p1/1'))).toBe(true))
  await waitFor(() => expect(screen.queryByRole('textbox', { name: 'Edit comment' })).toBeNull())
  expect(screen.getByText('second')).toBeTruthy()
})

test('Delete hides the comment at once', async () => {
  globalThis.fetch = (async () =>
    Response.json({ comments: [{ id: 1, author: 'Hana', body: 'first', created_at: '2026-12-01T00:00:00Z', mine: 1 }] })) as never
  renderWithWorkspace(<Comments kind="project" id="p1" part="list" />)
  fireEvent.click(await screen.findByRole('button', { name: 'Comment actions' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(screen.queryByText('first')).toBeNull())
})
