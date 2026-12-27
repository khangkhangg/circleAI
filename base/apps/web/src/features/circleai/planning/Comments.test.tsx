import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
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
