import { expect, test } from 'bun:test'
import { docTree } from './sidebarData'

test('builds one teamspace tree in position order', () => {
  const page = (id: string, parent_id: string | null, position: number, teamspace_id = 'a') => ({ id, parent_id, position, teamspace_id, title: id })
  const tree = docTree([page('second', null, 2), page('first', null, 1), page('child', 'first', 1), page('other', null, 0, 'b')], 'a')
  expect(tree.map((doc) => doc.title)).toEqual(['first', 'second'])
  expect(tree[0].docs?.map((doc) => doc.title)).toEqual(['child'])
})
