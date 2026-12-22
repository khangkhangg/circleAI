import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { LinkedTasks, type LinkedTask } from './work'

afterEach(cleanup)

const task = (id: string, title: string): LinkedTask => ({ id, title, status: 'todo' })

test('caused by, causes, tests and tested by show as their own groups after Blocks', () => {
  render(<LinkedTasks blockedBy={[task('a', 'Gate')]} blocks={[]} extra={{ caused_by: [task('b', 'Login change')], tests: [task('c', 'Login page')], tested_by: [task('d', 'Login case')] }} />)
  expect(screen.getAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)).toEqual(['Blocked by', 'Blocks', 'Caused by', 'Tests', 'Tested by'])
  expect(screen.getByText('Login change')).toBeTruthy()
})
