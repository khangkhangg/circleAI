import { describe, expect, it } from 'bun:test'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { matchesWho, parseWho, whoChipText } from './who'

const task = (id: string, assignee_ids: string[]) => ({ id, assignee_ids }) as TaskRecord

describe('who filter', () => {
  it('reads me and none from the URL', () => {
    expect([...parseWho('me,none,u2', 'u1')]).toEqual(['u1', 'none', 'u2'])
    expect(parseWho(null, 'u1').size).toBe(0)
  })
  it('shows only the picked members, and the unowned on none', () => {
    const who = parseWho('u1,none', 'u9')
    expect(matchesWho(task('a', ['u1']), who)).toBe(true)
    expect(matchesWho(task('b', []), who)).toBe(true)
    expect(matchesWho(task('c', ['u2']), who)).toBe(false)
  })
})

describe('who chip text', () => {
  it('names the people, not how many', () => {
    expect(whoChipText(['Role Admin', 'Role Owner'])).toBe('Role A., Role O.')
    expect(whoChipText(['Tomas'])).toBe('Tomas')
  })
})
