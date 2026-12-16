import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { MilestoneList } from './MilestoneList'

afterEach(cleanup)
const task = (id: string) => ({ id, title: `Task ${id}`, due_at: null }) as TaskRecord
const group = { milestone: { id: 'm1', name: 'M1', target_at: '2026-12-18' }, features: [], tasks: Array.from({ length: 8 }, (_, i) => task(String(i))), done: 2, total: 8 }

test('a milestone lists its first 5 tasks and counts the rest', () => {
  renderWithWorkspace(<MilestoneList groups={[group as never]} workspaceId="w1" projectId="p1" canEdit={false} onAdd={() => {}} info={() => ({ status: 'todo' })} />, { path: '/' })
  expect(screen.getByText('2 of 8 done')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Show tasks' }))
  expect(screen.getAllByRole('listitem').filter((item) => !item.querySelector('li') && item.textContent?.includes('Task '))).toHaveLength(5)
  fireEvent.click(screen.getByRole('button', { name: '+3 more' }))
  expect(screen.getByText('Task 7')).toBeTruthy()
})
