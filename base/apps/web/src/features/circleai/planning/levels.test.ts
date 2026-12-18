import { expect, test } from 'bun:test'
import { levelName } from './levels'

test('a level reads Company, the team name or Person, and an old objective with no level is Company', () => {
  const teams = [{ id: 't1', name: 'Product', member_ids: [] }]
  expect(levelName({ level: 'team', team_id: 't1' }, teams)).toBe('Product')
  expect(levelName({ level: 'person', team_id: null })).toBe('Person')
  expect(levelName({ level: undefined as never, team_id: null })).toBe('Company')
})
