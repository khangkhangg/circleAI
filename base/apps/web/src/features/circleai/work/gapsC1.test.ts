import { expect, test } from 'bun:test'
import { dropCaption } from './Lanes'

const members = [
  { id: 'a', name: 'Maya Lee' },
  { id: 'b', name: 'Maya Tran' },
  { id: 'c', name: 'Sam Ito' },
]
const task = { estimate: 3, assignee_ids: [] } as never

test('N11-07: the drop caption says first names, and adds a last initial for two Mayas', () => {
  const lines = dropCaption({ task, toId: 'a', members, loads: new Map([['a', { load: 1, capacity: 5, uncounted: 0 }]]), unit: 'points', numbers: true, me: 'c' })
  expect(lines).toContain('Maya L.')
  expect(dropCaption({ task, toId: 'c', members, loads: new Map([['c', { load: 1, capacity: 5, uncounted: 0 }]]), unit: 'points', numbers: true, me: 'c' })).toContain('Sam ')
})

test('UG14: on the feature panel the description sits above the comments', async () => {
  const page = await Bun.file(new URL('./ItemPage.tsx', import.meta.url)).text()
  expect(page).toMatch(/\{descriptionSection\}\s*\{panel \? comments : null\}/)
})
