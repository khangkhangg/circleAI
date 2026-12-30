import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { AddRow } from './WorkPage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

/** UA08: the quick add row stays open and focused after Enter, and Esc closes it. */
test('Enter adds the task and keeps the row open, empty and focused; Esc closes', async () => {
  globalThis.fetch = (async () => Response.json({ items: [], next_cursor: null })) as unknown as typeof fetch
  const added: string[] = []
  let closed = 0
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<AddRow start label="New task" onAdd={(title) => added.push(title)} onClose={() => { closed += 1 }} />} /></Routes>, { path: '/projects/p1/work' })
  const input = await screen.findByPlaceholderText(/new task/i)
  await userEvent.type(input, 'First{Enter}')
  await userEvent.type(input, 'Second{Enter}')
  expect(added).toEqual(['First', 'Second'])
  expect((input as HTMLInputElement).value).toBe('')
  expect(document.activeElement).toBe(input)
  await userEvent.keyboard('{Escape}')
  expect(closed).toBe(1)
})

test('the open row says Enter creates more', async () => {
  globalThis.fetch = (async () => Response.json({ items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<AddRow start label="New task" onAdd={() => {}} />} /></Routes>, { path: '/projects/p1/work' })
  expect(await screen.findByText(/create more/i)).toBeTruthy()
})

test('the quick-create title stops at TASK_TITLE_MAX and counts in the last 30', async () => {
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<AddRow start label="New task" onAdd={() => {}} />} /></Routes>, { path: '/projects/p1/work' })
  const input = (await screen.findByPlaceholderText(/new task/i)) as HTMLInputElement
  expect(input.maxLength).toBe(255)
  expect(screen.queryByText('0/255')).toBeNull()
  await userEvent.click(input)
  await userEvent.paste('a'.repeat(230))
  expect(screen.getByText('230/255')).toBeTruthy()
})

test('in a 280 px column the composer is full width, wraps and has no list indent', async () => {
  globalThis.fetch = (async () => Response.json({ items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<div style={{ width: 280 }}><AddRow start inColumn label="New task" onAdd={() => {}} /></div>} /></Routes>, { path: '/projects/p1/work' })
  const input = await screen.findByPlaceholderText(/new task/i)
  const form = input.closest('form') as HTMLFormElement
  expect(form.className).toContain('w-full')
  expect(form.className).toContain('flex-wrap')
  expect(form.className).not.toContain('pl-12')
  expect(input.className).toContain('w-full')
  expect(screen.getByRole('button', { name: 'Add' }).className).toContain('max-sm:min-h-11')
  expect(screen.getByText(/more/i).className).toContain('@xs:inline')
})

test('the list row keeps its indent', async () => {
  globalThis.fetch = (async () => Response.json({ items: [], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<AddRow start label="New task" onAdd={() => {}} />} /></Routes>, { path: '/projects/p1/work' })
  expect((await screen.findByPlaceholderText(/new task/i)).closest('form')?.className).toContain('pl-12')
})
