import { expect, test } from 'bun:test'
import { mentioning } from './ChatMentions'

test('only messages that name this task, not a longer key like it, are listed', () => {
  const hit = (body: string) => ({ message: { body } }) as never
  const hits = [hit('fixed ENG-12 today'), hit('ENG-123 is next'), hit('no task')]
  expect(mentioning(hits, 'ENG-12')).toHaveLength(1)
})
