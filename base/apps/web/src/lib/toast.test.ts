import { expect, test } from 'bun:test'
import { dedupeErrorToasts, keepIdentifiersTogether } from './toast'

test('identifiers in toast text cannot break after their hyphen; other words are untouched', () => {
  expect(keepIdentifiersTogether('GEN-0D6F is now a sub-issue of GEN-C68D')).toBe('GEN-\u20600D6F is now a sub-issue of GEN-\u2060C68D')
  expect(keepIdentifiersTogether('Closed 2 sub-issues and parent ORB-12')).toBe('Closed 2 sub-issues and parent ORB-\u206012')
  expect(keepIdentifiersTogether('2 tasks are no longer sub-issues')).toBe('2 tasks are no longer sub-issues')
})

test('error toasts get an id from their text and a 6 s duration, caller options win', () => {
  const calls: unknown[][] = []
  const t = { error: (...args: unknown[]) => void calls.push(args) }
  dedupeErrorToasts(t)
  t.error('Could not save')
  t.error('Could not save', { duration: 1000 })
  expect(calls[0]).toEqual(['Could not save', { id: 'Could not save', duration: 6000 }])
  expect(calls[1]).toEqual(['Could not save', { id: 'Could not save', duration: 1000 }])
})
