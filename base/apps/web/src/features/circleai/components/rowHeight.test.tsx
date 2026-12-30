import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { TaskRow } from './lists'

afterEach(cleanup)

const rows = [
  { title: 'Verify the long title of a task that cannot fit on one line at all', status: 'todo', due: '31 Dec', overdue: 'Overdue 3d', ai: true, unread: true, severity: 'Sev2', subtasks: '3 of 9', parent: 'PW-12 Parent', note: 'A note', owner: 'Maya Okafor', waitsOn: 2, blocks: 1 },
  { title: 'Short', status: 'todo', due: '', ai: false, unread: false },
  { title: 'Chips', status: 'done', due: '1 Jan', ai: false, unread: false, badge: 'blocked', type: 'bug' },
]

test('every row has the fixed row height and nothing inside it can wrap', () => {
  for (const task of rows) {
    const { container } = render(<TaskRow task={task as never} onOpen={() => {}} onStatus={() => {}} selected={false} ticked={undefined} onTick={() => {}} rowId={task.title} actions={[]} />)
    const row = screen.getByRole('row')
    expect(row.className).toContain('h-row')
    expect(container.innerHTML).not.toMatch(/flex-wrap|line-clamp/)
    cleanup()
  }
})
