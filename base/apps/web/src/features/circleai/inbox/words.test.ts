import { expect, test } from 'bun:test'
import { acceptedText, fromMeetings, restoreUntil, saidAbout, sentence } from './words'

const owner = { name: 'Daniel Reyes', person_id: 'daniel' }

test('a row names the change, the owner and the date', () => {
  expect(sentence({ kind: 'task', title: 'Review the form', due: '2026-12-10', was: null, owner, state: 'proposed' })).toBe('Give Daniel Reyes a task: Review the form, due Thu 10 Dec')
  expect(sentence({ kind: 'date_change', title: 'M3 Booking flow', due: '2026-12-22', was: '2026-12-18', owner: { name: null, person_id: null }, state: 'proposed' })).toBe('Move M3 Booking flow from Fri 18 Dec to Tue 22 Dec')
  expect(restoreUntil('2026-12-03T09:00:00Z')).toBe('Sat 2 Jan 2027')
})

test('only the speaker reads that they said it', () => {
  const item = { owner, quote: { text: 'x', speaker: 'Daniel Reyes', person_id: 'daniel', at: 0 } }
  expect(saidAbout(item, 'daniel')).toBe('You said this about your own work.')
  expect(saidAbout(item, 'maya')).toBe('Daniel Reyes said this about their own work.')
})

test('an accepted task says who has it, or that nobody does', () => {
  expect(acceptedText({ name: 'Daniel Reyes', person_id: 'd' })).toBe('Accepted. Daniel has the task.')
  expect(acceptedText({ name: 'Thu', person_id: null })).toBe('Accepted. The task has no owner, because Thu is not a workspace member.')
  expect(acceptedText({ name: null, person_id: null })).toBe('Accepted.')
})

test('this week from meetings: my decided tasks of the last 7 days', () => {
  const task = (id: string, more: object) => ({ id, kind: 'task', state: 'applied', mine: true, task_id: id, decided_at: '2026-12-10T09:00:00Z', ...more }) as never
  const found = fromMeetings([task('a', {}), task('theirs', { mine: false }), task('old', { decided_at: '2026-12-01T09:00:00Z' }), task('date', { kind: 'date_change' })], '2026-12-14')
  expect(found.map((item) => item.id)).toEqual(['a'])
})
