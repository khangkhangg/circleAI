import { expect, test } from 'bun:test'
import { activeProjectOf } from './model'

test('the Projects list panel does not turn the page into a project page', () => {
  expect(activeProjectOf('/projects', '?project=p1')).toBeUndefined()
  expect(activeProjectOf('/projects/p1/home', '')).toBe('p1')
  expect(activeProjectOf('/tasks', '?project=p1')).toBe('p1')
})
