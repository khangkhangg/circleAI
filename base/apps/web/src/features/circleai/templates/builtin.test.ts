import { expect, test } from 'bun:test'
import { dueAfter, TASK_TEMPLATES, templateFields } from './builtin'

test('a client request made on Friday is due on Tuesday', () => {
  expect(dueAfter('2026-12-04', 2)).toBe('2026-12-08')
  const request = TASK_TEMPLATES.find((template) => template.name === 'Client request')!
  expect(templateFields(request, '2026-12-04')).toEqual({ description: 'Who asked\n\nWhat they asked for\n\nWhat we promised and by when', due_at: '2026-12-08T12:00:00.000Z' })
})
