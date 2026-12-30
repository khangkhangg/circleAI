import { expect, test } from 'bun:test'
import type { TaskField } from '@orbit/api/generated/types.gen'
import { typeFromField } from './taskType'

const field = { id: 'f', name: 'Type', options: [{ id: 'o1', name: 'Bug' }] } as unknown as TaskField

test('the Type field gives the name, a missing value or field gives null', () => {
  expect(typeFromField([field], [{ field_id: 'f', value: 'o1' }])).toBe('Bug')
  expect(typeFromField([field], [])).toBeNull()
  expect(typeFromField(undefined, undefined)).toBeNull()
})
