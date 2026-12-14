import { expect, test } from 'bun:test'
import { headingsOf, nameIn } from './saved'

test('only headings leave a description, and member names are marked', () => {
  expect(headingsOf('What happens\n\nThe client Lukas saw it.\n\n## Fix\n')).toEqual(['What happens', 'Fix'])
  expect(nameIn('Send the notes to Maya', ['Maya Okafor'])).toBe('Maya Okafor')
  expect(nameIn('Mayan calendar', ['Maya Okafor'])).toBeUndefined()
})
