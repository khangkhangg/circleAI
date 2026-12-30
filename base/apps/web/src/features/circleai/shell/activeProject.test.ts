import { expect, test } from 'bun:test'
import { activeProjectOf, currentOf } from './model'

test('the Projects list panel does not turn the page into a project page', () => {
  expect(activeProjectOf('/projects', '?project=p1')).toBeUndefined()
  expect(activeProjectOf('/projects/p1/home', '')).toBe('p1')
  expect(activeProjectOf('/tasks', '?project=p1')).toBe('p1')
})

test('Chat does not light Projects in the rail', () => {
  expect(currentOf('/chat/c1')).toBe('chat')
  expect(currentOf('/projects/p1/home')).toBe('projects')
  expect(currentOf('/')).toBeUndefined()
})
