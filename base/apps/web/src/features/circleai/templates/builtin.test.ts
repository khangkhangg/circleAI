import { expect, test } from 'bun:test'
import { dueAfter, FEATURE_TEMPLATES, TASK_TEMPLATES, templateFields } from './builtin'

test('a client request made on Friday is due on Tuesday', () => {
  expect(dueAfter('2026-12-04', 2)).toBe('2026-12-08')
  const request = TASK_TEMPLATES.find((template) => template.name === 'Client request')!
  expect(templateFields(request, '2026-12-04')).toEqual({ description: 'Who asked\n\nWhat they asked for\n\nWhat we promised and by when', due_at: '2026-12-08T12:00:00.000Z' })
})

test('a business request feature starts with the 6 BRD headings', () => {
  const brd = FEATURE_TEMPLATES.find((template) => template.name === 'Business request')!
  expect(templateFields(brd, '2026-12-04').description).toBe(
    'Problem\n\nUsers\n\nGoals\n\nOut of scope\n\nSuccess measures\n\nOpen questions',
  )
})
