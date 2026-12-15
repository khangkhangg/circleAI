import { expect, test } from 'bun:test'
import { requirementStats } from './Requirements'

const doc = '## Requirements\n1. Show slots\n2. Show errors\n3. Work with a screen reader'
const facts = { links: [{ task_id: 't1', line: 'Show slots' }], declined: ['Show errors'], meetings: [], quotes: [] }

test('the PRD note counts lines and lines with a task, and open lines skip declined ones', () => {
  expect(requirementStats(doc, facts)).toEqual({ note: '3 requirements, 1 with a task', open: 1 })
})

test('no note until the facts have loaded', () => {
  expect(requirementStats(doc).note).toBeUndefined()
})
