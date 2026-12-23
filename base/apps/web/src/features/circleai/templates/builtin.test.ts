import { expect, test } from 'bun:test'
import { dueAfter, FEATURE_TEMPLATES, TASK_TEMPLATES, templateFields } from './builtin'

test('a client request made on Friday is due on Tuesday', () => {
  expect(dueAfter('2026-12-04', 2)).toBe('2026-12-08')
  const request = TASK_TEMPLATES.find((template) => template.name === 'Client request')!
  expect(templateFields(request, '2026-12-04')).toEqual({ description: '## Who asked\n\n## What they asked for\n\n## What we promised and by when', due_at: '2026-12-08T12:00:00.000Z' })
})

test('a business request feature starts with the 6 BRD headings as real heading lines', () => {
  const brd = FEATURE_TEMPLATES.find((template) => template.name === 'Business request')!
  expect(templateFields(brd, '2026-12-04').description).toBe(
    '## Problem\n\n## Users\n\n## Goals\n\n## Out of scope\n\n## Success measures\n\n## Open questions',
  )
})

test('the Bug template has six headings, three sub-tasks, the Bug label and a Severity value', () => {
  const bug = TASK_TEMPLATES.find((template) => template.name === 'Bug')!
  expect(bug.headings).toEqual(['What happens', 'What should happen', 'Steps to see it', 'Environment', 'Found in build', 'Severity'])
  expect(bug.tasks).toEqual(['Reproduce it', 'Fix it', 'Test the fix'])
  expect(bug.labels).toEqual(['Bug'])
  expect(bug.values).toEqual({ Severity: 'Sev3' })
  expect(templateFields(bug, '2026-12-04', { Bug: 'l1' }).label_ids).toEqual(['l1'])
  expect(templateFields(bug, '2026-12-04', {}).label_ids).toBeUndefined()
})

test('the Bug template leaves out a heading that the project holds as a real field', () => {
  const bug = TASK_TEMPLATES.find((template) => template.name === 'Bug')!
  const text = templateFields(bug, '2026-12-04', {}, ['Severity', 'found in build', 'Environment']).description
  expect(text).toBe('## What happens\n\n## What should happen\n\n## Steps to see it')
  expect(templateFields(bug, '2026-12-04', {}).description).toContain('## Environment')
})
