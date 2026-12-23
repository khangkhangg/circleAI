import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { TaskRow } from './lists'

afterEach(cleanup)

test('a list row shows the severity chip like the board card', () => {
  render(
    <MemoryRouter>
      <TaskRow task={{ title: 'Crash on save', status: 'todo', severity: 'Sev2' } as never} />
    </MemoryRouter>,
  )
  expect(screen.getByText('Sev2')).toBeTruthy()
})
