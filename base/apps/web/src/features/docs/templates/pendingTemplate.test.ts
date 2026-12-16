import { expect, test } from 'bun:test'
import { startingMarkdown, takeStarting, titleFor } from './pendingTemplate'

test('a template waits for its new page and is handed over once', () => {
  startingMarkdown('page-1', '## Problem')
  expect(takeStarting('page-1')).toBe('## Problem')
  expect(takeStarting('page-1')).toBeUndefined()
  expect(takeStarting('other')).toBeUndefined()
})

test('the blank template gives no title and no content, the others give their name', () => {
  expect(titleFor({ id: 'blank', name: 'Blank' })).toBeUndefined()
  expect(titleFor({ id: 'prd', name: 'PRD' })).toBe('PRD')
})
