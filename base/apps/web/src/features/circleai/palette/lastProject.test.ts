import { beforeEach, expect, test } from 'bun:test'
import { pickTarget, rememberProject } from './lastProject'

const projects = [{ id: 'a' }, { id: 'b' }]
beforeEach(() => localStorage.clear())

test('the project on the page wins, then the last opened, then the first', () => {
  expect(pickTarget(projects[0], projects)?.id).toBe('a')
  expect(pickTarget(undefined, projects)?.id).toBe('a')
  rememberProject('b')
  expect(pickTarget(undefined, projects)?.id).toBe('b')
  rememberProject('gone')
  expect(pickTarget(undefined, projects)?.id).toBe('a')
})
