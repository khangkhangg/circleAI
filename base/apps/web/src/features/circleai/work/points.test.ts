import { expect, test } from 'bun:test'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { taskPoints } from './work'

test('points use the estimate and count 1 when there is none', () => {
  const tasks = [{ estimate: 3 }, { estimate: null }, {}] as TaskRecord[]
  expect(taskPoints(tasks)).toBe(5)
})
