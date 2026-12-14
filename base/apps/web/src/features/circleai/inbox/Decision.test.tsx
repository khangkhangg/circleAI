import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { Decision } from './Decision'
import type { Item } from './api'

afterEach(cleanup)

const item = { id: 'i1', kind: 'task', title: 'Book the room', project_id: null, owner: { name: null, person_id: null }, due: null } as unknown as Item

test('a task from a note with no project waits for a project before Accept', () => {
  renderWithWorkspace(<Decision item={item} />, { path: '/inbox' })
  expect((screen.getByRole('button', { name: 'Accept task' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByRole('combobox', { name: 'Project' })).toBeTruthy()
})
