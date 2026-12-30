import { expect, test } from 'bun:test'
import { currentOf } from './model'

test('currentOf names the rail item of each area and nothing for a path it does not know', () => {
  expect(currentOf('/inbox')).toBe('inbox')
  expect(currentOf('/my-tasks')).toBe('my-tasks')
  expect(currentOf('/projects')).toBe('projects')
  expect(currentOf('/projects/p1/home')).toBe('projects')
  expect(currentOf('/docs')).toBe('docs')
  expect(currentOf('/docs/d1')).toBe('docs')
  expect(currentOf('/views/v1')).toBe('views')
  expect(currentOf('/chat')).toBe('chat')
  expect(currentOf('/chat/c1')).toBe('chat')
  expect(currentOf('/')).toBeUndefined()
  expect(currentOf('')).toBeUndefined()
  expect(currentOf('/settings')).toBeUndefined()
  expect(currentOf('/chatter')).toBeUndefined()
  expect(currentOf('/documents')).toBeUndefined()
})
