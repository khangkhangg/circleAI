import { expect, test } from 'bun:test'
import { busiestProjects, docTree } from './sidebarData'

test('builds one teamspace tree in position order', () => {
  const page = (id: string, parent_id: string | null, position: number, teamspace_id = 'a') => ({ id, parent_id, position, teamspace_id, title: id })
  const tree = docTree([page('second', null, 2), page('first', null, 1), page('child', 'first', 1), page('other', null, 0, 'b')], 'a')
  expect(tree.map((doc) => doc.title)).toEqual(['first', 'second'])
  expect(tree[0].docs?.map((doc) => doc.title)).toEqual(['child'])
})

test('busiestProjects keeps the 10 projects with most tasks (UE02)', () => {
  const tasks = Array.from({ length: 133 }, (_, index) => ({ project_id: `p${index}` })).concat([{ project_id: 'p120' }, { project_id: 'p120' }])
  const ids = busiestProjects(tasks)
  expect(ids).toHaveLength(10)
  expect(ids[0]).toBe('p120')
})
